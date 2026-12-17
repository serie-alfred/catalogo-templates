'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';

import styles from './index.module.css';
import { FONTES_13 } from '@/components/templates/common/template_13/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useTemWishlist } from '@/hooks/useTemWishlist';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';
import { useFichaDoProduto } from '@/hooks/useFichaDoProduto';
import type { ProdutoNormal } from '@/utils/produtos';

/**
 * Espelha `organisms/ProductDetails13` do faststore.starter (família 13, Noturno; desenho
 * `ProductInfo13` / `-mobile`). Mesmo markup, mesmas classes, mesmos `data-role` e as mesmas vars
 * de Nível 1; o CSS é derivado do SCSS de lá. Conteúdo = o `mock.ts` de lá, já resolvido como o
 * starter resolve: as 6 fotos de uma cor só (os blocos em data URI do mock) com contador, setas e
 * miniaturas, o rótulo "Drop 07", a nota 4,8 com 312 avaliações, "Cód. [0000004]" (o SKU do 41),
 * 6x sem juros (sem Pix: o plano do mock não tem a entrada Pix), as 3 cores por miniatura
 * (Preto/Lima ativa), o Tamanho (BR) em grade com o 38 e o 44 riscados e o 41 escolhido, a
 * "Tabela de medidas" (a especificação do produto, com o diálogo), "Seu número esgotou? Me avise
 * quando chegar" (abre o formulário), "Adicionar à bag" + o coração, o frete por CEP (as opções
 * de exemplo depois do "Calcular") e as abas Detalhes · Entrega · Trocas (Detalhes vem da
 * especificação do produto). Mobile: a barra de compra presa ao rodapé.
 *
 * Sem trilha: a da página de produto é a da breadcrumb comum (Breadcrumb13), que as três
 * plataformas já põem na PDP. Decisão do usuário em 04/11/2026, para não duplicar.
 *
 * Sai: `usePDP`, `useBuyButton` ("Adicionar à bag" não faz nada), `useWishList` (o coração só
 * alterna no estado local), a nota do Reviews and Ratings, a simulação de frete, a mutation do
 * "Avise-me" (o envio dá sucesso local, como no palco de lá) e o analytics. As cores, que lá
 * levam ao slug do SKU, aqui apontam para `#`.
 *
 * Os rótulos e as abas são do CMS e vêm do `useConteudoDaSecao`; o produto é o de exemplo até o
 * produto em destaque da loja existir (fase de produtos). A aba com `specName` lê o texto da
 * especificação do produto de exemplo, como o starter lê a do produto real. O tipo não traz
 * `showQuantity`: o desenho não tem seletor de quantidade e a réplica não o desenha (o
 * 1-conteudo o lista como não desenhado).
 */

const BRL = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = (n: number) => `R$ ${BRL.format(n)}`;
const two = (n: number) => String(n).padStart(2, '0');

/** O mesmo `formatShippingPrice` do `utils/shipping` do starter (centavos). */
const shipPrice = (cents: number) =>
  cents > 0 ? (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Grátis';
/** O mesmo `formatShippingEstimate` do `utils/shipping` do starter ("7bd" → "Até 7 dias úteis"). */
const shipEta = (estimate: string) => {
  const m = /^(\d+)\s*(bd|d|h|m)$/i.exec(estimate.trim());
  if (!m) return '';
  const UN: Record<string, [string, string]> = {
    bd: ['dia útil', 'dias úteis'],
    d: ['dia', 'dias'],
    h: ['hora', 'horas'],
    m: ['minuto', 'minutos'],
  };
  const n = Number(m[1]);
  const [s, p] = UN[m[2].toLowerCase()];
  return n === 0 ? 'Hoje' : `Até ${n} ${n === 1 ? s : p}`;
};
/** O mesmo `formatPostalCode` do starter: "01310100" → "01310-100". */
const formatPostalCode = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};

