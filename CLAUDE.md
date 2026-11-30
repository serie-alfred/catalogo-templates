# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Product flow

End users open `/gerador` and visually compose an e-commerce theme by drag-and-dropping pre-made components and tweaking visual variables (colors, fonts) that drive the components' appearance. When they finish, they export — the app screenshots desktop+mobile previews and emails the resulting theme configuration as a `config.json` attachment to the team. A developer then feeds that JSON into a separate downstream system that materializes the actual storefront theme. **This repo only produces the catalog UI, the previews, and the JSON; it does not generate the deployed theme itself.**

The catalog components are **mock replicas** of the real platform components. For VTEX, the real components live in the sibling repo `../faststore.starter`, and each VTEX `LayoutItem` in `layoutData.ts` carries a `path` pointing to its counterpart there. See **[docs/CATALOGO-E-FASTSTORE.md](docs/CATALOGO-E-FASTSTORE.md)** for why this catalog exists and how to find a preview component's FastStore reference (used as the source of truth for layout, Swiper config, and styles).

## Commands

Yarn is the canonical package manager (per [README.md](README.md)) — do not run `npm install` here.

```bash
yarn dev       # next dev
yarn build     # next build (ESLint runs as part of the build — see next.config.ts)
yarn lint      # next lint
yarn start     # next start (production)
yarn checkout:sync [--sha <sha>] [--repo <pasta>]   # vendoriza UM commit do ../checkout-vtex (ver "Modo Checkout")
```

O `yarn dev` fixa a 5503. Com a porta ocupada (outra sessão), suba `yarn next dev -p <porta>` e rode o
funil com `FUNIL_BASE_URL=http://localhost:<porta>`; o `2-checkout` quer o dev **sem KV**
(`env KV_REST_API_URL= KV_REST_API_TOKEN= UPSTASH_REDIS_REST_URL= UPSTASH_REDIS_REST_TOKEN= yarn next dev -p 5511`).

There is no test runner. Verification is `yarn funil` — the stages in [scripts/funil/](scripts/funil/) covering catalog integrity, the editor, the export and the theme the generator assembles from it. See [scripts/funil/README.md](scripts/funil/README.md) for what each one proves and what it needs. It wants `yarn dev` up, a Chrome (or `CHROME_PATH`), and — for `2-fidelidade` — the starter's own `yarn dev` on :3000; the preflight aborts the whole run when that one is missing, so reach for a single stage (`yarn funil 1`) when you only need the static checks.

### Required env vars

`.env.example` lists them (the `UPSTASH_REDIS_REST_URL`/`_TOKEN` fallback the KV code also reads is left out: it is an alternative to the `KV_*` pair). The full set used at runtime:

- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_EMAIL` — used by [src/app/gerador/api/send-email/route.ts](src/app/gerador/api/send-email/route.ts) (Nodemailer; sends the exported layout JSON as an attachment).
- `GOOGLE_FONTS_API_KEY` — used by [src/app/gerador/api/fonts/route.ts](src/app/gerador/api/fonts/route.ts) to proxy the Google Fonts list.
- `KV_REST_API_URL`, `KV_REST_API_TOKEN` — Vercel KV, used by [src/lib/previewStore.ts](src/lib/previewStore.ts) for the shareable preview. Without `KV_REST_API_URL` the store falls back to `.preview-store/` on disk (dev only).
- `CRON_SECRET` — optional; when set, [/api/keep-alive](src/app/api/keep-alive/route.ts) requires `Authorization: Bearer <CRON_SECRET>` from the Vercel cron (which also keeps the free Supabase project from pausing).
- `BLOB_READ_WRITE_TOKEN` — o Vercel Blob das imagens do conteúdo do cliente ([src/lib/midiasStore.ts](src/lib/midiasStore.ts)); a Vercel cadastra sozinha ao ligar um Blob store ao projeto. Sem ela, em dev as imagens vão para `.preview-store/midias/`; em produção o envio responde 503 dizendo o que falta.
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_…`), `SUPABASE_SECRET_KEY` (`sb_secret_…`, **só servidor**) — o login (Supabase Auth com 2FA obrigatório, ver **Login** abaixo). **Em produção, sem as três o /gerador fica FECHADO** — cadastre antes de publicar.
- `NEXT_PUBLIC_PLATAFORMA_NUVEMSHOP` — `1` põe a Nuvemshop no `/gerador` (ver **Nuvemshop** abaixo). **Não cadastre na Vercel** até a fase 6 do contrato da plataforma; é embutida no build.
- Do site público: `COMERCIAIS` (rodízio do WhatsApp) e `NEXT_PUBLIC_GTM_ID`/`_GA4_ID`/`_META_PIXEL_ID` (ver **Site público**).

#### O que cadastrar na Vercel (Settings → Environment Variables, Production)

Só os nomes; os valores ficam com o time e **nunca** entram no repo (ele é público):

| Variável | Para quê | Obrigatória |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase do login (ver **Login**) | sim — sem ela o editor fecha |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | chave pública (`sb_publishable_…`): a sessão do usuário | sim |
| `SUPABASE_SECRET_KEY` | chave secreta (`sb_secret_…`): tabela `contas` e administração dos usuários. **Só servidor** — nunca `NEXT_PUBLIC_` | sim |
| `KV_REST_API_URL` + `KV_REST_API_TOKEN` (ou `UPSTASH_REDIS_REST_URL` + `_TOKEN`) | preview, histórico de temas e o limite de tentativas do login | já cadastradas |
| `GOOGLE_FONTS_API_KEY` | catálogo do Google Fonts no seletor | já cadastrada |
| `CRON_SECRET` | fecha o `/api/keep-alive` (que também mantém o Supabase acordado) para quem não é o cron | recomendada |
| `BLOB_READ_WRITE_TOKEN` | imagens que o CS sobe no conteúdo do cliente (Vercel Blob; cadastrada ao ligar o Blob store ao projeto) | para o upload funcionar em produção |

As `ETEMAS_LOGIN_USER`/`_PASSWORD`/`_SESSION_SECRET` do login antigo não são mais lidas: apague-as.
Depois de cadastrar, faça um novo deploy (variável nova não chega a um deploy antigo) — as
`NEXT_PUBLIC_*` são embutidas no build. Para conferir sem o painel: `/login` em produção diz
"Acesso fechado" e lista os NOMES do que falta, nunca os valores.

## Architecture

Next.js 15 App Router, React 19, TypeScript strict, CSS Modules + a few globals in [src/styles/](src/styles/). Path alias `@/* → ./src/*`.

### Two route groups, two purposes

- `(home)` — public marketing page ([src/app/(home)/page.tsx](<src/app/(home)/page.tsx>)), the "Provador" (see **Site público** below). Fonts via `next/font` in `(home)/fonts.ts`, loads `globals.css` + `site.css`. Its template cards come from the catalog and open the public viewer under `src/app/templates/` (see **Vitrine pública de templates**).
- `gerador` — the interactive layout-builder tool. Split into two route groups, each with its **own root layout**: `(editor)` ([src/app/gerador/(editor)/page.tsx](<src/app/gerador/(editor)/page.tsx>), URL `/gerador`) loads `templates.css` + `globals.css` + `storefront.css` + `editor-tokens.css` + `marca.css` (editor-tokens after globals — its dark-mode lock has to win; `editor-canvas.css` belongs to `(frame)`) and wraps children in `LayoutProvider`; `(frame)` (URL `/gerador/frame-mobile`) is the isolated document rendered inside the preview iframe. Route handlers under `src/app/gerador/api/**` sit outside both groups (they need no layout).
  - **`next/font` is for the CHROME only.** Inter is loaded in the editor layout as `inter.variable` and applied on `.ed-shell`. It must never go on `<body>`: `ExportStage` mounts `ThemeRenderer` in this same document and no template declares its own `font-family`, so the generated class (0,1,0) would beat `body { font-family: var(--font-family) }` (0,0,1) and silently change the typography of the exported PNGs. The **theme** fonts stay runtime-selectable, as before.

The two routes intentionally have separate `layout.tsx` files. Don't unify them.

### The gerador is one big hook + a context

All state for the builder lives in [src/hooks/useLayoutGenerator.ts](src/hooks/useLayoutGenerator.ts) — selections, current platform, focused section, current page (`selectedPage`), the active rail destination (`railTarget`), mobile/desktop toggle, theme colors, fonts, assets, canvas/screenshot refs, section selection (`selectedUid`/`hoveredUid`), the section actions (`moveSection`/`duplicateSection`/`removeSection`), the Wake-token popup state, undo/redo, export logic. [src/context/LayoutContext.tsx](src/context/LayoutContext.tsx) just wraps that hook and exposes it via `useLayout()`. Components inside `gerador/` should consume `useLayout()` rather than receiving these as props.

**Undo/redo** lives in [src/hooks/useThemeHistory.ts](src/hooks/useThemeHistory.ts) and is an _observer_: it never intercepts an action, it serializes the result. The versioned document is `selections` + the 10 colors + the 3 fonts — not UI state, not `platform` (it has its own confirm dialog), not the four assets (2 MB data URLs × 50 entries). Structural changes commit immediately; everything else is debounced 250 ms so a color-picker drag is one entry — except while a **text field** has focus (the hex input, the font name): those fields write on every keystroke, so the entry stays open until focus leaves the field (`focusout`), and typing `#123456` slowly is one entry, not `#1`…`#12345`. `undo`/`redo` first close whatever is still open, so one Cmd+Z always goes back exactly one gesture.

**The seeded context must stay in sync.** [SeededLayoutProvider](src/components/preview/SeededLayoutProvider/index.tsx) forges the context object for `/p` and the iframe with an `as unknown as` cast, so the compiler will NOT catch a field you add to or remove from the hook's return.

### Adding or editing a template

> **Coming from the `faststore.starter` repo?** Run `/from-faststore <Name>` ([.claude/commands/from-faststore.md](.claude/commands/from-faststore.md)) instead of doing the steps below by hand — it generates the preview, converts the SCSS, derives the `variablesSchema`, and registers the component. See [memory/from-faststore.md](memory/from-faststore.md). The manual steps below are the underlying contract.

A template is a React component plus a catalog entry. Two files always need to change together:

1. **Component** — add it under `src/components/templates/{common,home,category,product}/template_N/<Name>/`. The folder convention is `index.tsx` + `index.module.css`. Components receive `{ isMobile }` from [ThemeRenderer](src/components/preview/ThemeRenderer/index.tsx) — the single renderer for every surface. Templates may read **only** `logo` and `selections` from `useLayout()` — and a footer reads its logo through [useLogoDoRodape](src/hooks/useLogoDoRodape.ts) (`footerLogo || logo`), never `useLayout().logo`: outside the editor the context is seeded by hand ([SeededLayoutProvider](src/components/preview/SeededLayoutProvider/index.tsx)), so any other field is a default, not real state.
2. **Registry** — import it in [src/utils/templateRegistry.ts](src/utils/templateRegistry.ts) and add it to the `TemplateRegistry` object. The string key must match the `component` field used in `LAYOUTS`. **If the registry entry is missing, `ThemeRenderer` renders a visible red marker naming the component** — it used to emit `<img src="/images/gerador/…">`, which with `image: ''` in all items was a mute 404 (os campos `image` já estão preenchidos hoje — ver **Thumbs do seletor** abaixo), so the mistake hid instead of showing.
3. **Catalog** — add a `LayoutItem` to the appropriate `LayoutSection` in [src/data/layoutData.ts](src/data/layoutData.ts). `LAYOUTS` is the source of truth for what users can pick. Each item declares `selection` (semantic slot name, drives the special rules below), `pagina` (`common | home | category | product`), `platforms` (`'Tray' | 'Wake' | 'Wake 2.0' | 'VTEX' | 'Nuvemshop'`), and `component` (the `TemplateRegistry` key). A component that must appear on **every** page (help float, newsletter pop-up, cookie bar) also declares `global: true` — see **Wake 2.0** below: it can't be a Design Studio block.

> **A lista de produtos nunca desenha card próprio: renderiza o Card de Produto escolhido; as
> variáveis do card ficam no item Spot.** Vitrine, vitrine com banner, grade da PLP e
> relacionados põem cada slot em [`CardDaLoja`](src/components/templates/CardDaLoja.tsx)
> (`<CardDaLoja familia="SpotNN">{card da família}</CardDaLoja>`): com outro card escolhido
> entra ele, com `soCard`; sem card (ou com o da própria família, `familia`) fica o da família.
> O `soCard` dos Spot09–17 é só o card, sem envelope de container, para as `@container` dele
> responderem à largura da lista. No `variablesSchema` da lista só entra o que a lista desenha
> (título, filtros, setas, fundo). O CSS do card lê só `--spot-*` → token global → hex, nunca
> var de lista: a lista põe as dela inline no wrapper da seção e o card, dentro, as herdaria
> (era o `--shelf-title-color` da Showcase07 pintando o nome do produto no Spot07). Confira:
> as vars que `common/template_*/Spot/*.css` lê × os `cssVar` dos itens que não são spot = vazio.
> Os modelos antigos (CategoryMain01/02, vitrines 01–07, ProductRelated01) fazem o mesmo à mão.

> **Os dois lados saem de sincronia com facilidade, e em silêncio.** Hoje eles estão casados:
> **316 componentes no registry, 316 `LayoutItem`s ativos (11/11/2026), zero órfãos dos dois lados** — e o
> `layoutData.ts` não tem mais nenhum item comentado. Foi assim que ficou depois que os 22 órfãos
> (o tema **07 inteiro** incluído) viraram itens de verdade; antes, metade do catálogo estava
> importada e invisível. Confira os dois sentidos antes de commitar:
>
> ```bash
> node -e "const s=require('fs').readFileSync('src/data/layoutData.ts','utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');
> const act=new Set([...s.matchAll(/component:\s*['\"]([A-Za-z0-9]+)['\"]/g)].map(m=>m[1]));
> const reg=new Set([...require('fs').readFileSync('src/utils/templateRegistry.ts','utf8').matchAll(/^import\s+([A-Z][A-Za-z0-9]+)/gm)].map(m=>m[1]));
> console.log('no registry sem item ativo:',[...reg].filter(x=>!act.has(x)).sort().join(', ')||'nenhum');
> console.log('ativo sem registry (cai no placeholder):',[...act].filter(x=>!reg.has(x)).join(', ')||'nenhum')"
> ```
>
> O `replace` do bloco `/* … */` continua no comando de propósito: é barato e protege contra a
> volta do padrão de deixar item comentado no arquivo.
>
> **Um componente só entra se a origem existir na plataforma que ele declara**, e isso é
> verificável sem subir nada: Tray/Wake/Nuvemshop resolvem por
> `global-templates/<Tray|Wake|Nuvemshop>/<Common|Home|Category|Product>/template_<template>/<selection>`
> (o campo `component` **não** participa do caminho), e VTEX resolve o `path` contra
> `../faststore.starter` pelo grafo de `manifest.json`. `Newsletter01` ficou de fora justamente
> por isso: não tem `template_1/newsletter` em nenhuma das duas plataformas, não tem manifest
> próprio, e o mock é sub-componente do `Footer01` (que já o renderiza).

