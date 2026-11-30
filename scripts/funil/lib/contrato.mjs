import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { GLOBAL_TEMPLATES, GENERATOR, FASTSTORE_STARTER } from './util.mjs';
import { DEST as CHECKOUT_DEST } from './checkout.mjs';

/*
 * O contrato do checkout (checkout-vtex/docs/contrato.md): lido do que o
 * `yarn checkout:sync` vendorizou — o modelo, o SHA e o próprio lib que decide
 * o que é valor válido. Sem o sync, as asserções de checkout reprovam dizendo
 * isso, em vez de o módulo inteiro estourar no import.
 */
const checkoutVendorizado = fs.existsSync(CHECKOUT_DEST.version);
const CK = checkoutVendorizado
  ? {
      versao: JSON.parse(fs.readFileSync(CHECKOUT_DEST.version, 'utf8')),
      modelo: JSON.parse(fs.readFileSync(CHECKOUT_DEST.modelo, 'utf8')),
      level2: await import(pathToFileURL(path.join(CHECKOUT_DEST.lib, 'level2.mjs')).href),
      derive: await import(pathToFileURL(path.join(CHECKOUT_DEST.lib, 'derive.mjs')).href),
      compose: await import(pathToFileURL(path.join(CHECKOUT_DEST.lib, 'compose.mjs')).href),
    }
  : null;
/*
 * As -safe da secundária e da terciária (D2-07, 18/11/2026): derivadas no editor
 * (`colorSafeOnWhite`, limiar 220) como a da primária, mas só o tema da LOJA as
 * lê. Ficam fora do `VAR_MAP` do checkout (o `lib/level2.mjs` do checkout-vtex e
 * o literal do generator são espelhos chave a chave); o generator as escreve no
 * `:root` pelo `VAR_MAP_LOJA`.
 */
// fontItalic (26/11/2026): não é papel do checkout — o generator o escreve como --font-italic
// no :root da loja (VariablesGenerator), fora do nível 2 do checkout.
const DERIVADAS_DA_LOJA = ['colorSecondaryBackgroundSafe', 'colorTertiaryBackgroundSafe', 'fontItalic'];

/** A base do modelo (dist com slots) que o compose do generator lê. */
const baseDoCheckout = () =>
  Object.fromEntries(
    ['css', 'js', 'header', 'footer'].map(k => [
      k,
      fs.readFileSync(path.join(CHECKOUT_DEST.public, CK.modelo.arquivos[k]), 'utf8'),
    ])
  );

/**
 * `faststore.checkout` do config VTEX: sempre presente, com o modelo, o SHA que
 * o catálogo vendorizou (é esse que o generator clona) e só papéis do PAINEL com
 * valor que o compose aceita — o que não for, a VALIDATE do generator recusa.
 */
function conferirCheckoutFaststore(raiz, r, esperado) {
  const ck = raiz.checkout;
  if (!r.ok('VTEX: faststore.checkout presente (sempre, em todo tema VTEX)', !!ck && !!CK, CK ? 'ausente' : 'rode yarn checkout:sync'))
    return;
  r.ok(
    `VTEX: faststore.checkout.model = ${CK.modelo.id} e version = o SHA vendorizado (${CK.versao.sha.slice(0, 12)})`,
    ck.model === CK.modelo.id && ck.version === CK.versao.sha,
    `model ${ck.model} · version ${ck.version}`
  );
  const painel = new Map(CK.modelo.papeis.filter(p => p.painel).map(p => [p.cssVar, p]));
  const ruins = Object.entries(ck.variables ?? {}).filter(([k, v]) => {
    const p = painel.get(k);
    if (!p) return true;
    return p.type === 'color' ? !CK.derive.normalizeHex(v) : !CK.derive.parseFontValue(v);
  });
  r.ok(
    'VTEX: faststore.checkout.variables só com papéis do painel e valores que o compose aceita',
    !!ck.variables && typeof ck.variables === 'object' && ruins.length === 0,
    ruins.map(([k, v]) => `${k}=${v}`).join(', ')
  );
  if (esperado)
    r.ok(
      'VTEX: os papéis semeados chegam ao faststore.checkout.variables',
      JSON.stringify(ck.variables) === JSON.stringify(esperado),
      JSON.stringify(ck.variables)
    );
  const fora = Object.keys(raiz.variables ?? {}).filter(
    k => !Object.hasOwn(CK.level2.VAR_MAP, k) && !DERIVADAS_DA_LOJA.includes(k)
  );
  r.ok(
    'VTEX: faststore.variables (o nível 2 do checkout) só com chaves do VAR_MAP (+ as -safe da loja)',
    fora.length === 0,
    fora.join(', ')
  );

  // gate0 #26: o preview mostra texto de exemplo no rodapé
  // (src/utils/checkoutExemplo.ts; o 2-checkout confere o canvas); o que o
  // generator compõe a partir do config EXPORTADO — a mesma leitura canônica,
  // `optionsFromConfig`, e o mesmo compose do SHA — continua com os
  // placeholders, listados no README do checkout/.
  let composto = null;
  try {
    const { options } = CK.compose.optionsFromConfig(raiz);
    composto = CK.compose.composeCheckout(CK.modelo, baseDoCheckout(), options);
  } catch (e) {
    r.ok('VTEX: o config exportado compõe o checkout (o compose que o generator roda)', false, e.message);
  }
  if (composto) {
    const phs = (CK.modelo.placeholders ?? []).filter(ph => ph.arquivo === CK.modelo.arquivos.footer).map(ph => ph.id);
    const semPh = phs.filter(ph => !composto.footer.includes(ph) || !composto.readme.includes(ph));
    r.ok(
      `VTEX: o compose do config exportado sai com os placeholders do rodapé (${phs.join(', ')}), no footer e no README — o texto de exemplo é só do preview`,
      phs.length >= 3 && semPh.length === 0,
      `sem placeholder: ${semPh.join(', ') || '(o modelo não declara placeholder no footer)'}`
    );
  }
}

const PASTA = {
  global: 'Common',
  home: 'Home',
  category: 'Category',
  product: 'Product',
  // A LP do modo LP (`tipo: "lp"`) é feita de seções de miolo: a origem delas é
  // a mesma pasta da home.
  landing: 'Home',
};

/**
 * Confere um config Tray/Wake contra o contrato do generator.
 *
 * O caminho é montado com o BALDE (global→Common, home→Home…), o `template` e o
 * `selection`. O campo `component` não participa — é rótulo do catálogo.
 */
/**
 * Agrupa as entradas do config por um eixo de identidade e separa as cópias que
 * NÃO são representáveis no tema.
 *
 * `key` é campo do ITEM do catálogo, não da instância: duplicar seção é recurso
 * (`duplicateSection`), e as duas cópias saem com a MESMA key de propósito. A
 * unicidade que importa é entre ITENS, e quem a mede é o estágio 1 — lá está o
 * motivo (a Wake deduplica SCSS/JS por `key::arquivo`). Medir unicidade aqui, nas
 * ENTRADAS, era proibir o recurso: passava só porque nenhum seed duplicava.
 *
 * O que o tema não comporta é DIVERGÊNCIA entre as cópias: as três plataformas
 * injetam as `variables` num arquivo SCSS por COMPONENTE. Duas cópias com blocos
 * diferentes ⇒ um só chega, e a escolha some sem erro nenhum.
 *
 * @param entradas entradas do config.json
 * @param chaveDe  eixo de identidade — `template/selection` no Tray/Wake (o
 *                 caminho de origem onde a injeção acontece), `component` no
 *                 FastStore (o índice do `componentVarsMap` do generator)
 */
export function copiasDivergentes(entradas, chaveDe) {
  const grupos = new Map();
  for (const e of entradas) {
    const k = chaveDe(e);
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(e);
  }
  const divergentes = [...grupos]
    .filter(
      ([, es]) =>
        new Set(es.map(e => JSON.stringify(e.variables ?? {}))).size > 1
    )
    .map(([k, es]) => `${k} \u00d7${es.length}`);
  const duplicadas = [...grupos].filter(([, es]) => es.length > 1).length;
  return { divergentes, duplicadas };
}

/**
 * Autoteste do detector acima. Sem ele a asserção de cópias seria vácua nos dois
 * ramos: o seed do estágio 3 só produz duplicata LEGÍTIMA (mesmas variables), e o
 * ramo que reprova nunca seria exercitado — que é exatamente como a asserção
 * anterior ("keys únicas") passou verde a vida toda sem nunca ver uma duplicata.
 */
