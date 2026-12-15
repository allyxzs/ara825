// poesia.test.ts — núcleo: escansão, rimas, formas, banco, oficina.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analisarPoema, buscarRimas, escandirVerso, exerciciosOficina,
  terminacaoTonica, validarForma, ErroPoesia,
} from "../src/poesia.ts";
import { SONETO_DEMO, HAIKAI_DEMO } from "../src/demo.ts";

test("escansão conta até a última tônica", () => {
  const e = escandirVerso("a lua sobre o mar");
  assert.equal(e.silabasPoeticas, 5);
  assert.equal(e.nomeMetrica, "redondilha menor (5)");
});

test("sinalefa funde vogais de fronteira", () => {
  const e = escandirVerso("A lua cheia acende o mar sereno e calmo");
  assert.equal(e.sinalefas, 3);
  assert.equal(e.silabasPoeticas, 10);
});

test("hiato com í acentuado quebra o ditongo", () => {
  const e = escandirVerso("a saída");
  assert.equal(e.silabasGramaticais, 4); // a + sa-í-da
});

test("terminação tônica normaliza acento e z final", () => {
  assert.equal(terminacaoTonica("coração"), "ao");
  assert.equal(terminacaoTonica("janela"), "ela");
  assert.equal(terminacaoTonica("voz"), "os");
  assert.equal(terminacaoTonica("nós"), "os");
});

test("soneto demo: 14 decassílabos, esquema ABBACDDCEFGEHH", () => {
  const a = analisarPoema(SONETO_DEMO);
  assert.equal(a.versos.length, 14);
  assert.deepEqual(a.versos.map((v) => v.silabasPoeticas), Array(14).fill(10));
  assert.equal(a.esquema, "ABBACDDCEFGEHH");
  assert.equal(a.metricaDominante, 10);
  assert.deepEqual(a.versosSoltos, [9, 10, 11, 12].filter((n) => n === 10 || n === 11));
});

test("validador aprova soneto e haikai demo", () => {
  assert.equal(validarForma(SONETO_DEMO, "soneto").valida, true);
  const h = validarForma(HAIKAI_DEMO, "haikai");
  assert.equal(h.valida, true);
  assert.deepEqual(h.analise.versos.map((v) => v.silabasPoeticas), [5, 7, 5]);
});

test("validador aponta verso fora da métrica", () => {
  const r = validarForma("lua\nvento frio na janela\nnoite sem estrela", "haikai");
  assert.equal(r.valida, false);
  assert.ok(r.problemas.some((p) => p.includes("verso 1")));
});

test("forma desconhecida e poema vazio lançam ErroPoesia", () => {
  assert.throws(() => validarForma(HAIKAI_DEMO, "ode"), ErroPoesia);
  assert.throws(() => analisarPoema("  \n "), ErroPoesia);
});

test("banco de rimas de coração tem 7 rimas exatas em -ão", () => {
  const r = buscarRimas("coração");
  assert.equal(r.terminacao, "ao");
  assert.deepEqual(r.rimas, ["canção", "mão", "chão", "verão", "razão", "ilusão", "solidão"]);
});

test("oficina é determinística pela palavra-semente", () => {
  const a = exerciciosOficina("vela");
  const b = exerciciosOficina("vela");
  assert.deepEqual(a, b);
  assert.equal(a.length, 4);
  assert.notDeepEqual(exerciciosOficina("mar"), a);
});