### Thumbs do seletor (`image` / `imageSource`)

Cada card do modal "Componentes de seções" mostra
`public/images/gerador/<layoutKey>/<Component>.webp` — 744×401, que é 2× o slot
(`.carouselImage` é `aspect-ratio: 334.667/180.333`). **Todos os itens têm imagem**; o fallback
`placehold.co` em [SelectSectionItem](src/components/gerador/SelectSectionItem/index.tsx) só
sobrevive como rede.

`imageSource` diz de onde a imagem veio, e é a **lista de pendências do designer**:

- `design` (56) — mockup entregue pelo designer: as pastas V1–V3 (famílias 1, 2 e 5) e o `Lote2`
  de 23/09/2026 (famílias 1, 3, 4, 5, 6 e 7). Os mockups **não são versionados** (~80 MB de JPG e
  PNG); `scripts/thumbs/mapa.json` guarda o pareamento e o caminho da origem.
- `auto` (260 em 11/11/2026) — screenshot do componente real, tirado por `scripts/thumbs/auto.mjs`. Vale como
  "ainda não veio do design". Não tenta imitar o estilo do mockup de propósito: um "quase igual"
  apagaria a distinção que este campo existe para manter.

**O pareamento arte→componente se prova pelo texto, não pela semelhança.** Os arquivos chegam
com nome genérico (`Base-N.jpg`, `ChatGPT Image … .png`); o que liga cada um ao componente é um
texto de mock que só existe num lugar — `'Produto de Exemplo'` e `'10,71'` só no `Spot01`. O
`Lote2` foi gerado pelo designer a partir dos prints `auto`, e conserva o texto que o print tinha;
onde o print era só placeholder, a arte inventa copy em inglês. Compare com o componente **atual**
(`yarn dev`), não com o print do pedido: nome e conteúdo mudam entre o pedido e a entrega.

`yarn thumbs` regera tudo, inclusive as thumbs dos templates completos da home (`thumbs:templates`,
ver **Vitrine pública de templates**); os estágios `auto` e `templates` precisam de `yarn dev` de pé. Depois de mexer num
componente, `THUMBS_SO=<Component> yarn thumbs:auto` refotografa só ele — a rodada inteira regrava
os ~260 prints, quase todos com bytes diferentes e nada visível mudado. **Duas travas impedem
que uma rodada futura apague a arte do designer**: o componente estar em `mapa.json`, ou o item já
estar marcado `imageSource: "design"`. O `aplicar.mjs` é idempotente e escreve o catálogo a partir
do que existe **em disco** — apagar um `.webp` devolve o item ao placeholder sem editar TypeScript.

`imageSharedWith` marca o item cujo mockup deixa dois componentes nítidos: os dois dividem o
mesmo arquivo até o designer entregar a arte isolada, e o campo some junto com a troca. **Hoje
nenhum** — os 4 que existiam (`Categories01`↔`BannerFull01`, `Brand01`↔`BannerSide01`) ganharam
arte própria no `Lote2`.

Arte fora da proporção do slot declara `"enquadramento": "contain"` no `mapa.json` e entra
inteira sobre branco (hoje só o `CategoryTitle06`, que chegou plano e 3:1).

O estágio 1 do funil confere o `mapa.json` contra o catálogo **nos dois sentidos**: componente
renomeado deixa o mapa apontando para um nome que não existe (o `ProductInfo05`→`06` de 22/09
fez isso), e o `design.mjs` escreveria um `.webp` que nenhum item lê.

`mobile` continua vazio e não é lido por ninguém: o mockup já traz desktop e celular no mesmo quadro.

O inventário completo, a lista do que falta e os 9 mockups órfãos (arte de componente que o
catálogo não tem) estão em **[docs/THUMBS-DOS-COMPONENTES.md](docs/THUMBS-DOS-COMPONENTES.md)**,
que é gerado — não edite à mão.

### Per-component variables (`variablesSchema`)

A `LayoutItem` may declare `variablesSchema: ComponentVariable[]` ([src/data/layoutData.ts](src/data/layoutData.ts)) to expose **per-instance** color/font overrides in the gerador. **303 of the 316 active items declare one (18/11/2026)**; the 13 without are image-only pieces (banners, `Brand01`, …). To count: `grep -c "variablesSchema:" src/data/layoutData.ts`. `Header01` has 8 vars: topbar/header/nav × bg+text, `--cart-text` and `--header-font`.

- `ComponentVariable = { cssVar, label, type: "color" | "font", default, group?, inheritsLabel? }`. `cssVar` is the literal CSS custom-property name written verbatim into `config.json` (e.g. `--header-topbar-bg`); `default` is the value the downstream SCSS uses as its `var()` fallback; `group` buckets fields in the panel; `inheritsLabel` is the friendly name of the global token shown while the field is still unset.
- **UI:** [ComponentVariablesPanel](src/components/gerador/ComponentVariablesPanel/index.tsx) _is_ the right column of the shell — permanent, not a drawer. It shows the groups of the selected section (colors → `ColorPicker`, fonts → `FontSelector`) and has two empty states, because some items declare no schema at all. The inherited state renders as "Usando variável da {inheritsLabel} (clique aqui para alterar)" — that sentence lives in the control, not in the caller. Live preview applies `item.variables` as inline CSS vars on the section wrapper in [ThemeRenderer](src/components/preview/ThemeRenderer/index.tsx).
- **State:** `LayoutSelection.variables?: Record<cssVar, value>` in `useLayoutGenerator` (`setItemVariable`, `resetItemVariables`); persisted with `selections` under the `layoutSelections` key of the tab's `sessionStorage`.
- **Export:** `pickChangedVariables()` writes every schema key the user has set a value for, as a `variables` object on the entry — in both `buildConfigJson` (Tray/Wake) and `buildFaststoreConfigJson` (VTEX). It used to omit keys equal to the schema `default`, on the assumption that the downstream SCSS's `var()` fallback would land on that same default — but the real fallback is a 3-level chain (individual → global token → hardcoded default), and the *global token* in the middle isn't the schema default. A user picking white text that happens to match the default got the key omitted, the individual var never reached `:root`/the component, and the color silently became whatever the global token resolved to instead. Always emitting what was chosen is the only reading that can't regress this way.
- Font values are stored as `'Family', sans-serif` — or `'Family', Georgia, serif` for a serif family (`pilhaDaFonte` in [fontCatalog.ts](src/utils/fontCatalog.ts), same rule for the global `--font-*` in `buildThemeStyle` and in the generator's `pilhaDeFonte`; D4-08, 18/11/2026); the panel parses the family out for `FontSelector` and re-wraps on change.
- **Fontes das famílias 09 a 13 (23/10/2026):** os 120 itens têm a fonte no grupo "Tipografia". O nome
  segue a herança do SCSS do starter: `--<secao>-title-font` herda a fonte primária e `--<secao>-font` a
  secundária (o CategoryTitle fica `--cat-title-title-font`). Item com uma cadeia só tem uma variável só
  (`--spot-font` do Spot09). Na 11 a primária é o corpo e a secundária são números e rótulos, e os rótulos
  dizem isso. Vitrine, vitrine com banner e relacionados usam `--showcase-*`. O `default` é o Nível 3 do
  desenho com aspas simples: as réplicas derivadas normalizam as aspas só nas cadeias `--*-font`, porque o
  1-variaveis compara byte a byte. O "Por template" não grava fonte por seção: o tema da família já põe a
  fonte do desenho na primária e na secundária, e a cadeia cai nela.
- **Fontes das famílias antigas (01 a 07, 24/10/2026):** todo item com texto tem fonte no grupo
  "Tipografia". Os nomes são os que o starter já lia, com o prefixo das cores da seção
  (`--header-font`/`--header-body-font` do Header02, `--shelf-*` das peças 06 e da vitrine 07); a
  réplica passou a ler o mesmo Nível 1, nas mesmas regras. Seção que não declarava fonte nenhuma
  (família 04, TextArea, carrossel e depoimentos 06) lê `var(--<secao>-font, inherit)` na raiz:
  sem valor, o texto herda a fonte da loja, como antes, e o `default` do schema é `inherit`, sem
  `inheritsLabel`. Default sem família entre aspas simples (`sans-serif`, `inherit`) não é
  carregado do Google (`loadComponentFonts`). Ficaram sem fonte os 15 itens só de imagem e o
  `ProductRelated01`, cujo `path` (`organisms/ProductShowcase01`) é só o carrossel: o título é do
  CrossSellingShelf nativo e os cards são do Spot01.
- **`FontSelector` never writes to `:root`.** It only loads the face into the current document (the
  one `ExportStage` photographs). Writing there was wrong twice over: the global tokens already come
  from the hook, and per-component `cssVar`s are _not_ unique per instance — setting one Showcase's
  font wrote `--showcase-font` on `:root` and silently applied to every other Showcase.
- `ColorPicker` and `FontSelector` take `variant`: `block` in the left panels (no own label, control
  44px) and `field` in the right panel (label + gap 12, control 41px). Two different boxes in the
  Figma, not a preference.

The downstream **template-generator** reads each entry's `variables` and injects them into the component's SCSS, which must consume them via the chained-fallback convention `var(--header-topbar-bg, var(--background-secundary-color, #122161))` (individual var → global token → hardcoded default). Keep `cssVar` names in sync with that SCSS.

### Conteúdo do cliente (`content`, em construção)

O CS sobe o conteúdo real do cliente (textos, imagens, listas, menus e, depois, produtos) e o preview
mostra a loja com ele. **Só preview**: o `config.json` não leva conteúdo. O plano aprovado (fases,
Supabase + Vercel Blob, custos) está em [docs/CONTEUDO-DO-CLIENTE.md](docs/CONTEUDO-DO-CLIENTE.md).
Três níveis, como as cores ([src/types/conteudo.ts](src/types/conteudo.ts)):

- **Nível 1 — seção**: `LayoutSelection.content`, esparso, nas chaves do schema do componente
  (`setConteudoDaSecao`/`resetConteudoDaSecao`). Vai no tema, no undo e no snapshot do preview; a
  hidratação passa por `sanitizarConteudo` (só JSON, sem URL `javascript:`/`data:`; "Data: 25/11" passa).
- **Nível 2 — loja** (`ConteudoLoja`, estado `conteudoLoja` do hook, `setCampoDaLoja`/`limparConteudoLoja`):
  nome da loja, menu principal, menu do rodapé, links legais, contato, redes, dados legais,
  pagamentos, selos, banners e categorias — o que o cliente tem UMA vez. **Mora no tema, como as
  cores** (decisão de 25/11/2026, no lugar da tabela do Supabase do plano): chave `conteudoLoja` da aba,
  `ThemeDoc` (undo), `PreviewSnapshot` (o /p e, por ele, os temas salvos). São poucos KB (imagens são
  URLs do Blob); os PRODUTOS, que pesam, é que vão para o Supabase (fase 3). Sobrevive à troca de
  template, de plataforma e ao "Começar do zero". Chaves de 1º nível na língua do CS, itens no
  vocabulário do starter (`label`, `url`, `children`, `network`, `method`).
  - **Vínculos** ([src/utils/conteudoLoja.ts](src/utils/conteudoLoja.ts), `projetarLoja`): campo da
    seção ← slot da loja, por NOME de campo restrito ao tipo de peça (`menu` de `Headerd+` ←
    `menuPrincipal`, `columns` de `Footerd+` ← `menuRodape`, `slides` de `BannerMaind+` ←
    `banners`…). O formato de cada item sai do MOCK da peça (as chaves que ela desenha; o que falta
    sai por sinônimo — `primaryLabel` ← `ctaLabel` — ou com vazio do tipo), não do schema: o render
    não carrega os 744 KB. Contato vira `contactLines` sem repetir canal que a peça tem em campo
    próprio (`whatsappUrl`, `phoneUrl`…), e dados legais viram a linha `© ano · marca · razão · CNPJ ·
    endereço`. Slot vazio = nenhum vínculo. Ordem: `resolverConteudo(MOCK, loja, seção)`.
    Cada família guarda o nome e o menu num formato: o menu do 01 e do 03 é `{ links }` (e o 3º nível,
    `itensLevel2/3`), o do 06/07 abre o megamenu com o 2º nível como colunas (`megaColumns`, `hasMega`);
    o nome do 03 é `logo.text`; onde o schema não tem campo de nome (01, 06, 07, 08), a marca em texto lê
    `useNomeDaLoja()`. O `2-conteudo-loja` confere os 17 headers (nome, menu, 2º e 3º nível).
    **A barra do topo NÃO é da loja** (27/11/2026, a pedido: depende demais de cada header — marquee,
    vários textos): é conteúdo de cada header, no painel da seção, campo a campo como no tema.
    Na Wake ela é editável também: todo header com barra (01–07, 09–17) põe os textos num
    `<div class="api-content">`, que o generator publica como UM conteúdo (admin › Conteúdos) lido por ID
    na common.graphql em toda página; o `derivar:editaveis` casa o texto desses blocos com o mock.
  - **Render**: o `ThemeRenderer` recebe `conteudoLoja`, sanitiza (`sanitizarConteudoLoja`) e
    o põe no `ConteudoLojaContext`; o `useConteudoDaSecao` projeta. Cada superfície passa: o canvas
    pela mensagem `content` do iframe, o palco do export pelo hook, o /p pelo snapshot.
  - **Painel** (rail **Conteúdo da loja**, `[data-rail-target="loja"]`, o último da lista; some no
    checkout): `PanelConteudoLoja`, o formulário de `src/data/conteudo/schemaDaLoja.ts` desenhado
    pelo mesmo `Campo` da aba Conteúdo. Slot vazio com uma seção que já o mostra oferece "Começar com
    o do Header 09" (`src/utils/lojaDaPagina.ts`). Na aba Conteúdo de uma seção, campo vinculado diz
    "Vem do conteúdo da loja (…)"; mudar ali é Nível 1 (só aquela seção) e o "Voltar" volta à loja.
- **Nível 3 — mock**: o `MOCK` do componente (= `mock.ts` do starter).

- **Schema**: `yarn derivar:conteudo` copia o `section.schema` dos manifests do starter para
  `src/data/conteudo/schemas.generated.json` (275 componentes com schema; 44 sem — cards,
  breadcrumbs e relacionados, que vivem do catálogo da plataforma). Não edite à mão. O arquivo tem
  744 KB e só pode entrar no bundle por import dinâmico (o formulário da fase 1).
- **Só o que o lojista muda depois** (26/11/2026): campo que o lojista da plataforma escolhida
  consegue trocar de algum jeito (CMS, Design Studio, painel do tema, Gestor de Menu, cadastro) fica
  no painel; o que fica fixo no código do tema **some** — não há aviso por campo, e o preview desenha
  o mock nele (`useConteudoDaSecao` filtra o Nível 1; o conteúdo da LOJA passa sempre — nome, menu,
  contato são dados da loja, que a implantação leva ao tema). Campo-objeto editável só em parte sai
  como `campo.sub` (`topbar.socials`): o painel mostra só esses subcampos e o preview devolve os
  outros ao mock (`soEditaveis(…, mock)`). Wake e Tray antigas: o que o HTML lê das configurações da
  loja (`settings.social_*`, `settings.whatsapp_number`, `settings.logo`) conta como editável. `yarn derivar:editaveis` gera
  `src/data/conteudo/editaveis.generated.json` dos portes em `../global-templates`: **VTEX** não
  entra (o painel é o CMS); **Wake** por pasta (`<selection>.schema.json` ou `global: true` = tudo;
  sem bloco, só o menu de `menu_groups`; PDP e header não são bloco; o **rodapé** é exceção e fica
  inteiro, como na VTEX, porque o cliente pede troca de texto e link depois; os globais — pop-up de
  newsletter, ajuda flutuante — são Conteúdos da Wake e ficam inteiros; bloco que troca só ALGUNS
  textos — schema sem lista e o padrão de cada setting num dicionário `<setting>: "texto"` do HTML,
  como a grade de categoria 09–17, cujo bloco só troca a mensagem sem produtos — decide por campo,
  `camposDoBloco`); **Tray**
  (`settings-content.html` + `settings.X|default('…')`) e **Nuvemshop** (settings do `.tpl`) por
  campo: o texto do mock é o padrão do setting que o troca; imagem/link/data/menu pelo tipo de
  setting da pasta; logo, nome, redes, pagamento e linha legal por evidência (`POR_EVIDENCIA`).
  Lido por `src/utils/editaveis.ts`; o `ThemeRenderer` recebe `platform` em todas as superfícies.
  **Mapa explícito por porte (auditoria de 30/11/2026):** cada pasta de porte tem um
  `editaveis.json` `{ campos: {campo: setting}, limites: {campo: motivo} }` (contrato no README do
  global-templates); o derivador prova que o setting existe e que o HTML o lê, e o `1-conteudo`
  exige que TODO campo desenhado seja editável ou tenha limite declarado, em cada plataforma.
  `node scripts/lacunas-editaveis.mjs [Componente…]` lista o pendente. Campo novo numa réplica
  (vindo do CMS da VTEX) abre pendência nas outras três plataformas: decida-o no porte.
  Produtos e a categoria da loja (nome, descrição, FAQ) não passam pelo filtro: são cadastro, editáveis
  em toda plataforma. Na PDP, o mesmo vale para o que na loja vem do **cadastro de cada produto**
  (`DO_PRODUTO` no derivador: a tag, os acordeões, os textos descritivos da 07 e da 10), mesmo na
  Wake; o painel marca esses campos com "Na loja, vem do cadastro de cada produto" (`doProduto` no
  JSON). A tag da 09 (como a da 02 e da 13) é o selo do produto da loja, e o guia de medidas (06, 09,
  13–16) abre a imagem `sizeGuide` do produto; sem ela, o de exemplo. A **descrição e a ficha** do
  produto (na Wake, `product.informations`) se editam na própria seção que as desenha: toda
  `ProductDescriptionNN` e as `ProductInfoNN` com ficha (`daFicha` no JSON) ganham, na aba Conteúdo,
  esses dois campos do 1º produto da loja (`FichaDoProduto`); sem produto, um atalho para cadastrar.
  Do mesmo jeito, a **categoria** (nome, descrição, FAQ — na loja, do cadastro da categoria) se edita na
  seção de título, de descrição e na grade que mostra o título (`daCategoria` no JSON, `FichaDaCategoria`,
  que grava `ConteudoLoja.categoria`). Toda família lê a categoria pelo `useCategoriaDaLoja`; as que
  montam a descrição de HTML de exemplo recebem o texto do CS como HTML ESCAPADO no mesmo formato
  (`paragrafosEmHtml`/`faqEmHtml` de `categoriaDaLoja.ts`) — o `1-conteudo` reprova texto da categoria
  cru no HTML. Inventários que fundamentaram: `docs/INVENTARIO-EDITAVEL-{WAKE,TRAY,NUVEMSHOP}.md`.
  Mexeu num porte ou num mock: rode o derivador (o `1-conteudo` reprova o arquivo velho).
- **Escolha é lista, não texto** (27/11/2026): ícone e rede social se escolhem de uma lista fixa
  (`enum` no schema do starter), nunca se cola SVG nem se digita o nome — a régua 01 pedia "Ícone (SVG)"
  e o injetava no /p público. A régua 01 usa as chaves `entrega/seguranca/promocao/troca` nas três
  plataformas (`Ruler/icones.ts`, igual ao bloco da Wake; na Tray, radios no painel do tema); Footer03
  (ícone) e Footer04/06 (rede) também. O `1-conteudo` reprova campo "SVG" ou "Valores aceitos" sem lista.
- **Lista mostra o que existe** (27/11/2026): a peça desenha os itens da lista do painel, nem um a mais —
  o Banner 01 repetia o único slide do mock até fazer 3. O `2-listas` semeia cada lista com 1 e com 3
  itens e reprova quem inventa item (o letreiro do Header13 e a mensagem dupla do Header07 são de propósito).
  Grade de categoria com UM produto: o card não ocupa a largura toda — a grade usa `repeat(auto-fill, …)`,
  nunca `auto-fit`, que esticava o item sozinho (família 10, corrigida nos três repos). O `1-conteudo` confere.
- **Template**: lê conteúdo SÓ por `useConteudoDaSecao(MOCK)` — `const MOCK: XConteudo = {…}` com os
  nomes de campo do schema; a `interface XConteudo` é o contrato (o `1-conteudo` reprova campo que não
  existe no schema). Migrar um componente é também desenhar os campos do schema que a réplica não
  desenhava (imagens, URLs, campos condicionais), espelhando o `index.tsx` do starter. Campo do schema
  que o preview não desenha (atraso do pop-up, mensagem de erro de envio) fica FORA do tipo: o
  `1-conteudo` o lista como ℹ️, e é essa a lista do que ainda não tem efeito na tela. No fim do arquivo,
  `XNN.conteudoPadrao = MOCK;` expõe o mock para o painel mostrar o valor de partida de cada campo.
- **Mescla** (`resolverConteudo`, [src/utils/conteudo.ts](src/utils/conteudo.ts)): por chave de
  primeiro nível, como o `withMock` do starter — lista e objeto vêm inteiros. Diferença deliberada:
  campo presente e vazio fica vazio (o CS consegue apagar um texto, como no Design Studio da Wake);
  valor com forma diferente da do mock é ignorado.
- **Troca no lugar** (singleton, vitrines): o nível 1 vai junto (`levarConteudo`); duplicar copia;
  trocar de plataforma mantém (a seção sobrevive inteira).
- O contexto da seção (`SecaoConteudoContext`, [src/context/ConteudoContext.tsx](src/context/ConteudoContext.tsx))
  é posto pelo `ThemeRenderer`, fora do `LayoutContext` — não depende do cast do
  `SeededLayoutProvider`. O memo da seção compara `content` por referência.
- **Painel** ([ConteudoPanel](src/components/gerador/ConteudoPanel/index.tsx)): a aba **Conteúdo** do
  painel da direita, ao lado de **Estilo** (as variáveis; `EditorRightPanel`, `[data-aba-direita]`).
  Abre em Estilo — o painel de sempre, que os estágios do funil esperam — e a escolha fica no
  `localStorage` (`painelDireitoAba`). Mostra os campos do schema que a réplica desenha
  (`campos.generated.json`, também do `yarn derivar:conteudo`: a `interface …Conteudo` de cada peça),
  com o valor de partida do mock (`conteudoPadrao`) e o nível 1 por cima, pelo mesmo
  `resolverConteudo`. O schema (744 KB) vem por import dinâmico. Campo mudado ganha "Voltar ao
  padrão"; lista vem inteira a cada edição (adicionar, remover, duplicar, mover). Imagem: "Enviar
  imagem" (prepara no navegador — WebP, ≤ 2400 px, `src/utils/imagem.ts` — e sobe para
  `/gerador/api/midias`, que confere os bytes e recusa SVG) ou cola a URL. Ver `BLOB_READ_WRITE_TOKEN`.
