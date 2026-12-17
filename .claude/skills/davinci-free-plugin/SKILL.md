---
name: "davinci-free-plugin"
description: "Use ao criar, depurar ou empacotar plugins para o DaVinci Resolve gratuito: scripts Lua (inclusive no sandbox da 21.1), ponte entre app externo e timeline, Fuses, templates Fusion (.setting/.drfx), SFX e assets, motion design e app complementar."
---

# Plugins para o DaVinci Resolve (versão gratuita)

Skill para desenvolver, de forma profissional, extensões que funcionem na versão **gratuita** do DaVinci Resolve. Cobre arquitetura, código Lua (inclusive dentro do sandbox da 21.1), a ponte que deixa um app externo mexer na timeline, Fuses, templates de motion design, SFX e assets, interface (no Inspector ou num app complementar), empacotamento, instalação e testes.

Responda ao usuário em português do Brasil. Código, nomes de API e nomes de arquivo ficam em inglês.

---

## 1. Regra de ouro: confirme a versão antes de escrever código

As regras da versão gratuita mudam entre versões. Antes de propor uma arquitetura, pergunte (ou confirme):

1. Versão exata (DaVinci Resolve > About DaVinci Resolve), por exemplo 20.3, 21.0.4 ou 21.1.
2. Edição: gratuita ou Studio.
3. Sistema: Windows, macOS ou Linux.
4. O que o plugin deve fazer, em uma frase.

Fonte de verdade da API instalada: Help > Documentation > Developer, pasta Scripting, arquivo README.txt. Se o usuário puder anexar esse README, leia antes de usar qualquer função. Ele vale mais que a sua memória e que tutoriais.

Se aparecer a janela "You have reached a limitation in DaVinci Resolve", o recurso é exclusivo do Studio. Não tente contornar.

**Um produto vendido para o público precisa rodar na 21.1 gratuita**, que é a versão mais restrita. Projete sempre para o sandbox (seção 5) e trate as versões antigas como bônus.

---

## 2. O que funciona na versão gratuita

| Recurso | Gratuita | Observação |
|---|---|---|
| Templates Fusion (Titles, Transitions, Generators, Effects) em .setting / .drfx | Sim | Melhor caminho para motion design e para ter controles no Inspector |
| Macros Fusion | Sim | Base dos templates |
| Fuses (ferramentas Fusion escritas em Lua) | Sim | Interface própria no Inspector. Kernels de GPU/DCTL dentro de Fuse: testar antes de depender |
| Expressões e modifiers no Fusion (Follower, Expression, KeyStretcher etc.) | Sim | Ótimo para animação procedural |
| Script Lua rodando por Workspace > Scripts | Sim, sem janela | **Na 21.1 roda num sandbox** (seção 5). O ambiente não é documentado e pode mudar |
| `require` / `Modules/Lua` compartilhados | Até a 21.0.x | **Bloqueado na 21.1 gratuita.** Use o carregador por `loadfile` da seção 5 |
| `io`, `os.execute`, `package`, `ffi`, `bmd.readdir` | Até a 21.0.x | **Bloqueados na 21.1 gratuita.** O script não lê/grava arquivo com `io` nem abre programas |
| `loadfile`, `dofile`, `fusion:SavePrefs` | Até a 21.1.x | **Não existem na 21.2 gratuita** (medido no 21.2.0.6). Não dá para ler nem gravar arquivo com eles |
| `load`/`loadstring`, `setfenv`, `bmd.fileexists`, `bmd.direxists`, `bmd.wait`, `os.time`, `os.getenv`, `fusion:GetPrefs/SetPrefs` (só memória) | Sim, inclusive na 21.2 | Base da ponte com app externo (seção 8) |
| `MediaStorage:GetSubFolderList/GetFileList` e `MediaPool:ExportMetadata` | Sim, inclusive na 21.2 | São o canal de entrada e de saída de arquivos na 21.2 (seção 8) |
| API de projeto, Media Pool, timeline, Fusion comp e render | Sim | Inclusive dentro do sandbox |
| Ponte por arquivo entre app externo e script Lua residente | Sim, inclusive na 21.1 | É assim que plugins comerciais fazem o "1 clique e tá na timeline" (seção 8) |
| Console (Workspace > Console) | Sim | Para testar trechos e ler logs. Na 21.1, o `print()` pode sair mudo em alguns contextos: teste |
| Importar FCPXML, EDL, OTIO, SRT, LUT .cube | Sim | Caminho do app complementar |
| Sound Library com pasta própria indexada | Sim | Biblioteca nativa de SFX (seção 10) |
| Plugins OpenFX (C++) de terceiros | Em geral sim | Caminho avançado. Confirmar na versão do usuário |
| Janelas de script com UIManager (bmd.UIDispatcher) | Não | Exclusivo do Studio. Na 21.1 gratuita retorna `nil` |
| Workflow Integration (painel Electron/HTML) | Não | Exclusivo do Studio |
| External scripting (controlar o Resolve de fora por Python/Node) | Não | Exclusivo do Studio |
| Python | Não, desde a 21.1 | Na 21.0.4 ou antes, só dentro do app. Na 21.1 gratuita, `.py` é ignorado em silêncio |
| DCTL | Não | Exclusivo do Studio |
| Servidor MCP nativo e as ~20 APIs novas da 21.1 | Não | Exclusivo do Studio |

**Ética e licença:** nunca escreva código para liberar recursos do Studio na versão gratuita, nem para burlar a licença. Foi exatamente esse uso que fez a Blackmagic fechar o Python. Se o objetivo do usuário só existe no Studio, diga isso com clareza e ofereça a alternativa legítima mais próxima. Não use a marca DaVinci Resolve de forma que sugira parceria oficial.

