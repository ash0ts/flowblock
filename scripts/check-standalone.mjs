// Run on stdin from the isolated standalone directory so resolution cannot
// fall back to packages from this checkout. Only synthetic traces go to loopback.
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { createRequire } from "node:module";

await import("pg");
const require = createRequire(import.meta.url);
const requests = [];
const receiver = createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  requests.push({
    path: req.url,
    project: req.headers.project_id,
    body: Buffer.concat(chunks),
  });
  res.writeHead(200, { "Content-Type": "application/x-protobuf" }).end();
});
receiver.listen(0, "127.0.0.1");
await once(receiver, "listening");
try {
  const url = `http://127.0.0.1:${receiver.address().port}`;
  process.env.WANDB_BASE_URL = url;
  process.env.WF_TRACE_SERVER_URL = url;
  process.env.WANDB_API_KEY = "local-fixture";

  for (const mode of ["esm", "cjs"]) {
    const weave = mode === "esm" ? await import("weave") : require("weave");
    const project = `test/${mode}`;
    await weave.init(project, { printCallLink: false });
    await weave.runIsolated(async () => {
      const conversation = weave.startConversation({
        agentName: "smoke-agent",
      });
      const turn = conversation.startTurn({ userMessage: "synthetic" });
      const llm = turn.startLLM({
        model: "smoke-model",
        providerName: "local",
      });
      llm.end();
      turn.end();
      conversation.end();
      await weave.flushOTel();
    });
    assert.equal(requests.length, 1);
    const { path, project: routed, body } = requests.pop();
    assert.equal(path, "/agents/otel/v1/traces");
    assert.equal(routed, project);
    assert.ok(body.includes("wandb.sdk.language"));
    assert.ok(body.includes("smoke-agent"));
    assert.ok(body.includes("smoke-model"));
  }
} finally {
  receiver.close();
}
