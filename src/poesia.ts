// poesia.ts — núcleo do ARA 825 Poesia.
//
// Escansão aproximada de versos em português, detecção de rimas pela
// terminação tônica, esquema de rimas, validador de formas fixas,
// banco de rimas por sufixo e oficina de exercícios determinísticos.
// Tudo local, só stdlib, zero dependências.
//
// Regras da escansão (aproximação honesta, documentada):
//  1. Cada grupo vocálico de uma palavra conta como uma sílaba;
//     ditongos/tritongos ficam no mesmo grupo. Vogal acentuada í/ú
//     quebra o grupo (hiato: "sa-í-da").
//  2. Sinalefa simples: palavra terminada em som vocálico seguida de
//     palavra começada por vogal (ou h+vogal) funde as duas sílabas
//     de fronteira em uma só.
//  3. A contagem poética vai até a última sílaba tônica do verso;
//     sílabas átonas depois dela não contam.
//  4. A tônica da última palavra: acento gráfico manda; sem acento,
//     terminações a/e/o(+s), am, em, ens são paroxítonas (penúltima);
//     i/u e demais consoantes são oxítonas (última).

export class ErroPoesia extends Error {}

const VOGAIS = "aeiouáéíóúâêôãõàèìòùäëïöü";
const ACENTUADAS = "áéíóúâêôãõàèìòù";
const HIATO = "íú"; // í/ú acentuados quebram ditongo

function normalizarPalavra(p: string): string {
  return p.toLowerCase().replace(/[^a-záéíóúâêôãõàèìòùäëïöüç-]/g, "");
}

export function palavrasDoVerso(verso: string): string[] {
  return verso
    .split(/\s+/)
    .map(normalizarPalavra)
    .filter((p) => p.length > 0);
}

/** Grupos vocálicos de uma palavra: [{inicio, fim, texto}] em índices. */
export function gruposVocalicos(palavra: string): { inicio: number; fim: number; texto: string }[] {
  const grupos: { inicio: number; fim: number; texto: string }[] = [];
  let i = 0;
  while (i < palavra.length) {
    if (!VOGAIS.includes(palavra[i])) {
      i++;
      continue;
    }
    let j = i + 1;
    while (j < palavra.length && VOGAIS.includes(palavra[j])) {
      // hiato: í/ú acentuado depois de vogal começa grupo novo,
      // e vogal depois de í/ú também.
      if (HIATO.includes(palavra[j]) || HIATO.includes(palavra[j - 1])) break;
      j++;
    }
    grupos.push({ inicio: i, fim: j, texto: palavra.slice(i, j) });
    i = j;
  }
  return grupos;
}

/** Índice (0-based) do grupo vocálico tônico da palavra. */
export function indiceTonica(palavra: string): number {
  const grupos = gruposVocalicos(palavra);
  if (grupos.length === 0) return -1;
  for (let g = 0; g < grupos.length; g++) {
    if ([...grupos[g].texto].some((c) => ACENTUADAS.includes(c))) return g;
  }
  if (grupos.length === 1) return 0;
  const fim = palavra.replace(/s$/, "");
  if (/(a|e|o|am|em|ens)$/.test(fim)) return grupos.length - 2; // paroxítona
  return grupos.length - 1; // oxítona
}

function terminaEmVogal(palavra: string): boolean {
  const p = palavra.replace(/s$/, "");
  return p.length > 0 && VOGAIS.includes(p[p.length - 1]);
}

function comecaEmVogal(palavra: string): boolean {
  if (!palavra) return false;
  if (VOGAIS.includes(palavra[0])) return true;
  return palavra[0] === "h" && palavra.length > 1 && VOGAIS.includes(palavra[1]);
}

export interface Escansao {
  verso: string;
  silabasPoeticas: number;
  silabasGramaticais: number;
  sinalefas: number;
  ultimaPalavra: string;
  terminacao: string; // da vogal tônica ao fim, sem acentos
  nomeMetrica: string;
}

const NOMES_METRICA: Record<number, string> = {
  1: "monossílabo",
  2: "dissílabo",
  3: "trissílabo",
  4: "tetrassílabo",
  5: "redondilha menor (5)",
  6: "hexassílabo",
  7: "redondilha maior (7)",
  8: "octossílabo",
  9: "eneassílabo",
  10: "decassílabo",
  12: "alexandrino (12)",
};

