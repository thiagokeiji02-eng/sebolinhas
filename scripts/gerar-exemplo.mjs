// Gera as capas de exemplo (só para desenvolver sem banco) a partir de uma foto de mockup.
// Uso: node scripts/gerar-exemplo.mjs
//
// As fotos dos exemplares de verdade ficam em public/livros/<código>/ (veja src/lib/fotos.ts).

import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const ORIGEM = "fotos-originais/livro 1";
const DESTINO = "public/livros";

// Recorte da frente da capa dentro do mockup 900x900.
const RECORTE_CAPA = { left: 244, top: 104, width: 472, height: 684 };

// Variações de cor só para encher a estante enquanto não há outros livros.
const VARIACOES = [0, 200, 35, 140, 300, 90, 250, 330, 170, 60];

async function main() {
  const capa = await sharp(`${ORIGEM}/capa.avif`).extract(RECORTE_CAPA).toBuffer();

  for (let i = 0; i < VARIACOES.length; i++) {
    const pasta = `${DESTINO}/exemplo-${String(i + 1).padStart(2, "0")}`;
    await mkdir(pasta, { recursive: true });
    let img = sharp(capa);
    if (VARIACOES[i] !== 0) img = img.modulate({ hue: VARIACOES[i], saturation: 1.6 });
    await img.resize({ width: 600 }).webp({ quality: 86 }).toFile(`${pasta}/capa.webp`);
  }

  console.log("Imagens geradas em", DESTINO);
}

main();
