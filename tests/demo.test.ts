// demo.test.ts — demo determinística e gráfico byte a byte estável.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { executarDemo, relatorioDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("demo: valores fixos do soneto, haikai, rimas e oficina", () => {
  const d = executarDemo();
  assert.equal(d.soneto.valido, true);
  assert.equal(d.soneto.esquema, "ABBACDDCEFGEHH");
  assert.deepEqual(d.soneto.silabas, Array(14).fill(10));
  assert.equal(d.haikai.valido, true);
  assert.deepEqual(d.haikai.silabas, [5, 7, 5]);
  assert.equal(d.rimasCoracao.rimas.length, 7);
  assert.equal(d.oficinaVela.length, 4);
});

test("demo é idêntica entre execuções", () => {
  assert.equal(relatorioDemo(), relatorioDemo());
  assert.ok(relatorioDemo().includes("ABBACDDCEFGEHH"));
});

test("grafico.svg gerado confere com assets/grafico.svg", () => {
  const esperado = readFileSync(new URL("../assets/grafico.svg", import.meta.url), "utf-8");
  assert.equal(gerarGrafico(), esperado);
  assert.equal(gerarGrafico(), gerarGrafico());
});