**Licença de conteúdo de terceiros:** templates, fontes e SFX de packs comprados podem ser usados pelo usuário, mas não podem ser revendidos nem redistribuídos (nem modificados) num produto dele. Para um produto à venda, crie templates do zero e use fontes com licença que permita distribuição (por exemplo, SIL OFL) e SFX próprios ou royalty-free com direito de redistribuição. Se o usuário pedir para empacotar conteúdo de terceiros para venda, avise.

---

## 3. Escolha a arquitetura (árvore de decisão)

Pergunte o que o plugin precisa fazer e escolha:

1. **Títulos animados, lower thirds, transições, efeitos visuais prontos** → **Template Fusion** (.setting) com controles publicados, empacotado em **.drfx**. A interface é o Inspector: nomes claros, faixas certas, valores padrão bons.
2. **Processar pixels de um jeito que nenhuma ferramenta nativa faz** → **Fuse** em Lua. Para usar na página Edit, embrulhe o Fuse num template de Effects.
3. **Automatizar o projeto** (marcadores, organizar o Media Pool, montar timeline, render em fila) → **Script Lua sem janela** em Workspace > Scripts. As configurações ficam no topo do arquivo ou num arquivo `.lua` de configuração lido com `loadfile`, e as mensagens saem no Console.
4. **Interface rica que só gera arquivos** (gerador de templates, de legendas, de LUTs) → **App complementar** externo que gera arquivos que o Resolve importa: .drfx, .setting, FCPXML, OTIO, SRT, .cube.
5. **Interface rica que age na timeline com 1 clique** (inserir título no playhead, aplicar efeito no clipe, pôr SFX na trilha, legendar a timeline) → **App complementar + script Lua residente (ponte por arquivo)**, seção 8.
6. **Biblioteca de SFX / assets** → arquivos de mídia, nunca template. Ver seção 10.
7. **Efeito de imagem de alto desempenho, nível comercial** → **OpenFX em C++** (avançado; pede compilador e o SDK OpenFX).

Combinações típicas de produto: 1 + 5 (pacote .drfx + app que insere com 1 clique, modelo dos "packs com app"), 1 + 4, ou 1 + 3.

Antes de codar, escreva um plano curto: objetivo, arquitetura escolhida, lista de arquivos, como instalar e como testar. Mostre ao usuário.

---

## 4. Onde ficam os arquivos

Pasta base do Fusion por usuário:
- Windows: `%APPDATA%\Blackmagic Design\DaVinci Resolve\Support\Fusion\`
- macOS: `~/Library/Application Support/Blackmagic Design/DaVinci Resolve/Fusion/`
- Linux: `~/.local/share/DaVinciResolve/Fusion/`

Para todos os usuários:
- Windows: `%PROGRAMDATA%\Blackmagic Design\DaVinci Resolve\Fusion\`
- macOS: `/Library/Application Support/Blackmagic Design/DaVinci Resolve/Fusion/`
- Linux: `/opt/resolve/Fusion/`

Subpastas:
- `Scripts/Utility/` → aparece em Workspace > Scripts em todas as páginas
- `Scripts/Edit/`, `Scripts/Color/`, `Scripts/Deliver/` → só na página correspondente
- `Scripts/Comp/` e `Scripts/Tool/` → página Fusion
- `Templates/Edit/Titles/`, `Templates/Edit/Transitions/`, `Templates/Edit/Generators/`, `Templates/Edit/Effects/`
- `Fuses/`
- `Macros/`
- `Modules/Lua/` → só funciona com `require` até a 21.0.x. Na 21.1 gratuita, guarde os módulos na pasta do seu app e carregue com `loadfile` (seção 5)
- `Profiles/Default/Fusion.prefs` → preferências do Fusion, incluindo o Path Map `Fonts:` e as chaves que a ponte usa

A Mac App Store tem uma versão do Resolve com sandbox de sistema que costuma bloquear scripts e pontes. Recomende a versão do site da Blackmagic.

Os caminhos podem variar entre versões. Para confirmar: na página Fusion, Fusion > Fusion Settings > Path Map. Depois de instalar Fuses ou templates, reinicie o Resolve.

---

## 5. Scripts Lua (automação sem janela) e o sandbox da 21.1

Ambiente: LuaJIT (Lua 5.1). Globais disponíveis: `resolve`, `fusion` (ou `fu`), `bmd`; na página Fusion também existe `comp`.

Regras de Lua que mais causam erro:
- Métodos usam dois-pontos: `project:GetCurrentTimeline()`, não ponto.
- Tabelas começam em 1.
- Quase toda chamada pode devolver `nil`. Verifique sempre.
- Use `print()` e `dump(tabela)` para ver no Console.
- Prefira variáveis `local`.

### 5.1 O sandbox da 21.1 e da 21.2 gratuitas
Em Workspace > Scripts na 21.1 gratuita, **não existem**: `io`, `os.execute`, `package`, `require`, `ffi`, `bmd.readdir` e o `UIManager`.
Na **21.2 gratuita** (medido no 21.2.0.6) também sumiram `loadfile`, `dofile`, `bmd.readfile`, `bmd.openfileexternal` e `fusion:SavePrefs`/`LoadPrefs`. O `os` só tem `clock, date, difftime, getenv, time, tmpname`.
Continuam existindo: `load`, `loadstring`, `setfenv`, `bmd.fileexists`, `bmd.direxists`, `bmd.wait`, `os.time`, `os.getenv`, `rawget`, `jit`, `fusion:GetPrefs`/`SetPrefs` (só em memória) e toda a API do Resolve.
Antes de projetar, rode um script de diagnóstico que liste `_G`, `bmd` e `os` e guarde o resultado com `fusion:SetPrefs`; depois leia no Console com `print(fusion:GetPrefs("Global.X.Diag"))`. O `print` de scripts do menu pode não aparecer no Console.

Consequência na 21.2: **o script vira um arquivo único** (sem `loadfile`, não há como carregar módulos de outros arquivos). Use um build que concatena os módulos como funções locais e um `import(nome)` próprio.

As listas devolvidas pela API (`GetSelectedClips`, `GetItemListInTrack`, `GetSubFolderList`...) trazem uma chave extra `__flags` (número). Itere só as chaves numéricas.

Consequências práticas:
- **Ler dados de fora:** escreva-os como arquivo `.lua` que faz `return { ... }` e leia com `loadfile`. Não dá para ler JSON, CSV ou TXT direto (sem `io`). Se precisar de JSON, mande a string JSON dentro do `return { body = "..." }` e decodifique com uma biblioteca em Lua puro (por exemplo dkjson, carregada por `loadfile`).
- **Gravar dados para fora:** não há `io`. O canal que sobra é `fusion:SetPrefs("Global.MeuPlugin.Chave", valor)` + `fusion:SavePrefs()`, que grava no `Fusion.prefs`, que um app externo consegue ler.
- **Abrir um programa externo:** não dá. O usuário abre o app por conta própria (atalho, menu Iniciar), ou o app fica observando um pedido gravado nas prefs.
- **Módulos:** substitua `require` por um carregador próprio:

```lua
local MODULOS = [[C:\caminho\do\app\modules]]  -- o instalador preenche
local carregados = {}
local function carregar(nome)
  if carregados[nome] then return carregados[nome] end
  local chunk, err = loadfile(MODULOS .. "\\" .. nome .. ".lua")
  if not chunk then error("Modulo " .. nome .. " nao encontrado: " .. tostring(err), 0) end
  carregados[nome] = chunk()
  return carregados[nome]
