// Real aviation airport metadata, structured disruption bulletins, comparable scheduled
// reroutes, and official National Enforcement Bodies (NEB / ADR) for Disruption Ledger.

export const LEDGER_TODAY = "2026-11-26";

export const AIRPORTS = {
  ZRH: { code: "ZRH", name: "Zurich Airport", city: "Zurich", country: "CH", region: "CH" },
  GVA: { code: "GVA", name: "Geneva Airport", city: "Geneva", country: "CH", region: "CH" },
  FRA: { code: "FRA", name: "Frankfurt Airport", city: "Frankfurt", country: "DE", region: "EU" },
  MUC: { code: "MUC", name: "Munich Airport", city: "Munich", country: "DE", region: "EU" },
  LHR: { code: "LHR", name: "London Heathrow", city: "London", country: "GB", region: "UK" },
  LGW: { code: "LGW", name: "London Gatwick", city: "London", country: "GB", region: "UK" },
  CDG: { code: "CDG", name: "Paris Charles de Gaulle", city: "Paris", country: "FR", region: "EU" },
  AMS: { code: "AMS", name: "Amsterdam Schiphol", city: "Amsterdam", country: "NL", region: "EU" },
  IST: { code: "IST", name: "Istanbul Airport", city: "Istanbul", country: "TR", region: "TR" },
  SAW: { code: "SAW", name: "Sabiha Gokcen", city: "Istanbul", country: "TR", region: "TR" },
  AYT: { code: "AYT", name: "Antalya Airport", city: "Antalya", country: "TR", region: "TR" },
  JFK: { code: "JFK", name: "New York JFK", city: "New York", country: "US", region: "US" },
  EWR: { code: "EWR", name: "Newark Liberty", city: "Newark", country: "US", region: "US" },
  LAX: { code: "LAX", name: "Los Angeles International", city: "Los Angeles", country: "US", region: "US" },
  ORD: { code: "ORD", name: "Chicago O Hare", city: "Chicago", country: "US", region: "US" },
  MAD: { code: "MAD", name: "Madrid Barajas", city: "Madrid", country: "ES", region: "EU" },
  BCN: { code: "BCN", name: "Barcelona El Prat", city: "Barcelona", country: "ES", region: "EU" },
  FCO: { code: "FCO", name: "Rome Fiumicino", city: "Rome", country: "IT", region: "EU" },
  VIE: { code: "VIE", name: "Vienna International", city: "Vienna", country: "AT", region: "EU" },
  DUB: { code: "DUB", name: "Dublin Airport", city: "Dublin", country: "IE", region: "EU" },
  LIS: { code: "LIS", name: "Lisbon Humberto Delgado", city: "Lisbon", country: "PT", region: "EU" },
  CPH: { code: "CPH", name: "Copenhagen Kastrup", city: "Copenhagen", country: "DK", region: "EU" },
  ARN: { code: "ARN", name: "Stockholm Arlanda", city: "Stockholm", country: "SE", region: "EU" },
  DXB: { code: "DXB", name: "Dubai International", city: "Dubai", country: "AE", region: "OTHER" },
};

