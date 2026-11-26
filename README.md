# Disruption Ledger — Independent Aviation Ops & Evidence Peer (Origin B)

- **Live HTTPS Origin:** https://disruption-ledger.bedir-ai.workers.dev/
- **Portable Agent Network URL:** https://disruption-ledger.bedir-ai.workers.dev/disruption_verifier
- **Agent Manifest:** https://disruption-ledger.bedir-ai.workers.dev/agent-manifest.json
- **Read-Only MCP Endpoint:** https://disruption-ledger.bedir-ai.workers.dev/mcp
- **A2A Agent Card:** https://disruption-ledger.bedir-ai.workers.dev/.well-known/agent-card.json

Independent Open Agentic Web peer providing airport ATC/weather operational bulletins, comparable nonstop reroute arrival deltas (EU261 Art. 7(2)), official National Enforcement Body (NEB/ADR) portals, and zero-PII cross-origin SHA-256 evidence sealing (`bridge/evidence-window.js`) for [FlightRights Desk](https://flightrights-desk.bedir-ai.workers.dev/) and any other Open Agentic Web caller.

```bash
node ../ref-agentic-web/skills/agentify-website/scripts/build_network.mjs \
  public/disruption_verifier.hocon --manifest public/agent-manifest.json --check
node --test "tests/*.test.mjs"
```
