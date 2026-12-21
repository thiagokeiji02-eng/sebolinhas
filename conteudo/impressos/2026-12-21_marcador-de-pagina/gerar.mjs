// Gera os arquivos do marcador a partir de marcador.html, com o Chrome sem janela.
// Uso (na raiz do projeto): node conteudo/impressos/2026-12-21_marcador-de-pagina/gerar.mjs
// Saídas nesta pasta:
//   marcador-5x15-grafica.pdf  2 páginas (frente, verso), 56 × 156 mm com 3 mm de sangria
//   marcador-frente.png / marcador-verso.png  300 dpi, com sangria
//   marcador-previa-guias.png  frente e verso lado a lado, com linha de corte e área segura
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const pasta = dirname(fileURLToPath(import.meta.url));
const html = pathToFileURL(join(pasta, "marcador.html")).href;
const chrome = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
if (!chrome) throw new Error("Chrome ou Edge não encontrado.");

const MM = 96 / 25.4; // px CSS por mm
const DPI = 300;
const base = ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--virtual-time-budget=10000"];
const rodar = (args) => execFileSync(chrome, [...base, ...args], { stdio: "ignore" });

rodar(["--no-pdf-header-footer", `--print-to-pdf=${join(pasta, "marcador-5x15-grafica.pdf")}`, html]);

for (const lado of ["frente", "verso"]) {
  rodar([
    `--window-size=${Math.round(56 * MM)},${Math.round(156 * MM)}`,
    `--force-device-scale-factor=${DPI / 96}`,
    `--screenshot=${join(pasta, `marcador-${lado}.png`)}`,
    `${html}#${lado}`,
  ]);
}

// prévia: 10 mm de margem + 56 + 14 + 56 + 10 mm de margem = 146 × 176 mm
rodar([
  `--window-size=${Math.round(146 * MM)},${Math.round(176 * MM)}`,
  "--force-device-scale-factor=2",
  `--screenshot=${join(pasta, "marcador-previa-guias.png")}`,
  `${html}#guia`,
]);
console.log("Pronto:", pasta);
