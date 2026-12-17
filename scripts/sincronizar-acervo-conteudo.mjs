// Sincroniza os livros disponíveis do site e do dashboard para a pasta conteudo/acervo/.
// Uso: npm run conteudo:sincronizar (ou node scripts/sincronizar-acervo-conteudo.mjs)

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, "..");

const importarProjeto = (relativo) =>
  import(pathToFileURL(path.join(RAIZ, relativo)).href);

function normalizarTexto(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function chaveLivro(titulo, autor) {
  return `${normalizarTexto(titulo)}::${normalizarTexto(autor)}`;
}

function formatarReais(valor) {
  if (typeof valor !== "number") return "—";
  return `R$ ${valor.toFixed(2).replace(".", ",")}`;
}

function escaparCelula(valor) {
  return String(valor ?? "—").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function tabelaMarkdown(cabecalhos, linhas) {
  if (linhas.length === 0) {
    return "_Nenhum item nesta categoria._\n";
  }
  const topo = `| ${cabecalhos.join(" | ")} |`;
  const sep = `| ${cabecalhos.map(() => "---").join(" | ")} |`;
  const corpo = linhas.map(
    (linha) => `| ${linha.map((celula) => escaparCelula(celula)).join(" | ")} |`,
  );
  return `${topo}\n${sep}\n${corpo.join("\n")}\n`;
}

async function main() {
  const [modSite, modDash, modCat, modConteudo] = await Promise.all([
    importarProjeto("src/data/livros.ts"),
    importarProjeto("src/data/dashboard.ts"),
    importarProjeto("src/data/categorias.ts"),
    importarProjeto("src/data/conteudo.ts"),
  ]);

  const livrosSite = modSite.livros;
  const livrosDashboard = modDash.livros;
  const postagensDashboard = modConteudo.postagensExemplo();

  const mapaGeneros = new Map(modCat.GENEROS.map((g) => [g.slug, g.nome]));
  const mapaIdades = new Map(modCat.IDADES.map((i) => [i.slug, i.nome]));

  const sitePorChave = new Map();
  for (const livro of livrosSite) {
    sitePorChave.set(chaveLivro(livro.titulo, livro.autor), livro);
  }

  const dashPorChave = new Map();
  for (const livro of livrosDashboard) {
    dashPorChave.set(chaveLivro(livro.titulo, livro.autor), livro);
  }

  const todasChaves = new Set([...sitePorChave.keys(), ...dashPorChave.keys()]);

  function buscarPostagens(idSite, idDashboard) {
    return postagensDashboard
      .filter((p) => {
        const ids = p.livros ?? [];
        return (idDashboard && ids.includes(idDashboard)) || (idSite && ids.includes(idSite));
      })
      .map((p) => ({
        id: p.id,
        titulo: p.titulo,
        etapa: p.etapa,
        publicacao: p.publicacao,
        redes: p.redes,
      }));
  }

  const unificados = [];

  for (const chave of todasChaves) {
    const site = sitePorChave.get(chave);
    const dash = dashPorChave.get(chave);

    if (site && dash) {
      unificados.push({
        idSite: site.id,
        idDashboard: dash.id,
        titulo: site.titulo,
        autor: site.autor,
        editora: site.editora,
        ano: site.ano,
        situacao: dash.situacao,
        novidade: site.novidade,
        chegouEm: site.chegouEm,
        genero: site.genero,
        generoNome: mapaGeneros.get(site.genero) ?? site.genero,
        idade: site.idade,
        idadeNome: mapaIdades.get(site.idade) ?? site.idade,
        categoriaDashboard: dash.categoria,
        precoSite: site.preco,
        precoDashboard: dash.preco,
        estadoSite: site.estado,
        estadoDashboard: dash.estado,
        capaPublic: `public${site.capa}`,
        fotoRealNoDashboard: dash.foto,
        linkSite: `/?livro=${site.id}`,
        linkAcervo: `/acervo?livro=${site.id}`,
        reservaAte: dash.reservaAte ?? null,
        origem: "site+dashboard",
        postagensVinculadas: buscarPostagens(site.id, dash.id),
      });
    } else if (site) {
      unificados.push({
        idSite: site.id,
        idDashboard: null,
        titulo: site.titulo,
        autor: site.autor,
        editora: site.editora,
        ano: site.ano,
        situacao: "Disponível",
        novidade: site.novidade,
        chegouEm: site.chegouEm,
        genero: site.genero,
        generoNome: mapaGeneros.get(site.genero) ?? site.genero,
        idade: site.idade,
        idadeNome: mapaIdades.get(site.idade) ?? site.idade,
        categoriaDashboard: null,
        precoSite: site.preco,
        precoDashboard: null,
        estadoSite: site.estado,
        estadoDashboard: null,
        capaPublic: `public${site.capa}`,
        fotoRealNoDashboard: null,
        linkSite: `/?livro=${site.id}`,
        linkAcervo: `/acervo?livro=${site.id}`,
        reservaAte: null,
        origem: "site",
        avisoIntegracao:
          "Presente só no catálogo do site (src/data/livros.ts); conferir estoque real quando o backend unificar os cadastros.",
        postagensVinculadas: buscarPostagens(site.id, null),
      });
    } else if (dash) {
      unificados.push({
        idSite: null,
        idDashboard: dash.id,
        titulo: dash.titulo,
        autor: dash.autor,
        editora: dash.editora,
        ano: dash.ano,
        situacao: dash.situacao,
        novidade: false,
        chegouEm: dash.entrada,
        genero: null,
        generoNome: null,
        idade: null,
        idadeNome: null,
        categoriaDashboard: dash.categoria,
        precoSite: null,
        precoDashboard: dash.preco,
        estadoSite: null,
        estadoDashboard: dash.estado,
        capaPublic: null,
        fotoRealNoDashboard: dash.foto,
        linkSite: null,
        linkAcervo: null,
        reservaAte: dash.reservaAte ?? null,
        origem: "dashboard",
        avisoIntegracao:
          "Presente só no acervo do dashboard (src/data/dashboard.ts); conferir ficha no site antes de publicar link.",
        postagensVinculadas: buscarPostagens(null, dash.id),
      });
    }
  }

  const compararDisponiveis = (a, b) => {
    if (a.novidade !== b.novidade) return a.novidade ? -1 : 1;
    if ((a.origem === "site+dashboard") !== (b.origem === "site+dashboard")) {
      return a.origem === "site+dashboard" ? -1 : 1;
    }
    const dataCmp = (b.chegouEm ?? "").localeCompare(a.chegouEm ?? "");
    if (dataCmp !== 0) return dataCmp;
    return a.titulo.localeCompare(b.titulo, "pt-BR");
  };

  const disponiveis = unificados.filter((l) => l.situacao === "Disponível").sort(compararDisponiveis);
  const reservados = unificados
    .filter((l) => l.situacao === "Reservado")
    .sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"));
  const vendidos = unificados
    .filter((l) => l.situacao === "Vendido")
    .sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"));

  const postagensResumo = postagensDashboard.map((p) => ({
    id: p.id,
    titulo: p.titulo,
    etapa: p.etapa,
    status: p.status,
    publicacao: p.publicacao,
    redes: p.redes,
    formato: p.formato,
    responsavel: p.responsavel ?? null,
    livros: p.livros,
  }));

  const payload = {
    geradoEm: new Date().toISOString(),
    referenciaHoje: {
      site: modSite.HOJE_LOJA,
      dashboard: modDash.HOJE,
      diasNovidade: modSite.DIAS_NOVIDADE,
    },
    fontes: [
      "src/data/livros.ts",
      "src/data/dashboard.ts",
      "src/data/categorias.ts",
      "src/data/conteudo.ts",
    ],
    resumo: {
      totalDisponiveis: disponiveis.length,
      disponiveisSiteEDashboard: disponiveis.filter((l) => l.origem === "site+dashboard").length,
      novidadesDisponiveis: disponiveis.filter((l) => l.novidade).length,
      reservados: reservados.length,
      vendidos: vendidos.length,
      postagensDashboard: postagensResumo.length,
    },
    disponiveis,
    reservados,
    vendidos,
    postagensDashboard: postagensResumo,
  };

  const pastaAcervo = path.join(RAIZ, "conteudo", "acervo");
  await mkdir(pastaAcervo, { recursive: true });

  await writeFile(
    path.join(pastaAcervo, "disponiveis.json"),
    `${JSON.stringify(payload, null, 2)}\n`,
    "utf8",
  );

  const novidadesDisp = disponiveis.filter((l) => l.novidade);
  const ambosDisp = disponiveis.filter((l) => l.origem === "site+dashboard");
  const soSiteDisp = disponiveis.filter((l) => l.origem === "site");
  const soDashDisp = disponiveis.filter((l) => l.origem === "dashboard");
  const bloqueados = [...reservados, ...vendidos];

  const resumoPostagens = (l) =>
    l.postagensVinculadas.length > 0
      ? l.postagensVinculadas.map((p) => `${p.id} (${p.etapa})`).join(", ")
      : "—";

  const precoTexto = (l) => {
    if (l.precoSite !== null && l.precoDashboard !== null) {
      return l.precoSite === l.precoDashboard
        ? formatarReais(l.precoSite)
        : `${formatarReais(l.precoSite)} (site) / ${formatarReais(l.precoDashboard)} (painel)`;
    }
    return formatarReais(l.precoSite ?? l.precoDashboard);
  };

  const markdown = [
    "# Acervo disponível para conteúdo — sebolinhas",
    "",
    "Arquivo gerado automaticamente pela integração direta com o site e o dashboard.",
    "**Sempre rode `npm run conteudo:sincronizar` antes de iniciar novos roteiros** para garantir que nenhum livro reservado ou vendido entre em pauta.",
    "",
    `- **Referência ("hoje" no protótipo):** site \`${modSite.HOJE_LOJA}\` · dashboard \`${modDash.HOJE}\` (novidade = até ${modSite.DIAS_NOVIDADE} dias)`,
    `- **Fontes lidas:** \`src/data/livros.ts\`, \`src/data/dashboard.ts\`, \`src/data/categorias.ts\`, \`src/data/conteudo.ts\``,
    `- **Resumo:** ${payload.resumo.totalDisponiveis} disponíveis (${payload.resumo.disponiveisSiteEDashboard} confirmados no site + dashboard, ${payload.resumo.novidadesDisponiveis} novidades) · ${payload.resumo.reservados} reservados · ${payload.resumo.vendidos} vendidos · ${payload.resumo.postagensDashboard} postagens no dashboard`,
    "",
    "> **Nota de protótipo:** enquanto o backend único não existe, `src/data/livros.ts` (site) e `src/data/dashboard.ts` (painel) mantêm listas parcialmente diferentes. Dê preferência aos livros confirmados em **site + dashboard** e com `fotoRealNoDashboard: true`.",
    "",
    "## 1. Prioridade — Chegaram agora (disponíveis)",
    "",
    tabelaMarkdown(
      ["Título", "Autor", "Origem", "IDs (site / painel)", "Gênero", "Preço", "Chegou em", "Link no site", "Posts no painel"],
      novidadesDisp.map((l) => [
        l.titulo,
        l.autor,
        l.origem,
        `${l.idSite ?? "—"} / ${l.idDashboard ?? "—"}`,
        l.generoNome ?? l.categoriaDashboard ?? "—",
        precoTexto(l),
        l.chegouEm,
        l.linkSite ?? "—",
        resumoPostagens(l),
      ]),
    ),
    "## 2. Disponíveis no site e no dashboard",
    "",
    tabelaMarkdown(
      ["Título", "Autor", "IDs (site / painel)", "Estado (painel)", "Foto real", "Preço", "Link no site", "Posts no painel"],
      ambosDisp.map((l) => [
        l.titulo,
        l.autor,
        `${l.idSite} / ${l.idDashboard}`,
        l.estadoDashboard,
        l.fotoRealNoDashboard ? "Sim" : "Não",
        precoTexto(l),
        l.linkSite,
        resumoPostagens(l),
      ]),
    ),
    "## 3. Disponíveis apenas no site (protótipo)",
    "",
    tabelaMarkdown(
      ["Título", "Autor", "ID site", "Gênero / Idade", "Preço", "Chegou em", "Link no site"],
      soSiteDisp.map((l) => [
        l.titulo,
        l.autor,
        l.idSite,
        `${l.generoNome} · ${l.idadeNome}`,
        formatarReais(l.precoSite),
        l.chegouEm,
        l.linkSite,
      ]),
    ),
    "## 4. Disponíveis apenas no dashboard (protótipo)",
    "",
    tabelaMarkdown(
      ["Título", "Autor", "ID painel", "Categoria", "Estado", "Foto real", "Preço", "Entrada", "Posts no painel"],
      soDashDisp.map((l) => [
        l.titulo,
        l.autor,
        l.idDashboard,
        l.categoriaDashboard,
        l.estadoDashboard,
        l.fotoRealNoDashboard ? "Sim" : "Não",
        formatarReais(l.precoDashboard),
        l.chegouEm,
        resumoPostagens(l),
      ]),
    ),
    "## 5. Reservados e Vendidos — NÃO produzir conteúdo agora",
    "",
    tabelaMarkdown(
      ["Situação", "Título", "Autor", "IDs (site / painel)", "Reserva até", "Posts vinculados no painel"],
      bloqueados.map((l) => [
        l.situacao,
        l.titulo,
        l.autor,
        `${l.idSite ?? "—"} / ${l.idDashboard ?? "—"}`,
        l.reservaAte ?? "—",
        resumoPostagens(l),
      ]),
    ),
    "## 6. Postagens já planejadas no dashboard (`src/data/conteudo.ts`)",
    "",
    tabelaMarkdown(
      ["ID", "Título", "Etapa", "Status", "Publicação", "Redes", "Formato", "Responsável", "Livros (IDs)"],
      postagensResumo.map((p) => [
        p.id,
        p.titulo,
        p.etapa,
        p.status,
        p.publicacao,
        p.redes.join(", "),
        p.formato,
        p.responsavel ?? "—",
        p.livros.length > 0 ? p.livros.join(", ") : "—",
      ]),
    ),
  ].join("\n");

  await writeFile(path.join(pastaAcervo, "DISPONIVEIS.md"), markdown, "utf8");

  console.log(
    `Sincronização concluída: ${payload.resumo.totalDisponiveis} disponíveis (${payload.resumo.disponiveisSiteEDashboard} em site+dashboard, ${payload.resumo.novidadesDisponiveis} novidades), ${payload.resumo.reservados} reservados, ${payload.resumo.vendidos} vendidos.`,
  );
}

main().catch((erro) => {
  console.error("Erro ao sincronizar acervo para conteúdo:", erro);
  process.exitCode = 1;
});