end
```

- **Detectar o sistema sem `ffi`:** `local so = (rawget(_G, "jit") and jit.os) or (os.getenv("WINDIR") and "Windows") or "OSX"`.
- **Caminhos no Windows:** strings vindas de `os.getenv` chegam em ANSI. Nomes de usuário com acento podem quebrar. Prefira que o instalador grave o caminho absoluto já pronto dentro do script (placeholder `[[__CAMINHO__]]`).
- **Detectar o modo restrito** e avisar com clareza:

```lua
local SANDBOX = (rawget(_G, "io") == nil) or (rawget(_G, "require") == nil)
```

### 5.2 Esqueleto padrão (compatível com o sandbox)

```lua
-- MeuPlugin_Marcadores.lua  (salvar em Scripts/Utility/)
local NOME = "MeuPlugin"
local VERSAO = "1.1.0"

-- ===== CONFIGURACAO (o usuario edita aqui) =====
local CONFIG = {
  intervaloSegundos = 10,
  cor = "Blue",
}
-- ===============================================

local function log(msg) print("[" .. NOME .. "] " .. tostring(msg)) end

local function falhar(msg)
  log("ERRO: " .. msg)
  error(msg, 0)
end

local function principal()
  if not resolve then falhar("Rode pelo menu Workspace > Scripts.") end
  local pm = resolve:GetProjectManager()
  local project = pm and pm:GetCurrentProject()
  if not project then falhar("Nenhum projeto aberto.") end
  local timeline = project:GetCurrentTimeline()
  if not timeline then falhar("Nenhuma timeline aberta.") end

  local fps = tonumber(timeline:GetSetting("timelineFrameRate")) or 24
  local duracao = timeline:GetEndFrame() - timeline:GetStartFrame()
  local passo = math.floor(CONFIG.intervaloSegundos * fps)

  local total = 0
  for f = 0, duracao - 1, passo do
    if timeline:AddMarker(f, CONFIG.cor, "Marcador", "", 1) then total = total + 1 end
  end
  log(string.format("v%s: %d marcadores criados em '%s'.", VERSAO, total, timeline:GetName()))
end

local ok, err = pcall(principal)
if not ok then log("Falhou: " .. tostring(err)) end
```

### 5.3 Chamadas mais usadas
Confira as assinaturas no README.txt da versão instalada.

- **Projeto:** `resolve:GetProjectManager()`, `pm:GetCurrentProject()`, `project:GetSetting(nome)`, `resolve:OpenPage("edit")`
- **Media Pool:** `project:GetMediaPool()`, `mediaPool:GetRootFolder()`, `mediaPool:AddSubFolder(pasta, nome)`, `mediaPool:SetCurrentFolder(pasta)`, `mediaPool:ImportMedia({caminho1, caminho2})`, `mediaPool:CreateEmptyTimeline(nome)`, `mediaPool:AppendToTimeline(...)`
- **Timeline:** `timeline:GetName()`, `GetStartFrame()`, `GetEndFrame()`, `GetSetting("timelineFrameRate")`, `GetTrackCount("video")`, `GetTrackName("audio", n)`, `AddTrack("video")`, `GetItemListInTrack("video", n)`, `GetCurrentTimecode()`, `SetCurrentTimecode(tc)`, `GetCurrentVideoItem()`, `AddMarker(frame, cor, nome, nota, duracao)`, `GetMarkers()`, `InsertFusionTitleIntoTimeline(nome)`, `InsertTitleIntoTimeline(nome)`, `InsertFusionGeneratorIntoTimeline(nome)`, `InsertFusionCompositionIntoTimeline()`, `CreateCompoundClip(itens, info)`, `DeleteClips(itens)`
- **Item da timeline:** `item:GetName()`, `GetStart()`, `GetEnd()`, `GetDuration()`, `SetProperty(chave, valor)` (ZoomX, ZoomY, Pan, Tilt, RotationAngle, CropLeft…, CompositeMode, Opacity), `SetClipColor("Green")`, `GetFusionCompCount()`, `GetFusionCompByIndex(i)`, `AddFusionComp()`, `ImportFusionComp(caminho)`
- **Comp e ferramentas do Fusion:** `comp:FindTool("Template")`, `comp:FindToolByID("TextPlus")`, `tool:SetInput("StyledText", "texto")`, `tool:GetInput(nome)`, `tool:GetData(chave)` / `tool:SetData(chave, valor)` (para marcar clipes do seu plugin sem mudar o nome visível)
- **Render:** `project:SetRenderSettings({...})`, `project:AddRenderJob()`, `project:StartRendering(id)`, `project:GetRenderJobStatus(id)`, `project:IsRenderingInProgress()`

### 5.4 Receitas de timeline

**Frame do playhead** (timecode sem drop-frame; trate drop-frame à parte se `timelineDropFrameTimecode` for "1"):

```lua
local function frameDoPlayhead(timeline)
  local fps = math.floor(tonumber(timeline:GetSetting("timelineFrameRate")) + 0.5)
  local h, m, s, f = timeline:GetCurrentTimecode():match("(%d+):(%d+):(%d+)[:;](%d+)")
  return ((tonumber(h) * 3600 + tonumber(m) * 60 + tonumber(s)) * fps) + tonumber(f)
