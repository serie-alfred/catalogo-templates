'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

import styles from './index.module.css';
import { useAbrirNoCanvas } from '@/hooks/useAbrirNoCanvas';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';
import { useCategoriaDaLoja } from '@/hooks/useCategoriaDaLoja';
import { categoriaDoExemplo } from '@/utils/categoriaDaLoja';
import CardDaLoja from '@/components/templates/CardDaLoja';
import { ProductCard06, deProduto06, type ProdutoCard06 as Produto } from '@/components/templates/common/template_6/Spot/ProductCard06';

/**
 * Espelha `organisms/MainCategory06` do faststore.starter — a PLP 06 inteira,
 * com o grafo que ela compõe inline: o skin do override (`productGallery06`,
 * o mesmo da rota de categoria real), o título+contagem do `CategoryTitle06` e
 * o `ProductCard06`.
 *
 * O que sai: `usePLP`, `useProductsQuery`, `useSearch`/`useSearchPage`,
 * `useAuth`, a wishlist e o tracking. O conteúdo é o mesmo `mock.ts` da origem
 * (12 sneakers, contagem 204, trilha Home › Calçados › Sneakers), com as fotos
 * trocadas por `placehold.co` nas mesmas medidas: o catálogo é público e nenhum
 * template daqui aponta para o CDN de uma loja. Quem dimensiona a foto é o CSS,
 * então a geometria não muda — o portão confirma nó a nó.
 *
 * O botão Filtros abre o drawer da origem (`molecules/FilterDrawer06`): mesma
 * marcação, mesmo CSS e o mesmo comportamento — ordenação por caixas de seleção
 * única, faixa de preço de duas pontas, Tamanho em chips, Cor em chips com
 * amostra, os demais grupos em lista com checkbox e contagem, acordeão aberto
 * por padrão, "Limpar (N)" no cabeçalho e aplicação na hora (sem rodapé). Os
 * facets são os do `mock.ts` da origem; marcar muda o estado do drawer e a
 * contagem do botão, e a grade de demonstração fica como está.
 *
 * Fica de fora a folha de tamanho do card e o bloco "Compre por tamanho" da
 * toolbar, que sem conteúdo de CMS não renderiza.
 */
const foto = (i: number) =>
  `https://placehold.co/500x500/${['efefef', 'e7e7e7', 'dfdfdf', 'd7d7d7', 'cfcfcf'][i % 5]}/999999?text=Sneaker+${i + 1}`;


const PRODUTOS: Produto[] = [
  { id: 'p1', nome: 'Sneaker Masculino Preto Flip', preco: 409.9, parcelaN: 10, parcelaValor: 40.99, imagens: [foto(0), foto(2), foto(3)], flag: 'Novidade' },
  { id: 'p2', nome: 'Sneaker Masculino Chocolate Mid', preco: 399.9, parcelaN: 9, parcelaValor: 44.43, imagens: [foto(1), foto(2), foto(3)] },
  { id: 'p3', nome: 'Sneaker Masculino Flip Classic', preco: 399.9, parcelaN: 9, parcelaValor: 44.43, imagens: [foto(2), foto(3), foto(4)] },
  { id: 'p4', nome: 'Sneaker Masculino Café Flip Classic', preco: 399.9, parcelaN: 9, parcelaValor: 44.43, imagens: [foto(3), foto(2), foto(4)] },
  { id: 'p5', nome: 'Sneaker Masculino Flip Classic', preco: 419.9, parcelaN: 10, parcelaValor: 41.99, imagens: [foto(4), foto(2), foto(3)] },
  { id: 'p6', nome: 'Sneaker Masculino Preto Flip Classic', preco: 399.9, parcelaN: 9, parcelaValor: 44.43, imagens: [foto(0), foto(2), foto(3)] },
  { id: 'p7', nome: 'Sneaker Masculino Knit Energy Preto', preco: 469.9, parcelaN: 10, parcelaValor: 46.99, imagens: [foto(1), foto(2), foto(3)], precoDe: 519.9 },
  { id: 'p8', nome: 'Sneaker Masculino Preto Flip', preco: 409.9, parcelaN: 10, parcelaValor: 40.99, imagens: [foto(2), foto(3), foto(4)] },
  { id: 'p9', nome: 'Sneaker Masculino Chocolate Mid', preco: 399.9, parcelaN: 9, parcelaValor: 44.43, imagens: [foto(3), foto(2), foto(4)] },
  { id: 'p10', nome: 'Sneaker Masculino Café Flip Classic', preco: 399.9, parcelaN: 9, parcelaValor: 44.43, imagens: [foto(4), foto(2), foto(3)] },
  { id: 'p11', nome: 'Sneaker Masculino Knit Energy', preco: 469.9, parcelaN: 10, parcelaValor: 46.99, imagens: [foto(0), foto(2), foto(3)] },
  { id: 'p12', nome: 'Sneaker Masculino Preto Flip Classic', preco: 399.9, parcelaN: 9, parcelaValor: 44.43, imagens: [foto(1), foto(2), foto(3)] },
];