export function autotesteCopias(r) {
  const k = e => e.component;
  const iguais = [
    { component: 'a/X', variables: { '--c': '#fff' } },
    { component: 'a/X', variables: { '--c': '#fff' } },
  ];
  const difs = [
    { component: 'a/X', variables: { '--c': '#fff' } },
    { component: 'a/X', variables: { '--c': '#000' } },
  ];
  const pintadaEIntocada = [
    { component: 'a/X', variables: { '--c': '#fff' } },
    { component: 'a/X' },
  ];
  const sozinha = [{ component: 'a/X' }, { component: 'b/Y' }];

  const A = copiasDivergentes(iguais, k);
  const B = copiasDivergentes(difs, k);
  const C = copiasDivergentes(pintadaEIntocada, k);
  const D = copiasDivergentes(sozinha, k);

  r.ok(
    'detector de cópias: duplicata com as MESMAS variables passa',
    A.divergentes.length === 0 && A.duplicadas === 1,
    JSON.stringify(A)
  );
  r.ok(
    'detector de cópias: variables diferentes REPROVA',
    B.divergentes.length === 1,
    JSON.stringify(B)
  );
  r.ok(
    'detector de cópias: cópia pintada + cópia intocada REPROVA',
    C.divergentes.length === 1,
    JSON.stringify(C)
  );
  r.ok(
    'detector de cópias: sem duplicata, nada a relatar',
    D.divergentes.length === 0 && D.duplicadas === 0,
    JSON.stringify(D)
  );
}

/**
 * Serve também à Nuvemshop (`conferirNuvemshop`, abaixo): a origem dela se
 * resolve pela mesma regra de pasta, `global-templates/Nuvemshop/<Página>/
 * template_<N>/<selection>/` (contrato da Nuvemshop, §2.1 D).
 */
export function conferirTrayWake(config, plataforma, r) {
  // 'Wake 2.0' é a trilha `wake` com `designStudio: true`; origem, token e
  // contrato são os da Wake. Desde 10/11 (`1c4a35e`) a Wake é uma só, a do Design
  // Studio: a aba ou o tema salvo com a clássica (`'Wake'`) abre nela
  // (`sanitizePlatform`), então todo export da Wake sai com `designStudio: true`.
  const rotulo = plataforma === 'Wake' ? 'Wake (aba salva como a clássica)' : plataforma;
  const wake2 = plataforma === 'Wake 2.0' || plataforma === 'Wake';
  if (wake2) plataforma = 'Wake';
  const raiz = config[plataforma.toLowerCase()];
  const entradas = [];
  if (plataforma === 'Wake')
    r.ok(
      wake2
        ? `${rotulo}: wake.designStudio === true`
        : 'Wake: sem a chave designStudio (config igual ao de sempre)',
      wake2 ? raiz.designStudio === true : !('designStudio' in raiz),
      JSON.stringify(raiz.designStudio)
    );
  for (const [balde, dir] of Object.entries(PASTA)) {
    for (const e of raiz[balde] ?? []) entradas.push({ ...e, balde, dir });
  }
  const semOrigem = entradas
    .filter(
      e =>
        !fs.existsSync(
          path.join(
            GLOBAL_TEMPLATES,
            plataforma,
            e.dir,
            `template_${e.template}`,
            e.selection
          )
        )
    )
    .map(e => `${e.balde}/${e.selection}@t${e.template}`);
  r.ok(
    `${plataforma}: ${entradas.length} entradas com origem real`,
    semOrigem.length === 0,
    semOrigem.join(' | ')
  );

  const { divergentes, duplicadas } = copiasDivergentes(
    entradas,
    e => `${e.template}/${e.selection}`
  );
  // Na Nuvemshop a cópia com cor própria é RECURSO: o generator põe as
  // `variables` de cada entrada nos `settings` daquela instância em
  // `templates/pages/<página>.json`, não num arquivo por componente (§2.1 C).
  if (plataforma === 'Nuvemshop') {
    if (divergentes.length)
      console.log(
        `     ℹ️  Nuvemshop: ${divergentes.length} item(ns) com cópias de variables próprias (${divergentes.join(', ')}) — cada instância leva os seus settings`
      );
  } else
    r.ok(
      `${plataforma}: nenhuma cópia com variables divergentes${duplicadas ? ` (${duplicadas} duplicada${duplicadas > 1 ? 's' : ''})` : ''}`,
      divergentes.length === 0,
      `só um conjunto chega ao tema: ${divergentes.join(', ')}`
    );

  r.ok(
    `${plataforma}: bloco assets presente`,
    !!raiz.assets,
    Object.keys(raiz.assets ?? {}).join(',')
  );
  /*
   * 14 desde 16/09/2026 (commit 1c8a3dc): entrou `colorPrimaryBackgroundSafe`,
   * a cor primária de marca ajustada para continuar visível sobre branco —
   * `colorSafeOnWhite` devolve #000 quando a luminância passa de 220. Ela vira
   * o token `--background-primary-color-safe` em `themeStyle.ts`, e NÃO é peso
   * morto: 7 componentes do catálogo e 10 do starter a consomem.
   *
   * O número segue cravado de propósito. É ele que pega variável global
   * entrando ou saindo sem querer — o que o export manda para o tema do cliente
   * não pode mudar em silêncio.
   *
   * 16 desde 18/11/2026 (D2-07): `colorSecondaryBackgroundSafe` e
   * `colorTertiaryBackgroundSafe`, a mesma regra (`colorSafeOnWhite`, limiar 220)
   * sobre a cor secundária e a terciária (`DERIVADAS_DA_LOJA`).
   */
  const GLOBAIS_ESPERADAS = 17; // as 16 de sempre + fontItalic (itálico liga/desliga, 26/11/2026)
  r.ok(
    `${plataforma}: ${GLOBAIS_ESPERADAS} variáveis globais`,
    Object.keys(raiz.variables ?? {}).length === GLOBAIS_ESPERADAS,
    `${Object.keys(raiz.variables ?? {}).length}`
  );
  if (plataforma === 'Wake')
    r.ok('Wake: wakeToken presente', !!config.wakeToken);
  // O checkout-vtex é o checkout NATIVO da VTEX: não existe em Tray/Wake, nem
  // quando o armazenamento traz papéis de checkout de uma sessão VTEX anterior.
  r.ok(
    `${plataforma}: sem checkout no config (é só VTEX)`,
    !raiz.checkout && !config.faststore,
    Object.keys(raiz).join(',')
  );
  return entradas;
}

/*
 * Credencial no config. A Wake leva o `wakeToken`, que é o contrato dela com o
 * generator. A Nuvemshop NUNCA leva: o generator autentica pelo alias da CLI ou
 * por variável de ambiente do CI, e o `auth login` é do humano, no terminal dele
 * (contrato da Nuvemshop, decisão 3). Decide o NOME da chave, em qualquer
 * profundidade. `key` sozinho fica de fora: é o campo de identidade do item.
 */
const CREDENCIAL = /token|senha|password|secret|segredo|credencia|api[-_]?key|access[-_]?key/i;

/** Caminhos (`a.b.0.c`) de toda chave com cara de credencial dentro do valor. */
export function camposDeCredencial(valor, caminho = '') {
  if (!valor || typeof valor !== 'object') return [];
  return Object.entries(valor).flatMap(([k, v]) => {
    const aqui = caminho ? `${caminho}.${k}` : k;
    return [...(CREDENCIAL.test(k) ? [aqui] : []), ...camposDeCredencial(v, aqui)];
  });
}

/**
 * Autoteste do detector acima, pelo mesmo motivo do `autotesteCopias`: o config
 * da Nuvemshop que o editor exporta hoje não tem credencial, então sem um caso
 * que REPROVA a asserção passaria verde mesmo com o detector quebrado.
 */
export function autotesteCredencial(r) {
  const limpo = {
    platform: 'nuvemshop',
    nuvemshop: {
      global: [{ key: 'header-09', variables: { '--header-bg': '#fff' } }],
      variables: { colorPrimary: '#000', fontPrimary: "'Inter', sans-serif" },
      assets: { logo: '', favicon: '', ogImage: '' },
    },
  };
  const casos = [
    ['config sem credencial passa', limpo, []],
    ['wakeToken na raiz REPROVA', { ...limpo, wakeToken: 'x' }, ['wakeToken']],
    [
      'token aninhado num balde REPROVA',
      { nuvemshop: { home: [{ deploy: { accessToken: 'x' } }] } },
      ['nuvemshop.home.0.deploy.accessToken'],
    ],
  ];
  for (const [rotulo, cfg, esperado] of casos) {
    const achados = camposDeCredencial(cfg);
    r.ok(
      `detector de credencial: ${rotulo}`,
      JSON.stringify(achados) === JSON.stringify(esperado),
      JSON.stringify(achados)
    );
  }
}

/*
 * As 16 chaves globais que o generator da Nuvemshop traduz para os settings do
 * painel "Marca" (`sa_` + snake_case da chave), fixadas no contrato da
 * Nuvemshop, §2.1 A. Renomear uma aqui sem o generator deixa o setting no valor
 * inicial do tema-base, sem erro.
 */
const CHAVES_DA_MARCA = [
  'colorPrimary',
  'colorSecondary',
  'colorTertiary',
  'colorPrimaryBackground',
  'colorPrimaryBackgroundSafe',
  'colorSecondaryBackground',
  'colorSecondaryBackgroundSafe',
  'colorTertiaryBackground',
  'colorTertiaryBackgroundSafe',
  'colorFooter',
  'colorFooterText',
  'colorPrimaryText',
  'colorSecondaryText',
  'fontPrimary',
  'fontSecondary',
  'fontTertiary',
];