end
```

O valor resultante é absoluto (já inclui o início da timeline, normalmente 01:00:00:00). É o mesmo referencial de `item:GetStart()` e do `recordFrame`.

**Inserir com controle de trilha e posição** (título do Media Pool, clipe ou SFX):

```lua
local itens = mediaPool:AppendToTimeline({{
  mediaPoolItem = item,         -- MediaPoolItem
  startFrame    = 0,            -- in do clipe de origem (frames do clipe)
  endFrame      = duracao,      -- out do clipe de origem
  recordFrame   = math.floor(frameDoPlayhead(timeline) + 0.5), -- onde entra na timeline (INTEIRO na 21)
  trackIndex    = 2,            -- trilha de destino
  mediaType     = 1,            -- 1 = só vídeo, 2 = só áudio
}})
```

Cuidados confirmados na prática:
- Na 21, `recordFrame`, `startFrame` e `endFrame` precisam ser **inteiros**. Arredonde sempre.
- `AppendToTimeline` não avisa quando a inserção é bloqueada (trilha travada, clipe no caminho). Confira o retorno e o `GetFusionCompCount()` do item; destrave a trilha antes, se for o caso, e use uma trilha nova (`AddTrack`) para não sobrescrever.
- Se a trilha não existir, crie com `timeline:AddTrack("video")` ou `("audio")` antes.
- Para inserir vários de uma vez, mande a lista inteira numa chamada (mais rápido). Se falhar, tente um por um.

**Inserir um título do Effects Library no playhead e preencher o texto:**

```lua
timeline:SetCurrentTimecode(tc)  -- posiciona o playhead, se preciso
local item = timeline:InsertFusionTitleIntoTimeline("Nome Exato Do Titulo")
local comp = item and item:GetFusionCompByIndex(1)
local txt = comp and (comp:FindTool("Template") or comp:FindToolByID("TextPlus"))
if txt then txt:SetInput("StyledText", "Meu texto") end
```

Para títulos em macro com controles publicados, procure a ferramenta do macro (pelo nome do macro) e use `SetInput` nos nomes dos controles publicados.

**Efeito num clipe:** `item:ImportFusionComp(caminho.comp)` aplica uma composição pronta no clipe; `item:SetProperty("ZoomX", 1.2)` muda propriedades estáticas do Inspector. Keyframes de propriedades da página Edit não são acessíveis por script: animação vai no Fusion (comp no clipe, ou template de Effects aplicado num clipe de ajuste).

**Cortes (silêncio, J-cut):** a API não tem lâmina. A técnica é calcular os trechos a manter e montar **uma timeline nova** com `AppendToTimeline`, passando `startFrame`/`endFrame` de cada trecho do clipe de origem. Para J-cut e L-cut, mande vídeo (`mediaType = 1`) e áudio (`mediaType = 2`) com offsets diferentes. Sempre numa cópia, nunca na timeline original.

**Exportar áudio para transcrever:** `SetRenderSettings({ ExportVideo = false, ExportAudio = true, TargetDir = pasta, CustomName = nome, SelectAllFrames = true })` → `AddRenderJob()` → `StartRendering(id)` → acompanhe com `GetRenderJobStatus(id)` (`CompletionPercentage`) e `bmd.wait`. Depois **restaure** as configurações de render do usuário (pelo menos ExportVideo/ExportAudio = true) e apague o job do seu plugin da fila.

### 5.5 Segurança do projeto do usuário
- Operações em lote: antes, duplique a timeline (`timeline:DuplicateTimeline(nome)` quando existir na versão) ou peça para o usuário salvar. Nem toda ação de script entra no Ctrl+Z.
- Modo **não destrutivo** por padrão: em vez de substituir, crie trilha nova por cima e desabilite a antiga.
- Nunca apague clipes, pastas ou arquivos sem confirmação explícita, dada nas configurações do script.
- Mostre no Console um resumo do que foi feito.

---

## 6. Templates Fusion e motion design

### Fluxo de criação
1. Na página Edit, adicione um Fusion Composition ou um Text+ e abra na página Fusion.
2. Monte os nós (Text+, Background, Transform, Merge, Mask etc.).
3. Selecione os nós > botão direito > Macro > Create Macro.
4. Publique só os controles que o usuário precisa, com nomes em português e em ordem lógica.
5. Salve o .setting em `Templates/Edit/Titles/<Pacote>/` (ou Transitions, Generators, Effects).

### Estrutura de um .setting (é uma tabela Lua)

```lua
{
  Tools = ordered() {
    MeuTitulo = MacroOperator {
      Inputs = ordered() {
        Texto = InstanceInput { SourceOp = "Text1", Source = "StyledText", Name = "Texto" },
        Cor = InstanceInput { SourceOp = "Text1", Source = "Red1", Name = "Cor", ControlGroup = 1 },
        CorG = InstanceInput { SourceOp = "Text1", Source = "Green1", ControlGroup = 1 },
        CorB = InstanceInput { SourceOp = "Text1", Source = "Blue1", ControlGroup = 1 },
      },
      Outputs = {
        MainOutput1 = InstanceOutput { SourceOp = "Merge1", Source = "Output" },
      },
      ViewInfo = GroupInfo { Pos = { 0, 0 } },
      Tools = ordered() {
        -- nos internos (Text1, Merge1, ...) gerados pelo Fusion
      },
    },
  },
  ActiveTool = "MeuTitulo",
}
```

O mais confiável é montar no Fusion, salvar e editar o .setting gerado, em vez de escrever do zero. Dê **nome único** a cada macro (por exemplo `MeuPacoteSlideLeft`), nunca `MacroTool1`, para o script encontrar a ferramenta com `FindTool`.

### Animação por letra e por palavra
- **Follower** no StyledText do Text+: Delay (atraso entre caracteres), Order (ordem de revelação), e propriedades por caractere (Offset, Size, Opacity, cor, blur). Ative Character Level e ajuste Delay/Overlap.
- **Por palavra sincronizada com a fala** (estilo "ultra sync"): com os timestamps por palavra da transcrição, calcule o atraso de cada palavra em relação ao início do bloco e grave nos keyframes do Follower, ou gere um clipe por palavra se o template não suportar.
- **KeyStretcher** (`AnimationKeyframeStretcher`): mantém a velocidade de entrada e saída quando o usuário estica o clipe. Ajuste `StretchStart` (fim da entrada) e `StretchEnd` (início da saída). Sem ele, a animação "estica junto".
- **Contador:** expressão no texto (por exemplo `Text(floor(Number * time))`) ou o modifier Number.
- **Vários estilos no mesmo texto, neon, arco-íris:** Character Level Styling, Shading Elements (fill, outline, shadow, background) e Glow.
- **Lógica dentro do macro:** dá para guardar código Lua no `CustomData` do macro e executá-lo com `loadstring` (é assim que plugins aplicam animações nomeadas como PopIn/SlideUp por script). Presets podem ser o mapa de valores dos controles publicados, lidos com `tool:GetData("GetInputValues")` e gravados com `SetInputValues` quando o macro expõe isso, ou com `GetInput`/`SetInput` controle a controle.

### Princípios de motion design
- **Easing sempre:** nada linear em entrada e saída. Use o Spline Editor com curvas suaves (ease out na entrada, ease in na saída).
- **Tempo:** entradas de 10 a 20 frames a 24/30 fps. Saídas um pouco mais rápidas que as entradas.
- **Escalonamento:** elementos em sequência com 2 a 4 frames de atraso entre eles. Para letras ou palavras, use o Follower.
- **Hierarquia:** um elemento principal, um secundário. Nada disputa atenção.
- **Independência de resolução:** coordenadas do Fusion são normalizadas (0 a 1). Evite valores em pixel fixo. Teste em 1080p, 4K e vertical 9:16.
- **Área segura:** texto dentro de cerca de 90% do quadro.
- **Duração ajustável:** KeyStretcher, ou expressões com `comp.RenderEnd`, para o usuário poder esticar o título na timeline.
- **Desempenho:** evite blur pesado e muitas camadas. Muitos Text+ animados pesam a timeline: oriente o usuário a usar playback em Half/Quarter e Render Cache em Smart.
- **Valores padrão bonitos:** o template precisa ficar bom ao ser arrastado, sem nenhum ajuste.

### Interface no Inspector (a interface possível dentro do Resolve gratuito)
- Poucos controles, bem nomeados: Texto, Cor principal, Cor de destaque, Tamanho, Posição, Velocidade.
- Agrupe cor com ControlGroup. Separe em páginas (Controles e Avançado).
- Faixas e limites que façam sentido (por exemplo, velocidade de 0,5 a 2).
- Seja consistente entre todos os templates do pacote.

### Fontes
- Fontes instaladas "só para o usuário" no Windows (`%LOCALAPPDATA%\Microsoft\Windows\Fonts`) aparecem no Text da página Edit, mas **não** nos títulos Fusion, porque o Path Map `Fonts:` aponta só para `C:\Windows\Fonts`. Soluções: instalar para todos os usuários (pede administrador), ou acrescentar a pasta do usuário ao `Fonts:` no `Fusion.prefs` com o Resolve **fechado** (ele regrava o arquivo ao sair) e com backup.
- Confira o nome de família (name ID 1) das fontes: o Fusion procura por ele. Fontes com nome interno errado não aparecem com o nome esperado.

### Empacotar em .drfx
Um .drfx é um ZIP renomeado cuja raiz espelha a pasta Templates:

```
MeuPacote.drfx  (zip)
└── Edit/
    ├── Titles/MeuPacote/Titulo Moderno.setting
    ├── Titles/MeuPacote/Titulo Moderno.png     (thumbnail opcional, mesmo nome)
    └── Transitions/MeuPacote/Deslize.setting
