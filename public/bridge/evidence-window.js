import { DisruptionEngine } from "../js/ledger-engine.js";

/**
 * Cross-origin evidence sealing window running strictly on Disruption Ledger's origin.
 * Visitor types PNR and email here only; calling sites receive only reference + SHA-256 hash.
 */
export class EvidenceWindow {
  static FIELDS = [
    { name: "bookingRef", label: "Booking Reference (PNR)", type: "text", maxLength: 8, placeholder: "e.g. X7K9P2" },
    { name: "email", label: "Your Email Address (kept on Disruption Ledger only)", type: "email", maxLength: 120, placeholder: "you@example.com" },
  ];

  static open(args, context) {
    const check = DisruptionEngine.validateStampRequest(args);
    if (!check.ok) {
      return Promise.resolve({ ok: false, reason: check.reason, field: check.field });
    }
    return new Promise((resolve) => {
      const state = {
        request: check.normalized,
        caller: EvidenceWindow.hostOf(context?.callerOrigin),
        engine: new DisruptionEngine(),
        done: false,
        resolve,
        form: null,
        messages: {},
      };
      const box = EvidenceWindow.render(state);
      document.body.replaceChildren(box);
    });
  }

  static render(state) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "../styles.css";
    document.head.append(link);

    const box = EvidenceWindow.element("section", "", "panel");
    const heading = EvidenceWindow.element("h2", "Issue SHA-256 Evidence Seal on Disruption Ledger");
    const intro = EvidenceWindow.element(
      "p",
      `${state.caller} requested an independent disruption evidence seal. Enter your PNR and email directly on Disruption Ledger below — they stay on this origin and are never sent back to ${state.caller}.`
    );
    const summary = EvidenceWindow.element("dl");
    const rows = [
      ["Flight", state.request.flightNumber],
      ["Corridor", `${state.request.origin} -> ${state.request.destination}`],
      ["Date", state.request.flightDate],
      ["Verified Bulletin", state.request.bulletinId],
      ["External Defense", state.request.extraordinaryDefenseSupported ? "Supported (ATC/weather)" : "Not supported (clear ops)"],
    ];
    for (const [k, v] of rows) {
      summary.append(EvidenceWindow.element("dt", k), EvidenceWindow.element("dd", v));
    }

    const form = document.createElement("form");
    form.className = "write-form";
    form.noValidate = true;
    state.form = form;

    for (const field of EvidenceWindow.FIELDS) {
      const label = EvidenceWindow.element("label", field.label);
      const input = document.createElement("input");
      input.name = field.name;
      input.type = field.type;
      input.maxLength = field.maxLength;
      input.placeholder = field.placeholder;
      input.required = true;
      const errLine = EvidenceWindow.message(field.name);
      state.messages[field.name] = errLine;
      label.append(input, errLine);
      form.append(label);
    }

    const actions = EvidenceWindow.element("div", "", "write-actions");
    const submitBtn = EvidenceWindow.element("button", "Seal Evidence on Disruption Ledger", "btn-primary");
    submitBtn.type = "submit";
    const cancelBtn = EvidenceWindow.element("button", "Cancel", "btn-secondary");
    cancelBtn.type = "button";
    cancelBtn.addEventListener("click", () => EvidenceWindow.cancel(state, box));
    actions.append(submitBtn, cancelBtn);
    form.append(actions);
    form.addEventListener("submit", (event) => EvidenceWindow.submit(state, box, event));

    box.append(heading, intro, summary, form);
    return box;
  }

  static async submit(state, box, event) {
    event.preventDefault();
    if (state.done) return;
    const details = {};
    for (const field of EvidenceWindow.FIELDS) {
      details[field.name] = state.form.elements[field.name].value;
    }
    const errors = DisruptionEngine.validateVisitorDetails(details);
    EvidenceWindow.showErrors(state, errors);
    if (Object.keys(errors).length > 0) return;

    const done = await state.engine.createEvidenceStamp(state.request, details);
    state.done = true;
    box.replaceChildren(EvidenceWindow.confirmation(state, done));
    state.resolve(EvidenceWindow.result(done));
  }

  static showErrors(state, errors) {
    let first = null;
    for (const name of Object.keys(state.messages)) {
      const text = errors[name] || "";
      state.messages[name].textContent = text;
      state.messages[name].hidden = !text;
      const input = state.form.elements[name];
      if (input) {
        input.setAttribute("aria-invalid", text ? "true" : "false");
        if (text && !first) first = input;
      }
    }
    first?.focus();
  }

  static confirmation(state, done) {
    const box = EvidenceWindow.element("section", "", "confirmation");
    box.append(
      EvidenceWindow.element("h2", "Evidence Seal Issued"),
      EvidenceWindow.element("p", `Reference: ${done.reference}`),
      EvidenceWindow.element("p", `SHA-256 Commitment: ${done.sealHash}`),
      EvidenceWindow.element("p", `This window closes now. Only your anonymous reference and hash return to ${state.caller}.`)
    );
    return box;
  }

  static cancel(state, box) {
    if (state.done) return;
    state.done = true;
    const notice = EvidenceWindow.element("section", "", "panel");
    notice.append(
      EvidenceWindow.element("h2", "Cancelled"),
      EvidenceWindow.element("p", `No evidence seal was issued. Returning to ${state.caller}.`)
    );
    box.replaceChildren(notice);
    state.resolve({ ok: false, reason: "The visitor cancelled in Disruption Ledger window. Nothing was sealed." });
  }

  static result(done) {
    return {
      ok: true,
      reference: done.reference,
      flightNumber: done.flightNumber,
      corridor: done.corridor,
      flightDate: done.flightDate,
      bulletinId: done.bulletinId,
      sealHash: done.sealHash,
      summary: done.summary,
      note: "Sealed inside Disruption Ledger window. Visitor PNR and email remained strictly on Disruption Ledger.",
    };
  }

  static hostOf(origin) {
    try { return new URL(origin).host; } catch { return "another site"; }
  }

  static element(tag, text, className = "") {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  static message(name) {
    const line = EvidenceWindow.element("p", "", "field-error");
    line.id = `write-${name}-error`;
    line.hidden = true;
    return line;
  }
}