/**
 * Confere um config Nuvemshop: as regras de pasta do Tray/Wake (origem, assets,
 * 16 globais, sem checkout), as chaves do painel "Marca" e a regra nova — o
 * config não carrega credencial nenhuma.
 */
export function conferirNuvemshop(config, r) {
  const entradas = conferirTrayWake(config, 'Nuvemshop', r);
  const globais = Object.keys(config.nuvemshop?.variables ?? {});
  const faltam = CHAVES_DA_MARCA.filter(k => !globais.includes(k));
  const sobram = globais.filter(k => !CHAVES_DA_MARCA.includes(k));
  r.ok(
    'Nuvemshop: as globais são as 16 chaves do painel "Marca" (§2.1 A)',
    faltam.length === 0 && sobram.length === 0,
    `faltam: ${faltam.join(', ') || '—'} · sobram: ${sobram.join(', ') || '—'}`
  );
  const credenciais = camposDeCredencial(config);
  r.ok(
    'Nuvemshop: config sem campo de credencial (nem wakeToken, nem token da loja)',
    credenciais.length === 0,
    credenciais.join(', ')
  );
  return entradas;
}

/*
 * O slug da LP, do `.lp-contrato.md` §3. Na Nuvemshop ele vira o nome do modelo
 * alternativo, `templates/pages/page.<slug>.json`, e o nome de um modelo tem até
 * 128 caracteres (central de ajuda da Nuvemshop, "modelos personalizados").
 */
const SLUG_DA_LP = /^[a-z0-9][a-z0-9-]*$/;
/** Seções por template, limite da plataforma (contrato da Nuvemshop, §2). */
const LIMITE_DE_SECOES = 25;

/**
 * Confere o config do modo LP da Nuvemshop (fase 7): tudo o que o
 * `conferirNuvemshop` confere (origem em `Nuvemshop/Home/…` pelo balde
 * `landing`, assets, 16 globais, sem checkout, sem credencial) e o que é da LP —
 * `tipo: "lp"`, `landingPage` com um slug que o generator aceita, só o balde
 * `landing`, toda seção de miolo e no máximo 25 delas.
 */
export function conferirLpNuvemshop(config, r) {
  const entradas = conferirNuvemshop(config, r);
  const lp = config.nuvemshop?.landingPage;
  r.ok(
    'Nuvemshop-lp: tipo "lp" e landingPage { slug, nome }, com o slug de page.<slug>.json',
    config.tipo === 'lp' &&
      typeof lp?.slug === 'string' &&
      SLUG_DA_LP.test(lp.slug) &&
      lp.slug.length <= 128 &&
      typeof lp?.nome === 'string' &&
      lp.nome.trim() !== '',
    JSON.stringify({ tipo: config.tipo, landingPage: lp })
  );
  const foraDaLp = [...new Set(entradas.map(e => e.balde))].filter(b => b !== 'landing');
  r.ok(
    `Nuvemshop-lp: ${entradas.length} seção(ões), só no balde landing`,
    entradas.length > 0 && foraDaLp.length === 0,
    foraDaLp.length ? `baldes de loja no config da LP: ${foraDaLp.join(', ')}` : 'landing vazio'
  );
  const foraDoMiolo = entradas.filter(e => !(e.pagina ?? []).includes('home'));
  r.ok(
    'Nuvemshop-lp: toda seção é de miolo (pagina home)',
    foraDoMiolo.length === 0,
    foraDoMiolo.map(e => `${e.template}/${e.selection}`).join(', ')
  );
  r.ok(
    `Nuvemshop-lp: dentro do limite de ${LIMITE_DE_SECOES} seções por template`,
    entradas.length <= LIMITE_DE_SECOES,
    `${entradas.length}`
  );
  return entradas;
}

/**
 * QUAL `global-templates` as checagens de origem Tray/Wake leem — e se é o que o
 * generator clona.
 *
 * Os estágios 1 e 5 leem o checkout irmão; a trilha Tray/Wake do generator
 * clona `GLOBAL_COMPONENTS_REPO_URL` (lido do próprio generator — desde 13/10/2026
 * o mesmo `seriedesign/global-templates` do GitHub; antes era um GitLab que
 * ficou 10 commits para trás). São a mesma árvore só se o checkout está
 * empurrado: componente commitado aqui e não empurrado passa com "origem
 * existe" e some do tema sem erro.
 *
 * Com `GLOBAL_COMPONENTS_BRANCH`, as três trilhas do generator clonam AQUELA
 * branch (Tray, Wake e Nuvemshop leem a mesma constante), então é contra ela que
 * o checkout local tem de bater — é como se confere um porte ainda não mesclado.
 * Sem a variável, o HEAD do remoto, como sempre.
 *
 * O remoto é privado. No github.com o helper é o do `gh` e responde na hora;
 * qualquer outro host vai com `credential.helper` vazio, que dá 401 em ~2s em
 * vez de travar no osxkeychain (ver README). Onde não houver acesso, o estágio
 * DIZ o que mediu em vez de calar.
 */
export async function conferirParidadeGlobalTemplates(r) {
  const { GLOBAL_COMPONENTS_REPO_URL: doGenerator, GLOBAL_COMPONENTS_REPO_BRANCH: branch } =
    await import(pathToFileURL(path.join(GENERATOR, 'src/constants/config.js')).href);
  const ref = branch ? `refs/heads/${branch}` : 'HEAD';
  const alvo = branch ? `${doGenerator} @ ${branch}` : doGenerator;
  const git = (args, env = process.env) =>
    spawnSync('git', args, { encoding: 'utf8', timeout: 20000, env });
  const local = git(['-C', GLOBAL_TEMPLATES, 'rev-parse', 'HEAD']).stdout.trim();
  const origemLocal = git(['-C', GLOBAL_TEMPLATES, 'remote', 'get-url', 'origin'])
    .stdout.trim();
  // Zerar o helper no github.com zeraria também o do `gh` (o vazio da linha de
  // comando reinicia a lista inteira) e a paridade nunca seria verificada.
  const semKeychain = /^https:\/\/github\.com\//.test(doGenerator) ? [] : ['-c', 'credential.helper='];
  const remoto = git([...semKeychain, 'ls-remote', doGenerator, ref], {
    ...process.env,
    GIT_TERMINAL_PROMPT: '0',
  });
  const cabeca = remoto.status === 0 ? remoto.stdout.split(/\s/)[0] : '';
  if (cabeca) {
    r.ok(
      `global-templates lido (${local.slice(0, 7)}) é o commit que o generator clona${branch ? ` (branch ${branch})` : ''}`,
      cabeca === local,
      `${alvo} está em ${cabeca.slice(0, 7)} — as origens Tray/Wake/Nuvemshop foram conferidas em outra árvore`
    );
    return;
  }
  const motivo =
    remoto.error?.code ??
    (remoto.stderr.trim().split('\n').pop()?.replace(/^fatal:\s*/, '').slice(0, 90) ||
      `exit ${remoto.status ?? remoto.signal}`);
  console.log(
    `  ℹ️  origem Tray/Wake conferida em ${origemLocal || GLOBAL_TEMPLATES} @ ${local.slice(0, 7)};` +
      ` o generator clona ${alvo}, que não respondeu daqui (${motivo}) — paridade não verificada`
  );
}

/**
 * Confere o config faststore resolvendo o grafo com as classes REAIS do
 * generator — não uma réplica. Se o resolve estoura, o tema não monta.
 */
