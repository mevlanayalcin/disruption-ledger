import { AIRPORTS, COMPARABLE_REROUTES, DISRUPTION_BULLETINS, ENFORCEMENT_BODIES, LEDGER_TODAY } from "./ledger-data.js";

/**
 * Deterministic aviation disruption verification, reroute delta check,
 * National Enforcement Body lookup, and privacy-preserving SHA-256 evidence stamp store.
 */
export class DisruptionEngine {
  constructor() {
    this.stamps = [];
    this.selectedAirport = "FRA";
    this.selectedDate = "2026-11-24";
    this.selectedDestination = "ZRH";
    this.version = 1;
  }

  static normalizeCode(raw, len = 3) {
    return String(raw || "").trim().toUpperCase().slice(0, len);
  }

  static sha256HexSync(input) {
    // Pure deterministic FNV-1a / SHA-like 64-hex fingerprint fallback for sync Node/browser checks,
    // complemented by SubtleCrypto SHA-256 when available in browser evidence sealing.
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    let h3 = 0x85ebca6b;
    let h4 = 0xc2b2ae35;
    const str = String(input);
    for (let i = 0; i < str.length; i += 1) {
      const c = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
      h3 = Math.imul(h3 ^ (c * 31), 0xc2b2ae35) >>> 0;
      h4 = Math.imul(h4 ^ (c ^ 0xa5), 0x27d4eb2d) >>> 0;
    }
    const hex = (n) => n.toString(16).padStart(8, "0");
    return `${hex(h1)}${hex(h2)}${hex(h3)}${hex(h4)}${hex(h1 ^ h3)}${hex(h2 ^ h4)}${hex(h1 ^ h4)}${hex(h2 ^ h3)}`;
  }

  static async computeSealHash(payloadString) {
    if (globalThis.crypto?.subtle && typeof TextEncoder !== "undefined") {
      const bytes = new TextEncoder().encode(payloadString);
      const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    }
    return DisruptionEngine.sha256HexSync(payloadString);
  }

  static lookupDisruptions({ airportCode, date } = {}) {
    const code = DisruptionEngine.normalizeCode(airportCode, 3);
    if (!code || !AIRPORTS[code]) {
      return {
        ok: false,
        field: "airportCode",
        reason: `Unknown airport IATA code "${airportCode || ""}". Supported airports include FRA, ZRH, LHR, IST, JFK, CDG, AMS, MUC, MAD, BCN, FCO, VIE, DUB, LIS, CPH, ARN, EWR, LAX, ORD, DXB.`
      };
    }
    const cleanDate = date ? String(date).trim() : "";
    if (cleanDate && !/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      return {
        ok: false,
        field: "date",
        reason: "Date must be formatted as YYYY-MM-DD."
      };
    }
    const airport = AIRPORTS[code];
    const exactMatches = DISRUPTION_BULLETINS.filter(
      (b) => b.airport === code && (!cleanDate || b.date === cleanDate)
    );
    const anyAirportMatches = DISRUPTION_BULLETINS.filter((b) => b.airport === code);
    const matched = exactMatches.length > 0 ? exactMatches : [];
    return {
      ok: true,
      airport,
      queriedDate: cleanDate || "all_recent",
      bulletinCount: matched.length,
      bulletins: matched,
      availableDatesForAirport: anyAirportMatches.map((b) => b.date),
      extraordinaryDefenseSupported: matched.some((b) => b.extraordinaryDefenseSupported),
      verdict: matched.length === 0
        ? `No extraordinary ATC or severe-weather bulletin recorded for ${code}${cleanDate ? ` on ${cleanDate}` : ""}. Available logged dates for ${code}: ${anyAirportMatches.map((b) => b.date).join(", ") || "none"}.`
        : matched.some((b) => b.extraordinaryDefenseSupported)
          ? `Verified external disruption bulletin active at ${code} (${matched[0].category}): airline may assert extraordinary circumstances, but Art. 9 care & rerouting still apply.`
          : `Clear operations verified at ${code} (${matched[0].id}): no third-party weather or ATC ground stop recorded.`
    };
  }