const TRILHA = [
  { item: '/calcados', name: 'Calçados' },
  { item: '/calcados/sneakers', name: 'Sneakers' },
];
/**
 * Do CS vêm só os rótulos e as opções, com os nomes do `section.schema` do
 * MainCategory06 do starter: `filterLabel`, `sortLabel` e as amostras de cor do
 * filtro (`colorSwatches`, o `utils/colorSwatches` da origem). Categoria, trilha,
 * produtos e contagem seguem os de exemplo. Os rótulos `resultsLabel` (texto da contagem),
 * `clearAllLabel` (limpar) e `priceLabel` (título da faixa de preço) também são do CS. Ficam fora do tipo `loadMoreLabel` e
 * `emptyLabel` (não há "Mostrar mais" nem estado vazio na réplica), o bloco de SEO
 * e o FAQ, `title`, `collectionId`/`collectionUrl` e as chaves de ocultar.
 */
interface CategoryMainConteudo {
  filterLabel?: string;
  sortLabel?: string;
  resultsLabel?: string;
  clearAllLabel?: string;
  priceLabel?: string;
  colorSwatches: { name?: string; hex?: string }[];
}

const MOCK: CategoryMainConteudo = {
  filterLabel: 'Filtros',
  sortLabel: 'Ordenar por',
  resultsLabel: 'Produtos encontrados',
  clearAllLabel: 'Limpar',
  priceLabel: 'Faixas de preço',
  colorSwatches: [
    { name: 'Marinho', hex: '#293C71' },
    { name: 'Bege', hex: '#C1B9B0' },
    { name: 'Vermelho', hex: '#ff0000' },
    { name: 'Mostarda', hex: '#CEA436' },
    { name: 'Rose', hex: '#fbc398' },
    { name: 'Marrom', hex: '#964b00' },
    { name: 'Verde', hex: '#008000' },
    { name: 'Chumbo', hex: '#595D60' },
    { name: 'Gelo', hex: '#C6C3C9' },
    { name: 'Caqui', hex: '#483B34' },
    { name: 'Preto', hex: '#000' },
    { name: 'Bordô', hex: '#5C1A2E' },
    { name: 'Branco', hex: '#FFFFFF' },
    { name: 'Cinza', hex: '#808080' },
  ],
};

const TITULO = 'Sneakers';
const TOTAL = 204;
const ROTULO_FILTRAR = 'Filtrar por';

/* ── drawer de filtros (molecules/FilterDrawer06 + o estado do MainCategory06) ── */
type Faceta = {
  key: string;
  label: string;
  values?: { value: string; label: string; quantity?: number }[];
  min?: { selected: number; absolute: number };
  max?: { selected: number; absolute: number };
};

/* `SORT_OPTIONS` do MainCategory06 */
const ORDENACOES = [
  { value: 'orders_desc', label: 'Mais vendidos' },
  { value: 'release_desc', label: 'Lançamentos' },
  { value: 'price_asc', label: 'Menor preço' },
  { value: 'price_desc', label: 'Maior preço' },
  { value: 'discount_desc', label: 'Maior desconto' },
];

/* `mockFacets` do mock.ts da origem */
const FACETAS: Faceta[] = [
  {
    key: 'price',
    label: 'Faixas de preço',
    min: { selected: 189, absolute: 189 },
    max: { selected: 590, absolute: 590 },
  },
  {
    key: 'tamanho',
    label: 'Tamanho',
    values: [
      { value: '38', label: '38', quantity: 42 },
      { value: '39', label: '39', quantity: 78 },
      { value: '40', label: '40', quantity: 91 },
      { value: '41', label: '41', quantity: 88 },
      { value: '42', label: '42', quantity: 60 },
      { value: '43', label: '43', quantity: 24 },
    ],
  },
  {
    key: 'cor',
    label: 'Cor',
    values: [
      { value: 'preto', label: 'Preto', quantity: 96 },
      { value: 'marrom', label: 'Marrom', quantity: 41 },
      { value: 'branco', label: 'Branco', quantity: 22 },
      { value: 'cafe', label: 'Café', quantity: 18 },
    ],
  },
  {
    key: 'linha',
    label: 'Linha',
    values: [
      { value: 'flip', label: 'Flip (Calce Rápido)', quantity: 34 },
      { value: 'speed', label: 'Speed', quantity: 20 },
      { value: 'knit', label: 'Knit', quantity: 12 },
    ],
  },
];