export function conferirFaststore(config, r, { checkoutEsperado } = {}) {
  const raiz = config.faststore;
  // O config do modo LP leva só a LP: o checkout é do tema da loja.
  if (config.tipo !== 'lp') conferirCheckoutFaststore(raiz, r, checkoutEsperado);
  const baldes = ['global', 'home', 'category', 'product', 'landing', 'overrides'];
  const entradas = baldes.flatMap(b =>
    (raiz[b] ?? []).map(e => ({ ...e, balde: b }))
  );
  const comps = [...new Set(entradas.map(e => e.component))];

  const { divergentes, duplicadas } = copiasDivergentes(
    entradas,
    e => e.component
  );
  r.ok(
    `VTEX: nenhuma cópia com variables divergentes (${entradas.length} entradas${duplicadas ? `, ${duplicadas} duplicada${duplicadas > 1 ? 's' : ''}` : ''})`,
    divergentes.length === 0,
    `só um conjunto chega ao tema: ${divergentes.join(', ')}`
  );
  r.ok(
    'VTEX: bloco assets presente',
    !!raiz.assets,
    Object.keys(raiz.assets ?? {}).join(',')
  );

  const script = `
    import { AssetRegistry } from './src/platforms/faststore/core/AssetRegistry.js';
    import { DependencyResolver } from './src/platforms/faststore/core/DependencyResolver.js';
    const reg = new AssetRegistry();
    const log = console.log; console.log = () => {};
    await reg.discover('../faststore.starter');
    console.log = log;
    const g = new DependencyResolver().resolve(${JSON.stringify(comps)}, reg);
    process.stdout.write(JSON.stringify({ ids: g.ids.size, fragments: [...g.ids].filter(i => i.startsWith('fragments/')) }));
  `;
  let saida;
  try {
    saida = JSON.parse(
      execFileSync(
        process.execPath,
        ['--input-type=module', '--eval', script],
        { cwd: GENERATOR, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
      )
    );
  } catch (e) {
    r.ok(
      `VTEX: ${comps.length} componentes resolvem o grafo real`,
      false,
      String(e.stderr ?? e).slice(0, 200)
    );
    return entradas;
  }
  r.ok(
    `VTEX: ${comps.length} componentes resolvem o grafo real (${saida.ids} assets)`,
    true
  );
  if (saida.fragments.length) {
    console.log(
      `  ℹ️  o grafo arrasta fragment: ${saida.fragments.join(', ')}`
    );
  }
  return entradas;
}

/**
 * Campos que os typeDefs DO PROJETO acrescentam ao schema da VTEX, e o fragment
 * que os traz na query. Não existem no schema nativo: se o fragment não chegar
 * ao tema, o codegen gera o tipo sem o campo e o `next build` do tema morre em
 * "Property X does not exist".
 *
 * Aqui isso é invisível — o starter tem os quatro fragments em disco, então o
 * codegen dele sempre vê o campo. O generator copia só o que o grafo de
 * `dependencies` alcança, e é lá que a falta aparece.
 */
const CAMPO_PROVEDOR = {
  availableInstallments: [
    'fragments/ServerProduct',
    'fragments/ClientManyProducts',
  ],
  releaseDate: ['fragments/ServerProduct'],
  descriptionBanner: ['fragments/ServerProduct'],
  // Os dois vêm do mesmo `extend type StoreProduct` (typeDefs/product.graphql), e
  // só o ServerProduct os pede. Até 24/09 não estavam aqui: a PDP que perdesse o
  // fragment passava por esta checagem e morria no tsc do tema.
  categories: ['fragments/ServerProduct'],
  properties: ['fragments/ServerProduct'],
  suggestionProducts: ['fragments/ClientSearchSuggestions'],
};

/** Fecho transitivo de dependências de um asset, pelos manifests. */
function fechoDeps(id, manifests) {
  const pref = {
    hooks: 'hooks/',
    fragments: 'fragments/',
    typings: 'typings/',
    utils: 'utils/',
  };
  const vis = new Set();
  const fila = [id];
  while (fila.length) {
    const i = fila.pop();
    if (vis.has(i) || !manifests.has(i)) continue;
    vis.add(i);
    const dp = manifests.get(i).dependencies ?? {};
    fila.push(...(dp.components ?? []));
    for (const [k, p] of Object.entries(pref)) {
      fila.push(...(dp[k] ?? []).map(x => (x.includes('/') ? x : p + x)));
    }
  }
  return vis;
}

/** Tira comentários: `.availableInstallments` citado em comentário não é uso. */
const semComentarios = txt =>
  txt.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

const lerRecursivo = (dir, ext = /\.tsx?$/) => {
  if (!fs.existsSync(dir)) return '';
  let txt = '';
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) txt += lerRecursivo(p, ext);
    else if (ext.test(e.name))
      txt += semComentarios(fs.readFileSync(p, 'utf8'));
  }
  return txt;
};

/**
 * Toda raiz do tema (ver `raizesDoTema`) consegue se sustentar sozinha no tema
 * gerado? Roda em milissegundos e pega antes do build o que hoje só aparece
 * depois de clonar, copiar e compilar.
 */
export function conferirFragmentos(paths, r) {
  const raiz = path.join(FASTSTORE_STARTER, 'src');
  const manifests = lerManifests();

  const falhas = [];
  for (const id of paths) {
    const fecho = fechoDeps(id, manifests);
    // O código que o root leva para o tema: o dele, o de cada componente e
    // override do fecho, e os hooks/utils. Ler só a pasta do root deixava de fora
    // a peça que de fato lê o campo — o `properties` do ProductDetails03 mora no
    // ProductInfo03, que ele declara e que ninguém lia aqui.
    const codigo = [[id, lerRecursivo(path.join(raiz, 'components', id))]];
    for (const dep of fecho) {
      if (dep === id) continue;
      if (dep.startsWith('hooks/') || dep.startsWith('utils/'))
        codigo.push([dep, lerRecursivo(path.join(raiz, dep))]);
      else if (['component', 'override'].includes(manifests.get(dep)?.type))
        codigo.push([dep, lerRecursivo(manifests.get(dep)._dir)]);
    }
    for (const [campo, provedores] of Object.entries(CAMPO_PROVEDOR)) {
      const uso = new RegExp(`\\.${campo}\\b`);
      const quem = codigo.find(([, txt]) => uso.test(txt))?.[0];
      if (!quem || provedores.some(p => fecho.has(p))) continue;
      falhas.push(
        `${id} usa .${campo}${quem === id ? '' : ` (em ${quem})`} sem ${provedores.map(p => p.split('/')[1]).join(' nem ')}`
      );
    }
  }
  r.ok(
    `${paths.length} raízes do tema se sustentam sozinhas`,
    falhas.length === 0,
    falhas.join(' | ')
  );
  return falhas;
}

/** Fecho transitivo por manifests, incluindo resolvers e typeDefs. */
export function fechoCompleto(id, manifests) {
  const pref = {
    hooks: 'hooks/',
    fragments: 'fragments/',
    typings: 'typings/',
    utils: 'utils/',
  };
  const vis = new Set();
  const fila = [id];
  while (fila.length) {
    const i = fila.pop();
    if (vis.has(i) || !manifests.has(i)) continue;
    vis.add(i);
    const dp = manifests.get(i).dependencies ?? {};
    fila.push(...(dp.components ?? []));
    for (const [k, p] of Object.entries(pref)) {
      fila.push(...(dp[k] ?? []).map(x => (x.includes('/') ? x : p + x)));
    }
    const g = dp.graphql ?? {};
    fila.push(
      ...(g.resolvers ?? []).map(x => (x.includes('/') ? x : `resolvers/${x}`))
    );
    fila.push(
      ...(g.typeDefs ?? []).map(x => (x.includes('/') ? x : `typeDefs/${x}`))
    );
  }
  return vis;
}

/** Todos os manifests do starter, indexados por id, com a pasta de cada um. */
export function lerManifests() {
  const m = new Map();
  (function varrer(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) varrer(p);
      else if (e.name === 'manifest.json') {
        const d = JSON.parse(fs.readFileSync(p, 'utf8'));
        d._dir = path.dirname(p);
        m.set(d.id, d);
      }
    }
  })(path.join(FASTSTORE_STARTER, 'src'));
  return m;
}

/**
 * As raízes do grafo que o TEMA recebe: os `path` VTEX do catálogo e as duas
 * que entram sem ser escolha direta do cliente —
 *
 *  - `overrides/CrossSellingShelf01`, que o export (`useLayoutGenerator`) põe
 *    no config sempre que `organisms/ProductShowcase01` está entre as escolhas;
 *  - `organisms/ProductShowcase<NN>` do sufixo da vitrine escolhida, que o
 *    `BuildPipeline._resolve` empurra para a substituição de showcase nos
 *    overrides ter alvo (e só quando o registry tem esse id — daí `temAsset`).
 *
 * Partir só dos `path` deixava essas seis fora de todo estágio estático: um
 * import não declarado no `ProductShowcase07` só apareceria no build do tema de
 * quem escolhesse a vitrine 07. O `yarn alcance` já as contava; agora os três
 * leem daqui.
 *
 * @param paths    os `path` VTEX do catálogo
 * @param temAsset id → o manifest existe (o `registry.has` do generator)
 */
export function raizesDoTema(paths, temAsset) {
  const autoInjetadas = paths.includes('organisms/ProductShowcase01')
    ? ['overrides/CrossSellingShelf01']
    : [];
  const alvosShowcase = paths
    .filter(p => /^organisms\/ProductShelfCustom\d+$/.test(p))
    .map(p => `organisms/ProductShowcase${p.replace(/\D+/g, '')}`)
    .filter(temAsset);
  return [...new Set([...paths, ...autoInjetadas, ...alvosShowcase])];
}

const arquivosTs = dir => {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...arquivosTs(p));
    else if (/\.tsx?$/.test(e.name)) out.push(p);
  }
  return out;
};

/** Um import relativo sem extensão resolve para algum arquivo em disco? */
const existeModulo = abs =>
  ['', '.ts', '.tsx', '.js', '.jsx'].some(
    ext => fs.existsSync(abs + ext) && fs.statSync(abs + ext).isFile()
  ) ||
  ['index.ts', 'index.tsx', 'index.js', 'index.jsx'].some(f =>
    fs.existsSync(path.join(abs, f))
  );

