import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ActionRegistry } from "../public/runtime/actions.js";
import { AgentNetwork, validateNetwork } from "../public/runtime/kernel.js";
import { buildToolTable, dispatchToolCall, runAgent } from "../public/runtime/runner.js";
import { TraceBus } from "../public/runtime/trace.js";
import { StubDocument } from "./stub_document.mjs";
import { StubOption } from "./stub_option.mjs";
import { ScriptedModel } from "./scripted_model.mjs";

const NETWORK_NAME = "disruption_verifier";
const BASE = "https://disruption-ledger.bedir-ai.workers.dev";
const CALL_BUDGET = 16000;

globalThis.document = StubDocument.fromHtml(
  await readFile(new URL("../public/index.html", import.meta.url), "utf8"),
  `${BASE}/`
);
globalThis.Option = StubOption;

const { registerActions } = await import("../public/site-actions.js");
const { registerActions: registerBridgeActions } = await import("../public/bridge/bridge-actions.js");
const { AssistantMount } = await import("../public/site.js");
const { App } = await import("../public/js/app.js");

async function loadBundle() {
  const config = JSON.parse(await readFile(new URL(`../public/${NETWORK_NAME}.network.json`, import.meta.url), "utf8"));
  const manifest = JSON.parse(await readFile(new URL("../public/agent-manifest.json", import.meta.url), "utf8"));
  return { config, manifest, network: new AgentNetwork(config, NETWORK_NAME) };
}

async function buildRegistry() {
  const registry = new ActionRegistry();
  const scope = { base: BASE, network: NETWORK_NAME };
  await registerActions({ register: registry.register.bind(registry, scope) });
  return { registry, scope };
}

function makeCtx(loaded, registry, model, confirm) {
  return {
    network: loaded.network,
    manifest: loaded.manifest,
    actions: registry,
    baseOrigin: BASE,
    displayOrigin: new URL(BASE).host,
    trace: new TraceBus(),
    isTop: true,
    frontMan: loaded.network.findFrontMan(),
    history: [],
    llm: model,
    confirmWebsiteActions: confirm,
  };
}

test("Disruption Ledger network validates cleanly with zero demo mode and two agents", async () => {
  const { config, manifest, network } = await loadBundle();
  const v = validateNetwork(network);
  assert.deepEqual(v.errors, []);
  assert.equal(config.demo_mode, undefined);
  assert.equal(network.findFrontMan(), "disruption_clerk");
  assert.equal(config.tools.length, 2);
  assert.equal(manifest.llm_router.publisher_funded, true);
  assert.notEqual(manifest.llm_router.base_url, manifest.llm_router.byok_router);
});

test("Disruption Ledger page and bridge actions match manifest and enforce exact write callers", async () => {
  const { manifest } = await loadBundle();
  const { registry, scope } = await buildRegistry();
  const bridgeDefs = new Map();
  await registerBridgeActions({ register: (def) => bridgeDefs.set(def.name, def) });
  const pageNames = new Set(registry.catalog(scope).map((a) => a.name));

  for (const name of manifest.actions.agentTools) {
    assert.ok(pageNames.has(name) || bridgeDefs.has(name), `Missing registered action: ${name}`);
  }
  const sharedWrite = bridgeDefs.get("issue_evidence_stamp");
  assert.ok(sharedWrite, "Bridge must expose issue_evidence_stamp");
  assert.equal(sharedWrite.effect, "irreversible");
  assert.equal(sharedWrite.confirmsInWindow, true);
  assert.ok(!sharedWrite.callerOrigins.includes("*"), "Shared write must never allow '*'");
  assert.ok(sharedWrite.callerOrigins.includes("https://flightrights-desk.bedir-ai.workers.dev"));
});

test("Disruption Ledger front agent calls read tool within token budget and returns verified bulletins", async () => {
  const loaded = await loadBundle();
  const { registry } = await buildRegistry();
  const model = new ScriptedModel([
    { tool: "website_lookup_airport_disruptions", arguments: { airportCode: "FRA", date: "2026-11-24" } },
    { text: "FRA had clear operations on 2026-11-24 (BLT-FRA-20261124-02)." },
  ]);
  const ctx = makeCtx(loaded, registry, model, async () => true);
  const result = await runAgent(ctx, ctx.frontMan, "Check FRA on 2026-11-24", null, []);
  assert.equal(model.toolResults(1)[0].status, "succeeded");
  assert.match(result.text, /BLT-FRA-20261124-02/);
  const sent = model.calls[0];
  const totalChars = sent.messages[0].content.length + JSON.stringify(sent.tools).length;
  assert.ok(totalChars <= CALL_BUDGET, `Call budget exceeded: ${totalChars} > ${CALL_BUDGET}`);

  const neb = App.page.getEnforcementBody({ countryCode: "TR" });
  assert.equal(neb.ok, true);
  assert.match(neb.enforcement.bodyName, /SHGM/);
});

test("Disruption Ledger irreversible seal requires confirmation, rejects stale version, and succeeds when approved", async () => {
  const loaded = await loadBundle();
  const { registry } = await buildRegistry();
  const ctx = makeCtx(loaded, registry, new ScriptedModel([]), async () => false);
  const spec = loaded.network.getAgentSpec("disruption_clerk");
  const table = await buildToolTable(ctx, spec, [], null);
  const sealTool = table.toolByName.get("website_issue_local_evidence_stamp");
  assert.ok(sealTool);

  const before = App.page.getState();
  const staleCheck = App.page.checkLocalEvidenceStamp({
    origin: "FRA", destination: "ZRH", flightDate: "2026-11-24", flightNumber: "LH1186",
    bookingRef: "X7K9P2", email: "traveler@example.com", expectedVersion: before.version + 99,
  });
  assert.equal(staleCheck.ok, false);
  assert.equal(staleCheck.field, "expectedVersion");

  const declined = await dispatchToolCall(ctx, sealTool, {
    origin: "FRA", destination: "ZRH", flightDate: "2026-11-24", flightNumber: "LH1186",
    bookingRef: "X7K9P2", email: "traveler@example.com", expectedVersion: before.version,
  }, null, []);
  assert.equal(declined.status, "cancelled");
  assert.equal(App.page.getState().localStampCount, before.localStampCount);

  ctx.confirmWebsiteActions = async () => true;
  const approved = await dispatchToolCall(ctx, sealTool, {
    origin: "FRA", destination: "ZRH", flightDate: "2026-11-24", flightNumber: "LH1186",
    bookingRef: "X7K9P2", email: "traveler@example.com", expectedVersion: before.version,
  }, null, []);
  assert.equal(approved.status, "succeeded");
  assert.equal(approved.result.ok, true);
  assert.match(approved.result.reference, /^EVID-[A-F0-9]{6}$/);
  assert.equal(AssistantMount.DIALOGS.issue_local_evidence_stamp.confirm, "Issue evidence seal");
});