- **Migrados**: TODAS as peças com schema (275, famílias 01 a 17 e o TextArea), em
  `FAMILIAS_MIGRADAS` do `1-conteudo`. Nas peças de PLP/PDP o CMS só tem rótulos e opções: produto,
  categoria e contagem continuam os de exemplo até a fase de produtos. Os countdowns contam a partir da
  montagem (sem `endDate` no mock) e, com `endDate` do CS, até ela — o print `auto` muda a cada rodada.
  Nas 01–08 os campos da Tray viraram os do schema; o TextArea desenha `html` como TEXTO em blocos
  ("# " faz título), nunca como HTML: o /p é público.
- **Produtos da loja** (`ConteudoLoja.produtos`, até 200; `src/utils/produtos.ts` normaliza, hook
  `useProdutosDaLoja`): toda lista (vitrine, grade, relacionados) e a PDP leem daqui e convertem com o
  `deProdutoNN` do Spot da família; `CardDaLoja` repassa o `produto` ao card de outra família. Sem
  produto cadastrado, cada peça fica com os de exemplo. A PDP mostra o 1º, e cada variação desenha o
  seletor do TIPO (`texto` → botões, `cor`/`imagem` → miniaturas; sem variação, sem seletor; família
  que só tem pílulas de texto, como a 11, 12 e 17, mostra cor/imagem como pílula com o nome). Vale nas
  17 famílias (piloto na 09, as outras por agentes). Funil: `2-produtos` (o caminho inteiro na 09) e
  `2-produtos-todas` (o essencial em cada peça de produto de cada família).
- **Funil**: `1-conteudo` (schema = starter, regras do resolvedor e da projeção da loja rodando os
  `.ts` no Node, campos do tipo × schema, `conteudoPadrao`, vínculos × schemas), `2-conteudo-loja`
  (a loja no canvas, no "Por template" 09 → 12, no painel e no /p) e `2-conteudo` (marcadores únicos no canvas e no `/p` — home,
  categoria e produto —, campo vazio, lista, imagem, `javascript:` barrado, data passada, pagamento
  fora da lista, `hiddenSpecs`, `?rev=1` leve). O aviso de hidratação de `useId` no `/p`
  (CategoryDescription09, ProductInfo09) é intermitente e **existe na `main`** sem conteúdo: o estágio
  o mostra como ⏳ e não reprova.

### Modo LP (Wake, Wake 2.0, VTEX e Nuvemshop)

Uma **área à parte**, como o modo Checkout: o rail ganha o alternador **Landing page**
(`[data-editor-mode-lp]`, ícone `LandingPage` de `assets/icons/editor.tsx`) em Wake, Wake 2.0 e VTEX
— e na Nuvemshop, com a flag dela (`plataformaTemLp`) — onde o generator sabe montar uma LP sozinha. Ali o usuário monta UMA landing page com **qualquer seção de miolo** do catálogo e exporta
**só ela**. Não existe componente "de LP": a antiga LP-componente (`BlackFriday01`, `pagina:
"landing"`) foi dividida nas seções da família 08 (`BannerMain08`, `Countdown08`, `Categories08`,
`Showcase08`, `ShelfBanner08`, `Editorial08`, `Ruler08`, `Newsletter08`, réplicas em
`templates/home/template_8/`), que valem na home e na LP. Contrato com os outros repos em
`../.lp-contrato.md`.

- **Estado** ([src/utils/lp.ts](src/utils/lp.ts)): `editorMode: 'lp'` e `lp = { nome, selections }`,
  documento à parte das seções da loja (chave `lp` da aba, sanitizado por `sanitizeLp`, que numa
  plataforma com LP também tira o que ela não oferece — a Tray, sem LP, guarda a LP como está). O hook expõe
  as seções ATIVAS — as da loja ou as da LP — como `selections`/`setSelections`, então adicionar,
  mover, duplicar, remover e as variáveis funcionam sem um ramo por ação; o setter lê o modo de um
  ref. `selectedPage` vale `home` no modo LP. O histórico (`ThemeDoc.lp`) cobre as duas.
- **Abre com a Black Friday** (`lpInicial(platform)`): as 8 seções 08 na ordem do Figma, com uid fixo
  (SSR). Plataforma sem a 08 inteira (hoje só a Nuvemshop) abre com as mesmas 8 seções da 10. É ponto de
  partida, não tipo: trocar de plataforma com a LP inicial **intocada** a troca pela inicial do
  destino, sem o confirm de remoção (`changePlatform`).
- **O que entra**: item com `pagina` `home` na plataforma. Header, footer, breadcrumb e spot são da
  loja (a LP herda os dela); seção de categoria/produto depende do contexto da PLP/PDP. O picker já
  filtra sozinho, porque a página ativa é `home`.
- **Topbar**: `LpNameField` no lugar do seletor de página — o nome, com o slug derivado (`slugDaLp`).
- **Export** (`buildLpConfigJson`): `tipo: "lp"`, `landingPage: { slug, nome }` e o balde `landing`
  na ORDEM da página, cada entrada no formato de uma entrada de `home`; nada de global/home/checkout.
  PNGs `lp-<slug>-*.png`, config `config-lp-<slug>.json`. O generator monta a LP como página custom
  de hotsite (Wake, clone da home do tema) ou como seções numa Landing Page do CMS (VTEX).
- **Preview**: `/p/{id}/lp` renderiza `snapshot.lp.selections` (o snapshot leva a LP quando o
  preview nasce no modo LP); o balão lista a LP pelo nome.
- **Funil**: `2-lp` prova o modo ponta a ponta (alternador, LP inicial, documento à parte, modal sem
  header/footer, variável no canvas, config `tipo: "lp"` contra o contrato do generator, `/p/{id}/lp`).
