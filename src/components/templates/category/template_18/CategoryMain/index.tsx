'use client';
import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  deProduto18,
  FONTES_18,
  ProductCard18,
  produto18,
  type Produto18,
} from '@/components/templates/common/template_18/Spot';
import CardDaLoja from '@/components/templates/CardDaLoja';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';

import styles from './index.module.css';
import {
  type Facet18,
  type RawFacet18,
  type Selected18,
  PRICE_CEIL,
  isScopeFacet,
  norm,
  pickFacets,
  rangeValue,
  parseRange,
  selectedLabel,
} from './facets';

/**
 * Espelha `organisms/MainCategory18` do faststore.starter (família 18, Esporte; desenho
 * `.cat-body`: `.filters` + `.toolbar` + `.grid` + `.pag`). Mesmo markup, classes e `data-role`; o CSS é
 * derivado do SCSS de lá e as facetas passam pelo mesmo `facets.ts` (cópia).
 *
 * O que sai em relação à origem:
 *  • `usePLP`/`useSearchPage`/`useProductsQuery`/`useSearch` → os dados de exemplo do `mock.ts` de lá
 *    (12 camisas com nota, facetas, escopo da página, contagem e ordenação), ou os produtos da loja
 *    (`useProdutosDaLoja`); faceta, ordenação, "Exibir" e página mudam num `useState` local — o mesmo
 *    que lá acontece fora de uma PLP real. A paginação não busca nada, como no palco de lá;
 *  • `toggleFacet`/`setFacet`/`formatSearchState` do @faststore/sdk → funções locais equivalentes;
 *  • analytics e sessão (useViewItemList, useAuth) → preview não emite evento.
 *
 * Cada slot da grade é o card da família num `CardDaLoja familia="Spot18"`. O estado vazio mora AQUI,
 * como lá: renderiza quando a lista sai vazia; `TERMO_VAZIO` faz o papel da prop `stageEmptyTerm`.
 */

/** O papel do `stageEmptyTerm` do palco: com um termo, a réplica mostra o estado vazio. */
const TERMO_VAZIO: string = '';

/** O conteúdo da seção: os campos do `section.schema` do MainCategory18. */
interface CategoryMain18Conteudo {
  pageSizes?: string;
  sizeFacetKey?: string;
  promoFacetKey?: string;
  promoFacetValue?: string;
  promoLabel?: string;
  filterLabel?: string;
  sortLabel?: string;
  showLabel?: string;
  sortLabels?: Record<string, string>;
  clearLabel?: string;
  clearAllLabel?: string;
  resultsLabel?: string;
  pageLabel?: string;
  priceTitle?: string;
  priceFromLabel?: string;
  priceToLabel?: string;
  soldOutText?: string;
  emptyTitle?: string;
  emptySearchTitle?: string;
  emptyText?: string;
  emptyPrimaryLabel?: string;
}

const MOCK: CategoryMain18Conteudo = {
  pageSizes: '24, 36, 48',
  sizeFacetKey: '',
  promoFacetKey: 'promocao',
  promoFacetValue: 'sim',
  promoLabel: 'Somente promoções',
  filterLabel: 'Filtrar e ordenar',
  sortLabel: 'Ordenar por',
  showLabel: 'Exibir',
  sortLabels: {
    score_desc: 'Mais relevantes',
    release_desc: 'Novidades',
    price_desc: 'Maiores preços',
    price_asc: 'Menores preços',
    discount_desc: 'Maiores descontos',
    name_asc: 'Alfabética de A>Z',
    name_desc: 'Alfabética de Z>A',
  },
  clearLabel: 'Limpar',
  clearAllLabel: 'Limpar tudo',
  resultsLabel: 'Ver {total} produtos',
  pageLabel: 'Página: {page} de {pages}',
  priceTitle: 'Faixa de preço',
  priceFromLabel: 'De',
  priceToLabel: 'Até',
  soldOutText: 'Indisponível no momento',
  emptyTitle: 'Nenhum produto encontrado com esses filtros.',
  emptySearchTitle: 'Não encontramos nada para',
  emptyText: 'Confira a grafia, tente um termo mais curto ou limpe os filtros.',
  emptyPrimaryLabel: 'Limpar filtros',
};

