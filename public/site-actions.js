import { App } from "./js/app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.lookupDisruptionsAction());
    actions.register(SiteActions.findReroutesAction());
    actions.register(SiteActions.enforcementBodyAction());
    actions.register(SiteActions.selectCorridorAction());
    actions.register(SiteActions.issueLocalStampAction());
  }

  static readStateAction() {
    return {
      name: "get_ledger_state",
      description: "Read the Disruption Ledger state: today, active corridor, supported airports and countries, recent ATC/weather bulletins, latest evidence seal, version counter, and page facts with links. Changes nothing. Call it before answering about available records, and again in each turn that needs it.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static lookupDisruptionsAction() {
    return {
      name: "lookup_airport_disruptions",
      description: "Look up official airport ATC and severe-weather bulletins by 3-letter IATA airport code and optional YYYY-MM-DD date to check whether external extraordinary circumstances occurred. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["airportCode"],
        properties: {
          airportCode: { type: "string", minLength: 3, maxLength: 3, description: "3-letter IATA airport code, e.g. FRA, ZRH, LHR, IST, JFK, CDG." },
          date: { type: "string", format: "date", description: "Optional flight date as YYYY-MM-DD." },
        },
      },
      execute: (args) => App.page.lookupDisruptions(args),
    };
  }

  static findReroutesAction() {
    return {
      name: "find_comparable_reroutes",
      description: "List scheduled comparable nonstop reroute options between two IATA airports with arrival deltas for EU261 Art. 7(2) 50% reduction thresholds. Changes nothing.",
      effect: "read",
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
      execute: (args) => App.page.findComparableReroutes(args),
    };
  }

  static enforcementBodyAction() {
    return {
      name: "get_enforcement_body",
      description: "Look up the official National Enforcement Body (NEB), free ADR portal, and statutory limitation period for a 2-letter departure country code (DE, CH, GB, FR, NL, ES, IT, TR, US). Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["countryCode"],
        properties: {
          countryCode: { type: "string", minLength: 2, maxLength: 2, description: "2-letter ISO country code, e.g. DE, CH, GB, TR, US." },
        },
      },
      execute: (args) => App.page.getEnforcementBody(args),
    };
  }

  static selectCorridorAction() {
    return {
      name: "select_corridor",
      description: "Update the page explorer to display the disruption bulletin, reroutes, and enforcement body for an origin, destination, and date. Call it only when the visitor asks to inspect or switch the page view.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["origin", "destination", "date"],
        properties: {
          origin: { type: "string", minLength: 3, maxLength: 3, description: "3-letter origin IATA code." },
          destination: { type: "string", minLength: 3, maxLength: 3, description: "3-letter destination IATA code." },
          date: { type: "string", format: "date", description: "Flight date as YYYY-MM-DD." },
        },
      },
      execute: (args) => App.page.selectCorridor(args),
    };
  }

  static issueLocalStampAction() {
    return {
      name: "issue_local_evidence_stamp",
      description: "Issue an irreversible SHA-256 timestamped evidence seal on this page. Ask the visitor for flightNumber, bookingRef (5-8 char PNR), and email first. Call website_get_ledger_state in the same turn and pass its version as expectedVersion.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["origin", "destination", "flightDate", "flightNumber", "bookingRef", "email", "expectedVersion"],
        properties: {
          origin: { type: "string", minLength: 3, maxLength: 3, description: "Origin IATA code." },
          destination: { type: "string", minLength: 3, maxLength: 3, description: "Destination IATA code." },
          flightDate: { type: "string", format: "date", description: "Flight date YYYY-MM-DD." },
          flightNumber: { type: "string", minLength: 3, maxLength: 8, description: "Flight number such as LH1186." },
          bookingRef: { type: "string", minLength: 5, maxLength: 8, description: "5-8 character alphanumeric booking reference." },
          email: { type: "string", minLength: 5, maxLength: 120, description: "Passenger email address." },
          expectedVersion: { type: "integer", minimum: 1, description: "Latest version from website_get_ledger_state in this turn." },
        },
      },
      execute: (args) => App.page.issueLocalEvidenceStamp(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
