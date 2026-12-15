// servidor.test.ts — API JSON em 127.0.0.1, porta efêmera.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";
import { HAIKAI_DEMO } from "../src/demo.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((resolve) => servidor.close(() => resolve()));
});

test("GET / serve a escrivaninha", async () => {
  const r = await fetch(`${base}/`);
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.ok(html.includes("ARA 825"));
  assert.ok(html.includes("Escandir"));
});

test("GET /api/health", async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200);
  const d = (await r.json()) as Record<string, unknown>;
  assert.equal(d.ok, true);
  assert.equal(d.porta, 8250);
});

test("POST /api/escandir e /api/forma com o haikai demo", async () => {
  const r1 = await fetch(`${base}/api/escandir`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ texto: HAIKAI_DEMO }),
  });
  assert.equal(r1.status, 200);
  const a = (await r1.json()) as { versos: { silabasPoeticas: number }[] };
  assert.deepEqual(a.versos.map((v) => v.silabasPoeticas), [5, 7, 5]);

  const r2 = await fetch(`${base}/api/forma`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ texto: HAIKAI_DEMO, forma: "haikai" }),
  });
  const f = (await r2.json()) as { valida: boolean };
  assert.equal(f.valida, true);
});

test("GET /api/rimas e erro 400/404", async () => {
  const r = await fetch(`${base}/api/rimas?palavra=${encodeURIComponent("coração")}`);
  const d = (await r.json()) as { rimas: string[] };
  assert.equal(d.rimas.length, 7);

  const vazio = await fetch(`${base}/api/escandir`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ texto: "" }),
  });
  assert.equal(vazio.status, 400);

  const nada = await fetch(`${base}/api/inexistente`);
  assert.equal(nada.status, 404);
});