const block = (hex: string, w: number, h = w) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${hex}"/></svg>`
  )}`;

/* ── rótulos e abas (o mock.ts de lá; o CS muda pelo useConteudoDaSecao) ── */

/** O conteúdo da seção: os campos do `section.schema` do ProductInfo13. */
interface ProductInfo13Conteudo {
  installmentNoInterestLabel?: string;
  installmentInterestLabel?: string;
  badge?: string;
  codeLabel?: string;
  ratingCountLabel?: string;
  sizeGuideLabel?: string;
  soldOutText?: string;
  notifyLabel?: string;
  notifyNamePlaceholder?: string;
  notifyEmailPlaceholder?: string;
  notifySubmitLabel?: string;
  notifySuccess?: string;
  buyLabel?: string;
  mobileBuyLabel?: string;
  mobileSelectedLabel?: string;
  soldOutButtonLabel?: string;
  favoriteLabel?: string;
  shippingLabel?: string;
  cepPlaceholder?: string;
  cepButtonLabel?: string;
  /** Com `specName`, o texto vem da especificação do produto; sem ela, do `text`. */
  accordions: { title?: string; text?: string; specName?: string }[];
}

const MOCK: ProductInfo13Conteudo = {
  installmentNoInterestLabel: 'sem juros',
  installmentInterestLabel: 'com juros',
  badge: 'Drop 07',
  codeLabel: 'Cód.',
  ratingCountLabel: 'avaliações',
  sizeGuideLabel: 'Tabela de medidas',
  soldOutText: 'Seu número esgotou?',
  notifyLabel: 'Me avise quando chegar',
  notifyNamePlaceholder: 'Seu nome',
  notifyEmailPlaceholder: 'Seu e-mail',
  notifySubmitLabel: 'Avisar',
  notifySuccess: 'Pronto! Avisamos por e-mail quando o seu número voltar.',
  buyLabel: 'Adicionar',
  mobileBuyLabel: 'Adicionar',
  mobileSelectedLabel: 'Tam.',
  soldOutButtonLabel: 'Me avise quando chegar',
  favoriteLabel: 'Salvar nos favoritos',
  shippingLabel: 'Calcular frete',
  cepPlaceholder: '00000-000',
  cepButtonLabel: 'Calcular',
  accordions: [
    { title: 'Detalhes', specName: 'Detalhes' },
    { title: 'Entrega', text: 'Enviamos para todo o Brasil. O prazo e o valor aparecem no cálculo de frete acima.' },
    { title: 'Trocas', text: 'A primeira troca é grátis em até 30 dias depois do recebimento.' },
  ],
};

/* ── produto de exemplo (o mock.ts de lá, já resolvido) ── */
const PRODUCT_NAME = 'Tênis Runner V2 Preto/Lima';
const PRICE = 699.9;
const LIST_PRICE = 699.9;
const BEST = { installmentNumber: 6, installmentValue: 116.65, installmentInterest: 0 };
const RATING = { average: 4.8, totalCount: 312 };
const IMAGES = ['#1E1E1E', '#262626', '#2B2B2B', '#222222', '#303030', '#1A1A1A'].map((hex, i) => ({
  url: block(hex, 800) + `#${i}`,
  alternateName: `Tênis Runner V2 Preto/Lima — foto ${i + 1}`,
}));
const COLOR_NAME = 'Cor';
const COLORS = [
  { value: 'Preto/Lima', src: block('#1E1E1E', 56, 70), active: true },
  { value: 'Branco/Cinza', src: block('#3A3A36', 56, 70), active: false },
  { value: 'Oliva', src: block('#2E3020', 56, 70), active: false },
];
const AXIS_NAME = 'Tamanho (BR)';
const SIZES = ['37', '38', '39', '40', '41', '42', '43', '44'];
/** Tamanhos sem estoque no mock de lá (o palco "Esgotado" de lá liga todos). */
const ESGOTADOS = ['38', '44'];
const AXIS = SIZES.map((value, i) => ({ value, available: !ESGOTADOS.includes(value), sku: `[000000${i}]` }));
const AXIS_FROM_URL = '41';
// Guia de medidas de exemplo: a mesma tabela desenhada do mock.ts de lá.
const GUIDE_URL = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="#F4F4F0"/><rect width="1200" height="89" fill="#C8FF2E"/><rect y="88" width="1200" height="2" fill="#D6D6D2"/><rect y="177" width="1200" height="2" fill="#D6D6D2"/><rect y="266" width="1200" height="2" fill="#D6D6D2"/><rect y="355" width="1200" height="2" fill="#D6D6D2"/><rect y="443" width="1200" height="2" fill="#D6D6D2"/><rect y="532" width="1200" height="2" fill="#D6D6D2"/><rect y="621" width="1200" height="2" fill="#D6D6D2"/><rect y="710" width="1200" height="2" fill="#D6D6D2"/><g font-family="sans-serif" font-size="30" fill="#0D0D0D" text-anchor="middle"><text x="200" y="55" font-weight="700">Tamanho (BR)</text><text x="600" y="55" font-weight="700">Pé (cm)</text><text x="1000" y="55" font-weight="700">EUA</text><text x="200" y="144">37</text><text x="600" y="144">24,0</text><text x="1000" y="144">5,5</text><text x="200" y="233">38</text><text x="600" y="233">24,7</text><text x="1000" y="233">6</text><text x="200" y="322">39</text><text x="600" y="322">25,3</text><text x="1000" y="322">7</text><text x="200" y="410">40</text><text x="600" y="410">26,0</text><text x="1000" y="410">7,5</text><text x="200" y="499">41</text><text x="600" y="499">26,7</text><text x="1000" y="499">8,5</text><text x="200" y="588">42</text><text x="600" y="588">27,3</text><text x="1000" y="588">9</text><text x="200" y="677">43</text><text x="600" y="677">28,0</text><text x="1000" y="677">10</text><text x="200" y="766">44</text><text x="600" y="766">28,7</text><text x="1000" y="766">10,5</text></g></svg>'
)}`;
/** As especificações do produto de exemplo que uma aba pode nomear (`specName`). */
const PROPRIEDADES = [
  {
    name: 'Detalhes',
    values: [
      'Cabedal em mesh técnico com detalhes refletivos',
      'Entressola de espuma de alta resposta',
      'Solado de borracha com tração em piso molhado',
    ],
  },
];

/** Como o starter compara nomes: sem acento, sem caixa, sem espaço nas pontas. */
const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();

/** Abas: o texto do CMS, ou o da especificação do produto nomeada nele (uma linha por item). */
function abasDe(accordions: ProductInfo13Conteudo['accordions'], props: typeof PROPRIEDADES, doLoja: boolean) {
  return accordions
    .map(a => {
      const spec = a.specName ? props.find(p => norm(p.name) === norm(a.specName ?? '')) : undefined;
      // Produto da loja sem a especificação nomeada: a aba mostra a ficha toda (nome: valor).
      const doProduto = spec
        ? spec.values
        : doLoja && a.specName
          ? props.map(p => `${p.name}: ${p.values.join(', ')}`)
          : [];
      const text = doProduto.filter(Boolean).join('\n').trim() || String(a.text ?? '').trim();
      return {
        title: String(a.title ?? '').trim(),
        lines: text
          .split(/\r?\n/)
          .map(l => l.replace(/^\s*[-•]\s*/, '').trim())
          .filter(Boolean),
      };
    })
    .filter(a => a.title && a.lines.length);
}
/* ── o que a PDP desenha: o produto de exemplo ou o 1º da loja ── */
type OpcaoDaPdp = { label: string; src: string; available: boolean; sku?: string };
type VariacaoDaPdp = {
  /** '' = o rótulo do desenho ("Cor", "Tamanho (BR)"). */
  name: string;
  tipo: 'texto' | 'cor' | 'imagem';
  options: OpcaoDaPdp[];
  /** A opção que nasce escolhida. */
  inicial: number;
};
type VistaDaPdp = {
  doLoja: boolean;
  name: string;
  /** O selo da cabeça; '' = sem selo (o do exemplo é o do CMS). */
  badge: string | null;
  price: number;
  listPrice: number;
  best: { installmentNumber: number; installmentValue: number; installmentInterest: number } | null;
  rating: { average: number; totalCount: number } | null;
  inStock: boolean;
  images: { url: string; alternateName: string }[];
  props: typeof PROPRIEDADES;
  variacoes: VariacaoDaPdp[];
};

const EXEMPLO: VistaDaPdp = {
  doLoja: false,
  name: PRODUCT_NAME,
  badge: null,
  price: PRICE,
  listPrice: LIST_PRICE,
  best: BEST,
  rating: RATING,
  inStock: true,
  images: IMAGES,
  props: PROPRIEDADES,
  variacoes: [
    {
      name: COLOR_NAME,
      tipo: 'cor',
      options: COLORS.map(c => ({ label: c.value, src: c.src, available: true })),
      inicial: Math.max(0, COLORS.findIndex(c => c.active)),
    },
    {
      name: AXIS_NAME,
      tipo: 'texto',
      options: AXIS.map(o => ({ label: o.value, src: '', available: o.available, sku: o.sku })),
      inicial: Math.max(
        0,
        AXIS.findIndex(o => o.value === AXIS_FROM_URL && o.available) >= 0
          ? AXIS.findIndex(o => o.value === AXIS_FROM_URL)
          : AXIS.findIndex(o => o.available)
      ),
    },
  ],
};

/** Hex aceito no quadro da cor (vai para dentro de um SVG); fora disso, cinza. */
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

function daLoja(p: ProdutoNormal): VistaDaPdp {
  const fotos = p.images.length ? p.images : [block('#1E1E1E', 800)];
  return {
    doLoja: true,
    name: p.name,
    badge: p.badge,
    price: p.price,
    listPrice: p.listPrice,
    best: p.installments
      ? { installmentNumber: p.installments, installmentValue: p.installmentValue, installmentInterest: 0 }
      : null,
    rating: null,
    inStock: p.inStock,
    images: fotos.map((url, i) => ({ url, alternateName: `${p.name} — foto ${i + 1}` })),
    props: p.specs.map(s => ({ name: s.name, values: [s.value] })),
    variacoes: p.variants.map(v => ({
      name: v.name,
      tipo: v.tipo,
      options: v.options.map((o, i) => ({
        label: o.label || `Opção ${i + 1}`,
        src:
          v.tipo === 'imagem'
            ? o.swatchImage || block('#3A3A36', 56, 70)
            : v.tipo === 'cor'
              ? block(HEX.test(o.color) ? o.color : '#3A3A36', 56, 70)
              : '',
        available: o.available,
      })),
      inicial: Math.max(0, v.options.findIndex(o => o.available)),
    })),
  };
}

const SHIPPING = [
  { id: 'normal', friendlyName: 'Normal', price: 1990, estimate: '7bd' },
  { id: 'expressa', friendlyName: 'Expressa', price: 3490, estimate: '2bd' },
  { id: 'retirada', friendlyName: 'Retirar na loja · [Loja Centro]', price: 0, estimate: '' },
];

const svg = (size: number, body: React.ReactNode, extra: Record<string, unknown> = {}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...extra}>
    {body}
  </svg>
);
const HEART = 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z';
const STAR = 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z';
const BAG = (
  <>
    <path d="M5 8h14l-1 12H6L5 8z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </>
);
const RULER = (
  <>
    <path d="M3 15 15 3l6 6L9 21z" />
    <path d="m7 11 2 2M10 8l2 2M13 5l2 2" />
  </>
);
const BELL = (
  <>
    <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" />
    <path d="M10 20a2 2 0 0 0 4 0" />
  </>
);
const MINUS = <path d="M5 12h14" />;
const PLUS = <path d="M12 5v14M5 12h14" />;

/** Cinco estrelas (as que passam da nota ficam apagadas). */
const Stars = ({ avg }: { avg: number }) => (
  <span className={styles.stars} aria-hidden="true">
    {[0, 1, 2, 3, 4].map(i => (
      <svg key={i} viewBox="0 0 24 24" fill="currentColor" opacity={avg >= i + 0.5 ? 1 : 0.28}>
        <path d={STAR} />
      </svg>
    ))}
  </span>
);

export default function ProductInfo13() {
  const { accordions, ...L } = useConteudoDaSecao(MOCK);
  const uid = useId();

  /** A opção escolhida de cada variação (índice), quando o cliente clicou. */
  const [escolhas, setEscolhas] = useState<Record<number, number>>({});
  const [slide, setSlide] = useState(0);
  const [openAcc, setOpenAcc] = useState(0);
  const [guideOpen, setGuideOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [notifyTarget, setNotifyTarget] = useState<string | null>(null);
  const [notifyName, setNotifyName] = useState('');
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifyOk, setNotifyOk] = useState(false);
  const [cep, setCep] = useState('');
  const [cepSent, setCepSent] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const temWishlist = useTemWishlist();
  const railRef = useRef<HTMLDivElement>(null);
  const notifyRef = useRef<HTMLFormElement>(null);
  const guideCloseRef = useRef<HTMLButtonElement>(null);
  const guideTriggerRef = useRef<HTMLButtonElement>(null);

  const daLojaLista = useProdutosDaLoja();
  const ficha = useFichaDoProduto(daLojaLista?.[0]);
  // Ficha: o produto da loja → o que o CS escreveu na seção → o exemplo.
  const vista = useMemo(() => {
    const base = daLojaLista ? daLoja(daLojaLista[0]) : EXEMPLO;
    return {
      ...base,
      ...(ficha.specs ? { props: ficha.specs.map(s => ({ name: s.name, values: [s.value] })) } : {}),
    };
  }, [daLojaLista, ficha]);
  // Outro produto: as escolhas e o slide do anterior não valem mais.
  useEffect(() => {
    setEscolhas({});
    setSlide(0);
    setNotifyTarget(null);
  }, [vista]);
  const abas = abasDe(accordions, vista.props, vista.doLoja);
  const IMAGES_V = vista.images;

  /* ── variações: cada uma é um bloco; a 1ª de texto é o eixo (estoque, SKU, avise-me) ── */
  const selIdx = (vi: number) => escolhas[vi] ?? vista.variacoes[vi]?.inicial ?? 0;
  const escolher = (vi: number, oi: number) => setEscolhas(e => ({ ...e, [vi]: oi }));
  const eixoVi = vista.variacoes.findIndex(v => v.tipo === 'texto');
  const eixo = eixoVi >= 0 ? vista.variacoes[eixoVi] : null;
  const AXIS_NAME_V = eixo?.name || AXIS_NAME;
  const AXIS_V = (eixo?.options ?? []).map(o => ({ value: o.label, available: o.available, sku: o.sku }));
  const selected = eixo ? AXIS_V[selIdx(eixoVi)] : undefined;
  const activeAxis = selected?.value ?? null;
  const soldOutOptions = AXIS_V.filter(o => !o.available);
  // As demais variações: a opção escolhida de cada uma precisa ter estoque.
  const outrasOk = vista.variacoes.every((v, vi) => vi === eixoVi || v.options[selIdx(vi)]?.available !== false);
  const inStock = vista.inStock && (eixo ? !!selected?.available : true) && outrasOk;
  const best = inStock ? vista.best : null;
  const sku = selected?.sku ?? '';
  const price = vista.price;
  const listPrice = vista.listPrice;
  const rating = vista.rating;

  const notifyFor = notifyTarget ?? (inStock ? soldOutOptions[0]?.value : activeAxis) ?? null;
  const openNotify = (value?: string | null, focus = false) => {
    setNotifyTarget(value ?? null);
    setNotifyOpen(true);
    setNotifyOk(false);
    if (focus) {
      window.setTimeout(() => {
        const el = notifyRef.current;
        el?.scrollIntoView({ block: 'center' });
        el?.querySelector('input')?.focus();
      }, 0);
    }
  };
  const onNotify = (e: React.FormEvent) => {
    e.preventDefault();
    setNotifyOk(true);
  };
  const onCep = (e: React.FormEvent) => {
    e.preventDefault();
    setCepSent(true);
  };

  /* ── guia de medidas: Esc fecha, foco volta ao gatilho, trava a rolagem ── */
  useEffect(() => {
    if (!guideOpen) return;
    guideCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGuideOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const trigger = guideTriggerRef.current;
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = prev;
      trigger?.focus();
    };
  }, [guideOpen]);

  const onRailScroll = () => {
    const el = railRef.current;
    if (el && el.clientWidth) setSlide(Math.round(el.scrollLeft / el.clientWidth));
  };
  const goTo = (i: number) => {
    const el = railRef.current;
    const n = Math.max(0, Math.min(IMAGES_V.length - 1, i));
    setSlide(n);
    if (el) el.scrollTo({ left: n * el.clientWidth, behavior: 'auto' });
  };
  // Desktop: abas (uma sempre aberta). Mobile: acordeões (abre e fecha). Lá a régua é a janela;
  // aqui é a largura da própria seção (o canvas é um iframe com a largura do aparelho).
  const toggleAcc = (i: number) => {
    const mobile = (railRef.current?.closest(`.${styles.productDetails13Box}`)?.clientWidth ?? window.innerWidth) <= 960;
    setOpenAcc(o => (mobile && o === i ? -1 : i));
  };
  const showNotify = notifyOpen || !inStock;

  const buyButton = (extra: string, label?: string, mobile = false) =>
    inStock ? (
      <button type="button" className={`${styles.buy}${extra ? ` ${extra}` : ''}`} data-role="pdp-buy">
        {!mobile && svg(20, BAG, { strokeWidth: 2 })}
        <span>{label || L.buyLabel}</span>
      </button>
    ) : (
      <button
        type="button"
        className={`${styles.buy}${extra ? ` ${extra}` : ''}`}
        onClick={() => openNotify(activeAxis, mobile)}
        aria-expanded={showNotify}
        aria-controls={`${uid}-notify`}
        data-role="pdp-buy"
      >
        {!mobile && svg(20, BELL, { strokeWidth: 2 })}
        <span>{L.soldOutButtonLabel || L.notifyLabel}</span>
      </button>
    );

  const favButton = (extra: string) =>
    !temWishlist ? null : (
    <button
      type="button"
      className={`${styles.fav} ${extra}${isFav ? ` ${styles.favOn}` : ''}`}
      onClick={() => setIsFav(v => !v)}
      aria-pressed={isFav}
      aria-label={L.favoriteLabel}
      data-role="pdp-favorite"
    >
      {svg(22, <path d={HEART} />, isFav ? { fill: 'currentColor' } : {})}
    </button>
  );

  return (
    <div className={styles.productDetails13Box}>
      <section className={styles.productDetails13} aria-label={vista.name} data-role="pdp-root">
        <link rel="stylesheet" href={FONTES_13} />
        <div className={styles.inner}>
          <div className={styles.main}>
            {/* ── galeria (sem zoom, sem vídeo) ── */}
            <div className={styles.gallery} data-role="pdp-gallery">
              <div className={styles.stage}>
                <div ref={railRef} className={styles.rail} onScroll={onRailScroll}>
                  {IMAGES_V.map((img, i) => (
                    <div key={i} className={styles.photo}>
                      <img
                        src={img.url}
                        alt={img.alternateName}
                        width={800}
                        height={800}
                        loading={i === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                      />
                    </div>
                  ))}
                </div>
                <span className={styles.counter} aria-hidden="true" data-role="pdp-counter">
                  {two(slide + 1)}
                  <span>/{two(IMAGES_V.length)}</span>
                </span>
                {favButton(styles.favPhoto)}
                <div className={styles.arrows}>
                  <button type="button" className={styles.arrowPrev} onClick={() => goTo(slide - 1)} disabled={slide <= 0} aria-label="Imagem anterior">
                    {svg(20, <path d="m15 6-6 6 6 6" />)}
                  </button>
                  <button
                    type="button"
                    className={styles.arrowNext}
                    onClick={() => goTo(slide + 1)}
                    disabled={slide >= IMAGES_V.length - 1}
                    aria-label="Próxima imagem"
                  >
                    {svg(20, <path d="m9 6 6 6-6 6" />, { strokeWidth: 2 })}
                  </button>
                </div>
                <div className={styles.segments} aria-hidden="true">
                  {IMAGES_V.map((img, i) => (
                    <span key={i} className={i === slide ? styles.segmentOn : undefined} />
                  ))}
                </div>
              </div>
              <div className={styles.thumbs} role="group" aria-label="Imagens do produto">
                {IMAGES_V.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`${styles.thumb}${i === slide ? ` ${styles.thumbOn}` : ''}`}
                    onClick={() => goTo(i)}
                    aria-label={`Imagem ${i + 1}`}
                    aria-current={i === slide ? 'true' : undefined}
                    data-role="pdp-thumb"
                  >
                    <img src={img.url} alt="" width={120} height={120} loading="lazy" decoding="async" />
                  </button>
                ))}
              </div>
            </div>

            {/* ── coluna de compra ── */}
            <div className={styles.info}>
              <div className={styles.head}>
                {(vista.badge ?? L.badge) && (
                  <span className={styles.badge} data-role="pdp-badge">
                    {vista.badge ?? L.badge}
                  </span>
                )}
                <h1 className={styles.title} data-role="pdp-title">
                  {vista.name}
                </h1>
                <div className={styles.meta}>
                  {rating && (
                    <a className={styles.rating} href="#avaliacoes" data-role="pdp-rating">
                      <Stars avg={rating.average} />
                      <span className={styles.srOnly}>Nota {rating.average.toFixed(1).replace('.', ',')} de 5, </span>
                      <span className={styles.ratingCount}>
                        {rating.totalCount.toLocaleString('pt-BR')} {L.ratingCountLabel}
                      </span>
                    </a>
                  )}
                  {sku && (
                    <span className={styles.code} data-role="pdp-code">
                      {L.codeLabel ? `${L.codeLabel} ` : ''}
                      {sku}
                    </span>
                  )}
                </div>
              </div>

              <div className={styles.prices} data-role="pdp-prices">
                {listPrice > price && (
                  <span className={styles.listPrice} data-role="pdp-list-price">
                    <span className={styles.srOnly}>De </span>
                    {money(listPrice)}
                  </span>
                )}
                <span className={styles.price} data-role="pdp-price">
                  {money(price)}
                </span>
                {best && best.installmentNumber > 1 && (
                  <span className={styles.installment} data-role="pdp-installment">
                    {best.installmentNumber}x de {money(best.installmentValue)}{' '}
                    {best.installmentInterest === 0 ? L.installmentNoInterestLabel : L.installmentInterestLabel}
                  </span>
                )}
              </div>

              {vista.variacoes.map((v, vi) => {
                const atual = v.options[selIdx(vi)];
                if (v.tipo !== 'texto')
                  return (
              <div key={vi} className={styles.group} data-role="pdp-colors" data-variacao={v.tipo}>
                <p className={styles.legend}>
                  <span>
                    <span id={`${uid}-var${vi}`}>{v.name || COLOR_NAME}: </span>
                    <span className={styles.legendValue}>{atual?.label}</span>
                  </span>
                </p>
                <div className={styles.swatches} role="group" aria-labelledby={`${uid}-var${vi}`}>
                  {v.options.map((c, oi) => (
                    <a
                      key={oi}
                      className={`${styles.swatch}${c === atual ? ` ${styles.swatchOn}` : ''}`}
                      href={c === atual ? undefined : '#'}
                      onClick={e => {
                        e.preventDefault();
                        escolher(vi, oi);
                      }}
                      aria-current={c === atual ? 'true' : undefined}
                      aria-label={c.label}
                      title={c.label}
                      data-role="pdp-swatch"
                    >
                      <img src={c.src} alt="" width={56} height={70} loading="lazy" decoding="async" />
                    </a>
                  ))}
                </div>
              </div>
                  );
                const principal = vi === eixoVi;
                return (
              <div key={vi} className={styles.group} data-role="pdp-axis" data-variacao="texto">
                <div className={styles.legendRow}>
                  <p className={styles.legend} id={`${uid}-axis${vi}`}>
                    {v.name || AXIS_NAME}
                  </p>
                  {principal && !vista.doLoja && (
                    <button
                      ref={guideTriggerRef}
                      type="button"
                      className={styles.guide}
                      onClick={() => setGuideOpen(true)}
                      aria-haspopup="dialog"
                      data-role="pdp-size-guide"
                    >
                      {svg(18, RULER)}
                      <span>{L.sizeGuideLabel}</span>
                    </button>
                  )}
                </div>
                <div className={styles.sizes} role="group" aria-labelledby={`${uid}-axis${vi}`}>
                  {v.options.map((o, oi) =>
                    o.available ? (
                      <button
                        key={oi}
                        type="button"
                        className={`${styles.size}${o === atual ? ` ${styles.sizeOn}` : ''}`}
                        aria-pressed={o === atual}
                        onClick={() => {
                          escolher(vi, oi);
                          setNotifyOpen(false);
                        }}
                        data-role="pdp-axis-option"
                      >
                        {o.label}
                      </button>
                    ) : (
                      <button
                        key={oi}
                        type="button"
                        className={`${styles.size} ${styles.sizeOut}${o === atual ? ` ${styles.sizeOn}` : ''}`}
                        aria-label={`${o.label}, esgotado`}
                        disabled
                        data-role="pdp-axis-out"
                      >
                        {o.label}
                      </button>
                    )
                  )}
                </div>
                {principal && soldOutOptions.length > 0 && inStock && (
                  <p className={styles.soldNote} data-role="pdp-sold-out-note">
                    {svg(18, BELL)}
                    {/* Texto num <span> comum (não flex): o espaço antes do link não some. */}
                    <span>
                      {L.soldOutText}{' '}
                      <button
                        type="button"
                        className={styles.notifyLink}
                        onClick={() => openNotify(soldOutOptions.length === 1 ? soldOutOptions[0].value : null)}
                        aria-expanded={notifyOpen}
                        aria-controls={`${uid}-notify`}
                        data-role="pdp-notify-link"
                      >
                        {L.notifyLabel}
                      </button>
                    </span>
                  </p>
                )}
              </div>
                );
              })}

              {/* ── compra + coração (desktop) ── */}
              <div className={styles.buyRow} data-role="pdp-buy-row">
                {buyButton('')}
                {favButton(styles.favSide)}
              </div>

              {showNotify && (
                <form id={`${uid}-notify`} ref={notifyRef} className={styles.notify} onSubmit={onNotify} data-role="pdp-notify">
                  {notifyOk ? (
                    <p className={styles.notifyOk} role="status">
                      {L.notifySuccess}
                    </p>
                  ) : (
                    <>
                      <p className={styles.notifyTitle}>
                        {L.notifyLabel}
                        {notifyFor ? ` · ${notifyFor}` : ''}
                      </p>
                      {inStock && soldOutOptions.length > 1 && (
                        <div className={styles.notifyOptions} role="group" aria-label={AXIS_NAME_V}>
                          {soldOutOptions.map(s => (
                            <button
                              key={s.value}
                              type="button"
                              className={`${styles.size}${s.value === notifyFor ? ` ${styles.sizeOn}` : ''}`}
                              aria-pressed={s.value === notifyFor}
                              onClick={() => setNotifyTarget(s.value)}
                            >
                              {s.value}
                            </button>
                          ))}
                        </div>
                      )}
                      <div className={styles.notifyFields}>
                        <label className={styles.field}>
                          <span className={styles.srOnly}>{L.notifyNamePlaceholder}</span>
                          <input
                            className={styles.input}
                            type="text"
                            autoComplete="name"
                            required
                            placeholder={L.notifyNamePlaceholder}
                            value={notifyName}
                            onChange={e => setNotifyName(e.target.value)}
                          />
                        </label>
                        <label className={styles.field}>
                          <span className={styles.srOnly}>{L.notifyEmailPlaceholder}</span>
                          <input
                            className={styles.input}
                            type="email"
                            autoComplete="email"
                            required
                            placeholder={L.notifyEmailPlaceholder}
                            value={notifyEmail}
                            onChange={e => setNotifyEmail(e.target.value)}
                          />
                        </label>
                        <button type="submit" className={styles.notifySubmit}>
                          {L.notifySubmitLabel}
                        </button>
                      </div>
                    </>
                  )}
                </form>
              )}

              <form className={styles.shipping} onSubmit={onCep} data-role="pdp-shipping">
                <label className={styles.legend} htmlFor={`${uid}-cep`}>
                  {L.shippingLabel}
                </label>
                <div className={styles.cepRow}>
                  <input
                    id={`${uid}-cep`}
                    className={styles.input}
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={9}
                    placeholder={L.cepPlaceholder}
                    value={cep}
                    onChange={e => setCep(formatPostalCode(e.target.value))}
                  />
                  <button type="submit" className={styles.cepButton}>
                    {L.cepButtonLabel}
                  </button>
                </div>
                {cepSent && (
                  <ul className={styles.shipList} aria-live="polite" data-role="pdp-shipping-options">
                    {SHIPPING.map(o => {
                      const eta = shipEta(o.estimate).toLowerCase();
                      return (
                        <li key={o.id} className={styles.shipRow}>
                          <span>
                            {o.friendlyName}
                            {eta ? ` · ${eta}` : ''}
                          </span>
                          <span className={o.price <= 0 ? styles.shipFree : undefined}>{shipPrice(o.price)}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </form>

              {abas.length > 0 && (
              <div className={styles.accordions} data-role="pdp-accordions">
                {abas.map((a, i) => {
                  const open = openAcc === i;
                  return (
                    <React.Fragment key={`${a.title}-${i}`}>
                      <button
                        type="button"
                        className={`${styles.accBtn}${open ? ` ${styles.accOn}` : ''}`}
                        aria-expanded={open}
                        aria-controls={`${uid}-acc-${i}`}
                        id={`${uid}-accb-${i}`}
                        onClick={() => toggleAcc(i)}
                        data-role="pdp-accordion"
                      >
                        <span>{a.title}</span>
                        {svg(18, open ? MINUS : PLUS, { strokeWidth: 2 })}
                      </button>
                      <div id={`${uid}-acc-${i}`} role="region" aria-labelledby={`${uid}-accb-${i}`} className={styles.accPanel} hidden={!open}>
                        {a.lines.length > 1 ? (
                          <ul>
                            {a.lines.map((l, k) => (
                              <li key={k}>{l}</li>
                            ))}
                          </ul>
                        ) : (
                          <p>{a.lines[0]}</p>
                        )}
                      </div>
                    </React.Fragment>
                  );
                })}
                <span className={styles.accRule} aria-hidden="true" />
              </div>
              )}
            </div>
          </div>
        </div>

        {/* ── barra de compra do mobile: o botão de compra do mobile (gruda no rodapé) ── */}
        <div className={styles.mobileBar} data-role="pdp-mobile-bar">
          {inStock && (
            <span className={styles.mobilePrice}>
              <strong className={styles.mobilePriceValue}>{money(price)}</strong>
              {L.mobileSelectedLabel && activeAxis && (
                <span className={styles.mobileSelected}>
                  {L.mobileSelectedLabel} {activeAxis}
                </span>
              )}
            </span>
          )}
          {buyButton(styles.buyMobile, L.mobileBuyLabel, true)}
        </div>

        {guideOpen && (
          <div className={styles.overlay} onClick={() => setGuideOpen(false)}>
            <div className={styles.dialog} role="dialog" aria-modal="true" aria-label={L.sizeGuideLabel} onClick={e => e.stopPropagation()}>
              <div className={styles.dialogHead}>
                <strong>{L.sizeGuideLabel}</strong>
                <button ref={guideCloseRef} type="button" className={styles.close} onClick={() => setGuideOpen(false)} aria-label="Fechar">
                  {svg(20, <path d="M6 6l12 12M18 6 6 18" />)}
                </button>
              </div>
              <img className={styles.guideImg} src={daLojaLista?.[0]?.sizeGuide || GUIDE_URL} alt={`${L.sizeGuideLabel || ''} — ${vista.name}`} />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ProductInfo13.conteudoPadrao = MOCK;