/* `utils/colorSwatches` da origem: a resolução (direta, composta, por palavra) sobre o mapa de `colorSwatches` */
const normalizarCor = (raw: string) =>
  raw
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
function amostraDe(
  mapa: Map<string, string>,
  label: string,
  value: string
): string | null {
  const direta =
    mapa.get(normalizarCor(label)) ??
    mapa.get(normalizarCor(value));
  if (direta) return direta;
  const partes = label
    .split(/\s*[/|+]\s*|\s+e\s+/i)
    .map(p => mapa.get(normalizarCor(p)))
    .filter(Boolean) as string[];
  if (partes.length > 1) {
    const passo = 100 / partes.length;
    return `linear-gradient(135deg, ${partes.map((c, i) => `${c} ${i === 0 ? '0' : `${(passo * i).toFixed(2)}%`} ${i === partes.length - 1 ? '100%' : `${(passo * (i + 1)).toFixed(2)}%`}`).join(', ')})`;
  }
  if (partes.length === 1) return partes[0];
  for (const palavra of normalizarCor(label).split(' ')) {
    const achou = mapa.get(palavra);
    if (achou) return achou;
  }
  return null;
}

const ehFaixa = (f: Faceta) => !!f.min && !!f.max;
const ehTamanho = (f: Faceta) =>
  /tamanho|size|numera/i.test(`${f.key} ${f.label}`);
const ehCor = (f: Faceta) => /\bcor\b|color/i.test(`${f.key} ${f.label}`);
const brl = (v: number) =>
  v.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });




/**
 * `molecules/ColumnToggle06` — os dois botões de densidade.
 *
 * Divergência de IMPLEMENTAÇÃO em relação à origem, com o mesmo resultado no DOM:
 * lá o toggle é uma molécula que o MainCategory06 e o override ProductGallery06
 * renderizam, sem acesso ao estado da listagem, então escreve `data-cols-06`
 * imperativamente via `closest('[data-fs-product-listing]')`.
 * Aqui o CategoryMain é dono da árvore inteira, então o estado sobe para ele e o
 * atributo sai no JSX — o CSS que reage é exatamente o mesmo
 * (`[data-fs-product-listing][data-cols-06='less'] [data-fs-product-grid]`).
 */
function ColumnToggle({ menos, onChange }: { menos: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className={styles.colToggle} data-fs-column-toggle data-role="col-toggle">
      <button
        type="button"
        aria-pressed={menos}
        aria-label="Menos colunas"
        className={`${styles.colBtn}${menos ? ` ${styles.colBtnActive}` : ''}`}
        onClick={() => onChange(true)}
      >
        <span className={styles.icoBars} aria-hidden="true"><i /><i /><i /></span>
        <span className={styles.icoDots3} aria-hidden="true">
          {Array.from({ length: 9 }).map((_, i) => <i key={i} />)}
        </span>
      </button>
      <button
        type="button"
        aria-pressed={!menos}
        aria-label="Mais colunas"
        className={`${styles.colBtn}${!menos ? ` ${styles.colBtnActive}` : ''}`}
        onClick={() => onChange(false)}
      >
        <span className={styles.icoDots2} aria-hidden="true">
          {Array.from({ length: 4 }).map((_, i) => <i key={i} />)}
        </span>
        <span className={styles.icoDots4} aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => <i key={i} />)}
        </span>
      </button>
    </div>
  );
}