/**
 * A pergunta que o `OverrideFlattener` faz a cada import antes de reescrevê-lo:
 * "resolve a partir da origem?", com as extensões DELE e `existsSync` puro (que
 * aceita pasta). O que resolve é reescrito para o destino; o que não resolve já
 * foi escrito para o destino e fica como está — `../../sass/…` no Breadcrumb01,
 * `../molecules/…` no CrossSellingShelf01 —, e no tema é lido a partir de
 * `src/components/overrides/`.
 */
const EXTENSOES_DO_ACHATADOR = ['', '.tsx', '.ts', '.jsx', '.js', '.scss', '.css', '/index.tsx', '/index.ts'];
const achatadorReescreve = (base, especificador) =>
  EXTENSOES_DO_ACHATADOR.some(ext =>
    fs.existsSync(path.resolve(base, especificador) + ext)
  );

/**
 * Todo import relativo aponta para algo que o grafo de `dependencies` alcança?
 *
 * É a forma geral do defeito: no starter todo import resolve, porque o repo
 * inteiro está em disco. No tema gerado só chega o que está DECLARADO, e um
 * import para um asset fora do grafo vira "Cannot find module" no build do tema
 * — depois de clonar, copiar e compilar. Aqui custa milissegundos.
 *
 * Import cujo alvo não tem manifest dono também é falha, e era o ponto cego
 * desta checagem: ela só olhava imports com dono. Em 22/09/2026 três utils
 * entraram no starter como arquivo solto (`src/utils/vtexImage.ts`) — o
 * AssetRegistry não os enxerga, o tema-base não os tem, e quatro componentes do
 * catálogo passaram a importar um módulo que nunca chega ao tema. Dois lugares
 * sem manifest são legítimos: `src/constants` (o AddConstant reconcilia) e
 * `src/sass`, que viaja por `dependencies.scss` — e por isso é conferido contra
 * ela.
 *
 * Declarar o dono não basta quando o dono é um override. O generator ACHATA
 * `overrides/<Nome><NN>/`: o index e os irmãos vão soltos para `overrides/`, a
 * pasta deixa de existir no tema, e só os imports dos arquivos do próprio
 * override são reescritos. Quem aponta para dentro dela de fora fica com um
 * caminho que o tema não tem. Foi assim que o `MainCategory06` — que importava
 * o `ColumnToggle06` de `overrides/ProductGallery06/` desde 58dc5fe
 * (29/07/2026), com o override declarado — deixou todo tema com ele sem
 * compilar, e esta checagem verde. Peça que mais alguém usa vira asset próprio
 * (`molecules/ColumnToggle06`).
 *
 * O arquivo do próprio override tem o problema inverso: a família 01 foi escrita
 * para o DESTINO achatado, e o achatador só reescreve o import que resolve a
 * partir da origem (`achatadorReescreve`). Lido da origem, o
 * `../molecules/ProductCard01` do CrossSellingShelf01 não apontava para nada e
 * caía no silêncio — um `../molecules/X` não declarado passava igual. Agora o
 * import que o achatador deixa como está é lido de onde o tema o lê, e import
 * que não resolve em lugar nenhum reprova: antes ele só era falha se o alvo
 * existisse como arquivo solto.
 */
export function conferirImports(paths, r) {
  const manifests = lerManifests();
  const SRC = path.join(FASTSTORE_STARTER, 'src');
  const scssDe = fecho =>
    new Set(
      [...fecho].flatMap(i => manifests.get(i)?.dependencies?.scss ?? [])
    );
  const donoDe = abs => {
    let melhor = null;
    for (const [id, d] of manifests) {
      if (abs === d._dir || abs.startsWith(d._dir + path.sep)) {
        if (!melhor || d._dir.length > manifests.get(melhor)._dir.length)
          melhor = id;
      }
    }
    return melhor;
  };

  // O alcance do tema: as raízes e tudo que elas arrastam.
  const alcance = new Set();
  for (const p of paths)
    for (const id of fechoCompleto(p, manifests)) alcance.add(id);

  const falhas = new Set();
  const dentroDeOverride = new Set();
  for (const id of alcance) {
    const d = manifests.get(id);
    if (!d) continue;
    const fecho = fechoCompleto(id, manifests);
    for (const f of arquivosTs(d._dir)) {
      // sem comentários: `// import Image from "../Image"` (SmartImage01) não é uso
      const src = semComentarios(fs.readFileSync(f, 'utf8'));
      // O achatador só passa pelos arquivos do primeiro nível do override.
      const achatado = d.type === 'override' && path.dirname(f) === d._dir;
      // aspas duplas também: os resolvers do starter importam assim
      for (const [, , imp] of src.matchAll(/from\s+(['"])(\.[^'"]+)\1/g)) {
        const noDestino = achatado && !achatadorReescreve(path.dirname(f), imp);
        const alvo = path.normalize(
          noDestino
            ? path.resolve(SRC, 'components/overrides', imp)
            : path.resolve(path.dirname(f), imp)
        );
        const onde = noDestino ? ' (lido no destino achatado)' : '';
        if (!existeModulo(alvo)) {
          falhas.add(
            `${id} importa '${imp}', que não resolve ${
              achatado ? 'nem na origem nem no destino achatado' : `a partir de src/${path.relative(SRC, path.dirname(f))}`
            }`
          );
          continue;
        }
        const dono = donoDe(alvo);
        if (dono) {
          // `type`, não o prefixo do id: é por ele que o BuildPipeline decide achatar
          if (dono !== id && manifests.get(dono).type === 'override')
            dentroDeOverride.add(`${id} importa src/${path.relative(SRC, alvo)}${onde}`);
          if (dono !== id && !fecho.has(dono))
            falhas.add(`${id} importa ${dono} sem declarar${onde}`);
          continue;
        }
        const rel = path.relative(SRC, alvo);
        if (rel.startsWith('..') || rel.split(path.sep)[0] === 'constants')
          continue;
        if (rel.split(path.sep)[0] === 'sass') {
          const nome = path.basename(rel).replace(/\.module\.scss$/, '');
          if (!scssDe(fecho).has(nome))
            falhas.add(`${id} importa sass/${nome} sem declarar em scss${onde}`);
          continue;
        }
        falhas.add(`${id} importa src/${rel}, arquivo solto sem manifest.json${onde}`);
      }
    }
  }
  r.ok(
    `${alcance.size} assets no alcance do tema: todo import resolve e está declarado`,
    falhas.size === 0,
    [...falhas].join(' | ')
  );
  r.ok(
    'nenhum asset importa de dentro da pasta de um override (o achatamento a apaga no tema)',
    dentroDeOverride.size === 0,
    [...dentroDeOverride].join(' | ')
  );
  return [...falhas, ...dentroDeOverride];
}

/**
 * A substituição de spot é uma troca TEXTUAL do nome do card dentro da vitrine
 * (`AssetCopier.copyDirWithSubstitution`, guiada por `usesSpot`). O catálogo
 * oferece card e vitrine como escolhas independentes, então qualquer par é
 * possível — e o par só compila se o card aceitar tudo o que a vitrine passa e
 * o tipo de `product` for o mesmo.
 *
 * Isto mede os dois, estaticamente. Sem esta checagem o par errado só aparece
 * no `next build` do tema, depois de clonar e compilar.
 */
/**
 * Limitações medidas e aceitas da substituição de spot. O funil não as trata como
 * falha — trata como contrato: mudou a lista, alguém mexeu na compatibilidade e
 * precisa saber.
 *
 * Hoje vazia (18/11/2026): o card é independente da lista. Toda vitrine troca o card
 * pelo Card de Produto escolhido, e os 16 cards compilam em qualquer lista — o
 * `ProductCard07` deixou de exigir o shape próprio (`ProductCard07Product`).
 */
const PARES_IMPOSSIVEIS = new Set([]);
/**
 * Vitrines sem `usesSpot`: a escolha de card do cliente não as alcança. Hoje
 * nenhuma (18/11/2026): a lista de produtos nunca desenha card próprio, renderiza o
 * Card de Produto escolhido (no catálogo, o `CardDaLoja`), e as variáveis do card
 * ficam no item Spot. Uma família que voltar a fixar o card entra aqui, com o porquê.
 */
const SEM_SUBSTITUICAO = new Set([]);

const igual = (a, b) => a.length === b.size && a.every(x => b.has(x));

/**
 * O catálogo oferece card e vitrine como escolhas independentes; o generator
 * troca o card dentro da vitrine com um replaceAll de texto. A regra de quando
 * isso compila mora no próprio generator (SubstitutionChecker) — aqui só medimos
 * a matriz que o catálogo torna alcançável, para não duplicar a regra.
 */
export async function conferirParesCardVitrine(vtexPaths, r) {
  const { checarSubstituicao } = await import(
    pathToFileURL(
      path.join(
        GENERATOR,
        'src/platforms/faststore/services/SubstitutionChecker.js'
      )
    ).href
  );
  const raiz = path.join(FASTSTORE_STARTER, 'src/components');

  const sufixo = p => /(\d+)$/.exec(p)?.[1] ?? null;
  const vitrines = vtexPaths
    .filter(p => /^organisms\/ProductShelfCustom\d+$/.test(p))
    .map(p => ({ p, n: sufixo(p) }));
  const cards = vtexPaths
    .filter(p => /^molecules\/ProductCard\d+$/.test(p))
    .map(p => ({ p, n: sufixo(p) }));

  // Um lado vazio não é "nada a medir": o catálogo VTEX sempre ofereceu os dois,
  // e o que esvazia a matriz é o padrão parar de casar (renomear a família, ou o
  // card perder o VTEX). Até 24/09 isto passava verde e a matriz sumia inteira.
  if (!vitrines.length || !cards.length) {
    r.ok(
      'matriz vitrine×card: o catálogo VTEX oferece os dois lados',
      false,
      `${vitrines.length} vitrine(s) organisms/ProductShelfCustomNN e ${cards.length} card(s) molecules/ProductCardNN entre os paths — a matriz inteira sumiu`
    );
    return [];
  }

  // Vitrine sem `usesSpot` não é substituída: o cliente escolhe um card e recebe
  // outro, sem erro em lugar nenhum. Não é falha de compilação — é escolha ignorada.
  const ignoram = [];
  const substituem = [];
  for (const v of vitrines) {
    const manifest = path.join(raiz, v.p, 'manifest.json');
    const usesSpot =
      fs.existsSync(manifest) &&
      JSON.parse(fs.readFileSync(manifest, 'utf8')).usesSpot === true;
    (usesSpot ? substituem : ignoram).push(v);
  }
  const ignoramEsperado = igual(
    ignoram.map(v => v.n),
    SEM_SUBSTITUICAO
  );
  r.ok(
    `só as famílias ${[...SEM_SUBSTITUICAO].join(', ')} ignoram a escolha de card (${ignoram.map(v => v.n).join(', ') || 'nenhuma'})`,
    ignoramEsperado,
    `esperado ${[...SEM_SUBSTITUICAO].join(', ')}, medido ${ignoram.map(v => v.n).join(', ')}`
  );

  const incompativeis = [];
  let total = 0;
  for (const v of substituem) {
    for (const c of cards) {
      if (c.n === v.n) continue;
      total++;
      const subs = Object.fromEntries(
        cards
          .filter(x => x.n !== c.n)
          .map(x => [`ProductCard${x.n}`, `ProductCard${c.n}`])
      );
      const problemas = checarSubstituicao(path.join(raiz, v.p), subs);
      if (problemas.length) incompativeis.push([`${v.n}×${c.n}`, problemas[0]]);
    }
  }
  const novos = incompativeis.filter(([par]) => !PARES_IMPOSSIVEIS.has(par));
  const sumiram = [...PARES_IMPOSSIVEIS].filter(
    par => !incompativeis.some(([p]) => p === par)
  );
  r.ok(
    `${total - incompativeis.length}/${total} pares vitrine×card compilam; ` +
      `${PARES_IMPOSSIVEIS.size} limitação(ões) aceita(s) em PARES_IMPOSSIVEIS`,
    novos.length === 0 && sumiram.length === 0,
    [
      ...novos.map(([par, motivo]) => `NOVO: ${par} — ${motivo}`),
      ...sumiram.map(
        par => `${par} passou a compilar; tire de PARES_IMPOSSIVEIS`
      ),
    ].join(' | ')
  );
  return incompativeis;
}

/**
 * O SCSS que o gerador copia precisa compilar nas DUAS versões do FastStore ao
 * mesmo tempo: o starter está na v4, e o tema do cliente é montado sobre a branch
 * `main` do mesmo repo, que está na v3. Não existe forma única que sirva às duas
 * para os mixins do `@faststore/ui`:
 *
 *   v3 — o core injeta `@import ".../custom-mixins.scss"` em todo SCSS pelo
 *        `additionalData` do sass-loader. Isso vira a linha 1, e qualquer `@use`
 *        do arquivo cai para a linha 2: «@use rules must be written before any
 *        other rules». Em compensação, `media()` existe global.
 *   v4 — o `additionalData` sumiu. `media()` global não existe mais, e o mixin só
 *        vem por `@use "@faststore/ui/.../utilities" as u`.
 *
 * Ou seja: `@use` quebra a v3 e `media()` sem namespace quebra a v4. A saída é não
 * usar nenhum dos dois — `@media` literal compila igual nas duas.
 */
export function conferirScssPortavel(vtexPaths, r) {
  const raiz = path.join(FASTSTORE_STARTER, 'src');
  const problemas = [];

  const andar = dir => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) andar(p);
      else if (e.name.endsWith('.scss')) {
        const src = semComentarios(fs.readFileSync(p, 'utf8'));
        const rel = path.relative(raiz, p);
        if (/^@use\s/m.test(src)) problemas.push(`${rel}: @use quebra na v3`);
        const global =
          /(?:^|\s)@include\s+(media|layout-content|truncate-title)\b/.exec(
            src
          );
        if (global)
          problemas.push(
            `${rel}: @include ${global[1]} sem namespace quebra na v4`
          );
      }
    }
  };
  // O alcance inteiro, não só os paths do catálogo: quem quebra costuma ser uma
  // dependência (NavbarIcons01 é do Header01, não item de catálogo).
  const manifests = lerManifests();
  const alcance = new Set();
  for (const p of vtexPaths)
    for (const id of fechoCompleto(p, manifests)) alcance.add(id);
  for (const id of alcance) {
    const d = manifests.get(id);
    if (d) andar(d._dir);
  }
  andar(path.join(raiz, 'sass'));
  andar(path.join(raiz, 'themes'));

  r.ok(
    'o SCSS que chega ao tema compila na v3 e na v4',
    problemas.length === 0,
    problemas.join(' | ')
  );
  return problemas;
}

