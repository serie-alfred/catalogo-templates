/**
 * Deriva o CSS de UMA réplica do catálogo a partir do SCSS do starter — a mesma conversão
 * que o `derivar:css` faz para a família 08, sem precisar de uma linha em PECAS:
 * compila com o sass, troca `@media (max-width: 960px)` por `@container (…)` e
 * põe o container num envelope `.<raiz>Box` (que a réplica tem de renderizar em volta da raiz).
 *
 *   node scripts/derivar-replica.mjs <starter-path> <raiz> <destino.css> [--scss <src/…>]
 *
 * Ex.: node scripts/derivar-replica.mjs molecules/BenefitsStrip18 benefitsStrip18 \
 *        src/components/templates/home/template_18/Ruler/index.module.css
 *
 * O destino preserva o cabeçalho (o comentário antes da raiz) e o trecho final que começa em
 * "/* ── Só no catálogo"; arquivo novo ganha os dois. `@media (min-width: 961px)` vira
 * `@container (min-width: 961px)`; qualquer outro `@media` (reduced-motion,
 * hover) fica como está.
 */
import fs from 'node:fs';
import path from 'node:path';
import * as sass from 'sass';

const args = process.argv.slice(2);
const iScss = args.indexOf('--scss');
const scssExtra = iScss >= 0 ? args.splice(iScss, 2)[1] : null;
const [nome, raiz, destino] = args;
if (!nome || !raiz || !destino) {
  console.error('uso: node scripts/derivar-replica.mjs <starter-path> <raiz> <destino.css> [--scss <src/…>]');
  process.exit(2);
}
const STARTER = process.env.DERIVAR_STARTER || '../faststore.starter';
const origem = scssExtra
  ? `${STARTER}/src/${scssExtra}`
  : `${STARTER}/src/components/${nome}/style.module.scss`;

// aspas duplas → simples nos valores (o 1-variaveis compara byte a byte com o schema)
const aspas = css => css.replace(/"([^"\n]*)"/g, "'$1'");

let css = aspas(
  sass.compile(origem, { style: 'expanded' }).css.replace(/^@charset "UTF-8";\n/, '')
);
css = css
  .replace(/@media\s*\(max-width:\s*960px\)/g, `@container (max-width: 960px)`)
  .replace(/@media\s*\(min-width:\s*961px\)/g, `@container (min-width: 961px)`)
  .replace(
    /@media\s*\(min-width:\s*961px\)\s*and\s*\(max-width:\s*(\d+)px\)/g,
    `@container (min-width: 961px) and (max-width: $1px)`
  );
const sobra = [...css.matchAll(/@media[^{]*/g)].map(m => m[0].trim()).filter(m => !/prefers-|hover|pointer|print/.test(m));
if (sobra.length) console.warn(`⚠️ @media que não virou @container: ${[...new Set(sobra)].join(' | ')}`);
css += `\n.${raiz}Box {\n  container-type: inline-size;\n}\n`;

const CAB = `/* Espelha ${nome} (faststore.starter, família 18): o SCSS compilado com o sass,
   \`@media (max/min-width)\` → \`@container\`, consultando o envelope \`.${raiz}Box\`.
   Mesmas vars de Nível 1, mesmos Níveis 3. Derivado (scripts/derivar-replica.mjs) — mexa no
   SCSS de lá e derive de novo. O que é só do canvas está no fim, depois de "Só no catálogo". */

`;
const FIM = '/* ── Só no catálogo ───────────────────────────────────────────────────── */\n';
let cab = CAB;
let extra = FIM;
if (fs.existsSync(destino)) {
  const t = fs.readFileSync(destino, 'utf8');
  const j = t.indexOf('/* ── Só no catálogo');
  const i = t.indexOf(`\n.${raiz} {`) + 1;
  if (j >= 0) extra = t.slice(j);
  if (i > 0 && (j < 0 || i < j)) cab = t.slice(0, i);
}
fs.mkdirSync(path.dirname(destino), { recursive: true });
fs.writeFileSync(destino, `${cab}${css.trim()}\n\n${extra}`);
console.log(`réplica: ${destino}`);