const TAM = ['P', 'M', 'G', 'GG'];

// [id, nome, marca, por, de, parcelas, valor da parcela, Pix, nota, avaliações, esgotado?]
const BASE: Array<
  [
    string,
    string,
    string,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    boolean?,
  ]
> = [
  [
    'camisa-clube-planalto-azul-m',
    'Camisa de Vôlei Clube Planalto 2026/27 Azul - Masculina',
    'Marca Quadra',
    289.9,
    289.9,
    6,
    48.32,
    275.41,
    4.9,
    214,
  ],
  [
    'camisa-clube-planalto-branca-m',
    'Camisa de Vôlei Clube Planalto 2026/27 Branca - Masculina',
    'Marca Quadra',
    289.9,
    289.9,
    6,
    48.32,
    275.41,
    4.8,
    187,
  ],
  [
    'camisa-clube-serra-branca-m',
    'Camisa de Vôlei Clube Serra 2026/27 Branca - Masculina',
    'Marca Rede',
    289.9,
    329.9,
    6,
    48.32,
    275.41,
    4.8,
    152,
  ],
  [
    'camisa-clube-serra-azul-m',
    'Camisa de Vôlei Clube Serra 2026/27 Azul - Masculina',
    'Marca Rede',
    289.9,
    289.9,
    6,
    48.32,
    275.41,
    4.7,
    134,
  ],
  [
    'camisa-clube-litoral-vermelha-f',
    'Camisa de Vôlei Clube Litoral 2026/27 Vermelha - Feminina',
    'Marca Rede',
    269.9,
    269.9,
    6,
    44.98,
    256.41,
    4.9,
    98,
  ],
  [
    'camisa-clube-atlantico-preta-m',
    'Camisa de Vôlei Clube Atlântico 2026/27 Preta - Masculina',
    'Marca Quadra',
    289.9,
    289.9,
    6,
    48.32,
    275.41,
    4.8,
    121,
  ],
  [
    'camisa-clube-capital-amarela-m',
    'Camisa de Vôlei Clube Capital 2026/27 Amarela - Masculina',
    'Marca Rede',
    289.9,
    319.9,
    6,
    48.32,
    275.41,
    4.6,
    77,
  ],
  [
    'camisa-clube-interior-verde-f',
    'Camisa de Vôlei Clube Interior 2026/27 Verde - Feminina',
    'Marca Rede',
    269.9,
    269.9,
    6,
    44.98,
    256.41,
    4.7,
    64,
  ],
  [
    'camisa-clube-vale-laranja-m',
    'Camisa de Vôlei Clube Vale 2026/27 Laranja - Masculina',
    'Marca Rede',
    289.9,
    289.9,
    6,
    48.32,
    275.41,
    4.7,
    53,
    true,
  ],
  [
    'camisa-clube-litoral-branca-m',
    'Camisa de Vôlei Clube Litoral 2026/27 Branca - Masculina',
    'Marca Quadra',
    289.9,
    289.9,
    6,
    48.32,
    275.41,
    4.8,
    71,
  ],
  [
    'camisa-clube-planalto-treino-m',
    'Camisa de Treino Clube Planalto 2026/27 Cinza - Masculina',
    'Marca Rede',
    189.9,
    219.9,
    4,
    47.48,
    180.41,
    4.5,
    39,
  ],
  [
    'camisa-clube-serra-treino-f',
    'Camisa de Treino Clube Serra 2026/27 Azul - Feminina',
    'Marca Rede',
    189.9,
    189.9,
    4,
    47.48,
    180.41,
    4.6,
    28,
  ],
];

const mockProducts18: Produto18[] = BASE.map(
  ([id, name, brand, price, list, n, v, pix, nota, qtd, out]) =>
    produto18(
      id,
      name,
      brand,
      price,
      list,
      n,
      v,
      pix,
      !out,
      out ? [] : TAM,
      nota,
      qtd
    )
);

