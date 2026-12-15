#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460) do ARA 825.

Cena: a escrivaninha do poeta — tampo de madeira, folha pautada com
o soneto demo e o esquema ABBACDDCEFGEHH na marginália, vela acesa
à esquerda (a chama tremula no GIF), tinteiro e pena à direita.
Dados reais da demo: 14 decassílabos, 23 sinalefas.
"""
import math
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
W, H = 820, 460

VERSOS = [
    ("A", "A lua cheia acende o mar sereno e calmo"),
    ("B", "e o vento sopra leve na janela"),
    ("B", "só noite guarda a luz da estrela bela"),
    ("A", "o coração escuta um tom de azul salmo"),
    ("C", "rio corre manso entre as pedras da serra"),
    ("D", "levando folhas secas pelo chão"),
    ("D", "e canta só sempre a velha canção"),
    ("C", "que mora ainda bem só nas heras da terra"),
]


def fonte(tamanho, negrito=False):
    nomes = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf" if negrito
        else "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if negrito
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for nome in nomes:
        if os.path.exists(nome):
            return ImageFont.truetype(nome, tamanho)
    return ImageFont.load_default()


def cena(quadro=0, total=12):
    img = Image.new("RGB", (W, H), (61, 39, 22))
    d = ImageDraw.Draw(img, "RGBA")
    # tampo de madeira: pranchas verticais
    for x in range(0, W, 92):
        tom = 8 if (x // 92) % 2 else 0
        d.rectangle([x, 0, x + 92, H], fill=(74 + tom, 47 + tom // 2, 27))
        d.line([x, 0, x, H], fill=(46, 29, 16), width=3)
    # halo da vela
    for r in range(210, 30, -18):
        d.ellipse([92 - r, 150 - r, 92 + r, 150 + r], fill=(255, 176, 66, 7))

    # folha pautada
    fx0, fy0, fx1, fy1 = 196, 58, 664, 424
    d.rectangle([fx0 + 8, fy0 + 10, fx1 + 8, fy1 + 10], fill=(0, 0, 0, 90))
    d.rectangle([fx0, fy0, fx1, fy1], fill=(248, 239, 219))
    for y in range(fy0 + 64, fy1 - 12, 30):
        d.line([fx0 + 14, y, fx1 - 14, y], fill=(201, 177, 131), width=1)
    d.line([fx0 + 52, fy0 + 10, fx0 + 52, fy1 - 10], fill=(180, 80, 60), width=2)
    d.text((fx0 + 66, fy0 + 14), "ARA 825 · Poesia", font=fonte(25, True), fill=(59, 42, 26))
    d.text((fx0 + 66, fy0 + 44), "soneto demo · ABBACDDCEFGEHH · 14 decassílabos",
           font=fonte(14), fill=(122, 92, 56))
    # versos aparecendo conforme o quadro (pena escrevendo)
    visiveis = 2 + round((len(VERSOS) - 2) * quadro / max(1, total - 1))
    for i, (letra, verso) in enumerate(VERSOS[:visiveis]):
        y = fy0 + 84 + i * 30
        d.ellipse([fx0 + 16, y - 3, fx0 + 40, y + 21], outline=(138, 51, 36), width=2)
        d.text((fx0 + 28, y + 9), letra, font=fonte(14, True), fill=(138, 51, 36), anchor="mm")
        d.text((fx0 + 66, y), verso, font=fonte(16), fill=(46, 31, 20))
        d.text((fx1 - 44, y), "10", font=fonte(14, True), fill=(90, 58, 30))
    d.text((fx0 + 66, fy1 - 34), "23 sinalefas · haikai 5-7-5 válido · rimas de coração: 7",
           font=fonte(14), fill=(90, 58, 30))
    # lacre de cera
    d.ellipse([fx1 - 68, fy1 - 62, fx1 - 16, fy1 - 10], fill=(138, 42, 26))
    d.ellipse([fx1 - 60, fy1 - 54, fx1 - 24, fy1 - 18], outline=(192, 74, 52), width=3)
    d.text((fx1 - 42, fy1 - 36), "825", font=fonte(15, True), fill=(255, 233, 214), anchor="mm")

    # vela com chama que tremula
    cx = 92
    desvio = math.sin(quadro * 1.7) * 5
    altura_chama = 52 + math.sin(quadro * 2.3) * 7
    d.polygon([(cx - 13, 168), (cx + desvio, 168 - altura_chama), (cx + 13, 168)],
              fill=(240, 140, 30))
    d.polygon([(cx - 7, 168), (cx + desvio * 0.7, 168 - altura_chama * 0.66), (cx + 7, 168)],
              fill=(255, 209, 102))
    d.ellipse([cx - 5, 152, cx + 5, 170], fill=(255, 246, 216))
    d.line([cx, 168, cx, 180], fill=(43, 28, 16), width=3)
    d.rectangle([cx - 30, 180, cx + 30, 372], fill=(242, 230, 200))
    d.rectangle([cx - 30, 180, cx - 12, 372], fill=(226, 207, 166))
    d.rectangle([cx - 24, 180, cx - 14, 232], fill=(251, 243, 221))
    d.ellipse([cx - 52, 368, cx + 52, 392], fill=(138, 90, 23))
    d.ellipse([cx - 52, 364, cx + 52, 386], fill=(217, 164, 65))

    # tinteiro e pena
    tx = 738
    d.polygon([(tx + 6, 300), (tx + 58, 128), (tx + 66, 122), (tx + 30, 292)],
              fill=(251, 243, 221), outline=(185, 155, 102))
    for i in range(6):
        y = 160 + i * 22
        d.line([tx + 52 - i * 4, y, tx + 24 - i * 2, y + 26], fill=(185, 155, 102), width=2)
    d.rounded_rectangle([tx - 42, 300, tx + 44, 366], radius=12, fill=(28, 36, 48))
    d.ellipse([tx - 20, 300, tx + 22, 318], fill=(5, 8, 12))
    d.text((tx, 396), "pena e tinta", font=fonte(14), fill=(217, 189, 138), anchor="mm")
    d.text((92, 420), "à luz de vela", font=fonte(14), fill=(217, 189, 138), anchor="mm")
    return img


def main():
    assets = os.path.join(RAIZ, "assets")
    os.makedirs(assets, exist_ok=True)
    cena(quadro=11).save(os.path.join(assets, "print.png"))
    quadros = [cena(quadro=i) for i in range(12)]
    quadros[0].save(
        os.path.join(assets, "demo.gif"),
        save_all=True, append_images=quadros[1:], duration=220, loop=0,
    )
    print("assets/print.png e assets/demo.gif gerados (820x460)")


if __name__ == "__main__":
    main()