- **CSS das réplicas 08** deriva do SCSS do starter: `yarn derivar:css` regera as réplicas e o
  `home.scss` de cada seção Wake (`global-templates/Wake/Home/template_8/<selection>/`), como faz
  com o `Header08`/`Footer08`. Quando a raiz da peça tem regra mobile, o script põe o container
  num envelope `.<raiz>Box`, que a réplica renderiza: uma `@container` não estiliza o próprio
  container. Os portes com `derivar.json` no `global-templates` (Tray, Wake e Nuvemshop) também
  saem dele; na Nuvemshop o destino é CSS puro (`css/<selection>-<NN>.css`). Para derivar de um
  checkout que não é o irmão (worktree, clone na ponta do origin), use
  `DERIVAR_STARTER=<raiz do starter>` e `DERIVAR_GLOBAL_TEMPLATES=<raiz do global-templates>`.
  **O CSS derivado não basta na Wake**: o que é próprio dela (header fixo via `header:has(> .hdNN)`,
  anti-reset com `html` na frente, regra do `<img>` do logo, tudo que a réplica tem em "Só no
  catálogo") vai no trecho "Só na Wake", que o script preserva. Lista completa no **Checklist de
  todo componente Wake** do `../global-templates/README.md`; o generator a confere em
  `templatesWake.test.js`.

### Por template (rail)

O quinto destino do rail, **Por template** (`[data-rail-target="templates"]`, depois dos quatro do
Figma para não mexer nas coordenadas do `2-geometria`), lista as **famílias completas** e aplica uma
inteira na loja. Some no checkout e na LP.

- **Derivado, não à mão** ([src/utils/templatesCompletos.ts](src/utils/templatesCompletos.ts)): uma
  família (`template`) é completa quando cobre, na plataforma, `SLOTS_OBRIGATORIOS` — os singletons
  comuns de `sectionRules` (header, footer, breadcrumb, spot), `banner-main` e `showcase` na home,
  `category-main` e `product-info`. Família incompleta não aparece. Família nova (11, 12, 13) entra
  sozinha quando cobrir os slots. Nome: `09 · Editorial` … `17 · Pet`; as 01–08, `Template NN`
  (nada de nome de cliente: o repo é público).
- **Aplicar** (`aplicarTemplate` no hook): troca TODAS as seções da loja pelas da família, uma por
  item, na ordem `ORDEM` (a da home segue o mapa do desenho das famílias 09–13; pop-up e ajuda
  flutuante por último), e traz a **cara** da família: `TEMA_DAS_FAMILIAS` (cores autorais de
  Nível 2 e fontes do desenho; as 3 derivadas recalculadas no mesmo render). Tudo num render só, então
  é UM passo de undo. O mapa é **gerado** a partir dos `_bases/<Comp>NN/notas.md` do starter e do
  contrato (regra no comentário do bloco); família sem entrada (01–08) mantém paleta e fontes, e a 13
  só troca as fontes (o SCSS dela não herda a marca). Com seções já escolhidas pede `confirm`, que
  diz o que muda. Vai para "Componentes" na home; dali cada peça se troca como antes.
- **Nível 1 onde o Nível 2 não basta** (`NIVEL1_DAS_FAMILIAS`): um token de Nível 2 serve a vários
  papéis do desenho (na 09, `--background-primary-color` é fundo do header #F7F4EF, botão #1D1B18 e
  acento #9C4A2F). O mapa, também gerado, compara cada var de cor do `variablesSchema` (hex do desenho =
  `default`) com o que a cadeia `var(--n1, var(--token, …))` da réplica resolve no tema da família e guarda
  só as que divergem; aplicar põe esses valores em `variables` das seções (mesmo render, mesmo undo). O
  painel da direita os mostra como cor própria, com "Restaurar padrão", e o export os leva por componente.
  Desde 18/11/2026 (D1-04) toda porta por onde a seção nasce aplica os mesmos pinos (`pinosDoTemplate`):
  o "Por template", o picker (`toggleSelection`) e a LP inicial (`lpInicial`).
  **Pinos de fonte** (decisão 7 do lote E, 18/11/2026): as cadeias de fonte que iam do Nível 1 direto à
  fonte do desenho ganharam Nível 2 (`--font-primary` no `*-title-font`, `--font-secundary` no resto), e
  nas famílias sem fontes em `TEMA_DAS_FAMILIAS` (01 a 08) a fonte do desenho volta como pino em
  `NIVEL1_DAS_FAMILIAS` (Ruler01, Footer02, ProductInfo03/04, Header05/Footer05, CategoryTitle06/
  CategoryMain06 e as 10 peças da 08) — é o pino que leva a fonte ao config e daí ao WebFonts do tema.
- **Entrada padrão:** uma aba nova entra com `ENTRADA_PADRAO` aplicado pelo mesmo `vestirTemplate`,
  sem `confirm` (ver "Entrada: a aba nova já vem com um template"). No pé do painel, **Começar do
  zero** esvazia a loja.
- **Funil:** `2-templates` (inclui a entrada padrão e o "Começar do zero").

### Site público: a home "Provador" (03/11/2026)

A home vende os templates sem preço (o preço é sempre do comercial) e **nunca** leva ao `/gerador`.
O conceito: o visitante **prova** um template e a página inteira veste a cara dele.

- **Provador** ([src/components/home/Provador](src/components/home/Provador/index.tsx)): contexto client com
  o template provado; põe `--p-fundo`, `--p-acento`, `--p-amostra`… no envelope, e header, seções e rodapé
  leem as variáveis — ninguém recebe o estado por prop. A cara de cada família é direção de arte do SITE,
  não o tema da loja: [src/utils/provador.ts](src/utils/provador.ts) (`VISUAL_DOS_TEMPLATES`; família sem
  entrada, como a 01, fica só na arara). Família nova entra no leque quando ganhar entrada ali e em
  `ORDEM_DO_LEQUE` da `page.tsx`, e a fonte dela em `(home)/fonts.ts`.
- **Seções:** `Hero` (título que rola para o nome do template, leque de amostras, loja inclinada e a
  órbita `[data-home-novos]`), `ComoFunciona` (palco `sticky`, o progresso da rolagem escolhe o passo),
  `Arara` (`[data-home-catalogo]`, `#templates`), `QuemFaz` (texto que acende com `animation-timeline: view()`)
  e o rodapé com o contato. Os ganchos do `2-vitrine` continuam os mesmos.
- **Movimento por faixa** ([src/lib/motion/tier.ts](src/lib/motion/tier.ts) + `MotionRoot`): `<html data-tier>`
  `alto | medio | baixo`. O declarado só acha o aparelho claramente fraco (GPU por software, 2 núcleos,
  2 GB) — `hardwareConcurrency` vem capado em 4 em vários navegadores, e a regra antiga "≤ 4 núcleos =
  médio" parou a órbita de máquina boa em produção. O resto vem da mediana de 60 quadros medida DEPOIS
  do `load` e da intro (medir só rebaixa). `medio` só perde o granulado; `baixo` perde órbita e Lenis.
  Movimento reduzido é sempre `baixo`; `?tier=` força.
- **Intro** ([src/components/home/Intro](src/components/home/Intro/index.tsx)): só na home, na primeira
  visita e sem movimento reduzido. Um script no `<head>` marca `<html data-intro="rodando">` antes da
  primeira pintura (e já grava `etemas-intro-vista`); enquanto isso a entrada do hero fica pausada. O
  React encerra em 2,7 s (ou no "Pular"/Esc) e o próprio script encerra em 3,5 s se o React não chegar.
- **`overflow-x: hidden` do `globals.css` quebra `sticky`:** em html E body, o body vira um contêiner de
  rolagem que nunca rola e todo `sticky` gruda nele. O `site.css` troca por `clip` só no site.
- **Comercial:** todo "Falar com o comercial" é o `LinkComercial` → `/api/comercial`, rodízio grudado
  (o próximo da fila pelo contador `comercial:rodizio` do KV, e cookie `etemas_comercial` de 30 dias) para
  o `wa.me` com o template provado na mensagem. A lista é `COMERCIAIS` na Vercel — **nunca** no código,
  o repo é público. Sem ela, os botões levam ao formulário. O formulário (`/api/contato`) vai para a
  caixa central com a preferência (e-mail/WhatsApp) no assunto.
- **Rastreamento** ([src/lib/tracking](src/lib/tracking/index.ts)): GTM, GA4 e Pixel por
  `NEXT_PUBLIC_GTM_ID` / `_GA4_ID` / `_META_PIXEL_ID`, carregados só depois do "Aceitar" do banner; sem
  nenhum ID o banner nem aparece. Os eventos (`cta_ver_templates`, `trocar_template_hero`,
  `abrir_template`, `clique_whatsapp`, `enviar_formulario` + `generate_lead`) vão sempre para o
  `dataLayer` e para o Vercel Analytics. Seção do servidor rastreia clique com `data-rastrear`.
- **A marca fora da home:** os tokens (`--site-*`, `--p-*`) e o `.siteSr` moram em
  `src/styles/marca.css`, lido também pela vitrine, pelo `/p` (só o balão), pelo `/login` e pelo
  rail do `/gerador`; as fontes, por `variaveisDaMarca` de `(home)/fonts.ts`, sempre como variável
  no `<html>` — nunca no `<body>`, que no `/p` e no frame é da loja. O editor ganhou as cores da marca
  pelos tokens `--ed-blue-*` (os nomes ficaram); o contorno de seleção do canvas continua azul.
- **Busca:** a home e a `/privacidade` são as únicas páginas indexáveis (`sitemap.ts`); o resto mantém
  o `noindex` no próprio layout.

### Vitrine pública de templates (`/templates`)

Os mesmos templates completos, **para ver, sem editar**, no site público. A home lista as famílias
(a órbita do hero com os `NOVIDADES` mais recentes, `[data-home-novos]`, e a arara, `#templates`) e
cada card leva a `/templates/<NN>/<home|categoria|produto>`: uma barra com o seletor de página e o
Desktop/Mobile — os **mesmos** componentes da topbar do editor (`Dropdown`, `ResponsiveToggle`) — e
a loja num `<iframe>` (`…/frame`), pelo mesmo motivo do canvas: os drawers `fixed` com `100vh`.

- **Derivado, sem estado** ([src/utils/vitrineTemplates.ts](src/utils/vitrineTemplates.ts)):
  `templatesCompletos` na plataforma da `ENTRADA_PADRAO` (as famílias completas têm as mesmas peças
  nas três). `lojaDoTemplate` = `selecoesDoTemplate` (com Nível 1) + `temaDoTemplate(t,
  TEMA_INICIAL)`, a regra do `vestirTemplate` como função pura. `TEMA_INICIAL`
  ([themeStyle.ts](src/utils/themeStyle.ts)) são os `useState` iniciais do hook, lidos pelos dois
  lados — por isso a vitrine mostra o que uma aba nova do editor mostra. Nada vai para o KV: o
  frame é estático (`generateStaticParams`), ao contrário do `/p/{id}`, que lê o KV.
- **Só olha:** sem "Editar", sem link para o `/gerador`, sem chrome de seleção. O frame trava link
  e submit (captura, só `preventDefault`): os `href` de mock dos templates (`/`, `/<produto>/p`,
  domínios de exemplo) carregariam outra coisa dentro da moldura.
- **A cara do site (03/11/2026):** a barra veste o template como a home (`--p-*` de
  `VISUAL_DOS_TEMPLATES`, a fonte dele no nome) e tem o "Quero este template" (`LinkComercial` com o
  template na mensagem). O `Dropdown` e o `ResponsiveToggle` são os do editor: em vez de reescrevê-los,
  o CSS da vitrine troca os tokens `--ed-` que eles leem. A loja só aparece quando o documento do
  frame está montado (pergunta ao `contentDocument`, com teto de 5 s); até lá, o E da marca pulsa.
  `Rastreamento` e `Analytics` ficam na página da barra, não no layout, que também é o do frame.
- **Rotas:** root layout próprio em `src/app/templates/` (as fontes do site só como variável,
  aplicadas na barra); `?vista=mobile` é lido no servidor e o alternador atualiza a URL com
  `history.replaceState` (a moldura troca por CSS, a loja não recarrega). Família incompleta ou
  página inválida dão 404. Fora do `matcher` do login.
- **Thumbs:** `public/images/templates/<NN>.webp` (800×608, 2× o card), foto da home montada por
  `yarn thumbs:templates` (precisa do `yarn dev`; `TEMPLATES_SO=09` refotografa uma). Família nova
  sem thumb cai na imagem genérica (a home confere o disco no build) — e o `2-vitrine` reprova.
- **Funil:** `2-vitrine` (inclui a paridade com o canvas de uma aba nova do editor).

### Selection rules in `toggleSelection`

`useLayoutGenerator.toggleSelection` is not a simple add — it enforces per-`selection` semantics that you must preserve when adding new selection types:

- **`showcase`** — first one is added; clicking the same one again duplicates; clicking a _different_ showcase replaces all existing showcase entries in place (keeping their `pagina`).
- **Singletons** (`PAGE_SINGLETON_SELECTIONS`: `category-main`, `category-banner`, `product-description`, `product-info`, `product-related`, `banner-top`, `banner-main`, `category-description`, `help-float`, `popup-news`) — at most one per page; selecting a different one replaces in place.
- **Só na Tray** (`SINGLETONS_DA_TRAY`: `category-title`, `product-reviews`) — singletons too, because the Tray generator does not instance copies outside the Home (D8-06). `ehSingletonDePagina(selection, platform)` and `podeDuplicar(selection, platform)` are the per-platform questions the hook, the list and the canvas badge ask.
- **`pagina === "common"`** — the code loops `item.pagina.map(...)` to produce one `LayoutSelection` per entry, but in practice **every item in `layoutData.ts` has a single-element `pagina`**, so a `common` item yields exactly ONE row; it's `belongsToPage` that makes it show up on all three pages. Re-selecting the same common item on the same `layoutKey` replaces the existing row.
- Other items — appended, with a `MAX_PER_PAGE` (currently 101) cap per page.

The same `selection` strings drive the duplicate-button blacklist in [src/utils/sectionRules.ts](src/utils/sectionRules.ts) (`NON_DUPLICABLE_SELECTIONS`). It is keyed by `selection`, not `layoutKey`, and that is load-bearing: the `bannerFull` section mixes `banner-full` (duplicable) with `category-banner` (singleton), so no layoutKey rule can separate them. A new singleton goes in **`PAGE_SINGLETON_SELECTIONS`** — that's the list `toggleSelection` reads, and `NON_DUPLICABLE_SELECTIONS` is a union derived from it, which the file itself says not to edit by hand.

### Render order

[previewRender.ts](src/utils/previewRender.ts) is the single source of truth: `selectionsForPage` filters by `selectedPage`, then sorts by `getPriorityOrder` (`header=0, breadcrumb=1, footer=3, everything else=2`). `spot` only renders on the `common` view; `breadcrumb` is hidden on `home`.

`SectionsPanel` does **not** reimplement that order — it splits the rows into three buckets (`order < 2` locked on top, `order === 2` reorderable, `order > 2` locked at the bottom) and puts only the middle bucket in a `SortableContext`. That's why header/breadcrumb/footer have no drag handle (`LOCKED_LAYOUT_KEYS`): the user can never attempt a drag that `getPriorityOrder` would undo. `moveSection` runs `arrayMove` over the indices of the **full `selections` array**, not the filtered one.

Each row is an accordion (Figma), and **several can be open at once** — each toggles on its own,
plus a "Recolher todas" bar that appears only from 2 open rows (the Figma frame draws exactly one
open, so at rest the screen still matches the design).

The 24px slot on the left is the **caret, and only the caret** — it is a `<button>` that toggles
the row. It used to swap for the drag grip while the pointer was over the row, and that was a
trap: the user aimed at the caret, the cursor entered, the caret became the grip, and the click
landed on the dnd-kit handle, which ignores a click without a drag (`distance: 4`). The grip now
lives in the row's 24px `padding-left` gutter — empty in the Figma — revealed on row hover or on
its own focus, so at rest the row is still 1:1 with a design that draws no handle.

**Open state lives in `useLayoutGenerator` (`expandedUids`), never in the row.** Three measured
reasons: "collapse all" has to reach every row; `SectionRowView` is mounted twice during a drag
(the `DragOverlay` clone would be born closed); and the left panel is unmounted on every rail
change. Selecting a section **writes** to the set — it is not part of the derivation. That
distinction is the fix: `expanded = open || selected` let the global selection override the local
toggle, so the `−` could not close a selected row.

Locked rows do **not** show a padlock — that claim was never true in the code; the reason is in
the `title`. The three buckets and the `SortableContext` are unchanged.

### The editor shell (redesign, Figma "Versão Final V4")

`/gerador` is a four-column, two-row CSS grid in [(editor)/index.module.css](<src/app/gerador/(editor)/index.module.css>):
columns `56px | 264px | minmax(0,1fr) | 264px` (rail, left panel, canvas, right panel), rows
`64px | minmax(0,1fr)` (topbar, content). The floating bottom dock is gone, and with it `Sidebar/`,
`SidebarTabEditTheme`, `PreviewArea` and `styles/gerador.css`.

- **The widths are NOT the literal Figma values any more** (they were `75.404 | 344.596 | 420`).
  That trio spent 840px on fixed chrome: on a 1440 notebook the canvas got 600px and the preview
  opened at 40% zoom, and on a 1280 one, 440px at 26% — the QA complaint. Measured through the same
  code path, the compact trio gives **856px / 55%** at 1440 and **696px / 44%** at 1280.
- **The topbar spans the canvas AND the right panel** (`grid-column: 3 / 5`), and is a direct child
  of the shell — not of the centre column, which is now the canvas alone. It used to stop at the
  canvas, and the right panel carried its own 64px header with **Pré-visualizar** and the export
  button. Those two are _global_ actions living in the _section properties_ panel, and their 273px
  pinned that panel's floor at 320px although its widest real content (the `ColorPicker` row) fits
  in ~201. Merging the two boxes is what bought `420 → 264`; the buttons stayed in the same corner.
  The `.actions` track is `auto`, **never** `var(--ed-right-w)` — collapsing the panel zeroes that
  variable and the buttons would vanish with it.
- **The topbar draws the bottom border** (`inset 0 -1px 0`) across both columns. `EditorCanvas` lost
  its own `inset 0 1px 0` top border in the same change, or the two stack into a 2px line.
- **`--ed-canvas-pad` stays at 32px** while everything else tightened to 16: it is the gutter the
  `PanelToggle` sits in, between the panel edge and the iframe. Shrink it and the control covers the
  storefront — funnel stage 2a fails on containment.
- **`minmax(0, 1fr)` is load-bearing** in both axes. Plain `1fr` carries `min-width/min-height: auto`,
  and the `<iframe>` (a replaced element with a 300px intrinsic width) would blow the track out and
  push the right panel off screen.
- **The class is `.shell`, not `.main`** — `globals.css` has `.main { padding: 0 15% }`.
- **The iframe height comes from the grid**, not from a `calc()`. It used to be
  `calc(100dvh - 132px)`, where 132 hand-encoded the old dock's padding. Now the canvas row is
  `minmax(0,1fr)` of a `100dvh` shell and `PreviewFrame .host` is `height: 100%`. The invariant is the
  same and stronger: **no term depends on content**. An auto-height iframe makes `vh`/`fixed` resolve
  against the whole page — the original bug, in disguise.
- **`ExportStage` is a sibling of the shell**, which is `overflow: hidden` and would clip the
  off-screen stage at `top/left: -99999px`. Off-screen is not invisible: the stage renders the
  templates for real, and their `position: fixed` pieces (the PopupNews of families 06 and 09–17,
  born open with `inset: 0; z-index: 2000`, and the HelpFloat) attach to the EDITOR window — they
  covered the whole screen for the entire "Baixar" (fixed 09/11/2026). The stage root has
  `clip-path: inset(0)`, which also clips fixed descendants (`overflow` does not) and leaves their
  position alone, so html2canvas (which ignores `clip-path`) shoots the same PNG. Never use
  `transform`/`filter`/`contain` there instead: they make the stage the fixed elements' containing
  block, and the popup gets painted over the store in the PNG.
- The `.rail` element declares no `width`: it is the grid track (`--ed-rail-w: 56px`, [editor-tokens.css](src/styles/editor-tokens.css)) that sizes it — `padding: 16px` + a 24px mark. It was hug in the Figma (24 + the 27.404px mark + 24 = 75.404), which spent 19px of chrome around 20px icons.

**One renderer for every surface.** [ThemeRenderer](src/components/preview/ThemeRenderer/index.tsx)
serves `/p`, the editor canvas and the export stage. Its wrappers are bare `div`s **on purpose**: no
`overflow`, no `transform`, no `position` — those clipped megamenus and made the section a containing
block for the Headers' `position: fixed` drawers and for the templates' orphaned absolute
pseudo-elements. Read the comment at the top of [editor-canvas.css](src/styles/editor-canvas.css)
before touching it.

- **Selection chrome adds NOTHING to the wrappers.** The outline is `outline` + `outline-offset: -2px`
  (zero pixel shift), and both the hover label and the green/red action badges are single
  `position: fixed` children of the canvas `<body>`, placed from `getBoundingClientRect()`.
  Green duplicates, red removes; green hides for `NON_DUPLICABLE_SELECTIONS`, read off the
  `data-selection` the wrapper carries.
- **Event delegation** lives in [useCanvasInteractions](src/hooks/useCanvasInteractions.ts): all
  listeners run in **capture phase** and never `stopPropagation`, so `preventDefault` kills only the
  browser's default action while the template's own handlers still run. It takes `enabled` — the
  effect must not run before `FrameClient` has content, or `rootRef` is still null and it silently
  never attaches.
- **The canvas is an `<iframe>` — in BOTH views** ([PreviewFrame](src/components/gerador/PreviewFrame/index.tsx)
  → `/gerador/frame-mobile`; desktop full width, mobile 375px). This is the load-bearing decision, not
  a nicety: the Headers' mini-carts, drawers and search overlays are `position: fixed` **with
  `calc(100vh - N)` heights**, and in the editor's own document both resolve against the editor
  window. Inside the iframe the viewport **is** the storefront. Switching desktop↔mobile is pure CSS
  on the host — same document, no reload — and the `@container` queries resolve against the real width.
  - The bridge is `postMessage` ([frameMessage.ts](src/types/frameMessage.ts)): `hello`, `theme`
    (coalesced per `requestAnimationFrame`), `content`, `selected`, `highlight`, `zoom`, `scroll-to` downward; `ready`,
    `select`, `hover`, `shortcut`, `section-action` upward.
  - **The handshake needs BOTH `hello` and `ready`.** The `<iframe>` is in the served HTML, so the
    browser starts fetching the child before the editor bundle finishes hydrating; with a bundle this
    size the child often hydrates _first_ and its `ready` lands on a parent that is not listening yet.
    Whichever side arrives last kicks off the exchange. Dropping either direction brings back a blank
    canvas on first load.
  - Fonts must be injected into the iframe's own document — `loadGoogleFont(family, doc)` in
    [googleFont.ts](src/utils/googleFont.ts), including the per-component fonts parsed out of
    `sel.variables`.
- **Nothing in the left panel may have `transform`, `filter` or `contain`**: it would become the
  containing block of the dnd-kit `DragOverlay` (still portalled to `document.body`) and of the
  ColorPicker popover (portalled for the same reason — the panels are `overflow: auto/clip`).

### Design tokens for the chrome

[src/styles/editor-tokens.css](src/styles/editor-tokens.css) holds the Figma palette under a
**mandatory `--ed-` prefix**: the same `:root` also receives the _store theme_ tokens
(`--background-primary-color`, `--font-primary`…) that `useLayoutGenerator` writes imperatively. Two
vocabularies in one scope — an unprefixed token here would collide with the customer's theme.

The dark-mode lock needs all three parts (`color-scheme: light !important`, the `body` background and
a re-declaration of `--background` inside the media query): `color-scheme` alone does **not** affect
`prefers-color-scheme`, so `globals.css` would keep setting `--background: #0a0a0a`. Same recipe as
[preview.css](src/styles/preview.css). `:focus-visible` is restored scoped to `.ed-shell` with
`!important`, because `globals.css` kills focus with `!important` and is shared with `(home)`, `/p`
and the frame.

### Theming

Colors and fonts in `useLayoutGenerator` are pushed to `:root` as CSS custom properties (`--text-primary-color`, `--secondary-color`, `--tertiary-color`, `--background-primary-color`, `--background-secundary-color`, `--background-tertiary-color`, `--background-footer`, `--text-color-footer`, `--text-color-base`, `--text-color-secundary`, `--font-primary`, `--font-secundary`). Templates **must** read theme values from these variables — do not hardcode colors/fonts in template CSS Modules.

**Three of the ten colors are derived**, not authored: `colorPrimaryText`, `colorSecondaryText` and
`colorTertiary` are recomputed from the luminance of the matching brand background (YIQ, threshold 128) whenever that background changes. They are read-only in the UI and their setters are **not**
exposed on the context — they used to be editable fields whose edits were overwritten on the next
touch of any background. The values still ship in `config.json` and in the preview snapshot.

**Neutrals over a customizable background must derive from the theme text, never a fixed gray.** Muted/secondary text, placeholders, and any border (especially input borders) sit on a background the user can change — a fixed gray (`#6b6b6b`, `#e4e7ea`, a local `--h5-border: #e4e7ea`…) breaks contrast on a dark theme. Write them as `color-mix(in srgb, var(--<section>-text, var(--<global-text>, #hex)) N%, transparent)` (muted text 45–60%, placeholder 48–55%, borders 12–22%) so they follow the theme text automatically. Only translucent overlays, shadows, and non-color values (timings, sizes) stay raw. This is why the local `--h5-*`/`--f4-*`/`--h6-*`/`--f6-*` neutral vars are defined as `color-mix(...)` at the component root (kept byte-identical in the sibling `faststore.starter` SCSS for parity).

Note the typo `--background-secundary-color` (and `--text-color-secundary`, `--font-secundary`) — these are baked into both the hook and the template CSS, so keep the misspelling when adding new variables that reference them.

### Persistence

**O trabalho é por aba** ([src/utils/editorStorage.ts](src/utils/editorStorage.ts), `estadoDaAba`):
selections, platform, colors, fonts and the four assets go to **`sessionStorage`** under keys
`layoutSelections`, `layoutPlatform`, `colors`, `fonts`, `logo`, `footerLogo`, `favicon`, `ogImage` — and the
checkout/LP modes under `editorMode` (`loja|checkout|lp`), `checkout` (`{ model, variables, etapa }`)
and `lp` (`{ nome, selections }`), read back through `sanitizeEditorMode`/`sanitizeCheckout`/`sanitizeLp`;
plus `wakeToken` and the tab's two links, `temaAtual` (the saved theme it saves into) and
`previewAtual` (the preview it keeps up to date). The full list is `CHAVES_DA_ABA`. The hook
hydrates in a post-mount effect (not in `useState` initializers), gated by `hydrated` so the save
effects don't overwrite storage with defaults first.

It used to be `localStorage`, which is ONE for every tab of the origin: a second tab inherited the
first one's layout and both wrote the same keys. `sessionStorage` survives a reload of the same tab
and starts empty in a new one (which then enters with the default template, below). Screen preferences (`panelLeftCollapsed`, `panelRightCollapsed`,
`canvasZoom`) stay in `localStorage`. The first tab opened after the change migrates whatever is
still in the old keys (`migrarEstadoAntigo`) and deletes them. The browser's own "Duplicate tab"
copies `sessionStorage` — that copy then goes its own way. **Anything that seeds the editor from
outside (the funil, `scripts/thumbs/auto.mjs`, `/gerador/import-log`) writes `sessionStorage` in the
same tab and reloads.** Between sessions, the theme lives in the history ("Temas salvos", below).

### Entrada: a aba nova já vem com um template

A tab that starts **without any work** enters with **`ENTRADA_PADRAO`**
([templatesCompletos.ts](src/utils/templatesCompletos.ts): today **VTEX + `09 · Editorial`**; change
it there, `template` accepts `"09"` or `"9"`). The hook applies it inside the hydration effect, in the
**same render that turns `hydrated` on**, through the same `vestirTemplate` the "Por template" uses
(pieces, palette, fonts, Nível 1 per section) but **without the `confirm`** — nothing to lose. So the
empty-canvas invite never paints, not even for a frame, and the undo history is born with the template
as its baseline: there is no "Voltar" back to an empty screen.

"Without any work" is `abaSemTrabalho()` ([editorStorage.ts](src/utils/editorStorage.ts)): no key of
`CHAVES_DA_ABA` in the tab's `sessionStorage` (after the old-`localStorage` migration), **and** no
`?preview=` in the URL. Every hydrated tab writes its keys, so the default is never re-applied:

| Entry | What happens |
| --- | --- |
| new tab, `/gerador` | `ENTRADA_PADRAO` applied, no dialog, "Voltar" disabled |
| reload of a tab with work | whatever the tab had (the keys exist) |
| tab that switched platform/template or emptied the store, then reloads | what it had — an empty store stays empty and shows the invite |
| "Editar" from `/p` (`/gerador?preview=<id>`) | the preview's theme (the param skips the default) |
| …with an expired/unknown id, in a new tab | alert, then `ENTRADA_PADRAO` ("abre com o template padrão") |
| "Temas salvos" → Abrir | the saved theme (`carregarEstado`; the tab already had state) |
| `/gerador/import-log`, funil and `thumbs/auto.mjs` seeds | what they wrote (any key counts as work) |
| second tab | its own default; the first tab is untouched (`sessionStorage` is per tab) |

If `ENTRADA_PADRAO` stops being a complete template, `templatePadrao()` returns null and the tab opens
empty, with the invite below.

### Empty editor

With the store empty (loja mode only — the LP has its starting composition and the checkout a fixed
structure), [EmptyCanvas](src/components/gerador/EmptyCanvas/index.tsx) covers the canvas cell with
"Comece seu tema" and two buttons, `[data-inicio="template"]` (opens "Por template") and
`[data-inicio="zero"]` (goes to "Componentes"). A new tab no longer gets here (see above): it shows when
the store is empty **by choice** and the tab reloads, or when the default template is gone. It sits over
the iframe, which stays mounted (no new handshake), and disappears with the first section or "Começar
do zero" (`mostrarInicio` / `comecarDoZero` in the hook).

**Começar do zero** also lives at the foot of "Por template" (`[data-templates-zero]`): with sections
in the store it asks `confirm` and empties the store on every page (colors and fonts stay) — one undo
step — and goes to "Componentes" without the invite; reloading that empty tab shows the invite.

### Itálico liga/desliga (`--font-italic`)

Tipografia → **Itálico nos destaques** (`fontItalic` no hook: `'italic' | 'normal'`). O token
`--font-italic` sai do `buildThemeStyle`; toda regra de itálico dos templates é
`font-style: var(--font-italic, italic)` (165 regras, famílias 05, 07–09, 12, 14, 15, 17) e o `<em>`/`<i>`
sem regra própria lê o token pelo `storefront.css`. Vai nas fontes do `ThemeDoc` (undo), do snapshot
(opcional: snapshot antigo = itálico), da mensagem `theme` do iframe e do `config.json` (`fontItalic` nas
variáveis Tray/Wake e VTEX). **Regra nova de itálico num template: escreva com o token**, ou o `1-italico`
reprova. No tema gerado (branches `feat/italico-liga-desliga` dos três repos, 26/11/2026): o SCSS do
starter e os portes do global-templates leem o mesmo token, e o generator escreve `--font-italic` (com a
regra do `<em>`) no `:root` da FastStore, da Tray e da Wake pelo `VAR_MAP_LOJA`. Na Nuvemshop falta o
setting do tema (`sa_*`): lá vale o itálico de sempre.

### Font selector

[FontSelector](src/components/gerador/FontSelector/index.tsx) opens the list on click/focus, without
typing: system fonts first ([fontCatalog.ts](src/utils/fontCatalog.ts), `FONTES_DO_SISTEMA` — they
never get a Google `<link>`, `loadGoogleFont` skips them), then Google Fonts by popularity (first 120,
the rest by typing). Typing filters; arrows + Enter pick; Enter with nothing highlighted applies the
typed name (the path when the catalog is down — the `role="status"` warning stays). The Google list
is fetched **once per page** (`carregarFontesGoogle`, a module-level promise — the editor mounts up to
four selectors), and `/gerador/api/fonts` caches Google's answer for a day (`revalidate`) and tells
the browser `private, max-age=86400`.

**Hydration validates.** `layoutSelections` and `layoutPlatform` go through `sanitizeSelections` /
`sanitizePlatform` ([platformCompat.ts](src/utils/platformCompat.ts)) — the catalog may have changed
between sessions, and `/gerador/import-log` is a third writer of `layoutPlatform` that stores a raw
value.

### Switching platform

`changePlatform` **preserves what is compatible**. It used to be `setSelections([])`: every section on
every page was wiped, variable overrides included, with no warning and no undo. Now
`partitionByPlatform` splits by the item's `platforms`; survivors keep their `uid`, `pagina` and the
very same `variables` object (same item ⇒ same schema, so every chosen value still has its field). Losses raise a confirm listing them by name; cancelling changes nothing.
Tray↔Wake↔VTEX never loses anything — today every item is in all three (`platformCompat.ts`);
only going to Nuvemshop drops what was not ported.
**Leaving VTEX leaves the checkout mode** (`modeForPlatform`): not only in `changePlatform` but in an effect on `platform`, because the
hydration and `/gerador/import-log` also write it. Coming back to VTEX does not re-enter the mode.
The `PlatformSelect` normally lives only under "Componentes"; in checkout mode (no "Componentes")
it shows in the left panel header, otherwise there would be no way to switch platform there.

### Nuvemshop (atrás de flag)

A 5ª plataforma, **tema por seções com fork** (Ipanema), no `config.json` como
`platform: "nuvemshop"`. O contrato com os outros repos é `../.nuvemshop-contrato.md` (§2.1
convenções, §4 o que muda aqui, §7 as fases). Hoje **as famílias 09 a 13 inteiras (24 itens cada,
120 no total) a declaram**, e só elas: o `platforms` de cada item ganha `'Nuvemshop'` só quando o porte
dele existir em `global-templates/Nuvemshop/<Página>/template_<N>/<selection>/` — o `1-catalogo`
reprova o item que declarar sem a pasta, com ou sem a flag. Com a flag desligada, marcar um item não
muda nada visível: todo consumidor de `platforms` (`isItemAvailable`, `templatesCompletos`,
`sanitizeLp`, `partitionByPlatform`, o export) pergunta por UMA plataforma, e a hidratação só deixa
chegar as de `PLATFORMS`. Com ela ligada, cada família portada aparece no modal e em "Por template"
(`09 · Editorial`…).

- **A flag** ([types/platform.ts](src/types/platform.ts)): `NEXT_PUBLIC_PLATAFORMA_NUVEMSHOP=1`
  inclui a Nuvemshop em `PLATFORMS`, a lista que o `PlatformSelect` mostra e que a hidratação
  (`sanitizePlatform`) aceita. Desligada — o padrão, e **produção até a fase 6** —, a aba, o tema
  salvo ou o `/gerador/import-log` com `Nuvemshop` voltam sem plataforma. O tipo `Platform` tem a
  Nuvemshop sempre (tipo não depende de env). Por ser `NEXT_PUBLIC_*`, o valor entra no **build**:
  trocar na Vercel pede deploy novo.
- **LP sim, checkout não:** `plataformaTemLp` a inclui (fase 7, só com a flag) e `modeForPlatform`
  não a leva ao checkout, que na Nuvemshop é da plataforma (o tema só pinta as cores). A LP sai como
  `{ platform: "nuvemshop", tipo: "lp", nuvemshop: { landingPage, landing, variables, assets } }`,
  sem credencial, e o generator a escreve como o modelo alternativo de página de conteúdo
  `templates/pages/page.<slug>.json`. **Quem liga o modelo a uma página é o lojista, no admin**
  (Páginas → a página → menu "Modelo", com o layout publicado): isso não fica no tema. A 08 da LP
  inicial não tem porte na Nuvemshop: ali a LP abre com as 8 seções da 10 (`lpInicial`).
- **Export:** o ramo genérico do `buildConfigJson` (o de Tray/Wake) já sai como
  `{ platform: "nuvemshop", nuvemshop: { global, variables, assets, home, … } }`, com as 14 globais
  que o generator traduz para o painel "Marca" (`sa_*`, §2.1 A). **Nenhuma credencial**: não existe
  equivalente do `wakeToken` — o generator autentica pelo alias da CLI ou por variável do CI, e o
  login na loja é do humano. Não crie um campo de token para ela.
- **Variável por cópia existe aqui:** cada instância vira uma entrada com `settings` próprios no
  JSON da página, então duas cópias com cores diferentes chegam as duas (ao contrário de
  Tray/Wake/FastStore, que injetam num arquivo por componente).
- **Funil:** com a flag no funil **e** no dev (`NEXT_PUBLIC_PLATAFORMA_NUVEMSHOP=1 yarn next dev
  -p <porta>` + `NEXT_PUBLIC_PLATAFORMA_NUVEMSHOP=1 FUNIL_BASE_URL=… yarn funil 3 5`), o `3-export`
  e o `5-contrato-tray-wake` põem a Nuvemshop no laço; a regra própria dela é o config sem campo de
  credencial (detector com autoteste, semeado com um `wakeToken` esquecido na aba). Sem a flag, o
  `3-export` prova o contrário: a aba que guardou `Nuvemshop` volta sem plataforma e o seletor não a
  oferece. Flag diferente no funil e no dev reprova ali. Rodada com a flag ligada não vale como
  evidência de produção (`DESVIAM` no `funil.mjs`).
- **`4-tema-nuvemshop`** (com ou sem a flag): o generator irmão monta um tema por item marcado e um
  por família inteira (`--local`, nada sai daqui; duas famílias num tema só passariam das 25 seções
  da home; `FUNIL_NUVEMSHOP_SO=11` restringe a uma família), e o `validate-theme.mjs` da skill
  `seriea-nuvemshop-migration` valida cada um — o caminho dele vem de `NUVEMSHOP_VALIDADOR`, e sem
  ela o estágio reprova. O `nuvemshop theme check` não serve: valida contra o tema remoto da loja,
  com login. Ver o README do funil.

### Wake 2.0 — a Wake padrão (Design Studio)

A trilha Wake com as seções da home virando **blocos do Wake Design Studio**: o lojista edita a home
(e a LP) no admin da Wake — textos, imagens (upload) e vitrines (escolhendo um hotsite); header,
rodapé, categoria, produto e os globais (`LayoutItem.global`) ficam no tema. **Todas as famílias**
a declaram (`'Wake 2.0'` no `platforms` de todo item Wake): as seções de home das 01 a 08 ganharam
`<selection>.schema.json` em 11/2026. O `1-catalogo` resolve a origem em `global-templates/Wake/…`.

- **É a ÚNICA Wake** ([types/platform.ts](src/types/platform.ts)): a clássica (`'Wake'`, "Wake
  (legado)") saiu de `PLATFORMS` em 11/2026. Aba, tema salvo e preview gravados com `'Wake'` abrem
  na do Design Studio (`sanitizePlatform` troca o valor). A tela a chama só de **"Wake"**
  (`rotuloDaPlataforma`); o valor guardado continua `'Wake 2.0'`. Os itens ainda trazem `'Wake'` no
  `platforms` ao lado de `'Wake 2.0'` — só para o funil da trilha antiga; o seletor não a oferece.
  Cada opção da lista leva `data-platform` com o valor: o funil escolhe por ele, nunca pelo texto.
- **Seção de home nova numa família Wake: é bloco.** `<selection>.schema.json` + o HTML lendo
  `block_data ?? {}` com o conteúdo atual de fallback (padrão das famílias 09/10; contrato no
  `../global-templates/README.md`). Só PDP, categoria, header/footer e os globais não são bloco.
- **Export:** o mesmo da Wake (`platform: "wake"`, `wakeToken`, `trilhaDe`), mais
  `wake.designStudio: true` — no tema de loja e no da LP. O popup do token abre como na Wake e diz
  "Wake" (a legado saiu do seletor; `sanitizePlatform` troca `'Wake'` por `'Wake 2.0'`).
- **Sem aviso no painel** (desde 09/11/2026, a pedido): a caixa `[data-wake2-aviso]` do
  `EditorLeftPanel`, que listava o que o Design Studio edita e os pré-requisitos da loja, saiu.
  A Wake não mostra texto de plataforma no painel; o `2-edicao` confere isso.
- **LP:** tem modo LP; a LP inicial é a da 08 (a família 08 inteira declara `'Wake 2.0'` desde 10/11), ver **Modo LP**.
- **Generator:** com `designStudio`, clona o tema-base da Wake na branch `baseStorefrontDs`; cada
  seção da home com `<selection>.schema.json` vira `Blocks/<type>.html|.schema.json`, entra no
  `content_for_page` da rota da home em `Configs/pages.json`, e o `<main>` de `Pages/home.html` ganha
  o wrapper `wake_has_content_for_page`. Receita de porte de seção e provas:
  `../.familias-ferramentas/wake-design-studio/RECEITA.md` (o `smoke.mjs` ao lado roda o tema gerado).
- **Componentes globais NÃO são bloco** (`LayoutItem.global`, hoje `help-float` e `popup-news`): o
  Design Studio não tem bloco global — `content_for_page` só existe em página hotsite (home e
  hotsites), produto e busca ficam de fora. O item com `global: true` sai no config com
  `"global": true` (no balde `home`) e o generator da Wake o tira da home: o miolo editável vira UM
  conteúdo da Wake (admin > Conteúdos), lido por ID na `common.graphql`, e o componente entra em
  toda página — nas duas Wakes. No global-templates o porte dele não tem `.schema.json` (contrato
  no `README.md` de lá). Também são singletons no editor (`PAGE_SINGLETON_SELECTIONS`). Item novo
  que deve aparecer em toda página: marque `global: true`.
- **Funil:** `2-edicao` (popup da Wake, o seletor sem a Wake legado, e nenhum aviso no painel), `2-lp`, `2-templates`, `3-export` e
  `5-contrato-tray-wake` a incluem sempre; `4-tema-tray-wake` monta a Wake 2.0 17 e confere blocos,
  `content_for_page` e wrapper.
- **O canvas engana na comparação com a loja** (portes da família 01 para a Wake, 11/2026). Quem
  compara o `/gerador` com um tema gerado precisa saber:
  - **Fonte sem declaração = `'Noto Sans'` do editor** (`globals.css`, `--font-family`), e a fonte
    nem é baixada (vira a sans-serif do sistema). Isso não é a fonte da loja. Na loja, texto sem
    fonte declarada sai na **secundária** (contrato: título → primária, texto → secundária). Num
    componente novo, declare a fonte de todo texto, para o canvas mostrar o que a loja vai mostrar.
  - **Container de 1200px/15px** é o do canvas. A Wake usa o do tema (1360px/20px) em header,
    breadcrumb, categoria, PDP e rodapé: a largura difere por isso, e o porte segue o tema.
  - **`@container` da réplica vira `@media` na loja** (o componente lá ocupa a janela). Teste a
    réplica no canvas em larguras intermediárias (1024–1300px), não só em 1440 e 390.
  - **Contraste com a paleta do usuário:** a réplica do Header 01 pinta a lupa com
    `--header-text` sobre o campo branco: numa paleta com header escuro, ela some no canvas e na
    loja (corrigida no porte da Wake; na réplica continua assim). O "Não sei meu CEP" do
    ProductInfo01 tem cor própria desde 18/11/2026 (`--prod-info-cep-link`, nas cinco versões).
  - **Marca sem logo = `SERIE//A`**, na réplica e na Wake (slot `hdNN_logo`/`ftNN_logo`), nunca
    uma marca de demonstração ("NORTE" saiu no Header/Footer 03 da Wake) nem um símbolo fixo (o
    asterisco do Figma no Header/Footer 08 saiu; agora `.logoText`). Linha legal/CNPJ só com
    marcadores que a loja edita (`[RAZÃO SOCIAL] · CNPJ [00.000.000/0001-00] · [Endereço
    completo]`), nada de empresa, CNPJ ou endereço inventados.
  - **Destaque igual ao fundo apaga o hover:** com fundo e destaque escuros, texto que vira
    `--header-accent` no hover some. Hover de menu e caminho aberto = fundo tingido pela cor do
    texto; submenu abre ao lado do painel (`left: 100%`; na borda direita, `right: 100%`).
    Teste com a paleta da família 09 (`#1d1b18` no texto, no fundo primário e no secundário) e
    meça hover de cada nível ≥ 3:1: o Header05 saía 1:1 (item, links do painel e as `//` da
    marca). O destaque só pinta texto sobre hex fixo do desenho, nunca sobre um token da paleta.
    Escolha: CSS (`currentColor`), não um token "seguro" novo no `themeStyle` — o fundo pode vir do
    Nível 1 da seção, que um token global não enxerga, e o token teria de ir às três plataformas.
  - **Marquee: duas metades iguais + `translateX(-50%)`**, sem padding/gap no trilho, e cada
    metade mais larga que a tela (Header03, Header14, Ruler14 — meça em 2560 também).
  - O checklist do que o porte para a Wake precisa está no `README.md` do `global-templates`
    ("Checklist de todo componente Wake").

### Export flow

`exportLayout` (the "Baixar" button, in the **topbar** since the right panel lost its header) does three things in sequence: (1) `await mountExportStage()` — which flips `isCapturing`, mounts [ExportStage](src/components/gerador/ExportStage/index.tsx) off-screen and resolves after two `requestAnimationFrame`s (layout, then paint) — then `await`s `waitForImages` on both copies plus `document.fonts.ready` before `html2canvas`ing the `desktopPreviewRef` (1920px) and `mobilePreviewRef` (375px) divs, downloading PNGs to the user. **Those awaits are load-bearing**: the stage used to be mounted since page load, so images and fonts were long since ready; without them the PNGs come out with blank images and fallback type, and nobody checks the PNG; (2) build a JSON config grouped by `platform → { global, variables, assets, [page]: items[] }`;
(3) **entrega por exatamente UM caminho, decidido por `localhost`**: em desenvolvimento faz o
download; fora dele envia via `/gerador/api/send-email` e **não** baixa — o config é insumo da
equipe de implantação, não arquivo do usuário final. O gate é `localhost`, **não um domínio**: o
host de produção já mudou uma vez (conta antiga da Vercel) e um gate por domínio volta a quebrar
em silêncio. Como o clique deixa de produzir arquivo, o envio **tem** de confirmar na tela
(`window.alert`) — foi a ausência desse sinal que fez este fluxo virar download no passado. Falha
de envio é a única exceção: baixa como resgate e avisa. `sendLayoutConfigEmail` **lança** em
resposta não-ok; `fetch` sozinho resolve num 500 e o `catch` nunca rodava, o que agora perderia o
config sem sinal nenhum. When `platform === 'wake'`, the JSON also includes `wakeToken` — and
**only** then: the Nuvemshop config never carries a credential (see **Nuvemshop** below).
The screenshots are best-effort: a html2canvas failure warns and still delivers the JSON.

Both config shapes carry `assets` (logo, footerLogo, favicon, ogImage). The faststore one had none until this
redesign, so VTEX exports were silently dropping the brand assets.

**Logo do rodapé** (`footerLogo`, 04/11/2026): o segundo card de "Identidade visual", para header
claro + rodapé escuro (ou o contrário). Os rodapés que mostram o logo enviado (famílias 02–05,
07–09, 11–17) leem `useLogoDoRodape()`; vazio, vale o `logo`, então config, preview e tema salvo de
antes do campo continuam iguais. 01, 06 e 10 não mostram o logo do usuário. O header e o
checkout continuam com o `logo`. Vai no snapshot (opcional), na mensagem `content` do iframe e em
`assets.footerLogo` das três trilhas e da LP, sem redução (só o checkout reduz). No generator: Tray
e Wake gravam `logo-rodape.png` ao lado do `logo.png` e avisam que nenhum footer o lê ainda; na
FastStore é o campo `logo` do schema de CMS do Footer, e a VALIDATE avisa.

### Shareable preview (`/p/[id]/[page]`)

Alongside export, the topbar has a **Pré-visualizar** button ([PreviewButton](src/components/gerador/PreviewButton/index.tsx)) that persists the current theme server-side and returns a short random URL the client can open and navigate like a real site. Three pages share one id: `/p/{id}/home`, `/p/{id}/categoria`, `/p/{id}/produto`, switched via a floating bubble ([PreviewNav](src/components/preview/PreviewNav/index.tsx)).

- **Snapshot**: `useLayoutGenerator.buildPreviewSnapshot()` serializes `{ platform, selections, colors, fonts, logo, footerLogo, favicon, ogImage }` (`PreviewSnapshot` in [src/lib/previewStore.ts](src/lib/previewStore.ts); `footerLogo` and `ogImage` are optional so older snapshots stay valid); `createPreview()` POSTs it to `/gerador/api/preview` and returns `${origin}/p/{id}/home`.
- **Storage is hybrid** ([previewStore.ts](src/lib/previewStore.ts)): a `fileStore` writes `.preview-store/{id}.json` in dev (zero config, gitignored) and a `kvStore` uses `@vercel/kv` in prod. `getStore()` picks KV when `KV_REST_API_URL` is set. The module is `server-only`; the client hook imports only the **type** (`import type`), so it never bundles it.
- **Rendering reuse**: the page-filter + priority-sort rules live in [src/utils/previewRender.ts](src/utils/previewRender.ts) (`selectionsForPage`, `getPriorityOrder`, `belongsToPage`, `slugToPagina`/`PREVIEW_PAGES`), and `ThemeRenderer` is now literally the same component the editor uses — the two views can't diverge because there is only one.
- **Theme outside the gerador**: [SharedPreview](src/components/preview/SharedPreview/index.tsx) renders [SeededStorefront](src/components/preview/SeededStorefront/index.tsx) (shared with the `/templates` viewer), which applies the theme vars inline on a wrapper (`buildThemeStyle` in [themeStyle.ts](src/utils/themeStyle.ts), shared with the mobile iframe) plus the Google-font `<link>`s, and wraps children in [SeededLayoutProvider](src/components/preview/SeededLayoutProvider/index.tsx) with `{ logo, footerLogo, selections }` from the snapshot. The preview must NOT run `useLayoutGenerator` (it would hydrate the author's stored state). The `p` route group has its own `layout.tsx` importing `templates.css` + `globals.css` + `storefront.css` + `preview.css` (no chrome do editor, no `LayoutProvider`).
- **Shared storefront CSS**: [storefront.css](src/styles/storefront.css) holds the two rules that must hold on all three surfaces (`.preview-sticky-header` and the `.preview-template .component__container` 1200px clamp). Document-level rules stay split on purpose — `preview.css` for `/p`, `(frame)/frame.css` for the iframe — because their `color-scheme: light !important` / `background: #fff !important` would repaint the editor's own chrome.
- **Prod requires** a Vercel KV database and env vars `KV_REST_API_URL` / `KV_REST_API_TOKEN`.
- **"Editar" and the live preview** ([previewAoVivo.ts](src/utils/previewAoVivo.ts), the decision is
  documented there). `PreviewNav` has a fixed `[data-preview-editar]` (bottom-left) linking to
  `/gerador?preview={id}` (`&modo=checkout` from a checkout page). **It only exists for whoever could
  open the editor right now** ([sessaoDoEditor.ts](src/lib/sessaoDoEditor.ts): valid session cookie,
  or the login switched off in dev): the server decides and never sends it to the client the link goes
  to. Until 03/11/2026 `?editar=1` in the URL was enough; it no longer does anything. The hook fetches the snapshot from
  the PUBLIC `GET /api/preview/{id}`, loads it with `carregarEstado` (same sanitizers as hydration; one
  undo step), links the tab to that id (`previewAtual`) and strips the param from the URL. From then
  on — and also after "Pré-visualizar", which re-saves the SAME id when the tab already has one — every
  edit re-saves the snapshot under the same id, debounced 1.2 s (`PUT /gerador/api/preview/{id}`,
  `updatePreview`). **Previews never expire** (since 03/11/2026: the link is what goes to the client, and a 3-day TTL killed a sold theme's link); `getPreview` reads with `GETEX PERSIST`, so a key saved with the old TTL turns permanent on its first read. The open `/p` refreshes
  (`router.refresh()`, [PreviewLive](src/components/preview/PreviewLive/index.tsx)) by two paths:
  BroadcastChannel `etemas-preview` from the editor in the same browser (instant), and polling
  `GET /api/preview/{id}?rev=1` every 5 s while the tab is visible (other browsers) — which reads
  only the `preview:{id}:rev` key, written in the same `MSET` as the snapshot (until 23/11/2026 it
  downloaded the whole snapshot, base64 logo included, to return one number). The snapshot
  carries `rev` (ms of the last save). No WebSocket/SSE: serverless doesn't keep connections and the
  KV is already the single source. Opening a saved theme unlinks the preview (the link belonged to the
  previous theme). `/p/{id}` alone redirects to `/p/{id}/home`. The link stays public.

### Saved themes (history)

Rail destination **"Temas salvos"** (`[data-rail-target="salvos"]`, after "Por template", in every
mode) → [PanelSavedThemes](src/components/gerador/EditorLeftPanel/PanelSavedThemes/index.tsx). One
history behind the login, **filtered by owner**: each theme records `dono` (the Supabase user id of the
account that created it); the agency sees and touches every theme, a guest account only its own (`podeMexer`, applied in
every route — another account's theme answers 404, not 403). Themes saved before the accounts have no
`dono` and belong to the agency, and so do those saved by the guests of the old KV login (their `dono`
is a username, which no Supabase id matches). A guest also cannot save a theme of a platform outside its account
(403). Saving sends `estadoAtual()` — the
`EstadoDoEditor` ([types/estadoEditor.ts](src/types/estadoEditor.ts)): the preview snapshot + the LP
always + `editorMode` + `wakeToken`. First save creates the theme, the next ones append versions
(`temaAtual` links the tab); "Salvar como novo" forks. The list shows platform, date of the last version
and the version count; "Abrir" loads the last version (or one picked under "Versões") with
`carregarEstado` — one undo step, the panel stays open — and "Apagar" deletes the theme and every
version.

- **Storage** ([src/lib/temasStore.ts](src/lib/temasStore.ts)) on the same KV as the preview:
  sorted set `temas` (id → updatedAt), summary `tema:{id}`, each version in its own key
  `tema:{id}:v:{n}` (the state carries data-URL assets of up to 2 MB; one document with every version
  would outgrow Upstash's per-request limit). No TTL. More than 50 versions drops the oldest.
- **API** (behind the login): `GET/POST /gerador/api/temas`, `GET (?versao=n)/POST/DELETE
  /gerador/api/temas/{id}`. Without a database in production: 503 naming the variables.
- **Dev without KV**: [src/lib/kv.ts](src/lib/kv.ts) is a small KV interface (`get/mget/set/del/incr/
  zadd/zrem/zrevAll`) whose dev implementation is a JSON file at `.preview-store/kv.json` (gitignored,
  same folder as the dev previews), with the same semantics — so local tests run the production logic;
  only the primitive changes.

### Login

**Supabase Auth, with mandatory 2FA (TOTP).** Only an `aal2` session (password + authenticator-app
code) reaches the editor. Two kinds of account: the **agency** (`admin` — sees everything, the only
one that manages accounts) and **guest** accounts (`convidado`, for stakeholders — invited by the
agency at `/gerador/contas`, each limited to some platforms). The user (e-mail, password, factor)
lives in Supabase Auth; the **profile** lives in the table `public.contas`
([supabase/migrations/](supabase/migrations/): `user_id → auth.users on delete cascade`, `papel`,
`plataformas text[]`, `nome`, `ativo`, `criado_em`), with **RLS on and no policies** — only the
server, with the secret key, reads or writes it. The migration seeds `acessos@seriea.digital` as
`admin`. Files: [src/lib/auth.ts](src/lib/auth.ts) (env and modes only; Edge-safe) +
[src/middleware.ts](src/middleware.ts) + [src/lib/supabase/](src/lib/supabase/) (`servidor.ts`:
the user's session from cookies, publishable key; `admin.ts`: the secret key, `server-only`) +
[src/lib/contas.ts](src/lib/contas.ts) (profiles and the admin operations) +
[src/lib/contaAtual.ts](src/lib/contaAtual.ts) (who is asking, checked in full).

- **Two layers.** The middleware (Edge; matcher `/gerador`, `/gerador/:path*`, `/login`, `/auth/:path*`)
  refreshes the session cookies (the `@supabase/ssr` recipe — a page can't write cookies, and a
  rotated refresh token that isn't stored is burnt) and, under `/gerador`, requires a JWT with
  `aal: 'aal2'` (`getClaims`, verified against the project's JWKS): pages go to `/login?next=…`, APIs
  answer 401. It does **not** read the table. Everything the editor does also goes through
  `contaAtual()` in Node — the `/gerador` layout (dynamic), every `/gerador/api/*` (`exigirConta`),
  `/api/auth/estado`, the `/login` and the "Editar" of the `/p`: JWT `aal2` + a row in `contas`
  that is **ativo**. That is where a deactivated or deleted account is caught, even with a JWT
  still valid. A missing table makes `contaAtual` null (nobody gets in) and the `/login` says the
  migration hasn't run (`[data-login-bloqueio="sem-tabela"]`).
- **The `/login` is one page with steps**, picked by `estadoDoAcesso()`: no session → e-mail +
  password (`POST /api/auth/login`, `signInWithPassword`, native form); `aal1` with a verified TOTP
  factor → the code (`[data-login-etapa="codigo"]`); `aal1` without one → **enrolment**
  (`[data-login-etapa="cadastro-2fa"]`: `mfa.enroll` on render, after removing half-done unverified
  factors — QR code + manual key); `aal2` with an active account → redirect to `next`; `aal2`
  without one → "Sem acesso" with the reason. The code goes to `POST /api/auth/mfa`
  (`challengeAndVerify`), by `fetch` from [FormDoCodigo](src/components/acesso/FormDoCodigo.tsx):
  reloading the enrolment page would generate a new QR. 10 failures (password **or** code) per IP in
  15 min block (counter `login-falhas:<ip>` in the KV, [limiteDoLogin.ts](src/lib/limiteDoLogin.ts);
  without a database the login works without the limit). `next` only accepts a path of this origin
  (`destinoSeguro`). **Logout**: `POST /api/auth/logout` (`signOut({ scope: 'local' })`; the rail's
  "Sair" and the "Usar outra conta" of the login).
- **E-mail links** land on `/auth/callback?next=…`, which handles the three formats: `token_hash` +
  `type` (`verifyOtp`; the most robust — works in any browser, if the e-mail template uses
  `{{ .TokenHash }}`), `code` (PKCE: the "esqueci a senha" requested by this browser) and the
  **fragment** `#access_token=…` (implicit flow: invites and "reenviar acesso" from the panel, requested
  by the server) — the fragment never reaches the server, so the callback redirects to
  `/auth/confirmar`, which reads it, wipes it from the address bar and posts it to
  `/api/auth/sessao` (same origin only; `setSession` checks the token before writing cookies).
  Every redirect URL must be in the project's **Redirect URLs** (`<origin>/auth/**`).
- **Forgot password**: `/login` → `/auth/esqueci` → `POST /api/auth/esqueci`
  (`resetPasswordForEmail`, always the same "se o e-mail tiver acesso…" answer) → e-mail →
  `/auth/callback?next=/auth/nova-senha` → `POST /api/auth/senha` (`updateUser`). A user with a
  verified factor also types the code there: Supabase only changes the password of an MFA account in
  an `aal2` session, and an e-mail link alone must not be enough to take an account. The invite uses
  the same form at `/auth/definir-senha` (no factor yet), then the `/login` enrols the app.
- **What a guest's platforms restrict**: the editor receives `conta` from the layout
  (`LayoutProvider conta` → `useLayoutGenerator(conta)` → `plataformasDisponiveis`): the
  `PlatformSelect` lists only those, a new tab enters on `ENTRADA_PADRAO` if its platform is
  allowed, otherwise on the first allowed one (`templatePadrao(platform)`: the same family if it is
  complete there, else the first complete one), and hydration / `carregarEstado` drop a platform
  outside the account (`sanitizePlatform(value, permitidas)`). **The server refuses it too** (403):
  create/re-save preview, send-email (the config's `platform` is the track — `plataformaDaTrilha`)
  and saved themes. Platforms are read from the table on every request, so a change applies on the
  next load of the editor without a new login. The e-mail subject says which account (e-mail) sent
  the config. `ContaAtual` = `{ id (Supabase user id), usuario (e-mail), papel, plataformas }`.
- **Panel** `/gerador/contas` (route group `(admin)`, its own root layout — the editor's would
  mount the hook and touch the tab's state): **invite** (e-mail, optional name, platforms →
  `auth.admin.inviteUserByEmail` with redirect to `/auth/callback?next=/auth/definir-senha` + the
  row; the row failing deletes the user), toggle platforms, **reenviar acesso** (invite again if the
  person never signed in, otherwise a password-reset e-mail), **zerar 2FA** (`auth.admin.mfa.deleteFactor`
  — lost phone), deactivate/reactivate (`ativo` + ban in Auth, `ban_duration`), delete
  (`auth.admin.deleteUser`; the row cascades). The agency never sees or sets a password. API:
  `GET/POST /gerador/api/contas`, `PATCH/POST/DELETE /gerador/api/contas/{id}` (POST `{ acao:
  'reenviar' | 'zerar-2fa' }`), agency only (`exigirConta({ admin: true })`). The agency's own row is
  not listed nor editable there (SQL only). The rail shows a "Contas" link (`[data-contas-link]`) at
  its foot for the agency, only with the login on.
- **Migrating from the old login**: the KV guest accounts (`conta:*`, PBKDF2) are no longer read —
  re-invite each person by e-mail in the panel. The `ETEMAS_LOGIN_*` env vars are dead.
- **Keep-alive**: the free Supabase project pauses after 7 days without activity; the daily cron
  (`vercel.json`, `/api/keep-alive`) also does a light query with the secret key (count of `contas`,
  or one Auth user when the table is missing) and answers ok/error per service.

- **Protected**: everything under `/gerador` — editor, the canvas iframe (`/gerador/frame-mobile`),
  `/gerador/import-log` and all `/gerador/api/*` (create/re-save preview, history, send-email, fonts).
- **Public on purpose**: `/` (home), `/p/...`, `GET /api/preview/{id}`, `/api/keep-alive` (cron),
  `/login`, `/auth/*`, `/api/auth/*`, and **files of `public/` under `/gerador/`** (checkout fixtures,
  `familia08/`, `footer08/` — the `/p` loads them): the rule is "last segment has an extension"; no
  app route has a dot.
- **Modes** (`modoAuth`): `ligado` (the three vars); **`fechado`** — production without them:
  nobody gets in, pages go to `/login`, which says "Acesso fechado" and lists the missing NAMES, APIs
  answer 503; **`desligado-dev`** — development without them: no login, a warning in the terminal
  (once) and an icon at the foot of the rail (`[data-login-desligado]`, from `GET /api/auth/estado`).
  In that mode `contaAtual` treats everyone as the agency with every platform — that's how the funil
  runs. **With the vars in `.env.development.local` the login is ON in dev too**: to run the funil,
  blank them for that server (`env NEXT_PUBLIC_SUPABASE_URL= NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
  SUPABASE_SECRET_KEY= yarn next dev -p <porta>`; Next doesn't override a variable already in the
  environment). Credentials go only in `.env.development.local` (ignored by git). `.env.local` is ignored too since
  25/11/2026 — it was tracked until then, with a Google Fonts key in it (still in the history: rotate
  that key). `BLOB_READ_WRITE_TOKEN` in either file sends dev uploads to the real Blob store instead of
  `.preview-store/midias/`.
- **Testing the login end to end**: `FUNIL_BASE_URL=http://localhost:<porta> yarn login:e2e`
  ([scripts/login-e2e.mjs](scripts/login-e2e.mjs)) against a dev with the login on. It creates a
  TEMPORARY user (random password; with the table, its row as guest with Tray only), enrols TOTP
  through the UI computing the codes itself (RFC 6238), checks the guest's platform and the 403s,
  the reset link (token_hash and fragment, without sending e-mail) and "esqueci a senha", and deletes
  the user at the end. A second `next dev` needs its own `NEXT_DIST_DIR` (`next.config.ts` reads it),
  and `next dev` then adds `<dist>/types/**/*.ts` to `tsconfig.json` — revert that before committing.
  The Redirect URLs only allow the configured ports: on another port, test e-mail links up to the send.

### Modo Checkout (VTEX)

O rail ganha, só em VTEX, o alternador **Checkout** (`[data-editor-mode-toggle]`): o canvas troca a
loja pelo checkout nativo da VTEX com o visual do modelo `Checkout01` do repo irmão
[`../checkout-vtex`](../checkout-vtex/CLAUDE.md) (arquitetura §4 e `docs/gate0.md` lá). O cliente
só muda **cor e fonte**; a estrutura do checkout é fixa, então "Componentes" some do rail.

- **Estado** (`useLayoutGenerator`): `editorMode` e `checkout = { model, variables, etapa }`, em que
  `variables` é o **nível 1** (`faststore.checkout.variables`) e entra no undo/redo (`themeDoc`); a
  etapa é navegação, como `selectedPage`. O nível 2 são as cores/fontes globais da loja,
  `variaveisGlobais` — a MESMA função no preview e no export.
- **Chrome:** a topbar mostra `SelectCheckoutStep` (Carrinho · E-mail · Identificação · Entrega ·
  Pagamento); o painel direito é o `CheckoutVariablesPanel`, com o `VariablesList` extraído do
  `ComponentVariablesPanel`, dizendo AO VIVO de onde cada papel herda ("Herdando de cor primária da
  marca (#…)", "do padrão do modelo", e na **guarda de visibilidade** — gate0 #14a/#16, cor da loja
  que some no fundo — "Usando a cor do modelo (…) porque a da loja (…) não aparece no fundo").
- **Canvas:** `CheckoutFrame` (irmão do `PreviewFrame`; o `/p/{id}/checkout/{etapa}` reusa o mesmo)
  carrega a fixture ESTÁTICA `public/gerador/checkout/Checkout01/<etapa>.<vp>.html` (1280 ou 390,
  `LARGURA_CHECKOUT`) e, por ser mesma origem, escreve no `contentDocument`: o `:root` do
  `emitTokens` em `<style id="ck-tokens">`, o header/footer COMPOSTOS nos slots
  (`[data-etm-slot]` na fixture real, par de comentários `ck-slot:` na provisória), a fonte com os
  pesos 300–700 e as travas de clique/submit. No pagamento faz o mesmo no **iframe do cartão**
  (`pagamento.<vp>.card.html`, que carrega o mesmo CSS) e acerta a altura dele pela `scrollHeight`.
  No **rodapé**, `{{RAZAO_SOCIAL}}`, `{{CNPJ}}` e `{{AVISO_LEGAL}}` viram texto de EXEMPLO
  ([src/utils/checkoutExemplo.ts](src/utils/checkoutExemplo.ts), gate0 #26) — só no preview: o
  painel explica (`[data-checkout-placeholders]`) que o arquivo sai com os placeholders, preenchido
  pelo time antes de subir, e o compose/export continua com eles. O texto do header, o "100% seguro"
  e o passo ativo do stepper usam o papel derivado `--checkout-header-text` (gate0 #23, fora do
  painel): o texto da página enquanto ele tem 4,5:1 sobre o fundo do header, senão o contraste.
  No `<iframe>`: `data-pedido` (impressão de fixture + níveis + logo recebidos) e, depois dos
  efeitos, `data-aplicado` com o mesmo valor; `data-pronto` só com o logo já reduzido
  (`logoCheckoutPendente`: a redução é assíncrona). É por eles que o funil espera, não por tempo.
- **`/p/{id}/checkout/{etapa}`:** só snapshot VTEX **com** o bloco `checkout`
  (`snapshotTemCheckout`; o POST do preview grava o que vier, então um Tray com o bloco dá 404 e não
  ganha as etapas no menu). Cor e papel do snapshot passam pelos mesmos filtros do canvas
  (`variaveisValidas`, `nivel2DoPreview`) antes de virar CSS.
- **Sem drift:** nada no catálogo calcula token. [src/utils/checkout.ts](src/utils/checkout.ts) só
  adapta o estado ao `compose.mjs` vendorizado em `src/lib/checkout/` (ignorado pelo ESLint: é byte
  a byte o do SHA). O compose só **lança** pelo que é exclusivo do checkout (papel desconhecido,
  nível 1 inválido, modelo/template quebrado); nível 2 inválido, guarda de visibilidade e logo
  recusado (formato, > 100 KB — gate0 #17) voltam como **avisos** — o preview troca o logo recusado
  pelo de exemplo e o painel avisa (`[data-checkout-aviso]`). `reduzirLogo` nunca lança: só
  redesenha data URL (≤ 280×64); URL https vai como veio.
- **Export:** `faststore.checkout = { model, version: <SHA do VERSION.json>, variables }` sai em
  TODO tema VTEX, e `assets.logo` sai reduzido — o mesmo que o header do preview mostra.

**`yarn checkout:sync`** lê um COMMIT (`git archive`), nunca o working tree — o mesmo SHA que o
generator clona. Grava `src/lib/checkout/*.mjs`, `src/data/checkout/Checkout01/checkout.json`,
`public/gerador/checkout/Checkout01/` (o `dist/` inteiro + as fixtures) e
`src/data/checkout/VERSION.json` (SHA, o **sha256 de cada arquivo gravado** — lib, `checkout.json`,
dist, fixtures, cartões —, origem de cada fixture). **Fixtures:** prefere as
REAIS de `modelos/Checkout01/fixtures/<etapa>/<vp>/` (`yarn fixtures:capturar` do checkout-vtex:
DOM com o nosso JS, CSSOM serializado, `card.html`) — reprova se o `sha256Js` delas não for o do
`dist/default` do mesmo SHA — e só onde falta uma real gera a PROVISÓRIA da `captura-crua`
(precisa do Chrome). `provisorio: false` quando as 10 são reais. O catálogo é repo PÚBLICO: em
fixture real ou provisória, `<script>`, atributo `on…=` ou URL `javascript:` reprova (o iframe não
tem sandbox e é da origem do catálogo). **A lista do que o repo público não pode receber (gate0 #29)
não mora no catálogo** — nem cópia, nem vendorizada: é a canônica do checkout-vtex, fora do `lib/`
dele. O sync a acha no **próprio SHA** (o único `publico.mjs` fora do `lib/`; o caminho não aparece
aqui porque a pasta é um dos termos), lê com `git show` e importa de um `data:` URL, em memória;
com ela confere **todo** arquivo que vai gravar (lib, `checkout.json`, dist, fixtures, cartões e o
VERSION.json) e, na provisória, aplica as `TROCAS` dela. SHA sem a lista, com ela dentro do `lib/`
(o formato de antes do gate0 #29) ou com termo em qualquer arquivo reprova. `scripts/funil/lib/checkout.mjs` só sabe
**achar e carregar** a lista (`listaDoSha`, `listaDoWorkingTree`); não guarda termo. **Reprovar não toca o catálogo:** tudo é
preparado numa pasta temporária e só aplicado depois de todas as travas (antes de 25/09 uma
fixture reprovada no meio deixava o `public/` meio apagado, o `lib/` do SHA novo e o VERSION.json
do velho). Não edite nada disso à mão: o `1-checkout` confere a integridade pelos hashes do
VERSION.json e, com o checkout-vtex ao lado (`../checkout-vtex` ou `CHECKOUT_VTEX_DIR`), byte a byte
contra o SHA e os termos da lista carregada de lá (a do SHA; sem o commit, a do working tree) nos
vendorizados e em **todo** arquivo que a integração criou ou mudou (`FONTES_DA_INTEGRACAO` no
`1-checkout`, inclusive painéis e hooks fora do modo Checkout; arquivo novo da integração entra
nessa lista). Sem o checkout-vtex ao lado (clone só do catálogo, que é
público): "termos não conferidos: sem checkout-vtex ao lado" — aviso, não reprova.

Funil: `1-checkout` (estático: vendorizado = SHA, fixtures, JS da fixture = dist, papéis × CSS,
lint, `VAR_MAP`, hashes e a lista do repo público lida do checkout-vtex), `2-checkout` (o modo no navegador: nós reais por papel,
guarda, cartão, equivalência 0 px com controle negativo, logo, troca de plataforma, rodapé de
exemplo, header escuro e a rota `/p/{id}/checkout/{etapa}` — esta pede o dev **sem KV**, e o estágio
prova o armazenamento local antes de postar) e o `3-export` (`faststore.checkout` no config, e o
compose dele com os placeholders do rodapé). Ver [scripts/funil/README.md](scripts/funil/README.md).

O SHA vendorizado é o `sha` de [src/data/checkout/VERSION.json](src/data/checkout/VERSION.json)
— a única fonte dele no catálogo; nenhum doc ou comentário daqui repete o valor, que muda a cada
`yarn checkout:sync`. O VERSION.json também diz `provisorio`, a origem de cada fixture e o sha256
de cada arquivo gravado. O que se desenha sobre o fundo do header e do rodapé (passo
inativo, traço, texto do rodapé, cadeado) vem derivado do lib (gate0 #28, papéis fora do painel);
o catálogo não calcula nada disso. O seletor de
plataforma no modo Checkout e a nova tentativa da equivalência (≤ 50 px, a 1ª captura no log) estão
aprovados (gate0 #27).

### Mobile users

`useIsMobile` short-circuits the gerador to `<DesktopOnlyNotice />` — the builder is desktop-only by design. The mobile _preview_ inside the desktop UI is a separate concept (the `isMobileView` toggle).

## Code style

- Prettier: `singleQuote: true`, `tabWidth: 2`, `trailingComma: 'es5'`, `arrowParens: 'avoid'` ([.prettierrc](.prettierrc)).
- ESLint: `@typescript-eslint/no-explicit-any` is `error` (not warn). For plain `.js/.mjs/.cjs` files only, double quotes and semicolons are enforced (different from the `.ts/.tsx` rules — see [eslint.config.mjs](eslint.config.mjs)).
- `next.config.ts` sets `eslint.ignoreDuringBuilds: false`, so a lint failure fails `yarn build`.