const lista = (pares: Array<[string, string, number?]>) =>
  pares.map(([value, label, quantity]) => ({ value, label, quantity }));

const mockFacets18: RawFacet18[] = [
  {
    __typename: 'StoreFacetBoolean',
    key: 'category-1',
    label: 'Departamento',
    values: lista([['camisas', 'Camisas', 24]]),
  },
  {
    __typename: 'StoreFacetBoolean',
    key: 'category-2',
    label: 'Categorias',
    values: lista([
      ['clube-litoral', 'Clube Litoral', 6],
      ['clube-serra', 'Clube Serra', 5],
      ['clube-planalto', 'Clube Planalto', 4],
      ['clube-atlantico', 'Clube Atlântico', 3],
      ['clube-capital', 'Clube Capital', 3],
      ['clube-interior', 'Clube Interior', 2],
      ['clube-vale', 'Clube Vale', 1],
    ]),
  },
  {
    __typename: 'StoreFacetBoolean',
    key: 'tamanho',
    label: 'Tamanho',
    values: lista([
      ['p', 'P'],
      ['m', 'M'],
      ['g', 'G'],
      ['gg', 'GG'],
      ['3g', '3G'],
      ['g1', 'G1'],
    ]),
  },
  {
    __typename: 'StoreFacetBoolean',
    key: 'brand',
    label: 'Marcas',
    values: lista([
      ['marca-quadra', 'Marca Quadra', 12],
      ['marca-rede', 'Marca Rede', 8],
      ['marca-ponto', 'Marca Ponto', 4],
    ]),
  },
  {
    __typename: 'StoreFacetBoolean',
    key: 'promocao',
    label: 'Promoção',
    values: lista([['sim', 'Sim', 2]]),
  },
  {
    __typename: 'StoreFacetRange',
    key: 'price',
    label: 'Preço',
    min: { absolute: 189.9 },
    max: { absolute: 329.9 },
  },
];

/** Página de exemplo: a categoria "Liga Nacional" no nível 1 (escopo da página, `category-1`). */
const MOCK_PAGE_LEVEL_18 = 1;
const MOCK_SCOPE_18: Selected18[] = [{ key: 'category-1', value: 'camisas' }];
const MOCK_PAGE_CATEGORY_18 = { name: 'Liga Nacional', href: '#' };
/** As outras categorias da loja, abaixo das subcategorias (protótipo: .tree). */
const MOCK_OTHER_CATEGORIES_18 = [
  { name: 'Seleções', href: '/selecoes' },
  { name: 'Lançamentos', href: '/lancamentos' },
  { name: 'Fitness', href: '/fitness' },
  { name: 'Homens', href: '/homens' },
  { name: 'Mulheres', href: '/mulheres' },
  { name: 'Acessórios', href: '/acessorios' },
  { name: 'Linha Exclusiva', href: '/linha-exclusiva' },
  { name: 'Times', href: '/times' },
  { name: 'Marcas', href: '/marcas' },
  { name: 'Navegue Por', href: '/navegue-por' },
];
const MOCK_COUNT_18 = 48; // 2 páginas de 24: a paginação aparece, como no protótipo
const MOCK_SORT_18 = 'score_desc';

/** Rótulos do enum `StoreSort` da busca, na ordem do desenho. */
const SORT_OPTIONS: Array<[string, string]> = [
  ['score_desc', 'Mais relevantes'],
  ['release_desc', 'Novidades'],
  ['price_desc', 'Maiores preços'],
  ['price_asc', 'Menores preços'],
  ['discount_desc', 'Maiores descontos'],
  ['name_asc', 'Alfabética de A>Z'],
  ['name_desc', 'Alfabética de Z>A'],
];

