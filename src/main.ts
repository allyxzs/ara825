// main.ts — CLI do ARA 825 Poesia.
//
//   bin/ara825 demo [--json]           demonstração determinística
//   bin/ara825 escandir [arquivo|-]    escansão + esquema de rimas
//   bin/ara825 forma <forma> [arquivo] valida soneto/haikai/quadra/terceto
//   bin/ara825 rimas <palavra>         banco de rimas por terminação
//   bin/ara825 oficina [semente]       exercícios determinísticos
//   bin/ara825 grafico [arquivo]       mapa métrico SVG do soneto demo
//   bin/ara825 serve [--porta 8250]    escrivaninha web local

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { analisarPoema, buscarRimas, exerciciosOficina, validarForma, ErroPoesia, FORMAS } from "./poesia.ts";
import { relatorioDemo, executarDemo, SONETO_DEMO } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

export const VERSAO = "1.0.0";

const AJUDA = `ARA 825 · Poesia ${VERSAO}
Versos, formas fixas e oficina poética.

Escansão aproximada em português (sílabas poéticas com sinalefa
simples), rimas pela terminação tônica, validador de formas fixas,
banco de rimas e exercícios de oficina — TypeScript no Node 22+,
zero dependências, tudo local.

Uso:
  ./bin/ara825 demo                 demonstração (soneto + haikai + rimas + oficina)
  ./bin/ara825 demo --json          a mesma demo em JSON
  ./bin/ara825 escandir poema.txt   escansão e esquema de rimas do arquivo
  ./bin/ara825 escandir -           lê o poema da entrada padrão
  ./bin/ara825 escandir             escande o soneto demo
  ./bin/ara825 forma soneto poema.txt
  ./bin/ara825 forma haikai         valida o haikai demo
  ./bin/ara825 rimas coração        rimas do banco para a palavra
  ./bin/ara825 oficina vela         exercícios da palavra-semente
  ./bin/ara825 grafico              imprime assets/grafico.svg
  ./bin/ara825 grafico arq.svg      grava o mapa métrico em arq.svg
  ./bin/ara825 serve                escrivaninha em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara825 help                 esta ajuda

Formas fixas: ${Object.keys(FORMAS).join(", ")}.
Nada sai desta máquina: sem nuvem, sem CDN, sem telemetria.
`;

function lerTexto(args: string[], padrao: string): string {
  const arquivo = args.find((a) => !a.startsWith("--"));
  if (!arquivo) return padrao;
  if (arquivo === "-") return readFileSync(0, "utf-8");
  return readFileSync(arquivo, "utf-8");
}

export function executar(argv: string[]): number {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "-h":
      case "--help":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "-V":
        console.log(`ara825 ${VERSAO}`);
        return 0;
      case "demo":
        if (args.includes("--json")) console.log(JSON.stringify(executarDemo(), null, 2));
        else process.stdout.write(relatorioDemo());
        return 0;
      case "escandir": {
        const analise = analisarPoema(lerTexto(args, SONETO_DEMO));
        analise.versos.forEach((v, i) => {
          console.log(
            `${String(i + 1).padStart(2)} ${analise.esquema[i]} · ${v.silabasPoeticas} sílabas (${v.nomeMetrica}) · -${v.terminacao} · ${v.verso}`,
          );
        });
        console.log(`esquema ${analise.esquema} · métrica dominante ${analise.metricaDominante}` +
          (analise.versosSoltos.length ? ` · versos soltos: ${analise.versosSoltos.join(", ")}` : ""));
        return 0;
      }
      case "forma": {
        const forma = args[0];
        if (!forma) throw new ErroPoesia(`informe a forma: ${Object.keys(FORMAS).join(", ")}`);
        const resto = args.slice(1);
        const padrao = forma.toLowerCase() === "haikai"
          ? "a lua sobre o mar\no vento frio na janela\nnoite sem estrela"
          : SONETO_DEMO;
        const resultado = validarForma(lerTexto(resto, padrao), forma);
        console.log(`${resultado.forma}: ${resultado.valida ? "VÁLIDA" : "inválida"} · esquema ${resultado.analise.esquema} · sílabas ${resultado.analise.versos.map((v) => v.silabasPoeticas).join("-")}`);
        for (const p of resultado.problemas) console.log(`  · ${p}`);
        return resultado.valida ? 0 : 1;
      }
      case "rimas": {
        if (!args[0]) throw new ErroPoesia("informe uma palavra: ./bin/ara825 rimas coração");
        const r = buscarRimas(args[0]);
        console.log(`rimas para "${r.palavra}" (terminação -${r.terminacao}): ${r.rimas.join(", ") || "nenhuma no banco"}`);
        if (r.aproximadas.length) console.log(`vizinhas: ${r.aproximadas.join(", ")}`);
        return 0;
      }
      case "oficina": {
        const semente = args[0] ?? "poesia";
        console.log(`Oficina poética — palavra-semente "${semente}":`);
        for (const e of exerciciosOficina(semente)) console.log(`  · [${e.tipo}] ${e.enunciado}`);
        return 0;
      }
      case "grafico": {
        const svg = gerarGrafico();
        if (args[0]) writeFileSync(args[0], svg);
        else process.stdout.write(svg);
        return 0;
      }
      case "serve": {
        const i = args.indexOf("--porta");
        const porta = i >= 0 ? Number(args[i + 1]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          throw new ErroPoesia(`porta inválida: ${args[i + 1]}`);
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n`);
        console.log(AJUDA);
        return 2;
    }
  } catch (erro) {
    console.error(`erro: ${erro instanceof Error ? erro.message : String(erro)}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = executar(process.argv.slice(2));
}
