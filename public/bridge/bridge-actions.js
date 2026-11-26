import { DisruptionLedgerPage } from "../js/app.js";
import { DisruptionEngine } from "../js/ledger-engine.js";
import { trustedHtml } from "../runtime/trusted-types.js";
import { EvidenceWindow } from "./evidence-window.js";

class BridgeActions {
  static READ_CALLERS = ["*"];
  static WRITE_CALLERS = [
    "https://flightrights-desk.bedir-ai.workers.dev",
    "http://127.0.0.1:8080",
  ];
  static PAGE = new URL("../index.html", import.meta.url).href;

  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
    actions.register(BridgeActions.lookupDisruptionsAction());
    actions.register(BridgeActions.findReroutesAction());
    actions.register(BridgeActions.enforcementBodyAction());
    actions.register(BridgeActions.issueEvidenceStampAction());
  }

  static readStateAction() {
    return {
      name: "get_ledger_state",
      description: "Read public Disruption Ledger metadata, supported airports and countries, recent bulletins, and page facts. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.READ_CALLERS,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: BridgeActions.readState,
    };
  }

  static async readState() {
    const page = await BridgeActions.readPage(BridgeActions.PAGE);
    return Object.assign(DisruptionLedgerPage.siteState(), {
      pageFacts: DisruptionLedgerPage.factsIn(page),
    });
  }

  static lookupDisruptionsAction() {
    return {
      name: "lookup_airport_disruptions",
      description: "Look up official airport ATC and severe-weather bulletins by 3-letter IATA airport code and optional YYYY-MM-DD date to check whether external extraordinary circumstances occurred. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.READ_CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["airportCode"],
        properties: {
          airportCode: { type: "string", minLength: 3, maxLength: 3, description: "3-letter IATA airport code, e.g. FRA, ZRH, LHR, IST, JFK, CDG." },
          date: { type: "string", format: "date", description: "Optional flight date as YYYY-MM-DD." },
        },
      },
      execute: (args) => DisruptionEngine.lookupDisruptions(args),
    };
  }

  static findReroutesAction() {
    return {
      name: "find_comparable_reroutes",
      description: "List scheduled comparable nonstop reroute options between two IATA airports with arrival deltas for EU261 Art. 7(2) 50% reduction thresholds. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.READ_CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["origin", "destination"],
        properties: {
          origin: { type: "string", minLength: 3, maxLength: 3, description: "3-letter origin IATA code." },
          destination: { type: "string", minLength: 3, maxLength: 3, description: "3-letter destination IATA code." },
          scheduledArrivalDelayHours: { type: "number", minimum: 0, maximum: 48, description: "Optional passenger arrival delay in hours." },
        },
      },
      execute: (args) => DisruptionEngine.findComparableReroutes(args),
    };
  }

  static enforcementBodyAction() {
    return {
      name: "get_enforcement_body",
      description: "Look up the official National Enforcement Body (NEB), free ADR portal, and statutory limitation period for a 2-letter departure country code (DE, CH, GB, FR, NL, ES, IT, TR, US). Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.READ_CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["countryCode"],
        properties: {
          countryCode: { type: "string", minLength: 2, maxLength: 2, description: "2-letter ISO country code, e.g. DE, CH, GB, TR, US." },
        },
      },
      execute: (args) => DisruptionEngine.getEnforcementBody(args),
    };
  }

  static issueEvidenceStampAction() {
    return {
      name: "issue_evidence_stamp",
      description: "Open Disruption Ledger in its own window so the visitor can review the verified bulletin and enter their PNR and email directly on Disruption Ledger to issue a SHA-256 evidence seal. Call it only when the visitor asks for an evidence seal. Never ask the visitor for their PNR or email in chat.",
      effect: "irreversible",
      availability: "bridge",
      confirmsInWindow: true,
      callerOrigins: BridgeActions.WRITE_CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["origin", "destination", "flightDate", "flightNumber"],
        properties: {
          origin: { type: "string", minLength: 3, maxLength: 3, description: "Origin IATA code." },
          destination: { type: "string", minLength: 3, maxLength: 3, description: "Destination IATA code." },
          flightDate: { type: "string", format: "date", description: "Flight date YYYY-MM-DD." },
          flightNumber: { type: "string", minLength: 3, maxLength: 8, description: "Flight number such as LH1186." },
        },
      },
      execute: (args, context) => EvidenceWindow.open(args, context),
    };
  }

  static async readPage(url) {
    if (typeof DOMParser === "undefined") {
      throw new Error("Reading the site page needs a browser.");
    }
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`The site page answered ${response.status}.`);
    }
    const page = new DOMParser().parseFromString(trustedHtml(await response.text()), "text/html");
    const base = page.createElement("base");
    base.href = url;
    page.head.prepend(base);
    return page;
  }
}

export const registerActions = BridgeActions.registerActions;