/** `RangeField` do FilterDrawer06: dois <input type="range"> reais e o trilho preenchido por %. */
function FaixaDePreco({
  faceta,
  onCommit,
}: {
  faceta: Faceta;
  onCommit: (key: string, min: number, max: number) => void;
}) {
  const absMin = Math.floor(faceta.min?.absolute ?? 0);
  const absMax = Math.ceil(faceta.max?.absolute ?? 0);
  const [de, setDe] = useState(Math.floor(faceta.min?.selected ?? absMin));
  const [ate, setAte] = useState(Math.ceil(faceta.max?.selected ?? absMax));

  useEffect(() => {
    setDe(Math.floor(faceta.min?.selected ?? absMin));
    setAte(Math.ceil(faceta.max?.selected ?? absMax));
  }, [faceta.min?.selected, faceta.max?.selected, absMin, absMax]);

  const span = Math.max(absMax - absMin, 1);
  const commit = () => onCommit(faceta.key, de, ate);

  return (
    <div className={styles.range}>
      <div className={styles.rangeTrack}>
        <span
          className={styles.rangeFill}
          style={{
            left: `${((de - absMin) / span) * 100}%`,
            right: `${((absMax - ate) / span) * 100}%`,
          }}
          aria-hidden="true"
        />
        <input
          className={`${styles.rangeInput} ${styles.rangeInputFrom}`}
          type="range"
          min={absMin}
          max={absMax}
          value={de}
          aria-label={`Preço mínimo (${brl(de)})`}
          onChange={e => setDe(Math.min(Number(e.target.value), ate))}
          onMouseUp={commit}
          onTouchEnd={commit}
          onKeyUp={commit}
        />
        <input
          className={`${styles.rangeInput} ${styles.rangeInputTo}`}
          type="range"
          min={absMin}
          max={absMax}
          value={ate}
          aria-label={`Preço máximo (${brl(ate)})`}
          onChange={e => setAte(Math.max(Number(e.target.value), de))}
          onMouseUp={commit}
          onTouchEnd={commit}
          onKeyUp={commit}
        />
      </div>
      <div className={styles.rangeLabels}>
        <span>De: {brl(de)}</span>
        <span>Até: {brl(ate)}</span>
      </div>
    </div>
  );
}

/**
 * `molecules/FilterDrawer06` — o drawer direito de 400px (tela cheia até 960px):
 * cabeçalho "Filtros" + "Limpar (N)" + X, ORDENAR POR em caixas de seleção única,
 * FILTRAR POR com os grupos em acordeão (abertos por padrão), sem rodapé — cada
 * escolha vale na hora, como na origem. ESC, clique no fundo, foco de entrada e
 * saída e o ciclo de Tab também são os da origem; a trava de rolagem vai no
 * <html>, como nos outros drawers do catálogo.
 */