/**
 * Os três alertas que a apuração paralela levantou, como invariante.
 *
 * Eles foram conferidos à mão uma vez e a conferência evaporou — igual aos logs
 * que moravam em /tmp. Um alerta que depende de alguém lembrar de reconferir
 * não é proteção nenhuma.
 */
export async function conferirAlertasDaApuracao(r) {
  const STARTER = FASTSTORE_STARTER;
  const GERADOR = GENERATOR;

  // ── 1. Bug 5: o `:root` do starter não pode vencer o bloco gerado ─────────
  // O cenário do alerta é o dia em que o `custom-theme.scss` da `base/faststore`
  // — que tem BEGIN órfão e um `:root` hardcoded — chegar à `main`, que é o
  // tema-base do cliente. Hoje o estágio 4 prova a forma ATUAL; isto prova o
  // cenário, rodando o gerador real contra o arquivo real da prateleira.
  const scssDaPrateleira = path.join(STARTER, 'src/themes/custom-theme.scss');
  if (!fs.existsSync(scssDaPrateleira)) {
    r.ok(
      'bug 5: o SCSS da prateleira existe para o ensaio',
      false,
      scssDaPrateleira
    );
  } else {
    const { VariablesGenerator } = await import(
      pathToFileURL(
        path.join(
          GERADOR,
          'src/platforms/faststore/services/VariablesGenerator.js'
        )
      ).href
    );
    const ensaiar = async conteudo => {
      const palco = fs.mkdtempSync(path.join(os.tmpdir(), 'funil-bug5-'));
      const alvo = path.join(palco, 'src/themes');
      fs.mkdirSync(alvo, { recursive: true });
      fs.writeFileSync(path.join(alvo, 'custom-theme.scss'), conteudo);
      await new VariablesGenerator().write(palco, {
        colorPrimaryBackground: '#abcdef',
      });
      const saida = fs.readFileSync(
        path.join(alvo, 'custom-theme.scss'),
        'utf8'
      );
      fs.rmSync(palco, { recursive: true, force: true });
      return {
        saida,
        // `/^:root/gm` NÃO serve: quando o conserto falha, o marcador órfão é
        // removido junto com as quebras de linha antes dele e o `:root`
        // obsoleto cola no `}` anterior (`}:root {`). A âncora de início de
        // linha deixa de casar e a asserção passa COM o bug presente — foi
        // exatamente o que aconteceu na primeira versão disto.
        nRoots: (saida.match(/:root\s*\{/g) ?? []).length,
        ultimoRoot: saida.lastIndexOf(':root'),
        inicioGerado: saida.lastIndexOf('/* BEGIN:custom-variables */'),
      };
    };

    const conferir = (rotulo, res) => {
      r.ok(
        `bug 5 · ${rotulo}: sobra UM \`:root\` só`,
        res.nRoots === 1,
        `${res.nRoots} blocos :root na saída`
      );
      r.ok(
        `bug 5 · ${rotulo}: e é o do editor, vencendo a cascata`,
        res.inicioGerado !== -1 && res.ultimoRoot > res.inicioGerado,
        `BEGIN em ${res.inicioGerado}, último :root em ${res.ultimoRoot}`
      );
      r.ok(
        `bug 5 · ${rotulo}: a cor escolhida sobrevive`,
        res.saida.includes('#abcdef')
      );
    };

    // (a) O arquivo REAL da prateleira, como está hoje. Guarda de regressão da
    //     forma atual — hoje ele tem o par de sentinelas completo.
    conferir(
      'SCSS real da prateleira',
      await ensaiar(fs.readFileSync(scssDaPrateleira, 'utf8'))
    );

    // (b) O CENÁRIO do alerta, construído: BEGIN órfão (sem END) seguido de um
    //     `:root` hardcoded. Não adianta esperar que o repo contenha essa forma
    //     — ela foi consertada, e um ensaio que depende disso passa por acaso.
    //     Foi o que aconteceu na primeira versão desta asserção: desliguei o
    //     tratamento do órfão no gerador e ela continuou verde, porque estava
    //     exercitando o ramo do par bem-formado.
    conferir(
      'BEGIN órfão + :root do starter',
      await ensaiar(
        [
          '.theme {',
          '  --fs-color-main-2: #0366dd;',
          '}',
          '',
          '/* BEGIN:custom-variables */',
          ':root {',
          "  --font-primary: 'Roboto', sans-serif;",
          '  --background-primary-color: #682A77;',
          '}',
          '',
          '/* BEGIN:component-theme-imports */',
          '/* END:component-theme-imports */',
          '',
        ].join('\n')
      )
    );
  }

  // ── 2. `vtex content` vem de um plugin que o wrapper tem que garantir ─────
  const pkg = JSON.parse(
    fs.readFileSync(path.join(STARTER, 'package.json'), 'utf8')
  );
  const cmsSync = pkg.scripts?.['cms-sync'] ?? '';
  r.ok(
    'o `cms-sync` do starter passa pelo guarda de plugins do toolbelt',
    /ensure-vtex-plugins/.test(cmsSync),
    cmsSync
  );
  const guarda = path.join(STARTER, 'scripts/ensure-vtex-plugins.mjs');
  const fonte = fs.existsSync(guarda) ? fs.readFileSync(guarda, 'utf8') : '';
  r.ok(
    'e o guarda cobre os DOIS plugins (`cms` e `content`)',
    /@vtex\/cli-plugin-cms/.test(fonte) &&
      /@vtex\/cli-plugin-content/.test(fonte),
    fonte ? 'guarda presente' : 'scripts/ensure-vtex-plugins.mjs não existe'
  );
}

/**
 * O `registration.spread` de cada resolver casa com a FORMA do default export?
 *
 * O generator não importa o resolver: escreve texto no `resolvers/index.ts` do
 * tema (ResolverIndexPatcher). `spread: "Query"` vira `Query: { ...x }` — o
 * objeto INTEIRO entra no bloco. Se o default export já é `{ Query: {...} }`, o
 * tema recebe `Query.Query`, e o `makeExecutableSchema` do core recusa o schema
 * inteiro, não só aquele campo. Medido em 23/09/2026 com o `resolvers/trustvox`
 * (assim desde 7f94e92): toda operação do `/api/graphql`, nativa ou não,
 * respondia 500, e PDP e PLP também. O `yarn build` do tema passa — nenhuma
 * página pré-renderizada chama o GraphQL — e só loga o erro no "Collecting page
 * data".
 *
 * No starter isso não aparece: o `resolvers/index.ts` dele é escrito à mão
 * (`...trustvoxResolver.Query`) e nunca lê o `registration`.
 *
 * `root` cai na mesma regra: espalhado no topo, um `Query` ali sobrescreve o
 * bloco que os outros resolvers montaram.
 *
 * As outras formas passam pelo mesmo `_insertSpread` do patcher, e cada uma
 * falha em silêncio do seu jeito:
 * - objeto `{ "Query": "x.Query" }`: cada par vira `...expr` no bloco. `{ "Query":
 *   "x" }` é o `"Query"` de novo (Query.Query, o bug de 23/09 na outra grafia);
 *   `x.Foo` sem `Foo` no export quebra o tsc do tema; `{ "Mutation": "x.Query" }`
 *   põe a query no bloco errado.
 * - `"QueryAndMutation"`: atalho para `{ Query: x.Query, Mutation: x.Mutation }`,
 *   então num export só com `Query` o tsc do tema reprova (TS2339).
 * - qualquer outro texto (`"Querys"`, ausente): o patcher não acha o bloco, avisa
 *   no log e o resolver chega importado e NÃO registrado — a query responde null.
 * E, sem spread do objeto inteiro, todo bloco de topo do export tem de ir para
 * algum lugar: um `StoreProduct` que nenhum par leva some do tema.
 */
const BLOCOS = ['Query', 'Mutation'];
const DESTINOS = new Set(['Query', 'Mutation', 'root']);

/** Os pares [bloco, expressão] que o `ResolverIndexPatcher._insertSpread` escreve. */
function paresDoPatcher({ as, spread } = {}) {
  if (spread && typeof spread === 'object') return Object.entries(spread);
  if (spread === 'QueryAndMutation')
    return [
      ['Query', `${as}.Query`],
      ['Mutation', `${as}.Mutation`],
    ];
  if (typeof spread === 'string' && DESTINOS.has(spread)) return [[spread, as]];
  return null;
}

/** Chaves de topo do default export, ou null quando a forma não é legível daqui. */
function chavesDoDefaultExport(ts, fonte) {
  const sf = ts.createSourceFile('resolver.ts', fonte, ts.ScriptTarget.Latest);
  const locais = new Map();
  let alvo = null;
  for (const st of sf.statements) {
    if (ts.isVariableStatement(st))
      for (const d of st.declarationList.declarations)
        if (ts.isIdentifier(d.name) && d.initializer)
          locais.set(d.name.text, d.initializer);
    if (ts.isExportAssignment(st) && !st.isExportEquals) alvo = st.expression;
  }
  const chavesDe = (expr, vistos) => {
    while (
      expr &&
      (ts.isParenthesizedExpression(expr) ||
        ts.isAsExpression(expr) ||
        ts.isSatisfiesExpression(expr))
    )
      expr = expr.expression;
    if (expr && ts.isIdentifier(expr)) {
      if (vistos.has(expr.text) || !locais.has(expr.text)) return null;
      return chavesDe(locais.get(expr.text), new Set([...vistos, expr.text]));
    }
    if (!expr || !ts.isObjectLiteralExpression(expr)) return null;
    const chaves = [];
    for (const p of expr.properties) {
      if (ts.isSpreadAssignment(p)) {
        const sub = chavesDe(p.expression, vistos);
        if (!sub) return null;
        chaves.push(...sub);
      } else if (
        p.name &&
        (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))
      ) {
        chaves.push(p.name.text);
      } else return null; // chave computada
    }
    return chaves;
  };
  return chavesDe(alvo, new Set());
}

