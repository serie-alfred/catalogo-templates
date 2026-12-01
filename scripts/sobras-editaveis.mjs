/**
 * O sentido inverso de `lacunas-editaveis.mjs`: o que o LOJISTA troca na plataforma e o
 * e-temas não deixa o CS simular. Dois lados:
 *
 * - Tray e Wake: setting de CONTEÚDO do porte (painel do tema / bloco do Design Studio) que
 *   nenhum campo do e-temas mapeia no `editaveis.json` (`campos`) nem está declarado em
 *   `semCampo` (setting que não tem o que mostrar no preview, com o motivo).
 * - VTEX: campo do schema do CMS (starter) que a réplica não desenha (fora da `interface
 *   …Conteudo`), salvo os declarados em `src/data/conteudo/semCampoVtex.json`.
 *
 *   node scripts/sobras-editaveis.mjs                 → resumo
 *   node scripts/sobras-editaveis.mjs --todos         → peça a peça
 *   node scripts/sobras-editaveis.mjs Header01        → só essas peças
 *   SOBRAS_PLATAFORMA=Tray node scripts/sobras-editaveis.mjs --todos
 */
import fs from 'node:fs';
import path from 'node:path';

import { GLOBAL_TEMPLATES, RAIZ, itens } from './funil/lib/util.mjs';
import { settingsDoPorte, fonteDoMock, folhasDoMock, tipoDoCampo } from './derivar-editaveis.mjs';
import { arquivosDasReplicas } from './derivar-conteudo.mjs';

const REPLICAS = arquivosDasReplicas();
const norm = s => String(s).replace(/\s+/g, ' ').trim().toLowerCase();
const escapar = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Os textos do mock da réplica e os tipos de campo que ela tem (imagem, link, alt…). */
function doCatalogo(comp) {
  const arq = REPLICAS.get(comp);
  const objeto = arq ? fonteDoMock(fs.readFileSync(arq, 'utf8')) : null;
  const folhas = objeto ? folhasDoMock(objeto) : {};
  const textos = new Set(Object.values(folhas).flat().map(norm).filter(Boolean));
  const props = SCHEMAS[comp]?.schema?.properties ?? {};
  const tipos = new Set((CAMPOS[comp] ?? []).map(c => tipoDoCampo(c, props[c])));
  // Setting numerado (`marca_1_nome`, `slide_2_imagem`) alimenta um campo-lista da réplica.
  const temLista = (CAMPOS[comp] ?? []).some(c => props[c]?.type === 'array');
  return { textos, tipos, temLista };
}

/**
 * O texto de padrão de um setting, onde o porte o escreve: `settings.X|default('…')`,
 * `name="X" … value|placeholder="…"` (Tray), `X: "…"` ou `<prefixo>_X = "…"` (Wake).
 */
function padraoDoSetting(nome, fonte) {
  const n = escapar(nome);
  const re = [
    new RegExp(String.raw`settings\.${n}\s*\|\s*default\((['"])((?:(?!\1).)*)\1`),
    // Nuvemshop: `s.X|default('…')` no .tpl e `"id": "X", … "default": "…"` no schema.
    new RegExp(String.raw`\bs\.${n}\s*\|\s*default\((['"])((?:(?!\1).)*)\1`),
    new RegExp(String.raw`"id":\s*"${n}"[^}]*?"default":\s*"()((?:[^"\\]|\\.)*)"`),
    new RegExp(String.raw`name="(?:settings\[)?${n}\]?"[^>]*?(?:value|placeholder)="()([^"]*)"`),
    new RegExp(String.raw`(?:value|placeholder)="()([^"]*)"[^>]*?name="(?:settings\[)?${n}\]?"`),
    new RegExp(String.raw`(?:^|[\s{,])${n}\s*:\s*"()((?:[^"\\]|\\.)*)"`, 'm'),
    new RegExp(String.raw`\w+_${n}\s*=\s*"()((?:[^"\\]|\\.)*)"`),
  ];
  for (const r of re) {
    const m = r.exec(fonte);
    if (m && m[2]) return m[2];
  }
  return '';
}

const TIPO_DO_NOME = [
  [/imag|image|img|banner|foto|photo|logo|icone|icon/i, 'imagem'],
  [/(^|_)(alt)(_|$|\$)/i, 'alt'],
  [/url|link|href/i, 'link'],
  [/data|date|fim|prazo/i, 'data'],
];

const lerJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const CAMPOS = lerJson(path.join(RAIZ, 'src/data/conteudo/campos.generated.json')).componentes;
const SCHEMAS = lerJson(path.join(RAIZ, 'src/data/conteudo/schemas.generated.json')).componentes;
const SEM_CAMPO_VTEX = path.join(RAIZ, 'src/data/conteudo/semCampoVtex.json');
const semCampoVtex = fs.existsSync(SEM_CAMPO_VTEX) ? lerJson(SEM_CAMPO_VTEX) : {};

const PASTA = { common: 'Common', home: 'Home', category: 'Category', product: 'Product' };
// Setting de estilo não é conteúdo: cor, fonte e afins ficam com a aba Estilo.
const DE_ESTILO = /(^|_)(cor|cores|color|bg|fundo|fonte|font|borda|border)(_|$|\$)/i;

const args = process.argv.slice(2);
const pedidos = args.filter(a => !a.startsWith('--'));
const so = process.env.SOBRAS_PLATAFORMA;
const plataformas = so ? [so] : ['Tray', 'Wake 2.0', 'Nuvemshop', 'VTEX'];

const saida = [];
const vistos = new Set();
for (const it of itens()) {
  if (pedidos.length && !pedidos.includes(it.component)) continue;
  for (const p of plataformas) {
    if (!it.platforms.includes(p)) continue;
    const chave = `${it.component}|${p}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    let sobras = [];
    let onde = '';
    if (p === 'VTEX') {
      const props = Object.keys(SCHEMAS[it.component]?.schema?.properties ?? {});
      const desenha = new Set(CAMPOS[it.component] ?? []);
      const declarados = semCampoVtex[it.component] ?? {};
      sobras = props.filter(c => !desenha.has(c) && !(c in declarados));
      onde = SCHEMAS[it.component]?.path ?? '';
    } else {
      const pasta = path.join(
        GLOBAL_TEMPLATES,
        p === 'Wake 2.0' ? 'Wake' : p,
        PASTA[it.pagina[0]],
        `template_${+it.template}`,
        it.selection
      );
      if (!fs.existsSync(pasta)) continue;
      const arquivos = fs.readdirSync(pasta, { recursive: true }).map(f => path.join(pasta, String(f)));
      const { nomes } = settingsDoPorte(p, arquivos);
      const mapa = fs.existsSync(path.join(pasta, 'editaveis.json')) ? lerJson(path.join(pasta, 'editaveis.json')) : {};
      const cobertos = new Set(Object.values(mapa.campos ?? {}).flat());
      // `PRECISA-CAMPO: …` = setting visível que ainda pede campo novo no e-temas: continua sobra.
      const declarados = Object.fromEntries(
        Object.entries(mapa.semCampo ?? {}).filter(([, motivo]) => !/^PRECISA-CAMPO/.test(motivo))
      );
      const fonte = arquivos.filter(f => /\.(html|tpl|json)$/.test(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n');
      const { textos, tipos, temLista } = doCatalogo(it.component);
      // Coberto também quando o padrão do setting é um texto do mock (o derivador casa assim)
      // ou quando é imagem/link/alt/data e a réplica tem campo desse tipo.
      const casado = s => {
        const padrao = norm(padraoDoSetting(s, fonte));
        if (padrao && textos.has(padrao)) return true;
        if (temLista && /(^|_)[a-z]*\d+(_|$|\$)|_\d+_|\d+_\$\{\}$/i.test(s)) return true;
        const tipo = TIPO_DO_NOME.find(([r]) => r.test(s))?.[1];
        return !!tipo && tipos.has(tipo);
      };
      // Nuvemshop: o tipo do setting diz se é estilo (cor/fonte), sem depender do nome.
      const deEstiloNoSchema = s =>
        p === 'Nuvemshop' &&
        new RegExp(String.raw`\{[^{}]*"id":\s*"${escapar(s)}"[^{}]*\}`).exec(fonte)?.[0].match(/"setting_type":\s*"(color|font|font_family|range)"/) != null;
      sobras = [...nomes].filter(
        s => !DE_ESTILO.test(s) && !deEstiloNoSchema(s) && !cobertos.has(s) && !(s in declarados) && !casado(s)
      );
      onde = path.relative(GLOBAL_TEMPLATES, pasta).split(path.sep).join('/');
    }
    if (sobras.length) saida.push({ comp: it.component, p, onde, sobras });
  }
}

if (pedidos.length || args.includes('--todos')) {
  for (const s of saida) console.log(`\n${s.comp} · ${s.p} · ${s.onde} · ${s.sobras.length}\n  ${s.sobras.join(', ')}`);
} else {
  const tot = {};
  for (const s of saida) {
    tot[s.p] ??= { pecas: 0, settings: 0 };
    tot[s.p].pecas++;
    tot[s.p].settings += s.sobras.length;
  }
  console.log(tot);
}