```

O usuário instala com dois cliques no arquivo ou arrastando para dentro do Resolve, e depois reinicia. Fuses e scripts não vão no .drfx: são copiados para as pastas da seção 4 (por um instalador ou pelo README). O Resolve só aceita thumbnail estática; prévia animada vai num catálogo HTML ou no app.

---

## 7. Fuses (ferramentas em Lua)

Arquivo `.fuse` em `Fusion/Fuses/`. Esqueleto:

```lua
FuRegisterClass("MeuPacote_Brilho", CT_Tool, {
  REGS_Name = "Brilho Suave",
  REGS_Category = "Fuses\\MeuPacote",
  REGS_OpIconString = "BrS",
  REGS_OpDescription = "Ajusta o brilho com controle simples",
  REG_Version = 100,
})

function Create()
  InGanho = self:AddInput("Ganho", "Ganho", {
    LINKID_DataType = "Number",
    INPID_InputControl = "SliderControl",
    INP_Default = 1.0,
    INP_MinScale = 0.0,
    INP_MaxScale = 2.0,
  })
  InImage = self:AddInput("Input", "Input", { LINKID_DataType = "Image", LINK_Main = 1 })
  OutImage = self:AddOutput("Output", "Output", { LINKID_DataType = "Image", LINK_Main = 1 })