/**
 * Forma ilegível REPROVA: um detector que devolve "tudo certo" quando não
 * entendeu o arquivo é o `ja-desligado` do MockGuard de novo.
 */
function problemaDeRegistro(ts, registration, fonte) {
  const spread = registration?.spread;
  const pares = paresDoPatcher(registration);
  if (!pares?.length)
    return `spread ${JSON.stringify(spread)}: o patcher não acha esse bloco no resolvers/index.ts, e o resolver chega importado e não registrado`;
  const chaves = chavesDoDefaultExport(ts, fonte);
  if (!chaves)
    return `spread ${JSON.stringify(spread)}, e a forma do default export não é legível daqui`;
  const cobertas = new Set();
  let inteiro = false;
  for (const [bloco, expr] of pares) {
    if (!DESTINOS.has(bloco))
      return `bloco "${bloco}": o patcher só acha Query, Mutation e root no resolvers/index.ts`;
    const [raiz, sub, ...resto] = String(expr).split('.');
    if (raiz !== registration.as || resto.length)
      return `"${expr}" não é "${registration.as}" nem "${registration.as}.<bloco>"`;
    if (sub === undefined) {
      inteiro = true;
      const blocos = BLOCOS.filter(b => chaves.includes(b));
      if (!blocos.length) continue;
      if (bloco === 'root')
        return `"${expr}" espalhado no topo com ${blocos.join('/')} no default export: sobrescreve o bloco dos outros resolvers`;
      const forma = Object.fromEntries(
        blocos.map(b => [b, `${registration.as}.${b}`])
      );
      return (
        `"${expr}" espalhado inteiro em ${bloco} com ${blocos.join('/')} no topo do default export: ` +
        `o tema recebe ${blocos.map(b => `${bloco}.${b}`).join(' e ')}; use ${JSON.stringify(forma)}`
      );
    }
    if (!chaves.includes(sub))
      return `"${expr}": o default export não tem ${sub} no topo (${chaves.join(', ') || 'nenhuma chave'})`;
    if (bloco !== 'root' && sub !== bloco)
      return `"${expr}" vai para o bloco ${bloco}`;
    cobertas.add(sub);
  }
  if (!inteiro) {
    const soltas = chaves.filter(k => !cobertas.has(k));
    if (soltas.length)
      return `${soltas.join(', ')} no topo do default export não vai para bloco nenhum: some do tema`;
  }
  return null;
}

