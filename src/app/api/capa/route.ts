import { NextRequest } from "next/server";
import { autorConhecido } from "@/lib/autor";

type PaletaCapa = {
  fundo: string;
  lombada: string;
  borda: string;
  titulo: string;
  subtitulo: string;
  detalhe: string;
};

// Paletas oficiais da marca Seboreando (vinho-terra, papel, linho, mostarda e ocre) — todas com contraste AA.
const PALETAS: PaletaCapa[] = [
  {
    fundo: "#FBFAF7",
    lombada: "#E9E4DA",
    borda: "#DED7CA",
    titulo: "#4C1B17",
    subtitulo: "#6B443E",
    detalhe: "#8F6200",
  },
  {
    fundo: "#E9E4DA",
    lombada: "#4C1B17",
    borda: "#CFC7B8",
    titulo: "#4C1B17",
    subtitulo: "#6B443E",
    detalhe: "#7D5400",
  },
  {
    fundo: "#4C1B17",
    lombada: "#38120F",
    borda: "#6B443E",
    titulo: "#FBFAF7",
    subtitulo: "#E9E4DA",
    detalhe: "#E3B23C",
  },
  {
    fundo: "#E3B23C",
    lombada: "#4C1B17",
    borda: "#B88B20",
    titulo: "#4C1B17",
    subtitulo: "#4C1B17",
    detalhe: "#4C1B17",
  },
  {
    fundo: "#F6EDD6",
    lombada: "#8F6200",
    borda: "#C9B88E",
    titulo: "#4C1B17",
    subtitulo: "#6B443E",
    detalhe: "#7D5400",
  },
  {
    fundo: "#FFFFFF",
    lombada: "#E3B23C",
    borda: "#DED7CA",
    titulo: "#4C1B17",
    subtitulo: "#6B443E",
    detalhe: "#8F6200",
  },
];

function escaparXml(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function hashTexto(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0;
  }
  return h;
}

function quebrarLinhas(texto: string, maxCharsPorLinha: number, maxLinhas: number): string[] {
  const limpo = texto.trim().replace(/\s+/g, " ");
  if (!limpo) return ["Sem título"];
  const palavras = limpo.split(" ");
  const linhas: string[] = [];
  let atual = "";

  for (let i = 0; i < palavras.length; i += 1) {
    const palavra = palavras[i];
    const tentativa = atual ? `${atual} ${palavra}` : palavra;
    if (tentativa.length <= maxCharsPorLinha) {
      atual = tentativa;
      continue;
    }

    if (atual) {
      linhas.push(atual);
      atual = palavra;
    } else {
      linhas.push(`${palavra.slice(0, Math.max(1, maxCharsPorLinha - 1))}…`);
      atual = "";
    }

    if (linhas.length === maxLinhas) {
      const sobrou = i < palavras.length - 1 || Boolean(atual);
      if (sobrou) {
        const ultima = linhas[maxLinhas - 1];
        linhas[maxLinhas - 1] =
          ultima.length >= maxCharsPorLinha
            ? `${ultima.slice(0, maxCharsPorLinha - 1)}…`
            : `${ultima}…`;
      }
      return linhas;
    }
  }

  if (atual && linhas.length < maxLinhas) {
    linhas.push(atual);
  }
  return linhas.slice(0, maxLinhas);
}

export function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const id = (sp.get("id") ?? "").trim().slice(0, 24);
  const tituloRaw = (sp.get("titulo") ?? "Livro do acervo").trim().slice(0, 140);
  const autor = autorConhecido(sp.get("autor"))?.slice(0, 90);
  const categoriaRaw = (sp.get("categoria") ?? "").trim().slice(0, 48);

  const paleta = PALETAS[hashTexto(`${id}|${tituloRaw}`) % PALETAS.length];

  const comprimento = tituloRaw.length;
  const tamanhoTitulo = comprimento > 38 ? 26 : comprimento > 24 ? 30 : 35;
  const alturaLinha = comprimento > 38 ? 34 : comprimento > 24 ? 38 : 44;
  const maxChars = comprimento > 38 ? 19 : comprimento > 24 ? 17 : 14;
  const linhasTitulo = quebrarLinhas(tituloRaw, maxChars, 4);
  const linhasAutor = autor ? quebrarLinhas(autor, 26, 2) : [];

  const yInicioTitulo = 216;
  const yAutor = yInicioTitulo + linhasTitulo.length * alturaLinha + 26;

  const tspansTitulo = linhasTitulo
    .map(
      (linha, idx) =>
        `<tspan x="252" y="${yInicioTitulo + idx * alturaLinha}">${escaparXml(linha)}</tspan>`,
    )
    .join("");

  const tspansAutor = linhasAutor
    .map(
      (linha, idx) =>
        `<tspan x="252" y="${yAutor + idx * 24}">${escaparXml(linha)}</tspan>`,
    )
    .join("");

  const topoEtiqueta = [id || null, categoriaRaw || "PRÉVIA"]
    .filter(Boolean)
    .join(" · ")
    .toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="472" height="684" viewBox="0 0 472 684" role="img" aria-label="${escaparXml(tituloRaw)}">
  <rect width="472" height="684" fill="${paleta.fundo}"/>
  <rect x="0" y="0" width="36" height="684" fill="${paleta.lombada}" opacity="0.72"/>
  <line x1="36" y1="0" x2="36" y2="684" stroke="${paleta.borda}" stroke-width="2" opacity="0.85"/>
  <rect x="52" y="24" width="396" height="636" rx="8" fill="none" stroke="${paleta.borda}" stroke-width="1.5" opacity="0.85"/>
  <rect x="76" y="64" width="48" height="4" rx="2" fill="${paleta.detalhe}"/>
  <text x="76" y="96" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="13" font-weight="600" letter-spacing="1.6" fill="${paleta.subtitulo}" opacity="0.85">${escaparXml(topoEtiqueta)}</text>
  <text text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${tamanhoTitulo}" font-weight="600" fill="${paleta.titulo}">${tspansTitulo}</text>
  ${
    tspansAutor
      ? `<text text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="18" font-weight="500" fill="${paleta.subtitulo}">${tspansAutor}</text>`
      : ""
  }
  <line x1="196" y1="590" x2="308" y2="590" stroke="${paleta.borda}" stroke-width="1.5"/>
  <text x="252" y="622" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="20" font-weight="600" letter-spacing="0.4" fill="${paleta.detalhe}">Seboreando</text>
  <text x="252" y="642" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="11" letter-spacing="1.2" fill="${paleta.subtitulo}" opacity="0.72">CAPA PROVISÓRIA DE PRÉVIA</text>
</svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