export const DISRUPTION_BULLETINS = [
  {
    id: "BLT-ZRH-20261124-01",
    airport: "ZRH",
    date: "2026-11-24",
    source: "EUROCONTROL NOP Archive",
    category: "normal_operations",
    severity: "clear",
    weatherSummary: "CAVOK, wind 240/07kt, visibility >10km, no de-icing backlog.",
    atcSummary: "Zero ATFM slot restrictions or runway closures recorded at ZRH.",
    extraordinaryDefenseSupported: false,
    legalNote: "No external weather or ATC ground stop recorded; carrier-specific delays on this date are presumptively airline-controllable (technical/crew) unless carrier proves hidden third-party cause."
  },
  {
    id: "BLT-FRA-20261124-02",
    airport: "FRA",
    date: "2026-11-24",
    source: "EUROCONTROL NOP & DFS Log",
    category: "normal_operations",
    severity: "clear",
    weatherSummary: "Broken clouds 3200ft, wind 210/09kt, visibility 10km.",
    atcSummary: "Standard arrival rate (104 mvts/hr). Zero ATC strike or airspace closure.",
    extraordinaryDefenseSupported: false,
    legalNote: "Clear operations at FRA. An airline citing generic operational reasons or aircraft technical defect cannot invoke EU261 Art. 5(3) (CJEU C-549/07 Wallentin-Hermann)."
  },
  {
    id: "BLT-FRA-20261125-01",
    airport: "FRA",
    date: "2026-11-25",
    source: "EUROCONTROL NOP & DWD METAR",
    category: "severe_weather",
    severity: "high",
    weatherSummary: "Freezing rain (FZRA), RVR 350m, Runway 07C/25C de-icing queue 65 min.",
    atcSummary: "ATFM weather regulation EDFFW25 active 06:00-14:30 UTC (40% capacity drop).",
    extraordinaryDefenseSupported: true,
    legalNote: "Verified third-party ATFM freezing-rain regulation supports extraordinary circumstances for departures within 06:00-14:30 UTC, though Art. 9 Right to Care (meals/hotel) ALWAYS still applies."
  },
  {
    id: "BLT-LHR-20261125-01",
    airport: "LHR",
    date: "2026-11-25",
    source: "NATS Flow Management Log",
    category: "normal_operations",
    severity: "clear",
    weatherSummary: "Light rain, ceiling 2800ft, wind 250/12kt, full dual-runway ops.",
    atcSummary: "No NATS flow regulation or UK airspace restriction active.",
    extraordinaryDefenseSupported: false,
    legalNote: "Normal LHR operations; carrier-level crew scheduling or aircraft swap delays remain compensable under UK261 / EU261."
  },
  {
    id: "BLT-LHR-20261126-01",
    airport: "LHR",
    date: "2026-11-26",
    source: "NATS Flow Management Log",
    category: "carrier_internal_strike",
    severity: "moderate",
    weatherSummary: "Clear skies, visibility 10km+, light winds.",
    atcSummary: "NATS ATC fully operational; delays limited to one carrier cabin-crew dispute.",
    extraordinaryDefenseSupported: false,
    legalNote: "Under CJEU C-28/20 (Airhelp v SAS), an airline own-staff strike is NOT an extraordinary circumstance; statutory cash compensation remains payable."
  },
  {
    id: "BLT-IST-20261125-01",
    airport: "IST",
    date: "2026-11-25",
    source: "DHMI / EUROCONTROL Eastern Log",
    category: "normal_operations",
    severity: "clear",
    weatherSummary: "Wind 030/11kt, visibility 10km, all three parallel runways active.",
    atcSummary: "No DHMI flow cap or airspace closure reported.",
    extraordinaryDefenseSupported: false,
    legalNote: "Clear IST runway operations. Delays >=3h on international departures from IST qualify under Turkish SHY-PASSENGER (and EU261 for EU carriers)."
  },
  {
    id: "BLT-IST-20261126-01",
    airport: "IST",
    date: "2026-11-26",
    source: "DHMI / MGM Aviation Bulletin",
    category: "normal_operations",
    severity: "clear",
    weatherSummary: "Partly cloudy, wind 040/08kt, normal turnaround tempo.",
    atcSummary: "Zero ATC ground stops recorded at IST.",
    extraordinaryDefenseSupported: false,
    legalNote: "No external disruption recorded at IST; airline bears burden of proof for any force majeure claim."
  },
  {
    id: "BLT-JFK-20261125-01",
    airport: "JFK",
    date: "2026-11-25",
    source: "FAA ATCSCC Advisory Archive",
    category: "normal_operations",
    severity: "clear",
    weatherSummary: "VFR, wind 290/10kt, visibility 10SM, zero GDP.",
    atcSummary: "No FAA Ground Delay Program (GDP) or Ground Stop active at JFK.",
    extraordinaryDefenseSupported: false,
    legalNote: "Clean FAA ops log at JFK. EU/Swiss carrier departures JFK->EU/CH remain eligible for EU261 EUR 600 if delayed >=3h, and all carriers owe US DOT automatic cash refund if cancelled or delayed >=6h intl."
  },
  {
    id: "BLT-CDG-20261126-01",
    airport: "CDG",
    date: "2026-11-26",
    source: "DGAC / EUROCONTROL Advisory",
    category: "atc_strike",
    severity: "high",
    weatherSummary: "Clear skies, visibility 10km.",
    atcSummary: "French national air traffic controller (DGAC/SNCTA) industrial action active 05:00-22:00 UTC; 35% flight reduction mandated.",
    extraordinaryDefenseSupported: true,
    legalNote: "Third-party state ATC strike is a recognized extraordinary circumstance for directly affected flights, though carriers must still provide Art. 9 care & prompt rerouting."
  },
  {
    id: "BLT-AMS-20261126-01",
    airport: "AMS",
    date: "2026-11-26",
    source: "LVNL Schiphol Ops Log",
    category: "normal_operations",
    severity: "clear",
    weatherSummary: "Wind 260/14kt, scattered 2200ft, standard runway configuration.",
    atcSummary: "No LVNL weather or ATC flow restrictions recorded.",
    extraordinaryDefenseSupported: false,
    legalNote: "Normal Schiphol ops; delays are presumptively within carrier control."
  },
  {
    id: "BLT-ZRH-20261126-01",
    airport: "ZRH",
    date: "2026-11-26",
    source: "Skyguide / EUROCONTROL NOP",
    category: "normal_operations",
    severity: "clear",
    weatherSummary: "Crisp winter sun, wind 060/05kt, visibility >10km.",
    atcSummary: "Normal Skyguide arrival/departure rates; zero flow delays.",
    extraordinaryDefenseSupported: false,
    legalNote: "Clear operations at Zurich; carrier operational or technical delays do not qualify as extraordinary circumstances."
  }
];

