"""Recorta e trata as obras em domínio público (CC0, Smithsonian) usadas na colagem.
Uso: python3 arte/preparar-imagens.py <pasta com os originais>. Origem de cada obra: ver 01-copy.md."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
O, D = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "imagens")
abre = lambda n: Image.open(os.path.join(O, n + ".jpg")).convert("RGB")
hexa = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)

def duotom(im, escuro, claro, corte=1):
    g = np.asarray(ImageOps.autocontrast(im.convert("L"), cutoff=corte), float)[..., None] / 255
    return Image.fromarray((hexa(escuro) * (1 - g) + hexa(claro) * g).astype("uint8"))

def tesoura(tam, pts, raio=2):
    m = Image.new("L", tam, 0); ImageDraw.Draw(m).polygon(pts, fill=255)
    return m.filter(ImageFilter.GaussianBlur(raio)).point(lambda v: max(0, min(255, (v - 90) * 4)))

def salva(im, nome, alfa=None, larg=1000):
    if alfa is not None:
        im = im.copy(); im.putalpha(alfa); im = im.crop(alfa.getbbox())
    im.thumbnail((larg, 1500), Image.LANCZOS)
    im.save(os.path.join(D, nome), quality=88)

# Árvore: gravura de Winslow Homer. A tinta densa vira a árvore; as linhas finas da parede somem.
a = abre("CHSDM-96735_02").crop((150, 60, 1250, 1310))
fora = [(600,0),(625,30),(780,75),(960,150),(965,220),(760,255),(745,300),(800,345),(860,425),(960,490),(1000,545),(965,600),(1020,695),(990,790),(985,890),(1000,985),(985,1050),(860,1080),(700,1105),(560,1100),(400,1040),(262,960),(262,800),(170,790),(90,730),(160,660),(140,540),(170,470),(260,410),(225,350),(255,260),(355,200),(355,165),(480,150),(560,90)]
miolo = [(603,20),(690,140),(720,240),(730,370),(800,480),(830,590),(850,700),(860,850),(900,1000),(760,1060),(560,1070),(420,960),(400,850),(400,700),(380,600),(420,480),(470,400),(490,260),(540,140)]
tinta = Image.fromarray(255 - np.asarray(ImageOps.autocontrast(a.convert("L"))))
dens = np.asarray(tinta.filter(ImageFilter.GaussianBlur(7)), float)
m = np.where(dens > 112, 255, 0).astype("uint8")
m = np.maximum(m, np.asarray(tesoura(a.size, miolo)))
m = np.minimum(m, np.asarray(tesoura(a.size, fora)))
m = Image.fromarray(m).filter(ImageFilter.MaxFilter(7))
ImageDraw.floodfill(m, (600, 600), 128)  # só o que está ligado ao tronco; descarta pedaços soltos
m = m.point(lambda v: 255 if v == 128 else 0)
furos = Image.new("L", (m.width + 2, m.height + 2), 0); furos.paste(m, (1, 1)); ImageDraw.floodfill(furos, (0, 0), 90)
m = furos.crop((1, 1, m.width + 1, m.height + 1)).point(lambda v: 0 if v == 90 else 255)
m = m.filter(ImageFilter.GaussianBlur(1.6)).point(lambda v: max(0, min(255, (v - 80) * 3)))
salva(duotom(a, "#17261B", "#F6E3B4"), "arvore.png", m, 1100)

# Menino lendo (segundo Guercino), recorte de tesoura.
b = abre("CHSDM-89E58A569A862-000001"); b = b.resize((1000, int(b.height * 1000 / b.width)), Image.LANCZOS)
p = [(232,1180),(225,1110),(238,1050),(218,1030),(262,965),(262,900),(225,810),(195,690),(202,580),(222,520),(212,495),(255,455),(225,420),(262,365),(285,330),(268,270),(300,235),(300,180),(345,140),(430,128),(520,130),(595,165),(640,225),(655,300),(660,350),(645,420),(655,490),(620,535),(575,520),(555,600),(540,625),(575,720),(585,770),(612,720),(620,675),(655,652),(685,655),(690,610),(712,588),(790,612),(868,650),(868,1000),(866,1180)]
salva(duotom(b, "#2A0D12", "#F6E3B4", 2), "menino.png", tesoura(b.size, p, 3), 900)

# Mãos entrelaçadas, recorte de tesoura.
c = abre("CHSDM-1D55DAF494862-000001"); c = c.resize((1000, int(c.height * 1000 / c.width)), Image.LANCZOS)
p = [(60,1000),(75,850),(130,700),(175,600),(235,510),(262,420),(280,380),(278,260),(300,240),(325,145),(365,130),(402,170),(430,148),(458,140),(500,105),(575,80),(640,100),(688,75),(700,35),(735,40),(790,65),(850,105),(873,150),(873,200),(905,215),(925,270),(915,340),(928,390),(895,465),(902,515),(822,568),(765,575),(748,605),(705,700),(718,790),(745,900),(790,1000)]
salva(duotom(c, "#1E2614", "#F3DDA6", 1), "maos.png", tesoura(c.size, p, 3), 1000)

# Fotos/gravuras retangulares.
def bloco(n, caixa, nome, esc, claro, larg=1100):
    x = abre(n); w, h = x.size
    salva(duotom(x.crop((int(caixa[0]*w), int(caixa[1]*h), int(caixa[2]*w), int(caixa[3]*h))), esc, claro), nome, None, larg)
bloco("SAAM-1972.84.2_1", (.05,.03,.95,.95), "presentes.jpg", "#210A0D", "#EBCB92")
bloco("SAAM-1971.170_1", (.08,.05,.93,.94), "leitora.jpg", "#1D0B0C", "#F0D5A0", 1300)
bloco("SAAM-1973.122.70_1", (.05,.04,.94,.92), "bazar.jpg", "#2A0E0C", "#F0D29A")

# Plantas (aquarelas de Mary Vaux Walcott): fundo do papel vira transparência.
def planta(n, nome, cor=None, larg=800, lim=(26, 60)):
    x = abre(n); x.thumbnail((1400, 1800)); w, h = x.size
    x = x.crop((int(.05*w), int(.03*h), int(.95*w), int(.93*h)))
    v = np.asarray(x.filter(ImageFilter.GaussianBlur(1)), float)
    fundo = np.asarray(Image.fromarray(np.median(v.reshape(-1, 3)[(v.min(-1) > np.percentile(v.min(-1), 60)).reshape(-1)], 0)[None, None].astype("uint8")).resize(x.size), float)
    dist = np.abs(v - fundo).max(-1)
    al = np.clip((dist - lim[0]) / (lim[1] - lim[0]), 0, 1) * 255
    al = Image.fromarray(al.astype("uint8")); ImageDraw.Draw(al).rectangle((0, int(al.height*.9), int(al.width*.3), al.height), fill=0)
    ImageDraw.Draw(al).rectangle((int(al.width*.72), int(al.height*.9), al.width, al.height), fill=0)
    if cor: x = duotom(x, cor[0], cor[1])
    salva(x, nome, al, larg)
planta("SAAM-1970.355.608_1", "pinheiro.png")
planta("SAAM-1970.355.681_1", "roseira.png")
planta("SAAM-1970.355.500_2", "sorva.png")

# Trama de tecido (cinza médio) para textura dos fundos e cartões.
r = np.random.default_rng(24); L, A = 1080, 1350
fio = lambda e: np.asarray(Image.fromarray((r.random(e) * 255).astype("uint8")).resize((L, A), Image.BICUBIC), float) / 255 - .5
onda = lambda n: 9 * np.sin(np.arange(n) * np.pi / 2)
t = 128 + 70 * fio((A, 44)) + 70 * fio((55, L)) + 26 * (r.random((A, L)) - .5) + onda(L)[None] + onda(A)[:, None]
Image.fromarray(np.clip(t, 0, 255).astype("uint8")).save(os.path.join(D, "tecido.png"))
