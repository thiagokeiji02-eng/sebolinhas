// Gera as imagens do protótipo a partir das fotos de exemplo.
// Uso: node scripts/gerar-exemplo.mjs
//
// As fotos de exemplo são mockups (livro em pé + livro aberto), então aqui
// recortamos só a frente da capa e cada página. Quando chegarem as fotos reais,
// basta fotografar cada capa e página "de frente" e salvar em public/livros/<id>/.

import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const ORIGEM = "fotos-originais/livro 1";
const DESTINO = "public/livros";

// Recorte da frente da capa dentro do mockup 900x900.
const RECORTE_CAPA = { left: 244, top: 104, width: 472, height: 684 };
// Recortes das páginas esquerda e direita dentro da foto 474x315.
const RECORTE_ESQ = { left: 124, top: 64, width: 114, height: 192 };
const RECORTE_DIR = { left: 244, top: 62, width: 124, height: 194 };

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

  const paginas = `${DESTINO}/paginas-exemplo`;
  await mkdir(paginas, { recursive: true });
  const foto = `${ORIGEM}/pagina 1.webp`;
  await sharp(foto).extract(RECORTE_ESQ).resize({ width: 700, kernel: "lanczos3" }).sharpen().webp({ quality: 88 }).toFile(`${paginas}/esquerda.webp`);
  await sharp(foto).extract(RECORTE_DIR).resize({ width: 700, kernel: "lanczos3" }).sharpen().webp({ quality: 88 }).toFile(`${paginas}/direita.webp`);

  console.log("Imagens geradas em", DESTINO);
}

main();