end

function Process(req)
  local img = InImage:GetValue(req)
  local g = InGanho:GetValue(req).Value
  local out = img:CopyOf()
  local p = Pixel()
  for y = 0, img.Height - 1 do
    for x = 0, img.Width - 1 do
      img:GetPixel(x, y, p)
      p.R, p.G, p.B = p.R * g, p.G * g, p.B * g
      out:SetPixel(x, y, p)
    end
  end
  OutImage:Set(req, out)
end
```

- Loop por pixel em Lua é lento: serve para protótipo. Para produção, use os métodos nativos da classe Image descritos na documentação de Fuses (Fusion Fuse SDK) e teste o desempenho em 4K.
- Nomes de classe com prefixo do pacote, para evitar conflito.
- Mudou o .fuse? Reinicie o Resolve ou recarregue o Fuse na página Fusion.
- Fuses rodam no ambiente de render do Fusion, não no de Workspace > Scripts. Teste na 21.1 se o seu Fuse usa algo além de Image/Pixel.

---

## 8. Ponte entre app externo e timeline (o "1 clique e tá na timeline")

### 8.0 Canal que funciona na 21.2 gratuita (validado no 21.2.0.6 em 15/11/2026)

Sem `loadfile` e sem `SavePrefs`, o canal usa só a API do Resolve:

```
App ── cria pastas <home>\MeuApp\ponte\in\q_<id>_<n>of<total>_<base32 do pedido> ──▶ Lua: resolve:GetMediaStorage():GetSubFolderList(IN)
                                                                                     junta os pedaços, decodifica base32, loadstring + setfenv({})
App ◀── lê <home>\MeuApp\ponte\out\a_<id>.csv (UTF-16LE com BOM; coluna "Comments") ── Lua: item:SetMetadata({Comments = base64(json)})
                                                                                         mediaPool:ExportMetadata(OUT.."\\a_"..id..".csv", {item})
```

- A pasta da ponte precisa ser **visível**: o Media Storage ignora o AppData (pastas ocultas). Ex.: `%USERPROFILE%\MeuApp\ponte`.
- `GetFileList` só lista arquivos de mídia; nomes de **subpastas** não têm esse filtro e não há cache (cerca de 16 ms por listagem).
- Nome de pasta: base32 minúsculo (o Windows não diferencia maiúsculas), até cerca de 150 caracteres por pedaço; pedidos longos vão em várias pastas.
- O item que carrega a resposta é uma timeline vazia do próprio plugin (`mediaPool:CreateEmptyTimeline`) numa pasta própria do Media Pool, criada uma vez por projeto. `CreateEmptyTimeline` torna a timeline nova a atual: restaure com `project:SetCurrentTimeline(anterior)` e `mediaPool:SetCurrentFolder(anterior)`.
- Mande um "recebido" (`k_<id>.csv`) antes de executar, e depois a resposta (`a_<id>.csv`). O app apaga as pastas do pedido e os CSVs.
- O CSV vem em **UTF-16LE com BOM**: decodifique pelo BOM antes de ler.
- Implementação de referência: projeto Retenção (`plugins/retencao/bridge/transport.lua` e `app/bridge.js`).

### 8.1 Canal antigo (até a 21.1.x), por arquivo e prefs

Na versão gratuita não existe painel dentro do Resolve (sem UIManager nem Workflow Integration) e, na 21.1, o script não abre socket nem grava arquivo. Até a 21.1, um app externo conseguia mandar comandos para a timeline assim:

```
[App desktop (Tauri/Electron): UI, biblioteca, prévia, login, licença]
        │ 1. grava o pedido em <pasta da ponte>\request.lua  (return { id = "...", body = "<json>" })
        ▼
[Script Lua residente, aberto 1x por sessão em Workspace > Scripts > MeuApp]
        │ 2. vê o arquivo (bmd.fileexists), lê com loadfile, executa o comando na API
        │ 3. responde: fusion:SetPrefs("Global.MeuApp.Response", id .. ":" .. base64(json)) + fusion:SavePrefs()
        ▼
