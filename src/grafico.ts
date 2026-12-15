// grafico.ts — mapa métrico do soneto demo em SVG, gerado pelo
// próprio código (determinístico byte a byte). Cada verso é uma
// régua de sílabas poéticas; a cor e a letra marcam a família de
// rima; os pontos sob a régua marcam as sinalefas.

import { analisarPoema } from "./poesia.ts";
import { SONETO_DEMO } from "./demo.ts";

const CORES: Record<string, string> = {
  A: "#8a3324", B: "#b8860b", C: "#2e5e4e", D: "#274156",
  E: "#6b3a6e", F: "#96522b", G: "#3a6ea5", H: "#7a7a2e",
};

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function gerarGrafico(): string {
  const analise = analisarPoema(SONETO_DEMO);
  const largura = 860;
  const margem = 56;
  const alturaLinha = 34;
  const topo = 84;
  const altura = topo + analise.versos.length * alturaLinha + 56;
  const escala = (largura - margem - 210) / 12; // régua até 12 sílabas
  const partes: string[] = [];
  partes.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}">`);
  partes.push(`<rect width="${largura}" height="${altura}" fill="#f7efdc"/>`);
  partes.push(`<text x="${margem}" y="38" font-family="Georgia, serif" font-size="24" fill="#3b2a1a">ARA 825 · Poesia — mapa métrico do soneto demo</text>`);
  partes.push(`<text x="${margem}" y="62" font-family="Georgia, serif" font-size="14" fill="#6b5636">14 decassílabos · esquema ${analise.esquema} · régua = sílabas poéticas · pontos = sinalefas</text>`);
  analise.versos.forEach((v, i) => {
    const y = topo + i * alturaLinha;
    const letra = analise.esquema[i];
    const cor = CORES[letra] ?? "#555555";
    partes.push(`<text x="${margem - 10}" y="${y + 15}" text-anchor="end" font-family="Georgia, serif" font-size="13" fill="#3b2a1a">${i + 1}</text>`);
    for (let s = 0; s < v.silabasPoeticas; s++) {
      const x = margem + s * escala;
      partes.push(`<rect x="${x.toFixed(1)}" y="${y}" width="${(escala - 3).toFixed(1)}" height="16" rx="2" fill="${cor}" opacity="${s === v.silabasPoeticas - 1 ? "1" : "0.55"}"/>`);
    }
    for (let s = 0; s < v.sinalefas; s++) {
      partes.push(`<circle cx="${(margem + s * escala + escala / 2).toFixed(1)}" cy="${y + 24}" r="2.6" fill="#8a3324"/>`);
    }
    const xTexto = margem + 12 * escala + 14;
    partes.push(`<text x="${xTexto}" y="${y + 14}" font-family="Georgia, serif" font-size="14" fill="${cor}">${letra} · -${esc(v.terminacao)}</text>`);
  });
  partes.push(`<text x="${margem}" y="${altura - 20}" font-family="Georgia, serif" font-size="13" fill="#6b5636">Gerado por ./bin/ara825 grafico — escansão aproximada com sinalefa simples, 100% local.</text>`);
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}
