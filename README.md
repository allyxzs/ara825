# ARA 825 · Poesia

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo do ARA 825: folha pautada, pena e lacre de cera">

> **Versos, formas fixas e oficina poética** — à luz de vela, sem sair da máquina.

O ARA 825 é a escrivaninha local do poeta: escande versos em português
(contagem de sílabas poéticas com sinalefa), detecta rimas pela
terminação tônica e monta o esquema (ABAB, ABBA…), valida formas fixas
(soneto, haikai, quadra, terceto), guarda um banco de rimas por sufixo
e sorteia exercícios de oficina a partir de uma palavra-semente.
TypeScript no Node 22+ (type stripping nativo), **zero dependências**,
100% local e privado: nenhum verso sai desta máquina.

![A escrivaninha: vela, folha pautada com o soneto demo, tinteiro e pena](assets/print.png)

## O que ele faz

- **Escansão aproximada em português** — sílabas poéticas contadas até
  a última tônica, com sinalefa simples (vogal final + vogal inicial
  fundem), ditongos num grupo só e hiato de í/ú acentuados
  ("sa-í-da"). Nomeia a métrica: redondilha menor/maior, decassílabo,
  alexandrino…
- **Rimas e esquema** — a terminação tônica da última palavra de cada
  verso (de "coração" sai `-ão`; "voz" e "nós" rimam em `-os`) gera o
  esquema de letras, as famílias de rima e os versos soltos.
- **Formas fixas** — soneto (14 decassílabos, quartetos ABBA/ABAB),
  haikai (5-7-5), quadra (redondilha maior) e terceto (decassílabos),
  com a lista exata do que está fora do lugar.
- **Banco de rimas** — mais de 130 palavras agrupadas pela terminação
  tônica, com rimas exatas e vizinhas.
- **Oficina poética** — exercícios determinísticos por palavra-semente:
  a mesma semente gera os mesmos exercícios em qualquer máquina,
  offline (PRNG próprio, sem relógio nem rede).

## Demonstração (valores conferidos)

`./bin/ara825 demo` é determinística e offline. O soneto de exemplo
(em `exemplo/soneto.txt`) escande assim:

```
Soneto de exemplo: VÁLIDO · esquema ABBACDDCEFGEHH
  sílabas poéticas por verso: 10-10-10-10-10-10-10-10-10-10-10-10-10-10
  sinalefas no total: 23
   1 · 10 sílabas · -almo · A lua cheia acende o mar sereno e calmo
   2 · 10 sílabas · -ela · e o vento sopra leve na janela
   3 · 10 sílabas · -ela · só noite guarda a luz da estrela bela
   4 · 10 sílabas · -almo · o coração escuta um tom de azul salmo
  ...
Haikai de exemplo: VÁLIDO · 5-7-5 · esquema ABB

Rimas para "coração" (terminação -ão): canção, mão, chão, verão, razão, ilusão, solidão
```

A oficina com a palavra-semente `vela` sorteia, nesta ordem: soneto em
construção (família de "demora"), terceto encadeado ("pernoite",
"defronte", "terra"), quadra de rimas cruzadas ("nua", "verdade") e
imagem sem rima ("liberdade", "monte").

![Mapa métrico do soneto demo, gerado pelo próprio código](assets/grafico.svg)

O `assets/grafico.svg` acima é o mapa métrico do soneto demo — régua
de sílabas por verso, cor e letra da família de rima, pontos nas
sinalefas — gerado por `./bin/ara825 grafico`, byte a byte estável
(o CI confere com `diff`).

## Como rodar

Requer Node 22.18+ (type stripping nativo; sem build, sem `npm install`).

```sh
./bin/ara825 demo                    # demonstração determinística
./bin/ara825 demo --json             # a mesma demo em JSON
./bin/ara825 escandir exemplo/soneto.txt
./bin/ara825 escandir - < meu-poema.txt
./bin/ara825 forma soneto exemplo/soneto.txt
./bin/ara825 forma haikai exemplo/haikai.txt
./bin/ara825 rimas coração
./bin/ara825 oficina vela
./bin/ara825 grafico > assets/grafico.svg
./bin/ara825 serve                   # http://127.0.0.1:8250/
```

## Interface web — a escrivaninha

`./bin/ara825 serve` sobe **só em `127.0.0.1:8250`** a escrivaninha do
poeta: tampo de madeira, vela acesa com chama que tremula, folha de
papel pautado onde se escreve o poema (o soneto demo já vem na folha),
tinteiro e pena de ganso, lacres de cera como botões e a escansão como
marginália à tinta ao pé da folha. A gaveta embaixo guarda o banco de
rimas e a oficina. HTML/CSS/JS inline, sem CDN e sem fonte externa.

## API JSON (local)

| Rota | O que faz |
| --- | --- |
| `GET /api/health` | `{ ok: true, agente: "ARA 825 Poesia", porta: 8250 }` |
| `GET /api/demo` | a demonstração completa em JSON |
| `POST /api/escandir` | `{ "texto": "verso\nverso" }` → escansão, esquema, rimas, versos soltos |
| `POST /api/forma` | `{ "texto": "...", "forma": "soneto" }` → válida? + problemas |
| `GET /api/rimas?palavra=coração` | rimas exatas e vizinhas do banco |
| `GET /api/oficina?semente=vela` | exercícios determinísticos da semente |

Erros de domínio voltam `400` com `{ ok: false, erro: "..." }`; rota
desconhecida, `404`.

## Testes

```sh
node --test tests/*.test.ts   # ou: make test
make check                    # testes + grafico byte a byte + demo
```

17 testes cobrindo o núcleo (escansão, sinalefa, hiato, terminação
tônica, esquema do soneto demo, validador, banco de rimas, oficina
determinística), a demo/grafico e o servidor (health, escandir, forma,
rimas, 400/404) em porta efêmera. O CI (`.github/workflows/ci.yml`,
ubuntu-24.04, Node 22) roda testes, demo e o `diff` do gráfico.

## Privacidade

Local e privado por construção: servidor só em `127.0.0.1`, nenhuma
chamada de rede, nenhuma dependência externa, nenhum dado gravado sem
você pedir. Seus poemas ficam na sua máquina — a vela não conta nada
para ninguém.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
