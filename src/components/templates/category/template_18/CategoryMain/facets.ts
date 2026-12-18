/*
 * Facetas da PLP 18 (Esporte) — o que o desenho `.filters` oferece, a partir das facetas que a
 * busca da VTEX devolve (`usePLP().data.search.facets`):
 *   Categorias (árvore: a categoria da página + o nível logo abaixo), Tamanho (grade de 3),
 *   Marcas (checkbox), Faixa de preço (De/Até) e, opcionalmente, o toggle "Somente promoções"
 *   (uma faceta que a LOJA configura no CMS: a chave e o valor que marcam promoção).
 * Qualquer outra faceta é descartada.
 *
 * Ordem do desenho: Categorias, Tamanho, Marcas, Faixa de preço.
 */

export interface FacetValue18 {
  value: string;
  label: string;
  selected?: boolean;
  quantity?: number;
}

/** Formato da faceta como a busca entrega (StoreFacetBoolean | StoreFacetRange). */
export interface RawFacet18 {
  __typename?: string;
  key: string;
  label: string;
  values?: FacetValue18[];
  min?: { absolute: number; selected?: number };
  max?: { absolute: number; selected?: number };
}

/** `tree` = categorias; `sizes` = grade de 3; `list` = checkbox; `price` = De/Até. */
export type FacetKind18 = 'tree' | 'sizes' | 'list' | 'price';

export interface Facet18 {
  key: string;
  label: string;
  kind: FacetKind18;
  values: FacetValue18[];
  min: number;
  max: number;
}

export interface Selected18 {
  key: string;
  value: string;
}

export const norm = (s: string) =>
  (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

const SIZE = /^(tamanho|tamanhos|size|sizes)$/;

/** Teto do "só De" (sem "Até"): fixo, para o valor não mudar quando a busca refiltra. */
export const PRICE_CEIL = 999999;

/** Facetas que DEFINEM a página (nível de categoria da rota + comportamento da busca). */
export function isScopeFacet(f: { key: string }, pageLevel: number) {
  if (f.key === 'fuzzy' || f.key === 'operator') return true;
  const lvl = /^category-(\d+)$/.exec(f.key)?.[1];
  return !!lvl && Number(lvl) <= pageLevel;
}

/** Facetas da coluna. `catLevel` = o nível da árvore de categorias (o de baixo da página). */
export function pickFacets(
  raw: RawFacet18[],
  pageLevel: number,
  catLevel: number,
  sizeKey?: string
): Facet18[] {
  const sizeK = norm(sizeKey ?? '');
  const out: { order: number; facet: Facet18 }[] = [];
  const used: Record<number, boolean> = {};
  raw.forEach(f => {
    if (!f?.key || isScopeFacet(f, pageLevel)) return;
    const k = norm(f.key);
    const l = norm(f.label);
    let kind: FacetKind18 | null = null;
    let order = 0;
    if (f.__typename === 'StoreFacetRange' || k === 'price') {
      kind = 'price';
      order = 3;
    } else if (k === `category-${catLevel}`) {
      kind = 'tree';
      order = 0;
    } else if (/^category-\d+$/.test(k)) {
      return;
    } else if ((sizeK && k === sizeK) || SIZE.test(k) || SIZE.test(l)) {
      kind = 'sizes';
      order = 1;
    } else if (k === 'brand') {
      kind = 'list';
      order = 2;
    }
    if (!kind || used[order]) return;
    if (
      kind === 'price'
        ? !(Number(f.max?.absolute) > Number(f.min?.absolute))
        : !(f.values ?? []).length
    )
      return;
    used[order] = true;
    out.push({
      order,
      facet: {
        key: f.key,
        label: f.label,
        kind,
        values: f.values ?? [],
        min: Math.floor(f.min?.absolute ?? 0),
        max: Math.ceil(f.max?.absolute ?? 0),
      },
    });
  });
  return out.sort((a, b) => a.order - b.order).map(x => x.facet);
}

export const moeda = (n: number) =>
  `R$ ${Math.round(n).toLocaleString('pt-BR')}`;

/** Valor de faixa no formato da busca (`min-to-max`, como o FilterFacetRange nativo). */
export const rangeValue = (lo: number, hi: number) => `${lo}-to-${hi}`;

export function parseRange(value?: string): [number, number] | null {
  const [a, b] = String(value ?? '')
    .split('-to-')
    .map(Number);
  return isFinite(a) && isFinite(b) ? [a, b] : null;
}

/** Rótulo do chip ativo: o nome do valor, ou a faixa ("R$ 100 a R$ 300", "Até R$ 300"). */
export function selectedLabel(s: Selected18, facets: Facet18[]) {
  const f = facets.find(x => x.key === s.key);
  if (f?.kind === 'price' || s.value.includes('-to-')) {
    const r = parseRange(s.value);
    if (r) {
      if (r[1] >= PRICE_CEIL) return `A partir de ${moeda(r[0])}`;
      if (r[0] <= 0) return `Até ${moeda(r[1])}`;
      return `${moeda(r[0])} a ${moeda(r[1])}`;
    }
  }
  return f?.values.find(v => v.value === s.value)?.label ?? s.value;
}