const fill = (tpl: string, vars: Record<string, number | string>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

/** "24, 36, 48" → [24, 36, 48] (1 a 50, sem repetir). */
const parseSizes = (raw?: string): number[] => {
  const nums = String(raw ?? '')
    .split(/[^\d]+/)
    .map(Number)
    .filter(n => n >= 1)
    .map(n => Math.min(50, n))
    .filter((n, i, a) => a.indexOf(n) === i);
  return nums.length ? nums : [24];
};

/** Janela de até 5 números de página (0-based) ao redor da atual. */
const pageWindow = (current: number, total: number) => {
  const n = Math.min(5, total);
  const start = Math.max(0, Math.min(current - 2, total - n));
  return Array.from({ length: n }, (_, i) => start + i);
};

/* ── ícones (decorativos; seguem o texto via currentColor) ── */
const Ico = ({
  size = 18,
  w = 1.8,
  children,
}: {
  size?: number;
  w?: number;
  children: React.ReactNode;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={w}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);
const Chevron = () => (
  <Ico size={16}>
    <path d="m6 9 6 6 6-6" />
  </Ico>
);
const Seta = ({ dir }: { dir: 'prev' | 'next' }) => (
  <Ico size={18} w={2}>
    <path d={dir === 'next' ? 'm9 6 6 6-6 6' : 'm15 6-6 6 6 6'} />
  </Ico>
);

export default function CategoryMain18() {
  const daLoja = useProdutosDaLoja();
  const {
    pageSizes,
    sizeFacetKey,
    promoFacetKey,
    promoFacetValue,
    promoLabel,
    filterLabel,
    sortLabel,
    showLabel,
    sortLabels,
    clearLabel,
    clearAllLabel,
    resultsLabel,
    pageLabel,
    priceTitle,
    priceFromLabel,
    priceToLabel,
    soldOutText,
    emptyTitle,
    emptySearchTitle,
    emptyText,
    emptyPrimaryLabel,
  } = useConteudoDaSecao(MOCK);
  const sortOptions: Array<[string, string]> = SORT_OPTIONS.map(([v, l]) => [
    v,
    sortLabels?.[v]?.trim() || l,
  ]);
  const sizeChoices = useMemo(() => parseSizes(pageSizes), [pageSizes]);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const stageEmptyTerm = TERMO_VAZIO;
  const stageEmpty = !!stageEmptyTerm;
  const pageLevel = MOCK_PAGE_LEVEL_18;
  const escopo = useCallback(
    (f: { key: string }) => isScopeFacet(f, pageLevel),
    [pageLevel]
  );
  const catLevel = pageLevel + 1;

  const [mockSelected, setMockSelected] = useState<Selected18[]>([]);
  const [mockSort, setMockSort] = useState(MOCK_SORT_18);
  const [page, setPage] = useState(0);
  const selected: Selected18[] = stageEmpty
    ? []
    : [...MOCK_SCOPE_18, ...mockSelected];
  const userFacets = selected.filter(f => !escopo(f));
  const sort = mockSort;
  const term: string = stageEmptyTerm;

  /* ── "Exibir": o tamanho da página (estado local; a 1ª opção é o padrão) ── */
  const [sizeChoice, setSizeChoice] = useState<number | null>(null);
  const PAGE =
    sizeChoice && sizeChoices.includes(sizeChoice)
      ? sizeChoice
      : sizeChoices[0];

  // Os produtos da loja (todos, paginados aqui) ou os 12 de exemplo.
  const pagina = daLoja?.slice(page * PAGE, (page + 1) * PAGE);
  const products: Produto18[] = stageEmpty
    ? []
    : pagina
      ? pagina.map(deProduto18)
      : mockProducts18.slice(0, PAGE);
  const totalCount: number = stageEmpty
    ? 0
    : daLoja
      ? daLoja.length
      : MOCK_COUNT_18;
  const pages = Math.max(1, Math.ceil(totalCount / PAGE));
  const loading = false;

  const rawFacets: RawFacet18[] = mockFacets18;
  const facets = useMemo(
    () =>
      pickFacets(rawFacets, pageLevel, catLevel, sizeFacetKey).map(f => ({
        ...f,
        label: f.kind === 'price' ? priceTitle || f.label : f.label,
      })),
    [rawFacets, pageLevel, catLevel, sizeFacetKey, priceTitle]
  );

  // Toggle de promoção: a faceta que a loja marcou no CMS, SE a busca a devolve.
  const promoFacet = useMemo(() => {
    const k = norm(promoFacetKey ?? '');
    const v = norm(promoFacetValue ?? '');
    if (!k || !v) return null;
    const f = rawFacets.find(x => norm(x.key) === k);
    const val = f?.values?.find(x => norm(x.value) === v);
    return f && val ? { key: f.key, value: val.value } : null;
  }, [rawFacets, promoFacetKey, promoFacetValue]);

  /* ── escrita do estado: estado local ── */
  const commit = useCallback((nextUser: Selected18[]) => {
    setMockSelected(nextUser);
    setPage(0);
  }, []);
  const isSelected = (key: string, value: string) =>
    userFacets.some(f => f.key === key && f.value === value);
  const toggleValue = (key: string, value: string) =>
    commit(
      isSelected(key, value)
        ? userFacets.filter(f => !(f.key === key && f.value === value))
        : [...userFacets, { key, value }]
    );
  /** Escolha única (a árvore de categorias): clicar de novo desmarca. */
  const pickOne = (key: string, value: string) =>
    isSelected(key, value)
      ? commit(userFacets.filter(x => x.key !== key))
      : commit([...userFacets.filter(x => x.key !== key), { key, value }]);
  const removeChip = (f: Selected18) =>
    commit(userFacets.filter(x => !(x.key === f.key && x.value === f.value)));

  const onSort = (value: string) => {
    setMockSort(value);
    setPage(0);
  };
  const onSizeChoice = (n: number) => {
    setSizeChoice(n);
    setPage(0);
  };

  /* ── faixa de preço De/Até (rascunho nos campos; aplica depois de uma pausa) ── */
  const priceFacet = facets.find(f => f.kind === 'price');
  const priceSel = priceFacet
    ? userFacets.find(f => f.key === priceFacet.key)
    : undefined;
  const selRange = parseRange(priceSel?.value);
  const selLo = selRange && selRange[0] > 0 ? String(selRange[0]) : '';
  const selHi = selRange && selRange[1] < PRICE_CEIL ? String(selRange[1]) : '';
  const [draft, setDraft] = useState({ lo: selLo, hi: selHi });
  // A seleção mudou por fora (chip removido, "Limpar"): os campos acompanham.
  useEffect(() => {
    setDraft({ lo: selLo, hi: selHi });
  }, [selLo, selHi]);
  const applyPrice = (lo: string, hi: string) => {
    if (!priceFacet) return;
    const a = lo === '' ? 0 : Math.max(0, Number(lo));
    const b = hi === '' ? PRICE_CEIL : Math.max(0, Number(hi));
    const rest = userFacets.filter(x => x.key !== priceFacet.key);
    const nothing = lo === '' && hi === '';
    if (!nothing && (!isFinite(a) || !isFinite(b) || b < a)) return;
    const value = rangeValue(a, b);
    if (nothing ? !priceSel : priceSel?.value === value) return;
    commit(nothing ? rest : [...rest, { key: priceFacet.key, value }]);
  };
  const applyRef = useRef(applyPrice);
  applyRef.current = applyPrice;
  const priceTimer = useRef<number | undefined>(undefined);
  const onPriceInput = (which: 'lo' | 'hi', v: string) => {
    const next = { ...draft, [which]: v };
    setDraft(next);
    window.clearTimeout(priceTimer.current);
    priceTimer.current = window.setTimeout(
      () => applyRef.current(next.lo, next.hi),
      700
    );
  };
  const flushPrice = () => {
    window.clearTimeout(priceTimer.current);
    applyRef.current(draft.lo, draft.hi);
  };
  useEffect(() => () => window.clearTimeout(priceTimer.current), []);

  /* ── paginação ── */
  const resultsTopRef = useRef<HTMLDivElement>(null);
  const goPage = (n: number) => {
    setPage(Math.max(0, Math.min(pages - 1, n)));
    resultsTopRef.current?.scrollIntoView({ block: 'start' });
  };

  /* ── tela de filtros (mobile, tela cheia): aplica na hora ── */
  const [panelOpen, setPanelOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const filterBtnRef = useRef<HTMLButtonElement>(null);
  const closePanel = useCallback(() => {
    setPanelOpen(false);
    filterBtnRef.current?.focus();
  }, []);
  useEffect(() => {
    if (!panelOpen) return;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closePanel();
    const mq = window.matchMedia('(min-width: 961px)');
    const onMq = () => mq.matches && setPanelOpen(false);
    document.addEventListener('keydown', onKey);
    mq.addEventListener('change', onMq);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onMq);
    };
  }, [panelOpen, closePanel]);

  const isEmpty = !loading && products.length === 0;
  const pageCategory = MOCK_PAGE_CATEGORY_18;
  const promoOn = !!promoFacet && isSelected(promoFacet.key, promoFacet.value);
  const chipLabel = (s: Selected18) =>
    promoFacet && s.key === promoFacet.key && s.value === promoFacet.value
      ? promoLabel || 'Promoções'
      : selectedLabel(s, facets);
  const userCount = userFacets.length;
  const total = totalCount.toLocaleString('pt-BR');

  const chipsAtivos = userFacets.map(f => (
    <button
      key={`${f.key}:${f.value}`}
      type="button"
      className={styles.activeChip}
      onClick={() => removeChip(f)}
      data-role="cm-active-chip"
    >
      {chipLabel(f)}
      <span className={styles.activeX} aria-hidden="true">
        <Ico size={12} w={2.4}>
          <path d="M6 6l12 12M18 6 6 18" />
        </Ico>
      </span>
      <span className={styles.srOnly}>remover filtro</span>
    </button>
  ));

  const facetBody = (f: Facet18) => {
    if (f.kind === 'tree') {
      return (
        <div className={styles.tree} data-role="facet-tree">
          {pageCategory && (
            <a
              className={styles.treeOn}
              href={pageCategory.href}
              aria-current="page"
            >
              {pageCategory.name}
            </a>
          )}
          {f.values.map(v => (
            <button
              key={v.value}
              type="button"
              className={styles.treeSub}
              aria-pressed={isSelected(f.key, v.value)}
              onClick={() => pickOne(f.key, v.value)}
              data-role="facet-check"
            >
              {v.label}
            </button>
          ))}
          {MOCK_OTHER_CATEGORIES_18.map(c => (
            <a key={c.href} className={styles.treeLink} href={c.href}>
              {c.name}
            </a>
          ))}
        </div>
      );
    }
    if (f.kind === 'sizes') {
      return (
        <div className={styles.sizes} role="group" aria-label={f.label}>
          {f.values.map(v => (
            <button
              key={v.value}
              type="button"
              className={styles.size}
              aria-pressed={isSelected(f.key, v.value)}
              onClick={() => toggleValue(f.key, v.value)}
              data-role="facet-size"
            >
              {v.label}
            </button>
          ))}
        </div>
      );
    }
    if (f.kind === 'price') {
      return (
        <div className={styles.range} role="group" aria-label={f.label}>
          <label className={styles.rangeField}>
            {priceFromLabel}
            <input
              type="number"
              inputMode="decimal"
              min={0}
              placeholder="R$"
              value={draft.lo}
              onChange={e => onPriceInput('lo', e.target.value)}
              onBlur={flushPrice}
              onKeyDown={e => e.key === 'Enter' && flushPrice()}
              data-role="facet-price-min"
            />
          </label>
          <label className={styles.rangeField}>
            {priceToLabel}
            <input
              type="number"
              inputMode="decimal"
              min={0}
              placeholder="R$"
              value={draft.hi}
              onChange={e => onPriceInput('hi', e.target.value)}
              onBlur={flushPrice}
              onKeyDown={e => e.key === 'Enter' && flushPrice()}
              data-role="facet-price-max"
            />
          </label>
        </div>
      );
    }
    return (
      <div className={styles.list}>
        {f.values.map(v => {
          const id = `${uid}-${f.key}-${v.value}`.replace(
            /[^a-zA-Z0-9_-]/g,
            ''
          );
          return (
            <label
              key={v.value}
              className={styles.check}
              htmlFor={id}
              data-role="facet-check"
            >
              <input
                id={id}
                type="checkbox"
                checked={isSelected(f.key, v.value)}
                onChange={() => toggleValue(f.key, v.value)}
              />
              {v.label}
            </label>
          );
        })}
      </div>
    );
  };

  const showFilters = facets.length > 0 || !!promoFacet;

  return (
    <div className={styles.mainCategory18Box}>
      <section
        className={styles.mainCategory18}
        data-lista="mainCategory18"
        aria-label="Listagem de produtos"
        data-role="cm-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <div className={styles.inner}>
          {showFilters && (
            <aside
              id={`${uid}-filters`}
              className={`${styles.filters}${panelOpen ? ` ${styles.filtersOpen}` : ''}`}
              aria-label="Filtros"
              role={panelOpen ? 'dialog' : undefined}
              aria-modal={panelOpen ? true : undefined}
              aria-labelledby={panelOpen ? `${uid}-ftitle` : undefined}
              data-role="cm-aside"
            >
              <div className={styles.fTop}>
                <h2 id={`${uid}-ftitle`} className={styles.fTitle}>
                  {filterLabel}
                </h2>
                <button
                  ref={closeRef}
                  type="button"
                  className={styles.fClose}
                  aria-label="Fechar filtros"
                  onClick={closePanel}
                >
                  <Ico size={20}>
                    <path d="M6 6l12 12M18 6 6 18" />
                  </Ico>
                </button>
              </div>
              <div className={styles.fBody}>
                <details className={`${styles.facc} ${styles.onlyM}`} open>
                  <summary>
                    {sortLabel}
                    <Chevron />
                  </summary>
                  <div
                    className={styles.list}
                    role="radiogroup"
                    aria-label={sortLabel}
                  >
                    {sortOptions.map(([value, label]) => {
                      const id = `${uid}-ordm-${value}`;
                      return (
                        <label
                          key={value}
                          className={styles.check}
                          htmlFor={id}
                        >
                          <input
                            id={id}
                            type="radio"
                            name={`${uid}-ordm`}
                            checked={sort === value}
                            onChange={() => onSort(value)}
                          />
                          {label}
                        </label>
                      );
                    })}
                  </div>
                </details>
                {facets.map(f => (
                  <details
                    key={f.key}
                    className={styles.facc}
                    open
                    data-role="cm-facet"
                  >
                    <summary>
                      {f.label}
                      <Chevron />
                    </summary>
                    <div className={styles.faccBody}>{facetBody(f)}</div>
                  </details>
                ))}
                {promoFacet && (
                  <label className={styles.toggle} data-role="facet-promo">
                    <span>{promoLabel}</span>
                    <input
                      type="checkbox"
                      checked={promoOn}
                      onChange={() =>
                        toggleValue(promoFacet.key, promoFacet.value)
                      }
                    />
                    <i aria-hidden="true" />
                  </label>
                )}
              </div>
              <div className={styles.fFoot}>
                <button
                  type="button"
                  className={styles.fClear}
                  onClick={() => commit([])}
                >
                  {clearLabel}
                </button>
                <button
                  type="button"
                  className={styles.fApply}
                  onClick={closePanel}
                  data-role="m-filter-results"
                >
                  {fill(resultsLabel || '', { total })}
                </button>
              </div>
            </aside>
          )}

          <div className={styles.main}>
            <div ref={resultsTopRef} className={styles.top} />
            {showFilters && (
              <div className={styles.mbar}>
                <button
                  ref={filterBtnRef}
                  type="button"
                  className={styles.mBtn}
                  aria-haspopup="dialog"
                  aria-expanded={panelOpen}
                  aria-controls={`${uid}-filters`}
                  onClick={() => setPanelOpen(true)}
                  data-role="m-filter-btn"
                >
                  <Ico size={18}>
                    <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12" />
                    <circle cx="16" cy="6" r="2" />
                    <circle cx="10" cy="12" r="2" />
                    <circle cx="18" cy="18" r="2" />
                  </Ico>
                  {filterLabel}
                  {userCount > 0 && (
                    <span className={styles.badge} data-role="m-filter-count">
                      <span className={styles.srOnly}>, filtros ativos: </span>
                      {userCount}
                    </span>
                  )}
                </button>
              </div>
            )}

            <div className={styles.toolbar} data-role="cm-bar">
              <div className={styles.active} data-role="cm-active">
                {chipsAtivos}
                {userCount > 0 && (
                  <button
                    type="button"
                    className={styles.clearAll}
                    onClick={() => commit([])}
                    data-role="cm-clear-all"
                  >
                    {clearAllLabel}
                  </button>
                )}
              </div>
              <div className={styles.tsel}>
                <label className={styles.tselLabel} htmlFor={`${uid}-sort`}>
                  {sortLabel}
                  <select
                    id={`${uid}-sort`}
                    className={styles.select}
                    value={sort}
                    onChange={e => onSort(e.target.value)}
                    data-role="sort-select"
                  >
                    {sortOptions.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.tselLabel} htmlFor={`${uid}-size`}>
                  {showLabel}
                  <select
                    id={`${uid}-size`}
                    className={styles.select}
                    value={PAGE}
                    onChange={e => onSizeChoice(Number(e.target.value))}
                    data-role="size-select"
                  >
                    {sizeChoices.map(n => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {isEmpty ? (
              <div className={styles.empty} data-role="cm-empty">
                {React.createElement(
                  term ? 'h1' : 'h2',
                  {
                    className: styles.emptyTitle,
                    'data-role': 'cm-empty-title',
                  },
                  term ? emptySearchTitle : emptyTitle,
                  term ? ` “${term}”` : null
                )}
                {emptyText && <p className={styles.emptyText}>{emptyText}</p>}
                {emptyPrimaryLabel && userCount > 0 && (
                  <button
                    type="button"
                    className={styles.emptyBtn}
                    onClick={() => commit([])}
                    data-role="cm-empty-primary"
                  >
                    {emptyPrimaryLabel}
                  </button>
                )}
              </div>
            ) : (
              <>
                <ul
                  className={styles.grid}
                  aria-busy={loading || undefined}
                  data-role="cm-grid"
                >
                  {products.map((p, i) => (
                    <li key={p.id ?? i} className={styles.gridItem}>
                      <CardDaLoja familia="Spot18" produto={pagina?.[i]}>
                        <ProductCard18
                          product={p}
                          badge={pagina?.[i]?.badge}
                          soldOutText={soldOutText}
                        />
                      </CardDaLoja>
                    </li>
                  ))}
                </ul>

                {pages > 1 && (
                  <nav
                    className={styles.pag}
                    aria-label="Paginação"
                    data-role="cm-pagination"
                  >
                    {page > 0 ? (
                      <a
                        className={styles.round}
                        href="#"
                        aria-label="Página anterior"
                        onClick={e => {
                          e.preventDefault();
                          goPage(page - 1);
                        }}
                      >
                        <Seta dir="prev" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        className={styles.round}
                        disabled
                        aria-label="Página anterior"
                      >
                        <Seta dir="prev" />
                      </button>
                    )}
                    {pageWindow(page, pages).map(n => (
                      <a
                        key={n}
                        className={`${styles.round}${n === page ? ` ${styles.roundOn}` : ''}`}
                        href="#"
                        aria-label={`Página ${n + 1}`}
                        aria-current={n === page ? 'page' : undefined}
                        onClick={e => {
                          e.preventDefault();
                          if (n !== page) goPage(n);
                        }}
                      >
                        {n + 1}
                      </a>
                    ))}
                    {page < pages - 1 ? (
                      <a
                        className={styles.round}
                        href="#"
                        aria-label="Próxima página"
                        onClick={e => {
                          e.preventDefault();
                          goPage(page + 1);
                        }}
                      >
                        <Seta dir="next" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        className={styles.round}
                        disabled
                        aria-label="Próxima página"
                      >
                        <Seta dir="next" />
                      </button>
                    )}
                    <span className={styles.pagText}>
                      {fill(pageLabel || '', { page: page + 1, pages })}
                    </span>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
CategoryMain18.conteudoPadrao = MOCK;
