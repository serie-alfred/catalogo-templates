/**
 * O que o painel Conteúdo ESCONDE em cada plataforma, componente por componente: campos que a
 * réplica desenha (campos.generated.json) e que o porte da plataforma não deixa o lojista trocar
 * (derivarEditaveis(), sem gravar nada). É a lista de trabalho da auditoria de editáveis.
 *
 *   node scripts/lacunas-editaveis.mjs                    → resumo por plataforma e slot
 *   node scripts/lacunas-editaveis.mjs Header01 Footer09  → campo a campo (tipo e título do schema)
 *   LACUNAS_PLATAFORMA=Tray node scripts/lacunas-editaveis.mjs --todos
 *
 * Lê o global-templates do lado (ou DERIVAR_GLOBAL_TEMPLATES), então mostra o efeito de uma
 * edição no porte na hora, sem rodar `yarn derivar:editaveis`.
 */
import fs from 'node:fs';
import path from 'node:path';

import { RAIZ, itens } from './funil/lib/util.mjs';
import { derivarEditaveis, PLATAFORMAS, LIMITES, ERROS_DO_MAPA } from './derivar-editaveis.mjs';

const ler = f => JSON.parse(fs.readFileSync(path.join(RAIZ, f), 'utf8'));
const CAMPOS = ler('src/data/conteudo/campos.generated.json').componentes;
const SCHEMAS = ler('src/data/conteudo/schemas.generated.json').componentes;

const args = process.argv.slice(2);
const so = process.env.LACUNAS_PLATAFORMA;
const plataformas = so ? [so] : PLATAFORMAS;
const editaveis = (await derivarEditaveis()).componentes;
const lista = await itens();

const nomesDe = c => (Array.isArray(CAMPOS[c]) ? CAMPOS[c] : Object.keys(CAMPOS[c] ?? {}));
const descreve = (comp, campo) => {
  const p = SCHEMAS[comp]?.schema?.properties?.[campo];
  if (!p) return '';
  const tipo = p.type === 'array' ? `lista de ${p.items?.type ?? '?'}` : p.widget?.['ui:widget'] ?? p.type;
  return `${tipo}${p.title ? ` · ${p.title}` : ''}`;
};

/** Campos desenhados que o painel esconde e que o porte NÃO declara como limite: o pendente. */
function lacunas(it, plataforma) {
  const ed = new Set((editaveis[it.component]?.[plataforma] ?? []).map(x => x.split('.')[0]));
  const limites = LIMITES[it.component]?.[plataforma] ?? {};
  return nomesDe(it.component).filter(n => !ed.has(n) && !(n in limites));
}

for (const e of ERROS_DO_MAPA) console.log(`❌ ${e}`);

const pedidos = args.filter(a => !a.startsWith('--'));
if (pedidos.length || args.includes('--todos')) {
  for (const it of lista) {
    if (pedidos.length && !pedidos.includes(it.component)) continue;
    for (const p of plataformas) {
      if (!it.platforms.includes(p)) continue;
      const falta = lacunas(it, p);
      if (!falta.length) continue;
      const pag = it.pagina[0];
      const lim = Object.keys(LIMITES[it.component]?.[p] ?? {}).length;
      console.log(
        `\n${it.component} · ${p} · ${pag}/template_${+it.template}/${it.selection} · pendentes ${falta.length}/${nomesDe(it.component).length}${lim ? ` (+${lim} limites declarados)` : ''}`
      );
      for (const f of falta) console.log(`  - ${f}  (${descreve(it.component, f)})`);
    }
  }
} else {
  const tot = {};
  const por = {};
  for (const it of lista) {
    for (const p of plataformas) {
      if (!it.platforms.includes(p)) continue;
      const n = nomesDe(it.component).length;
      const f = lacunas(it, p).length;
      tot[p] ??= { campos: 0, pendentes: 0 };
      tot[p].campos += n;
      tot[p].pendentes += f;
      if (!f) continue;
      const k = `${p} · ${it.pagina[0]} · ${it.selection}`;
      por[k] ??= { itens: 0, pendentes: 0 };
      por[k].itens++;
      por[k].pendentes += f;
    }
  }
  console.log(tot);
  for (const [k, v] of Object.entries(por).sort()) console.log(`${k}: ${v.pendentes} pendentes em ${v.itens} itens`);
}