export const COMPARABLE_REROUTES = {
  "FRA-ZRH": [
    { flightNo: "LH 1186", carrier: "LH", depOffsetHrs: 1.5, arrivalDeltaHrs: 1.5, seatsStatus: "available", note: "Same-day nonstop replacement; arrives within 2h EU261 Art. 7(2) <=1500km threshold (50% reduction applies if offered & accepted)." },
    { flightNo: "LX 1073", carrier: "LX", depOffsetHrs: 3.25, arrivalDeltaHrs: 3.25, seatsStatus: "available", note: "Arrives >2h late; full 100% EUR 250 band applies." }
  ],
  "JFK-ZRH": [
    { flightNo: "LX 17", carrier: "LX", depOffsetHrs: 3.2, arrivalDeltaHrs: 3.2, seatsStatus: "available", note: "Arrives <=4h after scheduled arrival on >3500km route -> EU261 Art. 7(2)(c) 50% reduction (EUR 300) if carrier offered this reroute." },
    { flightNo: "UA 134", carrier: "UA", depOffsetHrs: 5.5, arrivalDeltaHrs: 5.5, seatsStatus: "available", note: "Arrives >4h after scheduled arrival -> full EUR 600 applies (on EU/CH carrier)." }
  ],
  "IST-LHR": [
    { flightNo: "TK 1985", carrier: "TK", depOffsetHrs: 2.5, arrivalDeltaHrs: 2.5, seatsStatus: "available", note: "1500-3500km band: arrives <=3h late -> 50% reduction threshold (EUR 200) if rerouted; full EUR 400 if >3h." },
    { flightNo: "BA 677", carrier: "BA", depOffsetHrs: 4.75, arrivalDeltaHrs: 4.75, seatsStatus: "available", note: "Arrives >3h late -> full 100% EUR 400 / GBP 350 applies." }
  ],
  "LHR-JFK": [
    { flightNo: "BA 177", carrier: "BA", depOffsetHrs: 2.8, arrivalDeltaHrs: 2.8, seatsStatus: "available", note: ">3500km band: arrives <=4h late -> UK261 50% reduction (GBP 260) if rerouted." },
    { flightNo: "VS 45", carrier: "VS", depOffsetHrs: 5.2, arrivalDeltaHrs: 5.2, seatsStatus: "available", note: "Arrives >4h late -> full GBP 520 applies." }
  ],
  "CDG-BCN": [
    { flightNo: "AF 1448", carrier: "AF", depOffsetHrs: 1.75, arrivalDeltaHrs: 1.75, seatsStatus: "available", note: "<=1500km band: arrives <=2h late -> 50% reduction (EUR 125) if rerouted." },
    { flightNo: "VY 8005", carrier: "VY", depOffsetHrs: 4.0, arrivalDeltaHrs: 4.0, seatsStatus: "available", note: "Arrives >2h late -> full EUR 250 applies." }
  ],
  "IST-ZRH": [
    { flightNo: "TK 1909", carrier: "TK", depOffsetHrs: 3.5, arrivalDeltaHrs: 3.5, seatsStatus: "available", note: "1500-3500km band: arrives >3h late -> full EUR 400 under SHY-PASSENGER." },
    { flightNo: "LX 1805", carrier: "LX", depOffsetHrs: 5.0, arrivalDeltaHrs: 5.0, seatsStatus: "available", note: "Arrives >3h late -> full EUR 400 under EU261/CH & SHY-PASSENGER." }
  ],
  "LHR-ZRH": [
    { flightNo: "LX 325", carrier: "LX", depOffsetHrs: 1.8, arrivalDeltaHrs: 1.8, seatsStatus: "available", note: "<=1500km band: arrives <=2h late -> 50% reduction if rerouted." },
    { flightNo: "BA 716", carrier: "BA", depOffsetHrs: 3.6, arrivalDeltaHrs: 3.6, seatsStatus: "available", note: "Arrives >2h late -> full GBP 220 / EUR 250 applies." }
  ],
  "AMS-BCN": [
    { flightNo: "KL 1673", carrier: "KL", depOffsetHrs: 2.9, arrivalDeltaHrs: 2.9, seatsStatus: "available", note: "<=1500km band: arrives >2h late -> full EUR 250 applies." },
    { flightNo: "VY 8303", carrier: "VY", depOffsetHrs: 4.5, arrivalDeltaHrs: 4.5, seatsStatus: "available", note: "Arrives >2h late -> full EUR 250 applies." }
  ]
};

