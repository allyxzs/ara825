// pagina.ts — UI-objeto do ARA 825: a ESCRIVANINHA do poeta.
// Tampo de madeira escura, folha de papel pautado ao centro (é nela
// que se escreve o poema), vela acesa à esquerda com chama que
// tremula, tinteiro e pena de ganso à direita, lacres de cera como
// botões e as anotações de escansão como marginália à tinta.
// HTML/CSS/JS inline, sem CDN, sem fonte externa.

import { SONETO_DEMO } from "./demo.ts";

export function paginaHtml(): string {
  const soneto = SONETO_DEMO.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 825 · Poesia — a escrivaninha</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; color: #f3e5c8;
    font-family: Georgia, "Times New Roman", serif;
    background:
      radial-gradient(ellipse 700px 420px at 18% 30%, rgba(255,176,66,.20), transparent 60%),
      repeating-linear-gradient(93deg, #4a2f1b 0 90px, #54361f 90px 180px, #452b18 180px 270px),
      #3d2716;
  }
  .tampo { max-width: 1180px; margin: 0 auto; padding: 26px 22px 40px; position: relative; }
  header { text-align: center; margin-bottom: 6px; }
  h1 { margin: 0; font-size: 34px; letter-spacing: .14em; font-variant: small-caps; color: #f7e8c3; text-shadow: 0 2px 0 rgba(0,0,0,.45); }
  .slogan { margin: 4px 0 0; font-style: italic; color: #d9bd8a; }
  .mesa { display: grid; grid-template-columns: 150px 1fr 230px; gap: 18px; align-items: start; margin-top: 18px; }
  @media (max-width: 880px) { .mesa { grid-template-columns: 1fr; } .vela-caixa, .tinteiro-caixa { display: none; } }

  /* --- vela --- */
  .vela-caixa { text-align: center; padding-top: 46px; }
  .chama {
    width: 26px; height: 54px; margin: 0 auto; border-radius: 50% 50% 50% 50% / 62% 62% 38% 38%;
    background: radial-gradient(ellipse at 50% 78%, #fff6d8 0 18%, #ffd166 38%, #f08c1e 68%, rgba(240,140,30,0) 100%);
    transform-origin: 50% 100%; animation: tremula 1.6s ease-in-out infinite;
    filter: drop-shadow(0 0 26px rgba(255,176,66,.85));
  }
  @keyframes tremula {
    0%,100% { transform: rotate(-2.4deg) scaleY(1); }
    30% { transform: rotate(2deg) scaleY(1.07); }
    55% { transform: rotate(-3.4deg) scaleY(.94); }
    78% { transform: rotate(1.2deg) scaleY(1.03); }
  }
  .pavio { width: 3px; height: 12px; background: #2b1c10; margin: -4px auto 0; }
  .cera { width: 64px; height: 150px; margin: 0 auto; border-radius: 8px 8px 4px 4px;
    background: linear-gradient(90deg, #e8d9b8, #fbf3dd 38%, #e2cfa6 72%, #cbb586); position: relative; }
  .cera::before { content: ""; position: absolute; top: 0; left: 6px; width: 12px; height: 44px;
    background: #fbf3dd; border-radius: 0 0 8px 8px; }
  .castical { width: 108px; height: 16px; margin: 0 auto; border-radius: 50%;
    background: radial-gradient(ellipse at 50% 30%, #d9a441, #8a5a17 75%); }
  .vela-legenda { font-style: italic; color: #d9bd8a; font-size: 13px; margin-top: 12px; }

  /* --- folha de papel --- */
  .folha {
    background:
      linear-gradient(90deg, transparent 54px, rgba(180,80,60,.45) 54px, rgba(180,80,60,.45) 56px, transparent 56px),
      repeating-linear-gradient(#f8efdb 0 30px, #e7d9ba 30px 31px);
    color: #33241a; border-radius: 3px; padding: 26px 30px 22px 74px;
    box-shadow: 0 18px 38px rgba(0,0,0,.55), inset 0 0 60px rgba(160,120,60,.18);
    transform: rotate(-.4deg);
  }
  .folha h2 { margin: 0 0 4px; font-variant: small-caps; letter-spacing: .1em; font-size: 20px; color: #5a3a1e; }
  .folha p.dica { margin: 0 0 10px; font-style: italic; color: #7a5c38; font-size: 14px; }
  textarea {
    width: 100%; min-height: 300px; border: 0; background: transparent; resize: vertical;
    font-family: "Segoe Script", "Bradley Hand", Georgia, serif; font-size: 19px; line-height: 31px; color: #2e1f14;
  }
  textarea:focus { outline: 2px dashed rgba(138,51,36,.5); outline-offset: 4px; }
  .lacres { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 14px; }
  button.lacre {
    font-family: Georgia, serif; font-variant: small-caps; letter-spacing: .06em; cursor: pointer;
    color: #ffe9d6; border: 0; padding: 13px 20px; font-size: 15px;
    background: radial-gradient(circle at 38% 32%, #c04a34, #8a2a1a 62%, #6d1f12);
    border-radius: 48% 52% 55% 45% / 55% 48% 52% 45%;
    box-shadow: 0 4px 10px rgba(0,0,0,.4), inset 0 2px 4px rgba(255,255,255,.25);
  }
  button.lacre:hover { filter: brightness(1.12); }
  select, input[type="text"] {
    font-family: Georgia, serif; font-size: 15px; color: #33241a;
    background: rgba(255,252,240,.75); border: 1px solid #b99b66; border-radius: 3px; padding: 8px 10px;
  }
  .margin { margin-top: 18px; border-top: 1px solid rgba(122,92,56,.5); padding-top: 12px; }
  .margin h3 { margin: 0 0 8px; font-variant: small-caps; color: #8a3324; letter-spacing: .08em; }
  .verso-linha { display: grid; grid-template-columns: 34px 1fr auto; gap: 10px; padding: 3px 0; font-size: 16px; }
  .verso-linha .letra { font-weight: bold; color: #8a3324; text-align: center; border: 1px solid rgba(138,51,36,.55); border-radius: 50%; width: 26px; height: 26px; line-height: 24px; }
  .verso-linha .conta { color: #5a3a1e; font-style: italic; white-space: nowrap; }
  .veredito { font-size: 18px; margin: 6px 0; }
  .problema { color: #8a2a1a; }
  ul.tinta { margin: 6px 0; padding-left: 20px; }
  ul.tinta li { margin: 5px 0; }

  /* --- tinteiro e pena --- */
  .tinteiro-caixa { text-align: center; padding-top: 30px; }
  .pena { font-size: 92px; line-height: 1; transform: rotate(24deg); display: inline-block;
    color: #fbf3dd; text-shadow: 0 6px 14px rgba(0,0,0,.5); }
  .tinteiro { width: 86px; height: 64px; margin: 6px auto 0; border-radius: 10px 10px 16px 16px;
    background: linear-gradient(90deg, #1c2430, #33465e 45%, #141b24);
    box-shadow: inset 0 8px 0 #0b0f14, 0 10px 20px rgba(0,0,0,.5); position: relative; }
  .tinteiro::after { content: ""; position: absolute; top: 6px; left: 50%; transform: translateX(-50%);
    width: 40px; height: 12px; border-radius: 50%; background: #05080c; }
  .tinteiro-legenda { font-style: italic; color: #d9bd8a; font-size: 13px; margin-top: 12px; }
  .gaveta { margin-top: 26px; background: rgba(30,18,10,.55); border: 1px solid rgba(217,189,138,.35);
    border-radius: 6px; padding: 14px 18px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
  .gaveta label { font-variant: small-caps; letter-spacing: .08em; color: #e8d3a5; }
  footer { text-align: center; margin-top: 26px; color: #c8a96f; font-style: italic; font-size: 14px; }
  code { background: rgba(0,0,0,.35); padding: 1px 6px; border-radius: 3px; color: #f7e8c3; }
</style>
</head>
<body>
<div class="tampo">
  <header>
    <h1>ARA 825 · Poesia</h1>
    <p class="slogan">versos, formas fixas e oficina poética — à luz de vela, sem sair da máquina</p>
  </header>

  <div class="mesa">
    <aside class="vela-caixa" aria-hidden="true">
      <div class="chama"></div><div class="pavio"></div><div class="cera"></div><div class="castical"></div>
      <p class="vela-legenda">a vela da escansão:<br>cada sílaba, um fôlego</p>
    </aside>

    <main class="folha">
      <h2>O poema na folha</h2>
      <p class="dica">Escreva um verso por linha. A marginália conta as sílabas poéticas (com sinalefa), marca as rimas e confere a forma.</p>
      <textarea id="poema" aria-label="Poema, um verso por linha">${soneto}</textarea>
      <div class="lacres">
        <button class="lacre" id="btn-escandir">Escandir</button>
        <span>
          <select id="forma" aria-label="Forma fixa">
            <option value="soneto">soneto</option>
            <option value="haikai">haikai</option>
            <option value="quadra">quadra</option>
            <option value="terceto">terceto</option>
          </select>
          <button class="lacre" id="btn-forma">Conferir forma</button>
        </span>
      </div>
      <section class="margin" id="margin" aria-live="polite">
        <h3>Marginália</h3>
        <p class="veredito">O soneto demo já está na folha — aperte <em>Escandir</em> ou <em>Conferir forma</em>.</p>
      </section>
    </main>

    <aside class="tinteiro-caixa" aria-hidden="true">
      <span class="pena">&#10087;</span>
      <div class="tinteiro"></div>
      <p class="tinteiro-legenda">pena de ganso,<br>tinta ferrogálica</p>
    </aside>
  </div>

  <div class="gaveta">
    <label for="palavra">Banco de rimas</label>
    <input type="text" id="palavra" value="coração" size="14">
    <button class="lacre" id="btn-rimas">Buscar rimas</button>
    <label for="semente">Oficina</label>
    <input type="text" id="semente" value="vela" size="12">
    <button class="lacre" id="btn-oficina">Sortear exercícios</button>
    <span id="gaveta-saida"></span>
  </div>

  <footer>Local e privado em <code>127.0.0.1:8250</code> · API: <code>/api/health</code> · <code>/api/demo</code> · <code>POST /api/escandir</code> · <code>POST /api/forma</code> · <code>/api/rimas?palavra=</code> · <code>/api/oficina?semente=</code></footer>
</div>

<script>
const $ = (id) => document.getElementById(id);
function esc(s) { return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;"); }
async function postJson(rota, corpo) {
  const r = await fetch(rota, { method: "POST", headers: {"content-type":"application/json"}, body: JSON.stringify(corpo) });
  const dados = await r.json();
  if (!r.ok) throw new Error(dados.erro || ("HTTP " + r.status));
  return dados;
}
function mostrarAnalise(a, titulo) {
  let html = "<h3>Marginália — " + esc(titulo) + "</h3>";
  html += '<p class="veredito">Esquema <strong>' + esc(a.esquema) + "</strong> · métrica dominante " +
    a.metricaDominante + (a.versosSoltos.length ? " · versos soltos: " + a.versosSoltos.join(", ") : " · nenhum verso solto") + "</p>";
  a.versos.forEach(function(v, i) {
    html += '<div class="verso-linha"><span class="letra">' + a.esquema[i] + '</span><span>' + esc(v.verso) +
      '</span><span class="conta">' + v.silabasPoeticas + " sílabas · -" + esc(v.terminacao) +
      (v.sinalefas ? " · " + v.sinalefas + " sinalefa(s)" : "") + "</span></div>";
  });
  return html;
}
$("btn-escandir").addEventListener("click", async () => {
  try {
    const a = await postJson("/api/escandir", { texto: $("poema").value });
    $("margin").innerHTML = mostrarAnalise(a, "escansão");
  } catch (e) { $("margin").innerHTML = '<p class="problema">' + esc(e.message) + "</p>"; }
});
$("btn-forma").addEventListener("click", async () => {
  try {
    const r = await postJson("/api/forma", { texto: $("poema").value, forma: $("forma").value });
    let html = mostrarAnalise(r.analise, r.forma);
    html += '<p class="veredito">' + (r.valida ? "Forma válida — o lacre aprova." : "Ainda não é " + esc(r.forma) + ":") + "</p>";
    if (r.problemas.length) html += '<ul class="tinta">' + r.problemas.map(p => '<li class="problema">' + esc(p) + "</li>").join("") + "</ul>";
    $("margin").innerHTML = html;
  } catch (e) { $("margin").innerHTML = '<p class="problema">' + esc(e.message) + "</p>"; }
});
$("btn-rimas").addEventListener("click", async () => {
  const r = await fetch("/api/rimas?palavra=" + encodeURIComponent($("palavra").value));
  const d = await r.json();
  $("margin").innerHTML = r.ok
    ? "<h3>Banco de rimas — -" + esc(d.terminacao) + '</h3><p class="veredito">' +
      (d.rimas.length ? d.rimas.map(esc).join(", ") : "nenhuma rima exata no banco") + "</p>" +
      (d.aproximadas.length ? "<p>vizinhas: " + d.aproximadas.map(esc).join(", ") + "</p>" : "")
    : '<p class="problema">' + esc(d.erro || "erro") + "</p>";
});
$("btn-oficina").addEventListener("click", async () => {
  const r = await fetch("/api/oficina?semente=" + encodeURIComponent($("semente").value));
  const d = await r.json();
  $("margin").innerHTML = "<h3>Oficina poética</h3><ul class='tinta'>" +
    d.exercicios.map(e => "<li><strong>" + esc(e.tipo) + "</strong> — " + esc(e.enunciado) + "</li>").join("") + "</ul>";
});
</script>
</body>
</html>
`;
}