[App lê o Fusion.prefs, acha a resposta pelo id e atualiza a UI ("conectado")]
```

Regras do protocolo:
- **O app grava de forma atômica:** escreve num arquivo temporário e renomeia para `request.lua`, para o Lua nunca ler pela metade. Se o `loadfile` falhar, o Lua só tenta de novo no próximo ciclo.
- **Um id único por pedido** (por exemplo, milissegundos + contador). O Lua guarda o último id tratado e ignora repetidos (ele não consegue apagar o arquivo). Ignore pedidos velhos (mais de 2 minutos).
- **Ack antes de executar:** grave `Ack = id` assim que ler, para o app saber que a ponte está viva mesmo se o comando demorar.
- **Resposta em base64:** evita problemas de aspas, quebras de linha e acentos no `Fusion.prefs`. Bytes acima de 127 (acentos em ANSI ou UTF-8) precisam de tratamento: escape antes de codificar.
- **Erros:** responda sempre um JSON, com `{ "error": "...", "detail": "...", "func": "..." }` em caso de falha. Envolva cada comando em `pcall`.
- **Loop leve:** `bmd.wait(0.05)` entre verificações e leitura de prefs de controle (parar, "está vivo?") só algumas vezes por segundo. Não grave prefs no ocioso e não chame `SavePrefs` sem resposta para dar: chamadas ao `fusion` passam pela fila de interface do Resolve, e excesso pode travar ou derrubar o app ao fechar.
- **Uma ponte só:** ao abrir o script de novo, ele deve pedir ao loop antigo para sair (pref `Stop` com um token novo) e assumir. Use uma pref `Owner` para o loop antigo perceber que perdeu a vez.
- **Não rode o loop por `fusion:Execute`** nem em script de inicialização: isso prende o executor de scripts do Fusion a sessão inteira.
- **O usuário abre o script uma vez por sessão.** Diga isso na UI do app ("Abra Workspace > Scripts > MeuApp para conectar") e mostre um indicador de conexão.
- **Comandos mínimos sugeridos:** `Ping`, `GetTimelineInfo` (fps, duração, trilhas), `InsertTitle`, `ApplyEffect`, `AddAudio`, `ExportAudio` + `GetExportProgress`, `JumpToTime`, `Exit`. Cada comando existe dos dois lados (handler no Lua e chamada no app). Se faltar de um lado, falha em silêncio.

Esqueleto do loop (simplificado):

```lua
-- MeuApp.lua (Scripts/Utility). O instalador troca os placeholders.
local PONTE = [[__PASTA_DA_PONTE__]]      -- ex.: %LOCALAPPDATA%\MeuApp\bridge
local MODULOS = [[__PASTA_DOS_MODULOS__]]
local PEDIDO = PONTE .. "\\request.lua"

local json = assert(loadfile(MODULOS .. "\\dkjson.lua"))()
local b64 = assert(loadfile(MODULOS .. "\\base64.lua"))()

local function responder(id, tabela)
  local valor = id .. ":" .. b64(json.encode(tabela))
  for _ = 1, 5 do
    local ok = pcall(function()
      fusion:SetPrefs("Global.MeuApp.Response", valor)
      fusion:SavePrefs()
    end)
    if ok then return end
    bmd.wait(0.05)
  end
end

local comandos = {
  Ping = function() return { ok = true, versao = "1.0.0" } end,
  GetTimelineInfo = function()
    local tl = resolve:GetProjectManager():GetCurrentProject():GetCurrentTimeline()
    if not tl then return { error = "Nenhuma timeline aberta" } end
    return { nome = tl:GetName(), fps = tl:GetSetting("timelineFrameRate"),
             trilhasVideo = tl:GetTrackCount("video"), trilhasAudio = tl:GetTrackCount("audio") }
  end,
  -- InsertTitle, AddAudio, ... (seção 5.4)
}

local ultimoId = nil
local token = tostring(os.time()) .. tostring({})
fusion:SetPrefs("Global.MeuApp.Stop", token)  -- pede para loops antigos saírem
bmd.wait(0.5)
fusion:SetPrefs("Global.MeuApp.Owner", token)

local tick = 0
while true do
  tick = tick + 1
  if tick >= 10 then
    tick = 0
    local dono = fusion:GetPrefs("Global.MeuApp.Owner")
    if dono ~= token then break end  -- outra instância assumiu
  end
  if bmd.fileexists(PEDIDO) then
    local chunk = loadfile(PEDIDO)
    local ok, req = false, nil
    if chunk then ok, req = pcall(chunk) end
    if ok and type(req) == "table" and req.id and req.id ~= ultimoId then
      ultimoId = req.id
      pcall(function() fusion:SetPrefs("Global.MeuApp.Ack", req.id); fusion:SavePrefs() end)
      local dados = json.decode(req.body or "{}")
      local fn = dados and comandos[dados.func]
      local okCmd, res = pcall(function()
        if not fn then error("Comando desconhecido: " .. tostring(dados and dados.func)) end
        return fn(dados)
      end)
      responder(req.id, okCmd and res or { error = tostring(res), func = dados and dados.func })
      if dados and dados.func == "Exit" then break end
    end
  end
  bmd.wait(0.05)