export function nomeMetrica(n: number): string {
  return NOMES_METRICA[n] ?? `${n} sílabas`;
}

function semAcentos(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** Terminação tônica: da vogal tônica da última palavra até o fim. */
export function terminacaoTonica(palavraBruta: string): string {
  const palavra = normalizarPalavra(palavraBruta);
  const grupos = gruposVocalicos(palavra);
  if (grupos.length === 0) return semAcentos(palavra);
  const tonica = grupos[indiceTonica(palavra)];
  // dentro do grupo, a tônica é a vogal acentuada ou a mais aberta
  let pos = tonica.inicio;
  for (let i = tonica.inicio; i < tonica.fim; i++) {
    if (ACENTUADAS.includes(palavra[i])) pos = i;
  }
  if (![...palavra.slice(tonica.inicio, tonica.fim)].some((c) => ACENTUADAS.includes(c))) {
    const abertas = "aeo";
    for (let i = tonica.inicio; i < tonica.fim; i++) {
      if (abertas.includes(palavra[i])) pos = i;
    }
  }
  return semAcentos(palavra.slice(pos)).replace(/z$/, "s"); // voz/nós rimam
}

export function escandirVerso(verso: string): Escansao {
  const palavras = palavrasDoVerso(verso);
  if (palavras.length === 0) throw new ErroPoesia("verso vazio");
  let gramaticais = 0;
  for (const p of palavras) gramaticais += Math.max(1, gruposVocalicos(p).length);
  let sinalefas = 0;
  for (let i = 0; i + 1 < palavras.length; i++) {
    if (terminaEmVogal(palavras[i]) && comecaEmVogal(palavras[i + 1])) sinalefas++;
  }
  const ultima = palavras[palavras.length - 1];
  const gruposUltima = gruposVocalicos(ultima);
  const posTonicas =
    gruposUltima.length === 0 ? 0 : gruposUltima.length - 1 - indiceTonica(ultima);
  const poeticas = Math.max(1, gramaticais - sinalefas - posTonicas);
  return {
    verso: verso.trim(),
    silabasPoeticas: poeticas,
    silabasGramaticais: gramaticais,
    sinalefas,
    ultimaPalavra: ultima,
    terminacao: terminacaoTonica(ultima),
    nomeMetrica: nomeMetrica(poeticas),
  };
}

export interface AnalisePoema {
  versos: Escansao[];
  esquema: string; // ex.: "ABAB"
  rimas: { letra: string; terminacao: string; versos: number[] }[];
  metricaDominante: number;
  versosSoltos: number[]; // índices 1-based sem par de rima
}

export function analisarPoema(texto: string): AnalisePoema {
  const linhas = texto.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
  if (linhas.length === 0) throw new ErroPoesia("poema vazio");
  const versos = linhas.map(escandirVerso);
  const letras = new Map<string, string>();
  const esquema: string[] = [];
  for (const v of versos) {
    if (!letras.has(v.terminacao)) {
      letras.set(v.terminacao, String.fromCharCode(65 + letras.size));
    }
    esquema.push(letras.get(v.terminacao)!);
  }
  const rimas = [...letras.entries()].map(([terminacao, letra]) => ({
    letra,
    terminacao,
    versos: versos.map((v, i) => (v.terminacao === terminacao ? i + 1 : 0)).filter((n) => n > 0),
  }));
  const contagem = new Map<number, number>();
  for (const v of versos) contagem.set(v.silabasPoeticas, (contagem.get(v.silabasPoeticas) ?? 0) + 1);
  const metricaDominante = [...contagem.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
  const versosSoltos = rimas.filter((r) => r.versos.length === 1).map((r) => r.versos[0]);
  return { versos, esquema: esquema.join(""), rimas, metricaDominante, versosSoltos };
}

// ---------------------------------------------------------------- formas

export interface ResultadoForma {
  forma: string;
  valida: boolean;
  problemas: string[];
  analise: AnalisePoema;
}

export const FORMAS: Record<string, { nome: string; versos: number; metrica: number[] }> = {
  soneto: { nome: "Soneto", versos: 14, metrica: Array(14).fill(10) },
  haikai: { nome: "Haikai", versos: 3, metrica: [5, 7, 5] },
  quadra: { nome: "Quadra (redondilha maior)", versos: 4, metrica: [7, 7, 7, 7] },
  terceto: { nome: "Terceto (decassílabos)", versos: 3, metrica: [10, 10, 10] },
};

export function validarForma(texto: string, forma: string): ResultadoForma {
  const def = FORMAS[forma.toLowerCase()];
  if (!def) throw new ErroPoesia(`forma desconhecida: ${forma} (use ${Object.keys(FORMAS).join(", ")})`);
  const analise = analisarPoema(texto);
  const problemas: string[] = [];
  if (analise.versos.length !== def.versos) {
    problemas.push(`${def.nome} pede ${def.versos} versos; o texto tem ${analise.versos.length}`);
  }
  analise.versos.forEach((v, i) => {
    const esperado = def.metrica[i];
    if (esperado !== undefined && v.silabasPoeticas !== esperado) {
      problemas.push(`verso ${i + 1}: ${v.silabasPoeticas} sílabas poéticas, esperado ${esperado}`);
    }
  });
  if (forma.toLowerCase() === "soneto" && analise.versos.length === 14) {
    const q1 = analise.esquema.slice(0, 4);
    const q2 = analise.esquema.slice(4, 8);
    const padrao = (q: string) => {
      const mapa = new Map<string, string>();
      return [...q].map((c) => {
        if (!mapa.has(c)) mapa.set(c, String.fromCharCode(65 + mapa.size));
        return mapa.get(c);
      }).join("");
    };
    if (!["ABBA", "ABAB"].includes(padrao(q1)) || !["ABBA", "ABAB"].includes(padrao(q2))) {
      problemas.push(`esquema dos quartetos ${q1} ${q2} fora dos clássicos ABBA/ABAB em cada quarteto`);
    }
  }
  return { forma: def.nome, valida: problemas.length === 0, problemas, analise };
}

// ---------------------------------------------------------- banco de rimas

export const BANCO_RIMAS: string[] = [
  "amor", "flor", "dor", "cor", "calor", "valor", "senhor", "tambor",
  "coração", "canção", "mão", "chão", "verão", "razão", "ilusão", "solidão",
  "lua", "rua", "nua", "crua", "tua", "sua",
  "mar", "lugar", "olhar", "cantar", "sonhar", "chegar", "ficar", "passar",
  "vento", "tempo", "momento", "pensamento", "sentimento", "lamento",
  "vida", "ferida", "partida", "querida", "perdida", "saída",
  "noite", "açoite", "pernoite",
  "estrela", "bela", "janela", "vela", "capela", "amarela",
  "saudade", "verdade", "cidade", "idade", "vontade", "liberdade",
  "rio", "frio", "vazio", "desafio", "navio", "arrepio",
  "céu", "véu", "chapéu", "troféu",
  "luz", "cruz", "seduz", "conduz", "traduz",
  "paz", "rapaz", "capaz", "audaz", "jamais",
  "fim", "jardim", "assim", "marfim", "cetim",
  "azul", "sul", "tulipa",
  "canto", "pranto", "encanto", "manto", "santo", "tanto",
  "terra", "serra", "guerra", "espera",
  "olhos", "joelhos", "sonhos", "medonhos",
  "pedra", "heras", "primavera", "esfera",
  "água", "mágoa", "frágua",
  "silêncio", "começo", "preço", "endereço",
  "destino", "menino", "caminho", "carinho", "sozinho", "vizinho",
  "aurora", "agora", "embora", "demora", "senhora",
  "brisa", "camisa", "pesquisa", "divisa",
  "inverno", "eterno", "governo", "interno",
  "papel", "mel", "fiel", "cruel", "anel",
  "beijo", "desejo", "anseio", "receio", "meio", "veio",
  "alma", "calma", "palma", "salma",
  "fonte", "ponte", "monte", "horizonte", "defronte",
];

export interface ResultadoRimas {
  palavra: string;
  terminacao: string;
  rimas: string[]; // mesma terminação tônica
  aproximadas: string[]; // mesma vogal tônica final, terminação vizinha
}

export function buscarRimas(palavraBruta: string): ResultadoRimas {
  const palavra = normalizarPalavra(palavraBruta);
  if (!palavra) throw new ErroPoesia("informe uma palavra");
  const terminacao = terminacaoTonica(palavra);
  const rimas: string[] = [];
  const aproximadas: string[] = [];
  for (const candidata of BANCO_RIMAS) {
    if (normalizarPalavra(candidata) === palavra) continue;
    const t = terminacaoTonica(candidata);
    if (t === terminacao) rimas.push(candidata);
    else if (t[0] === terminacao[0] && t.slice(-1) === terminacao.slice(-1)) {
      aproximadas.push(candidata);
    }
  }
  return { palavra, terminacao, rimas, aproximadas: aproximadas.slice(0, 8) };
}

// ---------------------------------------------------------------- oficina

// PRNG determinístico (mulberry32) semeado pela palavra-semente:
// o mesmo exercício sai igual em qualquer máquina, offline.
function semear(texto: string): () => number {
  let h = 2166136261;
  for (const c of texto) {
    h ^= c.codePointAt(0)!;
    h = Math.imul(h, 16777619);
  }
  let estado = h >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TEMAS = [
  "o rio depois da chuva", "uma janela acesa às três da manhã",
  "o cheiro do café da avó", "um trem que não para na estação",
  "a última página do caderno", "o vento nas roupas do varal",
  "uma carta nunca enviada", "o farol visto da praia vazia",
  "o sino da capela ao meio-dia", "pegadas na areia molhada",
];

export interface Exercicio {
  tipo: string;
  enunciado: string;
  palavrasSemente: string[];
}

export function exerciciosOficina(semente: string, quantidade = 4): Exercicio[] {
  const rnd = semear(semente.toLowerCase().trim() || "poesia");
  const sortear = <T,>(lista: T[]): T => lista[Math.floor(rnd() * lista.length)];
  const palavra = () => sortear(BANCO_RIMAS);
  const exercicios: Exercicio[] = [];
  const modelos: (() => Exercicio)[] = [
    () => {
      const a = palavra(); const b = palavra();
      return {
        tipo: "quadra de rimas cruzadas",
        enunciado: `Escreva uma quadra em redondilha maior (7 sílabas) com esquema ABAB, rimando o verso 1 com "${a}" e o verso 2 com "${b}".`,
        palavrasSemente: [a, b],
      };
    },
    () => {
      const a = palavra();
      return {
        tipo: "haikai de estação",
        enunciado: `Componha um haikai 5-7-5 sobre ${sortear(TEMAS)}, terminando o verso do meio com "${a}".`,
        palavrasSemente: [a],
      };
    },
    () => {
      const a = palavra(); const b = palavra(); const c = palavra();
      return {
        tipo: "terceto encadeado",
        enunciado: `Escreva um terceto de decassílabos em que cada verso termine, nesta ordem, com "${a}", "${b}" e "${c}".`,
        palavrasSemente: [a, b, c],
      };
    },
    () => {
      const a = palavra();
      const rimas = buscarRimas(a).rimas;
      return {
        tipo: "soneto em construção",
        enunciado: `Esboce os dois quartetos de um soneto (ABBA ABBA) usando a família de rimas de "${a}"${rimas.length ? ` (${rimas.slice(0, 4).join(", ")})` : ""} nos versos de fora.`,
        palavrasSemente: [a],
      };
    },
    () => {
      const a = palavra(); const b = palavra();
      return {
        tipo: "imagem sem rima",
        enunciado: `Escreva 6 versos livres sobre ${sortear(TEMAS)} sem usar as palavras "${a}" nem "${b}" — depois reescreva trocando cada adjetivo por um verbo.`,
        palavrasSemente: [a, b],
      };
    },
  ];
  const usados = new Set<number>();
  while (exercicios.length < Math.min(quantidade, modelos.length)) {
    const i = Math.floor(rnd() * modelos.length);
    if (usados.has(i)) continue;
    usados.add(i);
    exercicios.push(modelos[i]());
  }
  return exercicios;
}
