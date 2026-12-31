// Imagem que aparece quando alguém manda o link (WhatsApp, redes): 1200 × 630.
// Uso: node scripts/gerar-imagens-link.mjs [L001 L002 ...]   (sem códigos = todos os livros com foto + a da marca)
// Precisa do Playwright com Chromium. Ao mudar o desenho, aumente VERSAO_DO_LINK em src/lib/fotos.ts.
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const RAIZ = path.join(import.meta.dirname, "..");
const b64 = (f) => fs.readFileSync(path.join(RAIZ, f)).toString("base64");
const marca = (f) => `data:image/svg+xml;base64,${b64(`public/marca/${f}`)}`;
const CSS = `@font-face{font-family:Peg;src:url(data:font/woff2;base64,${b64("docs/marca-seboreando/fontes/square-peg-latin-400-normal.woff2")})}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;position:relative;overflow:hidden;background:linear-gradient(97deg,#E3B23C 66%,#4C1B17 66.1%)}
img{position:absolute}p{font-family:Peg;position:absolute;left:70px;top:95px;font-size:158px;line-height:.8;color:#4C1B17;white-space:nowrap}
.logo{width:560px;left:66px;top:375px}.livro{height:540px;left:745px;top:45px;transform:rotate(3deg);filter:drop-shadow(14px 18px 16px #0006)}`;

const doLivro = (id) => `<style>${CSS}</style><p>olha o que<br>eu achei no</p><img class="logo" src="${marca("seboreando-sobre-mostarda.svg")}">
<img class="livro" src="data:image/webp;base64,${b64(`public/livros/${id}/recorte.webp`)}">`;
const daMarca = () => `<style>${CSS}body{background:#4C1B17}img{left:50%;transform:translateX(-50%)}</style>
<img style="height:300px;top:70px" src="${marca("simbolo-fundo-escuro.svg")}"><img style="width:560px;top:400px" src="${marca("seboreando-fundo-escuro.svg")}">`;

(async () => {
  const pedidos = process.argv.slice(2);
  const pasta = path.join(RAIZ, "public/livros");
  const ids = pedidos.length ? pedidos : fs.readdirSync(pasta).filter((d) => fs.existsSync(path.join(pasta, d, "recorte.webp")));
  const fila = ids.map((id) => [doLivro(id), path.join(pasta, id, "compartilhar.jpg")]);
  if (!pedidos.length) fila.push([daMarca(), path.join(RAIZ, "public/marca/link.jpg")]);
  const total = fila.length;
  const navegador = await chromium.launch();
  await Promise.all(
    [0, 1, 2, 3].map(async () => {
      const aba = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
      for (let item; (item = fila.shift()); ) {
        await aba.setContent(item[0]);
        await aba.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all([...document.images].map((i) => i.decode()));
        });
        await aba.screenshot({ path: item[1], type: "jpeg", quality: 88 });
      }
    }),
  );
  await navegador.close();
  console.log(`${total} imagens`);
})();
