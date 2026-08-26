const { test } = require("node:test");
const assert = require("node:assert");
const { crearApp } = require("./index.js");

test("GET /health responde ok", async () => {
  const app = crearApp();
  const server = app.listen(0);
  const { port } = server.address();

  const res = await fetch(`http://localhost:${port}/health`);
  const body = await res.text();

  assert.strictEqual(res.status, 200);
  assert.strictEqual(body, "ok");

  server.close();
});
