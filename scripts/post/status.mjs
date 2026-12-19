#!/usr/bin/env node
// Mostra, por pessoa, o que está esperando por ela nas produções de conteudo/producoes/.
// Uso: npm run post:status            (todas)
//      npm run post:status -- Thiago  (só o que é de quem tem "Thiago" no nome)
import fs from "node:fs";
import path from "node:path";
import { listarProducoes, ETAPAS, FLUXO, proximoDe, sincronizadoEm, CAPAS } from "./comum.mjs";

const filtro = (process.argv[2] || "").toLowerCase();
const producoes = listarProducoes();
const porPessoa = new Map();
const fora = [];

for (const p of producoes) {
  const f = p.ficha;
  const etapa = f.etapaDashboard || "ideia";
  if (f.fluxo !== FLUXO) { fora.push(`${p.nome} (etapa ${etapa})`); continue; }
  if (etapa === "publicado") continue;
  const prox = f.proximo?.quem ? f.proximo : proximoDe(etapa, p.pasta);
  const quando = f.dataPublicacao ? f.dataPublicacao.replace("T", " ") : "sem data";
  const lista = porPessoa.get(prox.quem) || [];
  lista.push({ nome: p.nome, etapa, quando, prox, pendencias: f.pendencias || [] });
  porPessoa.set(prox.quem, lista);
}

console.log(`\nPosts do Instagram — dados do Dashboard sincronizados em ${sincronizadoEm()}\n`);
if (!porPessoa.size) console.log("Nenhuma produção no fluxo esperando alguém.\n");
for (const [quem, itens] of porPessoa) {
  if (filtro && !quem.toLowerCase().includes(filtro)) continue;
  console.log(`■ ${quem}`);
  for (const i of itens.sort((a, b) => a.quando.localeCompare(b.quando))) {
    console.log(`  • ${i.nome}  [${i.etapa}]  publica ${i.quando}`);
    console.log(`    ${i.prox.tarefa}`);
    if (i.prox.arquivo) console.log(`    Abra: conteudo/producoes/${i.nome}/${i.prox.arquivo}`);
    for (const pend of i.pendencias) console.log(`    ! ${pend}`);
  }
  console.log("");
}

const entrada = path.join(CAPAS, "_entrada");
const novas = fs.existsSync(entrada) ? fs.readdirSync(entrada).filter((a) => !a.startsWith(".")) : [];
if (novas.length) console.log(`■ Qualquer agente\n  • ${novas.length} capa(s) nova(s) em biblioteca/capas/_entrada: rode \`npm run capas:organizar\`.\n`);
if (fora.length) console.log(`Fora deste fluxo (vídeos e produções antigas): ${fora.join(", ")}\n`);
console.log(`Etapas: ${Object.keys(ETAPAS).join(" → ")}`);
