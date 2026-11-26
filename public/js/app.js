import { AIRPORTS } from "./ledger-data.js";
import { DisruptionEngine } from "./ledger-engine.js";

function el(tag, text = "", className = "") {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export class DisruptionLedgerPage {
  constructor(doc = document) {
    this.doc = doc;
    this.engine = new DisruptionEngine();
    this.lastBulletin = null;
    this.lastReroutes = null;
    this.lastEnforcement = null;
    this.initControls();
    this.selectCorridor({
      origin: this.engine.selectedAirport,
      destination: this.engine.selectedDestination,
      date: this.engine.selectedDate,
    });
  }

  static factsIn(doc) {
    const scope = doc.querySelector("#fact-scope")?.textContent?.trim() || "";
    const limits = doc.querySelector("#fact-limits")?.textContent?.trim() || "";
    const privacy = doc.querySelector("#fact-privacy")?.textContent?.trim() || "";
    const mcp = doc.querySelector("#fact-mcp")?.textContent?.trim() || "";
    const flightRightsHref = doc.querySelector("#fact-flightrights-link")?.href
      || doc.querySelector("#peer-flightrights-link")?.href
      || "https://flightrights-desk.bedir-ai.workers.dev/";
    return {
      scope,
      limits,
      privacy,
      mcp,
      flightRightsUrl: flightRightsHref,
    };
  }

  static siteState() {
    const fresh = new DisruptionEngine();
    return fresh.publicState();
  }

  initControls() {
    const originSel = this.doc.querySelector("#origin-select");
    const destSel = this.doc.querySelector("#destination-select");
    if (originSel && destSel) {
      for (const airport of Object.values(AIRPORTS)) {
        const label = `${airport.code} — ${airport.city} (${airport.country})`;
        originSel.append(new Option(label, airport.code, airport.code === "FRA", airport.code === "FRA"));
        destSel.append(new Option(label, airport.code, airport.code === "ZRH", airport.code === "ZRH"));
      }
      originSel.value = this.engine.selectedAirport;
      destSel.value = this.engine.selectedDestination;
    }

    const corridorForm = this.doc.querySelector("#corridor-form");
    corridorForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const res = this.selectCorridor({
        origin: originSel?.value,
        destination: destSel?.value,
        date: this.doc.querySelector("#date-input")?.value,
      });
      const errEl = this.doc.querySelector("#corridor-error");
      if (errEl) {
        errEl.textContent = res.ok ? "" : res.reason;
        errEl.hidden = res.ok;
      }
    });

    const stampForm = this.doc.querySelector("#stamp-form");
    stampForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const res = await this.issueLocalEvidenceStamp({
        origin: this.engine.selectedAirport,
        destination: this.engine.selectedDestination,
        flightDate: this.engine.selectedDate,
        flightNumber: this.doc.querySelector("#stamp-flight")?.value,
        bookingRef: this.doc.querySelector("#stamp-pnr")?.value,
        email: this.doc.querySelector("#stamp-email")?.value,
        expectedVersion: this.engine.version,
      });
      const errEl = this.doc.querySelector("#stamp-error");
      if (errEl) {
        errEl.textContent = res.ok ? "" : res.reason;
        errEl.hidden = res.ok;
      }
      if (res.ok) {
        const pnrInput = this.doc.querySelector("#stamp-pnr");
        if (pnrInput) pnrInput.value = "";
      }
    });
  }

  getState() {
    return Object.assign(this.engine.publicState(), {
      currentBulletin: this.lastBulletin,
      currentReroutes: this.lastReroutes,
      currentEnforcement: this.lastEnforcement,
      pageFacts: DisruptionLedgerPage.factsIn(this.doc),
    });
  }

  lookupDisruptions(args) {
    return DisruptionEngine.lookupDisruptions(args);
  }

  findComparableReroutes(args) {
    return DisruptionEngine.findComparableReroutes(args);
  }

  getEnforcementBody(args) {
    return DisruptionEngine.getEnforcementBody(args);
  }

  selectCorridor({ origin, destination, date } = {}) {
    const bulletin = DisruptionEngine.lookupDisruptions({ airportCode: origin, date });
    if (!bulletin.ok) return bulletin;
    const reroutes = DisruptionEngine.findComparableReroutes({ origin, destination });
    if (!reroutes.ok) return reroutes;
    const neb = DisruptionEngine.getEnforcementBody({ countryCode: bulletin.airport.country });

    this.engine.selectedAirport = bulletin.airport.code;
    this.engine.selectedDestination = reroutes.destinationAirport.code;
    this.engine.selectedDate = date ? String(date).trim() : this.engine.selectedDate;
    this.engine.version += 1;
    this.lastBulletin = bulletin;
    this.lastReroutes = reroutes;
    this.lastEnforcement = neb.ok ? neb.enforcement : null;

    const originSel = this.doc.querySelector("#origin-select");
    const destSel = this.doc.querySelector("#destination-select");
    const dateInput = this.doc.querySelector("#date-input");
    const errEl = this.doc.querySelector("#corridor-error");
    if (originSel) originSel.value = this.engine.selectedAirport;
    if (destSel) destSel.value = this.engine.selectedDestination;
    if (dateInput && date) dateInput.value = this.engine.selectedDate;
    if (errEl) {
      errEl.textContent = "";
      errEl.hidden = true;
    }

    this.renderResults();
    return {
      ok: true,
      version: this.engine.version,
      corridor: `${this.engine.selectedAirport}-${this.engine.selectedDestination}`,
      date: this.engine.selectedDate,
      bulletin,
      reroutes,
      enforcement: this.lastEnforcement,
    };
  }

  checkLocalEvidenceStamp(args) {
    if (typeof args?.expectedVersion !== "number" || args.expectedVersion !== this.engine.version) {
      return {
        ok: false,
        field: "expectedVersion",
        reason: `The ledger state changed (expected version ${this.engine.version}). Read website_get_ledger_state again before sealing.`
      };
    }
    const reqCheck = DisruptionEngine.validateStampRequest(args);
    if (!reqCheck.ok) return reqCheck;
    const detailErrors = DisruptionEngine.validateVisitorDetails(args);
    const keys = Object.keys(detailErrors);
    if (keys.length > 0) {
      return {
        ok: false,
        field: keys[0],
        reason: Object.values(detailErrors).join(" "),
        errors: detailErrors,
      };
    }
    return {
      ok: true,
      normalized: reqCheck.normalized,
      details: {
        Flight: reqCheck.normalized.flightNumber,
        Corridor: `${reqCheck.normalized.origin} -> ${reqCheck.normalized.destination}`,
        Date: reqCheck.normalized.flightDate,
        Bulletin: reqCheck.normalized.bulletinId,
        "External Defense Supported": reqCheck.normalized.extraordinaryDefenseSupported ? "Yes (verified ATC/weather event)" : "No (clear airport ops)",
        "Booking Ref (PNR)": String(args.bookingRef).trim().toUpperCase(),
        "Holder Email": String(args.email).trim().toLowerCase(),
      },
    };
  }

  async issueLocalEvidenceStamp(args) {
    const check = this.checkLocalEvidenceStamp(args);
    if (!check.ok) return check;
    const res = await this.engine.createEvidenceStamp(args, args);
    const errEl = this.doc.querySelector("#stamp-error");
    if (errEl) {
      errEl.textContent = "";
      errEl.hidden = true;
    }
    this.renderStamps();
    return res;
  }

  renderResults() {
    const bOut = this.doc.querySelector("#bulletin-output");
    if (bOut && this.lastBulletin) {
      const nodes = [];
      const tag = el(
        "span",
        this.lastBulletin.extraordinaryDefenseSupported ? "EXTERNAL DISRUPTION VERIFIED" : "CLEAR AIRPORT OPS",
        `status-tag ${this.lastBulletin.extraordinaryDefenseSupported ? "status-ext" : "status-clear"}`
      );
      nodes.push(tag, el("p", this.lastBulletin.verdict));
      for (const b of this.lastBulletin.bulletins) {
        nodes.push(
          el("p", `Bulletin ${b.id} (${b.source})`),
          el("p", `Weather: ${b.weatherSummary}`),
          el("p", `ATC: ${b.atcSummary}`),
          el("p", `Statutory note: ${b.legalNote}`)
        );
      }
      bOut.replaceChildren(...nodes);
    }

    const rOut = this.doc.querySelector("#reroute-output");
    if (rOut && this.lastReroutes) {
      const nodes = [el("p", this.lastReroutes.note)];
      for (const opt of this.lastReroutes.options) {
        const box = el("div", "", "reroute-item");
        box.append(
          el("strong", `${opt.flightNo} (+${opt.arrivalDeltaHrs}h arrival delta)`),
          el("p", opt.note)
        );
        nodes.push(box);
      }
      rOut.replaceChildren(...nodes);
    }

    const nOut = this.doc.querySelector("#neb-output");
    if (nOut) {
      if (this.lastEnforcement) {
        const link = el("a", "Official Authority Portal ↗");
        link.href = this.lastEnforcement.portalUrl;
        link.target = "_blank";
        link.rel = "noopener";
        nOut.replaceChildren(
          el("strong", `${this.lastEnforcement.countryName} — ${this.lastEnforcement.regime}`),
          el("p", this.lastEnforcement.bodyName),
          el("p", `Limitation: ${this.lastEnforcement.limitationNote}`),
          link
        );
      } else {
        nOut.replaceChildren(el("p", "No national enforcement body indexed for this departure country."));
      }
    }
  }

  renderStamps() {
    const out = this.doc.querySelector("#stamp-output");
    if (!out) return;
    if (this.engine.stamps.length === 0) {
      out.replaceChildren(el("p", "No evidence seals issued yet in this session.", "muted"));
      return;
    }
    const cards = this.engine.stamps.map((s) => {
      const card = el("div", "", "stamp-card");
      const hashLine = el("p", "SHA-256 Commitment: ");
      hashLine.append(el("code", s.sealHash));
      card.append(
        el("strong", `${s.reference} · ${s.flightNumber} (${s.corridor} on ${s.flightDate})`),
        el("p", `Anchored Bulletin: ${s.bulletinId} · Holder: ${s.localHolderRedacted} · Issued: ${s.issuedAt}`),
        hashLine
      );
      return card;
    });
    out.replaceChildren(...cards);
  }
}

export class App {
  static page = null;

  static start() {
    if (!App.page && typeof document !== "undefined") {
      App.page = new DisruptionLedgerPage(document);
      App.page.renderStamps();
    }
    return App.page;
  }
}

App.start();