export async function conferirRegistroDeResolvers(r) {
  // Carregado aqui, não no topo: os estágios 3 e 5 importam este módulo e não
  // precisam do parser.
  const { default: ts } = await import('typescript');

  // Autoteste: com o trustvox consertado nenhum resolver real passa pelo ramo
  // que reprova, e a asserção abaixo ficaria verde sem nunca ter sido testada.
  const casos = [
    ['Query', 'const x = { Query: { a: () => 1 } };\nexport default x;', true],
    ['Mutation', 'export default { Mutation: { m: () => 1 } };', true],
    [
      'root',
      'const q = { Query: {} };\nconst x = { StoreProduct: {}, ...q };\nexport default x;',
      true,
    ],
    ['Query', 'export default montar();', true],
    ['Query', 'const x = { getA: async () => null };\nexport default x;', false],
    [{ Query: 'x.Query' }, 'const x = { Query: {} };\nexport default x;', false],
    // As formas que o patcher também escreve, e que até 24/09 passavam sem conferência.
    [{ Query: 'x' }, 'const x = { Query: {} };\nexport default x;', true],
    [{ Query: 'x.Query' }, 'const x = { getA: async () => null };\nexport default x;', true],
    [{ Query: 'x.Query' }, 'export default montar();', true],
    [{ Mutation: 'x.Query' }, 'const x = { Query: {}, Mutation: {} };\nexport default x;', true],
    [{ Query: 'x.Query' }, 'const x = { Query: {}, Mutation: {} };\nexport default x;', true],
    [{ StoreProduct: 'x.StoreProduct' }, 'const x = { StoreProduct: {} };\nexport default x;', true],
    ['QueryAndMutation', 'const x = { Query: {} };\nexport default x;', true],
    ['QueryAndMutation', 'const x = { Query: {}, Mutation: {} };\nexport default x;', false],
    ['QueryAndMutation', 'const x = { Query: {}, Mutation: {}, StoreProduct: {} };\nexport default x;', true],
    ['Querys', 'const x = { getA: async () => null };\nexport default x;', true],
    [undefined, 'const x = { getA: async () => null };\nexport default x;', true],
  ];
  const trocados = casos.filter(
    ([spread, fonte, reprova]) =>
      !!problemaDeRegistro(ts, { as: 'x', spread }, fonte) !== reprova
  );
  r.ok(
    `detector de registro: as ${casos.length} formas de spread do patcher reprovam onde o tema quebraria e passam onde não`,
    trocados.length === 0,
    trocados
      .map(([s, f]) => `${JSON.stringify(s)} ← ${f.replace(/\n/g, ' ')}`)
      .join(' | ')
  );

  const falhas = [];
  let total = 0;
  let inteiros = 0;
  for (const [id, d] of lerManifests()) {
    if (d.type !== 'resolver') continue;
    total++;
    if (paresDoPatcher(d.registration)?.some(([, e]) => !String(e).includes('.')))
      inteiros++;
    const arquivo = ['index.ts', 'index.tsx']
      .map(f => path.join(d._dir, f))
      .find(f => fs.existsSync(f));
    const problema = problemaDeRegistro(
      ts,
      d.registration,
      arquivo ? fs.readFileSync(arquivo, 'utf8') : ''
    );
    if (problema) falhas.push(`${id}: ${problema}`);
  }
  r.ok(
    `${total} resolvers (${inteiros} com o objeto inteiro, ${total - inteiros} por bloco): todo registro vira um spread que o tema aceita`,
    falhas.length === 0,
    falhas.join(' | ')
  );
  return falhas;
}

/**
 * Wake 2.0 / Design Studio: todo `<sel>.schema.json` de `Wake/<Seção>/template_<N>/<sel>/`
 * é o bloco que o lojista edita, e o HTML da pasta tem de lê-lo. Estático, sem rede.
 * `raiz` existe para o autoteste apontar uma cópia temporária; o normal é o
 * global-templates local.
 */
const TIPOS_DS = new Set([
  'text',
  'number',
  'url',
  'image_picker',
  'color',
  'select',
  'checkbox',
  'hotsite_products',
  'product_list',
]);

/**
 * O HTML lê o setting `nome` do bloco? Três formas válidas no Scriban da Wake:
 *  - direta: `cms.titulo_texto`;
 *  - dividida (`card_2_titulo`): o laço monta com `"card"` e `"titulo"` literais;
 *  - indexada (`texto_3`, sem sufixo): o laço lê `cms["texto_" + n]`. Até 19/11 a
 *    checagem não conhecia esta forma e acusava 180 campos que o HTML lê (descrições
 *    de categoria 01, 06, 09–17 e o guia de medidas da PLP 07).
 */
export function htmlLeSetting(html, nome) {
  if (new RegExp(`\\.${nome}\\b`).test(html)) return true;
  const p = /^(.+?)_(\d+)_(.+)$/.exec(nome);
  if (p && html.includes(`"${p[1]}"`) && html.includes(`"${p[3]}"`)) return true;
  const q = /^(.+)_(\d+)$/.exec(nome);
  return !!q && new RegExp(`\\[\\s*"${q[1]}_"\\s*\\+`).test(html);
}

/** Casos fixos de `htmlLeSetting`: um caso quebrado reprova o estágio. */
export function autotesteHtmlLeSetting(r) {
  const casos = [
    ['{{ cms.titulo_texto }}', 'titulo_texto', true],
    ['{{ cms.titulo_textos }}', 'titulo_texto', false],
    ['cms["card_" + n]["titulo"] ... "card" "titulo"', 'card_2_titulo', true],
    ['x = cms["texto_" + n] ?? ""', 'texto_3', true],
    ['x = cms[ "texto_" + n]', 'texto_1', true],
    ['x = cms["textos_" + n]', 'texto_1', false],
    ['x = cms["texto_"]', 'texto_1', false],
    ['x = cms["pergunta_" + n]', 'resposta_1', false],
  ];
  const falhas = casos.filter(([h, n, esperado]) => htmlLeSetting(h, n) !== esperado);
  r.ok(
    `autoteste de htmlLeSetting: ${casos.length - falhas.length}/${casos.length} casos`,
    falhas.length === 0,
    falhas.map(([h, n, e]) => `${n} em ${JSON.stringify(h)} deveria ser ${e}`).join(' | ')
  );
}

export function conferirSchemasDesignStudio(r, raiz = GLOBAL_TEMPLATES) {
  const base = path.join(raiz, 'Wake');
  const erros = [];
  let n = 0;
  for (const secao of fs.existsSync(base) ? fs.readdirSync(base) : []) {
    const dirSecao = path.join(base, secao);
    if (!fs.statSync(dirSecao).isDirectory()) continue;
    for (const tpl of fs.readdirSync(dirSecao)) {
      const m = /^template_(\d+)$/.exec(tpl);
      if (!m) continue;
      for (const sel of fs.readdirSync(path.join(dirSecao, tpl))) {
        const dir = path.join(dirSecao, tpl, sel);
        const arq = path.join(dir, `${sel}.schema.json`);
        if (!fs.existsSync(arq)) continue;
        n++;
        const id = `${secao}/${tpl}/${sel}`;
        let s;
        try {
          s = JSON.parse(fs.readFileSync(arq, 'utf8'));
        } catch (e) {
          erros.push(`${id}: JSON inválido (${e.message.slice(0, 60)})`);
          continue;
        }
        const tipo = `${sel.replace(/-/g, '_')}_${m[1].padStart(2, '0')}`;
        if (s.type !== tipo) erros.push(`${id}: type "${s.type}" ≠ "${tipo}"`);
        const html = fs
          .readdirSync(dir)
          .filter(f => f.endsWith('.html'))
          .map(f => fs.readFileSync(path.join(dir, f), 'utf8'))
          .join('\n');
        if (!/block_data\s*\?\?\s*\{\}/.test(html))
          erros.push(`${id}: o HTML não tem "block_data ?? {}"`);
        for (const st of s.settings ?? []) {
          const nome = st?.name;
          for (const k of ['label', 'name', 'type'])
            if (!st?.[k]) erros.push(`${id}: setting sem ${k} (${nome ?? '?'})`);
          if (st?.type && !TIPOS_DS.has(st.type))
            erros.push(`${id}: ${nome}: type "${st.type}" não é do Design Studio`);
          if (st?.type === 'select' && !(st.options?.length > 0))
            erros.push(`${id}: ${nome}: select sem options`);
          if (!nome) continue;
          if (!htmlLeSetting(html, nome))
            erros.push(`${id}: o HTML não lê "${nome}"`);
        }
      }
    }
  }
  r.ok(
    `Design Studio: ${n} schema(s) da Wake válidos e lidos pelo HTML`,
    erros.length === 0,
    erros.slice(0, 8).join(' | ') + (erros.length > 8 ? ` (+${erros.length - 8})` : '')
  );
  return n;
}