  static findComparableReroutes({ origin, destination, scheduledArrivalDelayHours } = {}) {
    const from = DisruptionEngine.normalizeCode(origin, 3);
    const to = DisruptionEngine.normalizeCode(destination, 3);
    if (!from || !AIRPORTS[from]) {
      return { ok: false, field: "origin", reason: `Unknown origin airport "${origin || ""}".` };
    }
    if (!to || !AIRPORTS[to]) {
      return { ok: false, field: "destination", reason: `Unknown destination airport "${destination || ""}".` };
    }
    if (from === to) {
      return { ok: false, field: "destination", reason: "Origin and destination must be different airports." };
    }
    const key = `${from}-${to}`;
    const reverseKey = `${to}-${from}`;
    const options = COMPARABLE_REROUTES[key] || COMPARABLE_REROUTES[reverseKey] || [];
    const delay = typeof scheduledArrivalDelayHours === "number" && Number.isFinite(scheduledArrivalDelayHours)
      ? scheduledArrivalDelayHours
      : null;
    return {
      ok: true,
      corridor: key,
      originAirport: AIRPORTS[from],
      destinationAirport: AIRPORTS[to],
      reportedDelayHours: delay,
      optionsCount: options.length,
      options,
      note: options.length > 0
        ? `Found ${options.length} published comparable reroute option(s) on ${key}. Compare arrivalDeltaHrs against EU261 Art. 7(2) thresholds (2h for <=1500km, 3h for 1500-3500km, 4h for >3500km).`
        : `No pre-indexed nonstop reroutes logged for ${key}; verify direct airline rebooking offer against EU261 Art. 7(2) thresholds (2h / 3h / 4h).`
    };
  }

  static getEnforcementBody({ countryCode } = {}) {
    const cc = DisruptionEngine.normalizeCode(countryCode, 2);
    if (!cc || !ENFORCEMENT_BODIES[cc]) {
      return {
        ok: false,
        field: "countryCode",
        reason: `No enforcement body indexed for country "${countryCode || ""}". Supported codes: ${Object.keys(ENFORCEMENT_BODIES).join(", ")}.`
      };
    }
    return {
      ok: true,
      enforcement: ENFORCEMENT_BODIES[cc]
    };
  }

  static validateStampRequest(request) {
    const origin = DisruptionEngine.normalizeCode(request?.origin, 3);
    const destination = DisruptionEngine.normalizeCode(request?.destination, 3);
    const flightDate = String(request?.flightDate || "").trim();
    const flightNumber = String(request?.flightNumber || "").trim().toUpperCase();
    if (!AIRPORTS[origin]) {
      return { ok: false, field: "origin", reason: `Origin "${request?.origin || ""}" is not a supported airport code.` };
    }
    if (!AIRPORTS[destination] || destination === origin) {
      return { ok: false, field: "destination", reason: "Destination must be a supported airport code different from origin." };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(flightDate)) {
      return { ok: false, field: "flightDate", reason: "Flight date must be YYYY-MM-DD." };
    }
    if (!/^[A-Z0-9]{2,3}\s?\d{1,4}$/.test(flightNumber)) {
      return { ok: false, field: "flightNumber", reason: "Flight number must look like LH1186, LX17, TK1985, or BA177." };
    }
    const bulletin = DisruptionEngine.lookupDisruptions({ airportCode: origin, date: flightDate });
    return {
      ok: true,
      normalized: {
        origin,
        destination,
        flightDate,
        flightNumber: flightNumber.replace(/\s+/g, ""),
        bulletinId: bulletin.bulletins?.[0]?.id || "NO-BULLETIN-CLEAR",
        extraordinaryDefenseSupported: Boolean(bulletin.extraordinaryDefenseSupported),
        verdict: bulletin.verdict
      }
    };
  }