function FilterDrawer({
  open,
  onClose,
  sort,
  onSort,
  isSelected,
  onToggleFacet,
  onSetRange,
  activeCount,
  onClearAll,
  precoSel,
}: {
  open: boolean;
  onClose: () => void;
  sort: string;
  onSort: (v: string) => void;
  isSelected: (key: string, value: string) => boolean;
  onToggleFacet: (key: string, value: string) => void;
  onSetRange: (key: string, min: number, max: number) => void;
  activeCount: number;
  onClearAll: () => void;
  precoSel: { min: number; max: number } | null;
}) {
  const {
    filterLabel: ROTULO_FILTRO,
    sortLabel: ROTULO_ORDENAR,
    clearAllLabel: ROTULO_LIMPAR,
    priceLabel: ROTULO_PRECO,
    colorSwatches,
  } = useConteudoDaSecao(MOCK);
  const mapaAmostras = useMemo(
    () =>
      new Map(
        colorSwatches
          .filter(c => c.name && c.hex)
          .map(c => [normalizarCor(c.name as string), c.hex as string])
      ),
    [colorSwatches]
  );
  const [fechados, setFechados] = useState<Record<string, boolean>>({});
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const ultimoFoco = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  /* o range mostra a faixa aplicada; "Limpar" volta aos limites */
  const facetas = useMemo(
    () =>
      FACETAS.map(f =>
        ehFaixa(f)
          ? {
              ...f,
              min: {
                absolute: f.min!.absolute,
                selected: precoSel?.min ?? f.min!.absolute,
              },
              max: {
                absolute: f.max!.absolute,
                selected: precoSel?.max ?? f.max!.absolute,
              },
            }
          : f
      ),
    [precoSel]
  );

  useEffect(() => {
    if (!open) return;
    ultimoFoco.current = document.activeElement as HTMLElement;
    const quadro = requestAnimationFrame(() => closeRef.current?.focus());
    const antes = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const focaveis = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focaveis?.length) return;
      const primeiro = focaveis[0];
      const ultimo = focaveis[focaveis.length - 1];
      if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
      } else if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault();
        ultimo.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(quadro);
      document.removeEventListener('keydown', onKeyDown);
      document.documentElement.style.overflow = antes;
      ultimoFoco.current?.focus?.();
    };
  }, [open]);

  return (
    <>
      <div
        className={`${styles.overlay}${open ? ` ${styles.open}` : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        className={`${styles.drawer}${open ? ` ${styles.open}` : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={ROTULO_FILTRO}
      >
        <div className={styles.head}>
          <span className={styles.headTitle}>{ROTULO_FILTRO}</span>
          {activeCount > 0 && (
            <button
              type="button"
              className={styles.clear}
              onClick={onClearAll}
            >
              {ROTULO_LIMPAR} ({activeCount})
            </button>
          )}
          <button
            ref={closeRef}
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="Fechar filtros"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className={styles.body}>
          <fieldset className={styles.sortBlock}>
            <legend className={styles.blockLabel}>{ROTULO_ORDENAR}:</legend>
            <div className={styles.sortOptions}>
              {ORDENACOES.map(opt => (
                <label key={opt.value} className={styles.sortOption}>
                  <input
                    type="radio"
                    name="filter-sort"
                    className={styles.srOnly}
                    checked={sort === opt.value}
                    onChange={() => onSort(opt.value)}
                  />
                  <span className={styles.box} aria-hidden="true" />
                  <span className={styles.optionText}>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <span className={styles.blockLabel}>{ROTULO_FILTRAR}:</span>

          {facetas.map(faceta => {
            const aberto = !fechados[faceta.key];
            const painel = `filter-${faceta.key}`;
            const variante = ehTamanho(faceta)
              ? 'chips'
              : ehCor(faceta)
                ? 'color'
                : 'list';
            return (
              <div key={faceta.key} className={styles.group}>
                <button
                  type="button"
                  className={`${styles.groupHead}${aberto ? ` ${styles.groupOpen}` : ''}`}
                  aria-expanded={aberto}
                  aria-controls={painel}
                  onClick={() =>
                    setFechados(prev => ({ ...prev, [faceta.key]: aberto }))
                  }
                >
                  <span>{ehFaixa(faceta) ? ROTULO_PRECO || faceta.label : faceta.label}</span>
                  <svg
                    className={styles.chevron}
                    width="12"
                    height="8"
                    viewBox="0 0 12 8"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M1 1L6 7L11 1"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                {aberto && (
                  <div
                    id={painel}
                    className={styles.panel}
                    data-facet-style={variante}
                  >
                    {ehFaixa(faceta) ? (
                      <FaixaDePreco faceta={faceta} onCommit={onSetRange} />
                    ) : (
                      <ul className={styles.values}>
                        {(faceta.values ?? []).map(v => {
                          const cor =
                            variante === 'color'
                              ? amostraDe(mapaAmostras, v.label, v.value)
                              : null;
                          return (
                            <li key={v.value} className={styles.valueItem}>
                              <label className={styles.value}>
                                <input
                                  type="checkbox"
                                  className={styles.srOnly}
                                  checked={isSelected(faceta.key, v.value)}
                                  onChange={() =>
                                    onToggleFacet(faceta.key, v.value)
                                  }
                                />
                                {variante === 'list' && (
                                  <span
                                    className={styles.checkbox}
                                    aria-hidden="true"
                                  />
                                )}
                                {variante === 'color' && (
                                  <span
                                    className={styles.swatch}
                                    data-swatch={cor ? undefined : 'unknown'}
                                    style={
                                      cor ? { background: cor } : undefined
                                    }
                                    aria-hidden="true"
                                  />
                                )}
                                <span className={styles.valueText}>
                                  {v.label}
                                </span>
                                {variante === 'list' &&
                                  typeof v.quantity === 'number' && (
                                    <span className={styles.qty}>
                                      ({v.quantity})
                                    </span>
                                  )}
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

export default function CategoryMain() {
  // O título é o nome da categoria da loja; sem ele, o de exemplo.
  const titulo = useCategoriaDaLoja()?.name || TITULO;
  const { filterLabel: ROTULO_FILTRO, resultsLabel: ROTULO_CONTAGEM } =
    useConteudoDaSecao(MOCK);
  // Com produtos da loja, a grade mostra todos e a contagem é a deles.
  const daLoja = useProdutosDaLoja();
  const produtos = daLoja ? daLoja.map(deProduto06) : PRODUTOS;
  const totalCount = daLoja ? daLoja.length : TOTAL;
  // densidade do grid: `false` = 4 col no desktop / 2 no mobile (padrão da origem);
  // `true` = 3 / 1. Ver ColumnToggle acima.
  const [menosColunas, setMenosColunas] = useState(false);

  /* estado de busca do MainCategory06 (lá é o useSearch; aqui, local): ordenação,
     facets marcados ({key, value}) e a faixa de preço, que conta como um facet */
  const [filtroAberto, setFiltroAberto] = useState(false);
  useAbrirNoCanvas('filtros', setFiltroAberto);
  const [ordem, setOrdem] = useState('orders_desc');
  const [marcados, setMarcados] = useState<{ key: string; value: string }[]>(
    []
  );
  const [preco, setPreco] = useState<{ min: number; max: number } | null>(null);
  const ativos = marcados.length + (preco ? 1 : 0);
  const marcado = (key: string, value: string) =>
    marcados.some(f => f.key === key && f.value === value);
  const alternar = (key: string, value: string) =>
    setMarcados(prev =>
      prev.some(f => f.key === key && f.value === value)
        ? prev.filter(f => !(f.key === key && f.value === value))
        : [...prev, { key, value }]
    );
  const limpar = () => {
    setMarcados([]);
    setPreco(null);
  };


  /* a contagem mora na trilha (countInBreadcrumb), como na origem */
  const contagem = (extra?: string) => (
    <span className={`${styles.count}${extra ? ` ${extra}` : ''}`} data-role="plp-count">
      {totalCount} {ROTULO_CONTAGEM}
    </span>
  );

  return (
    <>
    {/* wrapper só do catálogo: carrega o container-type das @container */}
    <div className={styles.plp06Wrap}>
      <div className={`${styles.productGallery06} ${styles.plp06Root}`}>
        <nav className={styles.breadcrumb06} aria-label="Trilha de navegação" data-role="breadcrumb">
          <div className={styles.breadcrumb06Inner}>
            <a className={styles.crumbHome} href="/">Home</a>
            {TRILHA.map((c, i) => {
              const ultimo = i === TRILHA.length - 1;
              return (
                <span key={i} className={styles.crumbSeg}>
                  <span className={styles.crumbSep} aria-hidden="true">
                    <svg width="8" height="8" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  {ultimo ? (
                    <span className={`${styles.crumbLink} ${styles.crumbTerm}`} aria-current="page">{c.name}</span>
                  ) : (
                    <a className={styles.crumbLink} href={c.item}>{c.name}</a>
                  )}
                </span>
              );
            })}
          </div>
          {contagem(styles.countInTrail)}
        </nav>

        <section className={styles.categoryTitle06} data-fs-category-title>
          <h1 className={styles.title} data-role="plp-title">{titulo}</h1>
          {contagem(styles.countInTitle)}
        </section>

        <section
          data-fs-product-listing
          data-testid="product-gallery"
          data-cols-06={menosColunas ? 'less' : 'default'}
        >
          <div data-fs-product-listing-content-grid data-fs-content="product-gallery">
            <div data-fs-product-listing-sort data-role="toolbar">
              <ColumnToggle menos={menosColunas} onChange={setMenosColunas} />
              <button
                type="button"
                data-fs-button
                data-testid="open-filter-button"
                data-role="filter-btn"
                onClick={() => setFiltroAberto(true)}
                aria-haspopup="dialog"
              >
                <span data-fs-button-wrapper>
                  {ROTULO_FILTRO}{ativos > 0 ? ` (${ativos})` : ''}
                </span>
              </button>
            </div>

            <div data-fs-product-listing-results>
              <ul data-fs-product-grid data-role="grid">
                {produtos.map((p, i) => (
                  <li key={p.id} data-fs-product-grid-item data-role="grid-item">
                    <CardDaLoja familia="Spot06" produto={daLoja?.[i]}>
                      <ProductCard06 p={p} index={i} />
                    </CardDaLoja>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>

    {/* Fora da .plp06Wrap: o container-type dela é containment de layout, e um
        `position: fixed` lá dentro mediria pela seção, não pela janela. */}
    <FilterDrawer
      open={filtroAberto}
      onClose={() => setFiltroAberto(false)}
      sort={ordem}
      onSort={setOrdem}
      isSelected={marcado}
      onToggleFacet={alternar}
      onSetRange={(_key, min, max) => setPreco({ min, max })}
      activeCount={ativos}
      onClearAll={limpar}
      precoSel={preco}
    />
    </>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
CategoryMain.conteudoPadrao = MOCK;

/** A categoria de exemplo, para o painel partir do que a tela mostra (FichaDaCategoria). */
CategoryMain.categoriaPadrao = categoriaDoExemplo({ nome: TITULO });
