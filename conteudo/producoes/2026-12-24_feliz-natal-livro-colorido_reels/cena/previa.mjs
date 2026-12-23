// Gera os quadros de prévia do vídeo de Natal a partir de natal.html (Chrome sem janela) e uma folha com todos.
// Uso (na raiz do projeto): node conteudo/producoes/2026-12-24_feliz-natal-livro-colorido_reels/cena/previa.mjs [t1 t2 ...] [--guia]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(join(process.cwd(), "package.json"));
const sharp = require("sharp");
const pasta = dirname(fileURLToPath(import.meta.url));
const saida = join(pasta, "..", "midia", "previa");
mkdirSync(saida, { recursive: true });
const args = process.argv.slice(2);
const guia = args.includes("--guia");
const tempos = args.filter((a) => !a.startsWith("--")).map(Number);
const lista = tempos.length ? tempos : [2, 6.8, 11.5, 19.5, 25.5, 29];
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
const html = pathToFileURL(join(pasta, "natal.html")).href;

const arquivos = [];
for (const t of lista) {
  const nome = join(saida, `t${String(t).replace(".", "_")}${guia ? "_guia" : ""}.png`);
  execFileSync(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--virtual-time-budget=8000", "--window-size=1080,1920", "--force-device-scale-factor=1", `--screenshot=${nome}`, `${html}#t=${t}${guia ? "&guia" : ""}`], { stdio: "ignore" });
  arquivos.push(nome);
}
// folha: quadros reduzidos lado a lado
const larg = 360, alt = 640, pad = 16;
const comp = await Promise.all(arquivos.map(async (f, i) => ({ input: await sharp(f).resize(larg, alt).toBuffer(), left: pad + i * (larg + pad), top: pad })));
await sharp({ create: { width: pad + arquivos.length * (larg + pad), height: alt + pad * 2, channels: 3, background: "#111" } })
  .composite(comp).jpeg({ quality: 88 }).toFile(join(saida, `folha${guia ? "_guia" : ""}.jpg`));
console.log("ok", arquivos.length);