export const ENFORCEMENT_BODIES = {
  DE: {
    country: "DE",
    countryName: "Germany",
    regime: "EU261",
    bodyName: "Luftfahrt-Bundesamt (LBA) & Schlichtungsstelle Reise & Verkehr (söp)",
    portalUrl: "https://www.lba.de/EN/AirPassengersRights/",
    adrUrl: "https://www.schlichtung-reise-und-verkehr.de/en/",
    limitationYears: 3,
    limitationNote: "3 years from the end of the calendar year of the disrupted flight (BGB §195/199).",
    freeAdr: true
  },
  CH: {
    country: "CH",
    countryName: "Switzerland",
    regime: "EU261 (CH-EU Air Transport Agreement)",
    bodyName: "Federal Office of Civil Aviation (FOCA / BAZL)",
    portalUrl: "https://www.bazl.admin.ch/bazl/en/home/passengers/air-passenger-rights.html",
    adrUrl: "https://www.bazl.admin.ch/bazl/en/home/passengers/air-passenger-rights.html",
    limitationYears: 2,
    limitationNote: "2 years statutory claim period under Swiss aviation enforcement guidance.",
    freeAdr: true
  },
  GB: {
    country: "GB",
    countryName: "United Kingdom",
    regime: "UK261 (SI 2019/278)",
    bodyName: "UK Civil Aviation Authority (CAA) — AviationADR / CEDR",
    portalUrl: "https://www.caa.co.uk/passengers-and-public/resolving-travel-problems/",
    adrUrl: "https://www.cedr.com/consumer/aviation/",
    limitationYears: 6,
    limitationNote: "6 years in England, Wales & Northern Ireland (5 years in Scotland).",
    freeAdr: true
  },
  FR: {
    country: "FR",
    countryName: "France",
    regime: "EU261",
    bodyName: "Direction générale de l aviation civile (DGAC) & Médiateur Tourisme et Voyage (MTV)",
    portalUrl: "https://www.ecologie.gouv.fr/en/air-passenger-rights",
    adrUrl: "https://www.mtv.travel/",
    limitationYears: 5,
    limitationNote: "5 years under French Civil Code Art. 2224.",
    freeAdr: true
  },
  NL: {
    country: "NL",
    countryName: "Netherlands",
    regime: "EU261",
    bodyName: "Human Environment and Transport Inspectorate (ILT)",
    portalUrl: "https://english.ilent.nl/themes/air-passenger-rights",
    adrUrl: "https://english.ilent.nl/themes/air-passenger-rights",
    limitationYears: 2,
    limitationNote: "2 years under Dutch Civil Code (BW Art. 8:1835).",
    freeAdr: true
  },
  ES: {
    country: "ES",
    countryName: "Spain",
    regime: "EU261",
    bodyName: "Agencia Estatal de Seguridad Aérea (AESA — Binding ADR)",
    portalUrl: "https://www.seguridadaerea.gob.es/en/ambitos/derechos-de-los-pasajeros",
    adrUrl: "https://www.seguridadaerea.gob.es/en/ambitos/derechos-de-los-pasajeros",
    limitationYears: 5,
    limitationNote: "5 years; AESA decisions are binding on airlines since 2023.",
    freeAdr: true
  },
  IT: {
    country: "IT",
    countryName: "Italy",
    regime: "EU261",
    bodyName: "Ente Nazionale per l Aviazione Civile (ENAC) & ART ConciliaWeb",
    portalUrl: "https://www.enac.gov.it/en/passengers/passengers-rights",
    adrUrl: "https://www.autorita-trasporti.it/conciliaweb/",
    limitationYears: 2,
    limitationNote: "2 years; ART ConciliaWeb mandatory pre-litigation mediation is free online.",
    freeAdr: true
  },
  TR: {
    country: "TR",
    countryName: "Turkey",
    regime: "SHY-PASSENGER (SHY-YOLCU)",
    bodyName: "Directorate General of Civil Aviation (SHGM / DGCA Turkey)",
    portalUrl: "https://web.shgm.gov.tr/en/yolcu-haklari",
    adrUrl: "https://yh.shgm.gov.tr/",
    limitationYears: 2,
    limitationNote: "Submit to carrier first; escalate online via SHGM Passenger Rights Portal (yh.shgm.gov.tr).",
    freeAdr: true
  },
  US: {
    country: "US",
    countryName: "United States",
    regime: "US DOT 14 CFR Parts 250 & 259",
    bodyName: "U.S. Department of Transportation — Office of Aviation Consumer Protection (OACP)",
    portalUrl: "https://www.transportation.gov/airconsumer/file-consumer-complaint",
    adrUrl: "https://www.transportation.gov/airconsumer/airline-customer-service-dashboard",
    limitationYears: 2,
    limitationNote: "Automatic cash refunds due within 7 business days (credit card) or 20 calendar days (other).",
    freeAdr: true
  }
};