end
```

Lado do app: grava `request.lua` de forma atômica, espera o `Ack` (timeout curto, por exemplo 3 s, para dizer "ponte desconectada") e depois a `Response` com o mesmo id (timeout longo para comandos lentos como export de áudio). O `Fusion.prefs` fica em `.../Fusion/Profiles/Default/Fusion.prefs`.

Referência aberta (licença MIT) que implementa exatamente isso em produção: **AutoSubs** (github.com/tmoroney/auto-subs), arquivos `Resolve-Integration/README.md`, `AutoSubs-App/src-tauri/resources/modules/bootstrap.lua` e `autosubs_core.lua`. Leia antes de implementar e respeite a licença (mantenha o aviso de copyright se copiar código).

---

## 9. App complementar (interface rica)

Quando o usuário quer uma interface bonita de verdade, ela fica num app externo:
- **Só gerar arquivos** (seção 3, item 4): o app escreve .setting (tabela Lua como texto) e compacta em .drfx; gera FCPXML ou OTIO para File > Import > Timeline; gera .srt; gera LUT .cube.
- **Agir na timeline** (seção 3, item 5): o app usa a ponte da seção 8.

Funções que o app costuma concentrar (é o que os produtos comerciais fazem):
- Instalar e atualizar os pacotes (.drfx, script Lua, módulos, fontes).
- Biblioteca com busca, categorias, favoritos e prévia em vídeo.
- Assets grandes baixados sob demanda (não no instalador).
- Transcrição com timestamps por palavra: whisper.cpp / faster-whisper local (offline, grátis) ou API paga. O áudio vem do render só de áudio (seção 5.4).
- Login, licença e ativação por máquina, atualizações, tutorial interativo e suporte.

Para o design dessa interface, use a skill **frontend-design**. Para testar o app web, use **webapp-testing**. A pilha sugerida é HTML/CSS/JS (ou React) empacotado com Tauri (leve) ou Electron (mais simples para quem vem de JS).

---

## 10. SFX, músicas, overlays e outros assets

SFX **não** entram na aba Effects. A Effects Library só lista receitas (templates Fusion, OFX, Fairlight FX). O Fusion só gera imagem, e os Audio FX processam um áudio existente. Um arquivo de som é mídia e mora em outro lugar.

Caminhos, do mais simples ao mais completo:
1. **Sound Library** (página Edit ou Fairlight): no painel Sound Library, opção **Add Library** apontando para a pasta de SFX. O Resolve indexa, permite buscar pelo nome, ouvir a prévia e arrastar. Isso é feito pelo usuário uma vez. Não há API documentada para registrar a pasta por script: o instalador organiza a pasta e o README ensina o passo.
2. **Power Bins** (Media Pool > Show Power Bins): bins que aparecem em todos os projetos do banco de dados. Bom para overlays e SFX favoritos.
3. **Pela ponte** (seção 8), estilo "1 clique": `mediaPool:ImportMedia({caminho})` e depois `AppendToTimeline` com `mediaType = 2`, `trackIndex` de uma trilha de áudio e `recordFrame` no playhead (seção 5.4). Para overlays de vídeo, `mediaType = 1` numa trilha de vídeo acima, com `item:SetProperty("CompositeMode", ...)` se precisar de modo de mesclagem. Organize os importados numa pasta própria do Media Pool (por exemplo "MeuApp SFX") e reaproveite o MediaPoolItem se o arquivo já foi importado.

Organização dos arquivos: nomes descritivos e pesquisáveis (`whoosh_rapido_01.wav`), pastas por categoria, WAV 48 kHz, e normalização de volume consistente no pacote.

---

## 11. Fluxo de trabalho profissional

Estrutura de repositório sugerida:

```
meu-plugin/
├── README.md            (pt-BR: o que faz, versões testadas, instalação, uso)
├── CHANGELOG.md
├── src/
│   ├── scripts/         (.lua → Scripts/Utility; com placeholders de caminho)
│   ├── modules/         (módulos carregados por loadfile: dkjson, base64, comandos)
│   ├── fuses/           (.fuse)
│   └── templates/       (.setting, na estrutura Edit/Titles/...)
├── app/                 (app complementar, se houver)
├── tools/
│   ├── build_drfx       (compacta templates em .drfx)
│   ├── install_windows.ps1
│   └── install_macos.sh
└── tests/
    └── checklist.md
```

Regras:
- Versionamento semântico (1.0.0) e versão visível no log, no comando `Ping` e no nome do pacote.
- Um passo por vez: escreva, instale, teste no Resolve, e só então siga.
- O instalador grava os caminhos absolutos dentro do script Lua (placeholders). Assim, atualizar o app não exige reinstalar o script.
- Checklist de teste para cada entrega: instalação limpa; projeto vazio; projeto real; 24, 30 e 60 fps; 1080p, 4K e vertical; **gratuita 21.1 (sandbox), gratuita 21.0.4 e Studio**; Windows e macOS; usuário com acento no nome; trilha travada; nenhuma timeline aberta; mensagens de erro compreensíveis.
- Peça ao usuário prints do Console ou do Inspector quando algo falhar. Leia o erro antes de mudar o código.
- Não invente funções da API. Se não tiver certeza, diga, e peça o README.txt ou teste no Console primeiro.
- O Console da 21.1 roda Lua (e Python só no Studio): bom lugar para testar uma chamada antes de pôr no plugin. Lembre que o ambiente do Console pode ter permissões diferentes das de Workspace > Scripts: teste o comportamento final pelo menu Scripts.

---

## 12. Combinação com outras skills

- **superpowers** (obra/superpowers): planejamento, testes e depuração sistemática. Use para o método.
- **frontend-design**: interface do app complementar e identidade visual dos templates.
- **webapp-testing**: testes automáticos do app complementar web.
- **mcp-builder**: só se o objetivo for a IA conversar com o plugin. (O servidor MCP nativo da 21.1 é só do Studio.)
- **davinci-resolve-mcp** (samuelgursky, docs/SKILL.md): referência extra da API, de Fuse e de templates.

---

## 13. Checklist antes de entregar

- [ ] Funciona na versão gratuita informada pelo usuário e, se for produto público, na **21.1 gratuita** (sem `io`, `os.execute`, `require`, `ffi`, UIManager).
- [ ] Nada exclusivo do Studio e nenhum conteúdo de terceiros redistribuído sem licença.
- [ ] Todos os caminhos de instalação estão corretos para o sistema dele (e funcionam com acento no nome do usuário).
- [ ] Erros tratados com mensagem clara em português (no Console e, se houver app, na interface).
- [ ] Nenhuma ação destrutiva sem confirmação ou backup; modo não destrutivo por padrão.
- [ ] Valores de frame inteiros nas chamadas de timeline; retorno de `AppendToTimeline` conferido.
- [ ] Ponte (se houver): id único, ack, resposta em base64, timeout no app, uma instância só, loop leve.
- [ ] Controles do Inspector com nomes claros e valores padrão bonitos.
- [ ] Animações com easing e KeyStretcher, testadas em mais de uma resolução e taxa de quadros.
- [ ] README com instalação passo a passo e lista do que foi testado.
- [ ] Versão e changelog atualizados.