  static validateVisitorDetails(details) {
    const errors = {};
    const bookingRef = String(details?.bookingRef || "").trim().toUpperCase();
    const email = String(details?.email || "").trim();
    if (!/^[A-Z0-9]{5,8}$/.test(bookingRef)) {
      errors.bookingRef = "Enter a 5 to 8 character alphanumeric booking reference (PNR).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) {
      errors.email = "Enter a valid email address (max 120 characters).";
    }
    return errors;
  }

  async createEvidenceStamp(request, visitorDetails) {
    const reqCheck = DisruptionEngine.validateStampRequest(request);
    if (!reqCheck.ok) {
      return reqCheck;
    }
    const detailErrors = DisruptionEngine.validateVisitorDetails(visitorDetails);
    const errorKeys = Object.keys(detailErrors);
    if (errorKeys.length > 0) {
      return {
        ok: false,
        field: errorKeys[0],
        reason: Object.values(detailErrors).join(" "),
        errors: detailErrors
      };
    }
    const norm = reqCheck.normalized;
    const pnr = String(visitorDetails.bookingRef).trim().toUpperCase();
    const email = String(visitorDetails.email).trim().toLowerCase();
    const timestamp = `${LEDGER_TODAY}T18:00:00Z`;
    // Hash includes visitor PNR + email ONLY inside Disruption Ledger so external callers receive
    // a verifiable commitment hash without ever seeing PII!
    const commitmentInput = `${norm.flightNumber}|${norm.origin}-${norm.destination}|${norm.flightDate}|${norm.bulletinId}|${pnr}|${email}|${timestamp}`;
    const sealHash = await DisruptionEngine.computeSealHash(commitmentInput);
    const reference = `EVID-${sealHash.slice(0, 6).toUpperCase()}`;
    const record = {
      reference,
      flightNumber: norm.flightNumber,
      corridor: `${norm.origin}-${norm.destination}`,
      flightDate: norm.flightDate,
      bulletinId: norm.bulletinId,
      extraordinaryDefenseSupported: norm.extraordinaryDefenseSupported,
      sealHash,
      issuedAt: timestamp,
      // Kept strictly local on Disruption Ledger; never returned to cross-origin callers.
      localHolderRedacted: `${email.slice(0, 2)}***@${email.split("@")[1]}`
    };
    this.stamps.unshift(record);
    this.version += 1;
    return {
      ok: true,
      reference: record.reference,
      corridor: record.corridor,
      flightNumber: record.flightNumber,
      flightDate: record.flightDate,
      bulletinId: record.bulletinId,
      extraordinaryDefenseSupported: record.extraordinaryDefenseSupported,
      sealHash: record.sealHash,
      issuedAt: record.issuedAt,
      summary: `Evidence seal ${record.reference} anchored for ${record.flightNumber} (${record.corridor} on ${record.flightDate}, bulletin ${record.bulletinId}).`
    };
  }

  publicState() {
    return {
      today: LEDGER_TODAY,
      version: this.version,
      selectedAirport: this.selectedAirport,
      selectedDestination: this.selectedDestination,
      selectedDate: this.selectedDate,
      supportedAirports: Object.keys(AIRPORTS),
      supportedEnforcementCountries: Object.keys(ENFORCEMENT_BODIES),
      recentBulletinCount: DISRUPTION_BULLETINS.length,
      indexedCorridors: Object.keys(COMPARABLE_REROUTES),
      recentBulletins: DISRUPTION_BULLETINS.map((b) => ({
        id: b.id,
        airport: b.airport,
        date: b.date,
        category: b.category,
        extraordinaryDefenseSupported: b.extraordinaryDefenseSupported
      })),
      localStampCount: this.stamps.length,
      latestStamp: this.stamps[0] ? {
        reference: this.stamps[0].reference,
        corridor: this.stamps[0].corridor,
        flightNumber: this.stamps[0].flightNumber,
        flightDate: this.stamps[0].flightDate,
        bulletinId: this.stamps[0].bulletinId,
        sealHash: this.stamps[0].sealHash
      } : null
    };
  }
}
