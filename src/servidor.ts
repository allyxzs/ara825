// servidor.ts — HTTP local do ARA 825, só em 127.0.0.1:8250.
// GET / (escrivaninha), GET /api/health, GET /api/demo,
// POST /api/escandir, POST /api/forma, GET /api/rimas, GET /api/oficina.

import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { analisarPoema, buscarRimas, exerciciosOficina, validarForma, ErroPoesia } from "./poesia.ts";
import { executarDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA_PADRAO = 8250;
const LIMITE_CORPO = 128 * 1024;

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new ErroPoesia("corpo da requisição grande demais");
    pedacos.push(buffer);
  }
  const texto = Buffer.concat(pedacos).toString("utf-8");
  if (!texto.trim()) return {};
  try {
    const dados = JSON.parse(texto) as unknown;
    if (typeof dados !== "object" || dados === null) throw new Error("não-objeto");
    return dados as Record<string, unknown>;
  } catch {
    throw new ErroPoesia("JSON inválido no corpo da requisição");
  }
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const rota = url.pathname;
    try {
      if (req.method === "GET" && rota === "/") {
        const corpo = paginaHtml();
        res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
        res.end(corpo);
      } else if (req.method === "GET" && rota === "/api/health") {
        responderJson(res, 200, { ok: true, agente: "ARA 825 Poesia", porta: PORTA_PADRAO });
      } else if (req.method === "GET" && rota === "/api/demo") {
        responderJson(res, 200, executarDemo());
      } else if (req.method === "GET" && rota === "/api/rimas") {
        responderJson(res, 200, buscarRimas(url.searchParams.get("palavra") ?? ""));
      } else if (req.method === "GET" && rota === "/api/oficina") {
        const semente = url.searchParams.get("semente") ?? "poesia";
        responderJson(res, 200, { semente, exercicios: exerciciosOficina(semente) });
      } else if (req.method === "POST" && rota === "/api/escandir") {
        const corpo = await lerJson(req);
        responderJson(res, 200, analisarPoema(String(corpo.texto ?? "")));
      } else if (req.method === "POST" && rota === "/api/forma") {
        const corpo = await lerJson(req);
        responderJson(res, 200, validarForma(String(corpo.texto ?? ""), String(corpo.forma ?? "")));
      } else if (rota.startsWith("/api/")) {
        responderJson(res, 404, { ok: false, erro: `rota desconhecida: ${req.method} ${rota}` });
      } else {
        responderJson(res, 404, { ok: false, erro: "não encontrado" });
      }
    } catch (erro) {
      const mensagem = erro instanceof Error ? erro.message : String(erro);
      responderJson(res, erro instanceof ErroPoesia ? 400 : 500, { ok: false, erro: mensagem });
    }
  });
}

export function servir(porta = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 825 Poesia — escrivaninha em http://127.0.0.1:${porta}/ (Ctrl+C para apagar a vela)`);
  });
  return servidor;
}
