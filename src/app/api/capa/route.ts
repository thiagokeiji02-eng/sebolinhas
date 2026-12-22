import { NextRequest } from "next/server";

type PaletaCapa = {
  fundo: string;
  lombada: string;
  borda: string;
  titulo: string;
  subtitulo: string;
  detalhe: string;
};

// Paletas derivadas estritamente dos tokens oficiais do guia de marca do sebolinhas.
const PALETAS: PaletaCapa[] = [
  {
    fundo: "#EEF1EE",
    lombada: "#DDEBD8",
    borda: "#D3DAD3",
    titulo: "#1C2B22",
    subtitulo: "#3B4A40",
    detalhe: "#3D8B37",
  },
  {
    fundo: "#FFFFFF",
    lombada: "#DDEBD8",
    borda: "#D3DAD3",
    titulo: "#1C2B22",
    subtitulo: "#3B4A40",
    detalhe: "#2F6B2B",
  },
  {
    fundo: "#DDEBD8",
    lombada: "#7DBA5E",
    borda: "#3D8B37",
    titulo: "#1C2B22",
    subtitulo: "#24521F",
    detalhe: "#2F6B2B",
  },
  {
    fundo: "#1C2B22",
    lombada: "#2F6B2B",
    borda: "#3B4A40",
    titulo: "#EEF1EE",
    subtitulo: "#DDEBD8",
    detalhe: "#7DBA5E",
  },
  {
    fundo: "#F6E8DC",
    lombada: "#C2783F",
    borda: "#C2783F",
    titulo: "#1C2B22",
    subtitulo: "#8E4F26",
    detalhe: "#8E4F26",
  },
  {
    fundo: "#F6F8F6",
    lombada: "#2F6B2B",
    borda: "#D3DAD3",
    titulo: "#1C2B22",
    subtitulo: "#5C6B61",
    detalhe: "#3D8B37",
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
  const autorRaw = (sp.get("autor") ?? "").trim().slice(0, 90);
  const categoriaRaw = (sp.get("categoria") ?? "").trim().slice(0, 48);

  const paleta = PALETAS[hashTexto(`${id}|${tituloRaw}`) % PALETAS.length];

  const comprimento = tituloRaw.length;
  const tamanhoTitulo = comprimento > 38 ? 26 : comprimento > 24 ? 30 : 35;
  const alturaLinha = comprimento > 38 ? 34 : comprimento > 24 ? 38 : 44;
  const maxChars = comprimento > 38 ? 19 : comprimento > 24 ? 17 : 14;
  const linhasTitulo = quebrarLinhas(tituloRaw, maxChars, 4);
  const linhasAutor = autorRaw && autorRaw.toLowerCase() !== "a confirmar" ? quebrarLinhas(autorRaw, 26, 2) : [];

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
  <text x="252" y="622" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="20" font-weight="600" letter-spacing="0.4" fill="${paleta.detalhe}">sebolinhas</text>
  <text x="252" y="642" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="11" letter-spacing="1.2" fill="${paleta.subtitulo}" opacity="0.72">CAPA PROVISÓRIA DE PRÉVIA</text>
</svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
