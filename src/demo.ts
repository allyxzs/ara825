// demo.ts — demonstração determinística e offline do ARA 825.
// Soneto de exemplo (14 decassílabos, ABBA CDDC EFE GHH), haikai
// 5-7-5 válido, banco de rimas de "coração" e oficina com a
// palavra-semente "vela". Valores fixos conferidos no README.

import { analisarPoema, buscarRimas, exerciciosOficina, validarForma } from "./poesia.ts";

export const SONETO_DEMO = [
  "A lua cheia acende o mar sereno e calmo",
  "e o vento sopra leve na janela",
  "só noite guarda a luz da estrela bela",
  "o coração escuta um tom de azul salmo",
  "rio corre manso entre as pedras da serra",
  "levando folhas secas pelo chão",
  "e canta só sempre a velha canção",
  "que mora ainda bem só nas heras da terra",
  "Quando a saudade aperta o peito meu",
  "eu busco no silêncio o meu destino",
  "e o tempo passa lento sobre nós",
  "deixando um rastro pálido no céu",
  "Assim a vida segue em paz serena",
  "feito um barco em mar de vela pequena",
].join("\n");

export const HAIKAI_DEMO = [
  "a lua sobre o mar",
  "o vento frio na janela",
  "noite sem estrela",
].join("\n");

export function executarDemo() {
  const soneto = validarForma(SONETO_DEMO, "soneto");
  const haikai = validarForma(HAIKAI_DEMO, "haikai");
  const rimas = buscarRimas("coração");
  const oficina = exerciciosOficina("vela");
  return {
    agente: "ARA 825 Poesia",
    soneto: {
      valido: soneto.valida,
      problemas: soneto.problemas,
      esquema: soneto.analise.esquema,
      silabas: soneto.analise.versos.map((v) => v.silabasPoeticas),
      sinalefas: soneto.analise.versos.reduce((s, v) => s + v.sinalefas, 0),
      versos: soneto.analise.versos.map((v) => ({
        verso: v.verso,
        silabasPoeticas: v.silabasPoeticas,
        terminacao: v.terminacao,
      })),
    },
    haikai: {
      valido: haikai.valida,
      silabas: haikai.analise.versos.map((v) => v.silabasPoeticas),
      esquema: haikai.analise.esquema,
    },
    rimasCoracao: rimas,
    oficinaVela: oficina,
  };
}

export function relatorioDemo(): string {
  const d = executarDemo();
  const linhas: string[] = [];
  linhas.push("ARA 825 · Poesia — demonstração determinística (offline)");
  linhas.push("");
  linhas.push(`Soneto de exemplo: ${d.soneto.valido ? "VÁLIDO" : "inválido"} · esquema ${d.soneto.esquema}`);
  linhas.push(`  sílabas poéticas por verso: ${d.soneto.silabas.join("-")}`);
  linhas.push(`  sinalefas no total: ${d.soneto.sinalefas}`);
  for (const [i, v] of d.soneto.versos.entries()) {
    linhas.push(`  ${String(i + 1).padStart(2)} · ${v.silabasPoeticas} sílabas · -${v.terminacao} · ${v.verso}`);
  }
  linhas.push("");
  linhas.push(`Haikai de exemplo: ${d.haikai.valido ? "VÁLIDO" : "inválido"} · ${d.haikai.silabas.join("-")} · esquema ${d.haikai.esquema}`);
  linhas.push("");
  linhas.push(`Rimas para "coração" (terminação -${d.rimasCoracao.terminacao}): ${d.rimasCoracao.rimas.join(", ")}`);
  linhas.push("");
  linhas.push('Oficina poética (palavra-semente "vela"):');
  for (const e of d.oficinaVela) linhas.push(`  · [${e.tipo}] ${e.enunciado}`);
  return linhas.join("\n") + "\n";
}

export { analisarPoema };
