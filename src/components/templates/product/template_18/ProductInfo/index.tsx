'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';

import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';
import type { ProdutoNormal } from '@/utils/produtos';

import styles from './index.module.css';

/**
 * Espelha `organisms/ProductDetails18` do faststore.starter (família 18, Esporte; desenho `.pdp`).
 * Mesmo markup, classes e `data-role`; o CSS é derivado do SCSS de lá.
 *
 * Galeria com miniaturas verticais, contador "1 / N", zoom (lightbox) e setas; buybox com nome,
 * avaliação, resumo, preço grande (o Pix) + parcelas + "Formas de pagamento", "Outras opções" de
 * cor em miniaturas, tamanhos (esgotado tracejado; sem escolher, a compra mostra o erro e a fileira
 * treme), COMPRAR AGORA, as três promessas, o CEP, o compartilhar, a gaveta "Guia de tamanhos" e a
 * barra fixa de compra que aparece quando o botão principal sai pelo topo.
 *
 * Lá tudo vem do produto da PDP (usePDP), do Reviews and Ratings e do orderForm; aqui é o produto
 * de exemplo do mock.ts de lá (fotos = recorte neutro em SVG inline, sem rede) ou o 1º produto da
 * loja (`useProdutosDaLoja`): cada variação vira o seletor do TIPO (cor/imagem → miniaturas; texto
 * cujo nome diz "tamanho" → a grade de tamanhos; outro texto → botões). Troca de cor e tamanho são
 * locais; compra, CEP e analytics não chamam nada. O guia de tamanhos abre a imagem `sizeGuide` do
 * produto da loja, ou a tabela do CMS.
 *
 * Divergência: o produto da loja não tem nota nem Pix (o cadastro não os tem).
 */

interface ProductInfo18Conteudo {
  showSummary?: boolean;
  ratingLabel?: string;
  pills?: { text?: string }[];
  pixLabel?: string;
  installmentPrefix?: string;
  installmentNoInterestLabel?: string;
  installmentInterestLabel?: string;
  paymentLabel?: string;
  paymentPixLabel?: string;
  paymentCardLabel?: string;
  colorLabel?: string;
  sizeLabel?: string;
  sizeGuideLabel?: string;
  sizeErrorLabel?: string;
  buyLabel?: string;
  soldOutButtonLabel?: string;
  promises?: { title?: string; text?: string }[];
  shippingLabel?: string;
  cepPlaceholder?: string;
  cepButtonLabel?: string;
  freeShippingLabel?: string;
  shareLabel?: string;
  sizeColumns?: string;
  sizeRows?: { size?: string; values?: string }[];
  sizeNote?: string;
  guideContactLabel?: string;
  guideContactUrl?: string;
}

const MOCK: ProductInfo18Conteudo = {
  showSummary: true,
  ratingLabel: 'avaliações',
  pills: [{ text: 'PRODUTO OFICIAL' }, { text: 'ENVIO IMEDIATO' }],
  pixLabel: 'no pix',
  installmentPrefix: 'em até',
  installmentNoInterestLabel: 'sem juros',
  installmentInterestLabel: 'com juros',
  paymentLabel: 'Formas de pagamento',
  paymentPixLabel: 'PIX',
  paymentCardLabel: 'Cartão',
  colorLabel: 'Outras opções',
  sizeLabel: 'Tamanho',
  sizeGuideLabel: 'Guia de tamanhos',
  sizeErrorLabel: 'Selecione um tamanho para continuar',
  buyLabel: 'COMPRAR AGORA',
  soldOutButtonLabel: 'ESGOTADO',
  promises: [
    {
      title: 'ENVIO IMEDIATO',
      text: 'Esta camisa oficial tem envio imediato. Em caso de compra aprovada até o meio-dia, ela é despachada no mesmo dia.',
    },
    {
      title: 'Frete grátis',
      text: 'Confira as condições de frete grátis da sua região no cálculo de frete e prazo.',
    },
    {
      title: 'Pague parcelado',
      text: 'Parcele no cartão e ganhe desconto pagando no PIX.',
    },
  ],
  shippingLabel: 'Frete e prazo',
  cepPlaceholder: 'Insira seu CEP',
  cepButtonLabel: 'CALCULAR',
  freeShippingLabel: 'Grátis',
  shareLabel: 'Compartilhe este produto',
  sizeColumns: 'ALTURA, LARGURA',
  sizeRows: [
    { size: 'P', values: '68 cm, 50 cm' },
    { size: 'M', values: '71 cm, 52 cm' },
    { size: 'G', values: '73 cm, 54 cm' },
    { size: 'GG', values: '75 cm, 56 cm' },
    { size: '3G', values: '84 cm, 62 cm' },
  ],
  sizeNote:
    '(As medidas são aproximadas, podendo sofrer pequenas variações. As medidas correspondem a apenas um lado da camisa)',
  guideContactLabel: 'Fale com a gente',
  guideContactUrl: 'https://wa.me/5500000000000',
};

// Fotos do desenho: sem arte no repo, um SVG com o recorte neutro (a camisa) por foto.
const foto = (hex: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800"><rect width="800" height="800" fill="#EEF2F6"/><path d="M270 150 400 190 530 150 660 250 590 360 540 330 540 650H260V330L210 360 140 250Z" fill="${hex}"/></svg>`
  )}`;
const amostra = (hex: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" fill="#EEF2F6"/><path d="M40 24 64 32 88 24 112 44 100 64 92 58V104H36V58L28 64 16 44Z" fill="${hex}"/></svg>`
  )}`;

type Opcao = {
  value: string;
  label: string;
  available: boolean;
  src?: string;
  color?: string;
};
type Eixo = {
  name: string;
  kind: 'color' | 'size' | 'other';
  options: Opcao[];
};
type Vista = {
  name: string;
  description: string;
  images: { url: string; alternateName?: string }[];
  price: number;
  listPrice: number;
  installments: { n: number; valor: number } | null;
  pix: number;
  rating: { average: number; totalCount: number } | null;
  eixos: Eixo[];
  sizeGuide: string;
  exemplo: boolean;
};

const NOME = 'Camisa de Vôlei Clube Planalto 2026/27';
const TAMANHOS = ['P', 'M', 'G', 'GG', '3G'];

/** O produto de exemplo (o `mock.ts` de lá): duas cores e cinco tamanhos (o 3G esgotado). */
const EXEMPLO: Vista = {
  name: `${NOME} Azul - Masculina`,
  description:
    'Vista a mesma camisa oficial dos atletas do time! A camisa combina tecnologia, conforto e estilo para você vibrar pelo seu time dentro e fora das quadras. Garanta já a sua! Envio para todo o Brasil.',
  images: [
    '#1A4FA3',
    '#163F82',
    '#2A62BC',
    '#0F2238',
    '#1A4FA3',
    '#163F82',
  ].map((hex, i) => ({
    url: foto(hex) + `#${i}`,
    alternateName: `${NOME} Azul - Masculina — imagem ${i + 1}`,
  })),
  price: 289.9,
  listPrice: 289.9,
  installments: { n: 6, valor: 48.32 },
  pix: 275.41,
  rating: { average: 4.7, totalCount: 877 },
  eixos: [
    {
      name: 'Cor',
      kind: 'color',
      options: [
        {
          value: 'Azul',
          label: 'Azul',
          available: true,
          src: amostra('#1A4FA3'),
        },
        {
          value: 'Branca',
          label: 'Branca',
          available: true,
          src: amostra('#FFFFFF'),
        },
      ],
    },
    {
      name: 'Tamanho',
      kind: 'size',
      options: TAMANHOS.map(t => ({
        value: t,
        label: t,
        available: t !== '3G',
      })),
    },
  ],
  sizeGuide: '',
  exemplo: true,
};

/** Um produto da LOJA no formato da PDP: cada variação vira o seletor do tipo dela. */
function daLoja(p: ProdutoNormal): Vista {
  return {
    name: p.name,
    description: p.description,
    images: (p.images.length ? p.images : [foto('#1A4FA3')]).map((url, i) => ({
      url,
      alternateName: `${p.name} — imagem ${i + 1}`,
    })),
    price: p.price,
    listPrice: p.listPrice,
    installments: p.installments
      ? { n: p.installments, valor: p.installmentValue }
      : null,
    pix: 0,
    rating: null,
    eixos: p.variants.map((v, i) => ({
      name: v.name || `Opção ${i + 1}`,
      kind:
        v.tipo === 'cor' || v.tipo === 'imagem'
          ? 'color'
          : /tamanho/i.test(v.name)
            ? 'size'
            : 'other',
      options: v.options.map((o, k) => ({
        value: o.label || `Opção ${k + 1}`,
        label: o.label || `Opção ${k + 1}`,
        available: o.available,
        src: o.swatchImage || undefined,
        color: o.color || undefined,
      })),
    })),
    sizeGuide: p.sizeGuide,
    exemplo: false,
  };
}

const BRL = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const money = (n: number) => `R$ ${BRL.format(n)}`;

/** Máscara do CEP (00000-000). */
const formatPostalCode = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};

// As opções de exemplo do desenho (lá vêm da simulação do orderForm). Preço em centavos.
const FRETE = [
  {
    id: 'normal',
    friendlyName: 'Entrega padrão',
    price: 1890,
    eta: 'até 5 dias úteis',
  },
  {
    id: 'expressa',
    friendlyName: 'Entrega expressa',
    price: 2990,
    eta: 'até 1 dia útil',
  },
  {
    id: 'retirada',
    friendlyName: 'Retirar na loja · [Loja Centro]',
    price: 0,
    eta: '',
  },
];
const precoFrete = (cents: number) =>
  cents <= 0
    ? 'Grátis'
    : (cents / 100).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      });

const svg = (
  size: number,
  body: React.ReactNode,
  extra: Record<string, unknown> = {}
) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...extra}
  >
    {body}
  </svg>
);
const STAR =
  'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z';
const BAG = (
  <>
    <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" />
    <circle cx="10" cy="20" r="1.3" />
    <circle cx="17" cy="20" r="1.3" />
  </>
);
const CARD = (
  <>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 10h18M7 15h4" />
  </>
);
const BOLT = <path d="M13 3 5 14h6l-1 7 8-11h-6z" />;
const TRUCK = (
  <>
    <path d="M3 7h11v9H3z" />
    <path d="M14 10h4l3 3v3h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17" cy="17.5" r="1.8" />
  </>
);
const RULER = (
  <>
    <path d="M3 17 17 3l4 4L7 21z" />
    <path d="m7 13 2 2M10 10l2 2M13 7l2 2" />
  </>
);
const WHATS = (
  <>
    <path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" />
    <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.2-2-1-.8.7c-1-.4-1.8-1.2-2.2-2.2l.7-.8-1-2z" />
  </>
);

/** Cinco estrelas (as que passam da nota ficam apagadas). */
const Stars = ({ avg }: { avg: number }) => (
  <span className={styles.stars} aria-hidden="true">
    {[0, 1, 2, 3, 4].map(i => (
      <svg
        key={i}
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="currentColor"
        opacity={avg >= i + 0.5 ? 1 : 0.28}
      >
        <path d={STAR} />
      </svg>
    ))}
  </span>
);

export default function ProductInfo18() {
  const {
    showSummary,
    ratingLabel,
    pills = [],
    pixLabel,
    installmentPrefix,
    installmentNoInterestLabel,
    installmentInterestLabel,
    paymentLabel,
    paymentPixLabel,
    paymentCardLabel,
    colorLabel,
    sizeLabel,
    sizeGuideLabel,
    sizeErrorLabel,
    buyLabel,
    soldOutButtonLabel,
    promises = [],
    shippingLabel,
    cepPlaceholder,
    cepButtonLabel,
    freeShippingLabel,
    shareLabel,
    sizeColumns,
    sizeRows = [],
    sizeNote,
    guideContactLabel,
    guideContactUrl,
  } = useConteudoDaSecao(MOCK);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const daLojaLista = useProdutosDaLoja();
  const vista = useMemo(
    () => (daLojaLista ? daLoja(daLojaLista[0]) : EXEMPLO),
    [daLojaLista]
  );
  const productName = vista.name;
  const axes = vista.eixos;

  // A opção escolhida de cada eixo de cor/outro (índice); o tamanho é `selSize`.
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [selSize, setSelSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [shake, setShake] = useState(0);
  const [slide, setSlide] = useState(0);
  const [payOpen, setPayOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [lbOpen, setLbOpen] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const [cep, setCep] = useState('');
  // As opções de exemplo só depois do CALCULAR (como no protótipo).
  const [calculou, setCalculou] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const trackRef = useRef<HTMLDivElement>(null);
  const sizesRef = useRef<HTMLDivElement>(null);
  const buyRef = useRef<HTMLButtonElement>(null);
  const guideCloseRef = useRef<HTMLButtonElement>(null);
  const guideOpenerRef = useRef<HTMLButtonElement>(null);
  const lbCloseRef = useRef<HTMLButtonElement>(null);

  // Outro produto: o estado do anterior não vale mais.
  useEffect(() => {
    setPicks({});
    setSelSize(null);
    setSizeError(false);
    setSlide(0);
    setPayOpen(false);
    trackRef.current?.scrollTo({ left: 0 });
  }, [vista]);

  const active: Record<string, string> = {};
  axes.forEach((a, i) => {
    if (a.kind === 'size') return;
    const o =
      a.options[
        picks[i] ??
          Math.max(
            0,
            a.options.findIndex(x => x.available)
          )
      ];
    if (o) active[a.name] = o.value;
  });

  const rating = vista.rating;
  const ratingAvg = Number(rating?.average ?? 0);
  const ratingCount = Number(rating?.totalCount ?? 0);

  const sizeAxis = axes.find(a => a.kind === 'size');
  const needSize = !!sizeAxis && sizeAxis.options.length > 0;
  const allSold = needSize && sizeAxis!.options.every(o => !o.available);

  /* ── commerce ── */
  const price = vista.price;
  const listPrice = vista.listPrice;
  const discount =
    listPrice > price && price > 0
      ? Math.round(((listPrice - price) / listPrice) * 100)
      : 0;
  const inStock = needSize ? !allSold : true;
  const best = inStock ? vista.installments : null;
  const installmentsOk = !!best && best.n > 1;
  const pixValue =
    inStock && vista.pix > 0 && vista.pix < price ? vista.pix : null;
  const pixOff =
    pixValue && price > 0 ? Math.round((1 - pixValue / price) * 100) : 0;
  const headline = pixValue ?? price;
  const images = vista.images;

  // Resumo: o 1º parágrafo da descrição do produto.
  const summary = showSummary
    ? vista.description.replace(/\s+/g, ' ').trim()
    : '';

  /* ── guia de tamanhos: a tabela do CMS + a imagem do produto (sizeGuide) ── */
  const table = useMemo(() => {
    const cols = String(sizeColumns ?? '')
      .split(',')
      .map(c => c.trim())
      .filter(Boolean);
    const rows = (sizeRows ?? [])
      .filter(r => r?.size)
      .map(r => [
        String(r.size),
        ...String(r.values ?? '')
          .split(',')
          .map(c => c.trim()),
      ]);
    return { head: 'TAMANHO', cols, rows };
  }, [sizeColumns, sizeRows]);
  const guideImage = vista.sizeGuide;
  const hasGuide = table.rows.length > 0 || !!guideImage;

  /** Sem tamanho escolhido: o erro, a fileira treme e nada acontece. */
  const onBuy = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!inStock) return;
    if (needSize && !selSize) {
      setSizeError(true);
      setShake(n => n + 1);
      sizesRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  };

  const onCep = (e: React.FormEvent) => {
    e.preventDefault();
    setCalculou(true);
  };

  useEffect(() => {
    setShareUrl(window.location.href);
  }, []);

  /* ── barra fixa de compra: aparece quando o botão principal sai pelo TOPO da tela ── */
  useEffect(() => {
    const el = buyRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([en]) =>
      setShowBar(!en.isIntersecting && en.boundingClientRect.top < 0)
    );
    io.observe(el);
    return () => io.disconnect();
  }, [vista]);
  // O botão de ajuda flutuante sobe acima da barra (a regra `body.has-sbar` do desenho).
  useEffect(() => {
    document.body.classList.toggle('has-sbar', showBar);
    return () => document.body.classList.remove('has-sbar');
  }, [showBar]);

  /* ── gaveta do guia e lightbox: foco, Esc e rolagem travada ── */
  useEffect(() => {
    if (!guideOpen && !lbOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    (guideOpen ? guideCloseRef : lbCloseRef).current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGuideOpen(false);
        setLbOpen(false);
      }
      if (lbOpen && e.key === 'ArrowLeft') setSlide(s => Math.max(0, s - 1));
      if (lbOpen && e.key === 'ArrowRight')
        setSlide(s => Math.min(images.length - 1, s + 1));
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [guideOpen, lbOpen, images.length]);
  const closeGuide = () => {
    setGuideOpen(false);
    guideOpenerRef.current?.focus();
  };

  if (!vista) return null;

  const onTrackScroll = () => {
    const el = trackRef.current;
    if (el && el.clientWidth)
      setSlide(Math.round(el.scrollLeft / el.clientWidth));
  };
  const goTo = (i: number) => {
    const el = trackRef.current;
    const n = Math.max(0, Math.min(images.length - 1, i));
    setSlide(n);
    if (el)
      el.scrollTo({
        left: n * el.clientWidth,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      });
  };
  const pickSize = (value: string) => {
    setSelSize(value);
    setSizeError(false);
  };

  const installmentText = installmentsOk
    ? `${installmentPrefix ? `${installmentPrefix} ` : ''}${best!.n}x de ${money(best!.valor)} ${
        true ? installmentNoInterestLabel : installmentInterestLabel
      }`.trim()
    : '';
  const canPay = pixValue !== null || installmentsOk;
  const colorAxes = axes
    .map((axis, idx) => ({ axis, idx }))
    .filter(x => x.axis.kind === 'color');
  const otherAxes = axes
    .map((axis, idx) => ({ axis, idx }))
    .filter(x => x.axis.kind === 'other');
  const buyDisabled = !inStock;
  const buyContent = (
    <>
      {svg(22, BAG, { strokeWidth: 2 })}
      <span>{inStock ? buyLabel : soldOutButtonLabel || buyLabel}</span>
    </>
  );

  const axisLink = (
    axis: Eixo,
    idx: number,
    oi: number,
    cls: string,
    children: React.ReactNode,
    pressed: boolean
  ) => {
    const o = axis.options[oi];
    return (
      <a
        key={o.value}
        className={cls}
        role="button"
        tabIndex={0}
        aria-current={pressed ? 'true' : undefined}
        aria-label={pressed ? `${o.label}, selecionada` : o.label}
        onClick={e => {
          e.preventDefault();
          setPicks(p => ({ ...p, [idx]: oi }));
          setSelSize(null);
        }}
        data-role="pdp-axis-option"
      >
        {children}
      </a>
    );
  };

  return (
    <div className={styles.productDetails18Box}>
      <section
        className={styles.productDetails18}
        aria-label={productName}
        data-role="pdp-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <div className={styles.inner}>
          {/* ── galeria ── */}
          <div className={styles.gallery} data-role="pdp-gallery">
            {images.length > 1 && (
              <div
                className={styles.thumbs}
                role="group"
                aria-label="Imagens do produto"
              >
                {images.map((img, i) => (
                  <button
                    key={`${img.url}-${i}`}
                    type="button"
                    className={`${styles.thumb}${i === slide ? ` ${styles.thumbOn}` : ''}`}
                    onClick={() => goTo(i)}
                    aria-label={
                      i === slide
                        ? `Ver imagem ${i + 1}, atual`
                        : `Ver imagem ${i + 1}`
                    }
                    aria-current={i === slide ? 'true' : undefined}
                    data-role="pdp-thumb"
                  >
                    <img
                      src={img.url}
                      alt=""
                      width={120}
                      height={120}
                      loading="lazy"
                      decoding="async"
                    />
                  </button>
                ))}
              </div>
            )}
            <div className={styles.gmain}>
              <div
                ref={trackRef}
                className={styles.track}
                onScroll={onTrackScroll}
                tabIndex={0}
                role="group"
                aria-label="Galeria de imagens"
              >
                {(images.length ? images : [null]).map((img, i) => (
                  <div key={`${img?.url ?? 'x'}-${i}`} className={styles.gs}>
                    {img ? (
                      <img
                        src={img.url}
                        alt={
                          img.alternateName ||
                          `${productName} — imagem ${i + 1}`
                        }
                        width={800}
                        height={800}
                        loading={i === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        onClick={() => setLbOpen(true)}
                      />
                    ) : (
                      <span className={styles.gsEmpty} />
                    )}
                  </div>
                ))}
              </div>
              {(pills.some(p => p?.text) || discount > 0) && (
                <div className={styles.pills}>
                  {pills
                    .filter(p => p?.text)
                    .map((p, i) => (
                      <span
                        key={i}
                        className={styles.pill}
                        data-role="pdp-pill"
                      >
                        {p.text}
                      </span>
                    ))}
                  {discount > 0 && (
                    <span
                      className={`${styles.pill} ${styles.pillWarn}`}
                      data-role="pdp-photo-discount"
                    >
                      -{discount}%
                    </span>
                  )}
                </div>
              )}
              {images.length > 0 && (
                <button
                  type="button"
                  className={`${styles.round} ${styles.gZoom}`}
                  onClick={() => setLbOpen(true)}
                  aria-label="Ampliar imagem"
                >
                  {svg(
                    20,
                    <>
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-3.5-3.5M11 8v6M8 11h6" />
                    </>
                  )}
                </button>
              )}
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    className={`${styles.round} ${styles.gPrev}`}
                    onClick={() => goTo(slide - 1)}
                    disabled={slide <= 0}
                    aria-label="Imagem anterior"
                  >
                    {svg(20, <path d="m15 6-6 6 6 6" />, { strokeWidth: 2 })}
                  </button>
                  <button
                    type="button"
                    className={`${styles.round} ${styles.gNext}`}
                    onClick={() => goTo(slide + 1)}
                    disabled={slide >= images.length - 1}
                    aria-label="Próxima imagem"
                  >
                    {svg(20, <path d="m9 6 6 6-6 6" />, { strokeWidth: 2 })}
                  </button>
                  <span
                    className={styles.gcount}
                    aria-live="polite"
                    data-role="pdp-count"
                  >
                    {slide + 1} / {images.length}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* ── buybox ── */}
          <div className={styles.buybox}>
            <h1 className={styles.title} data-role="pdp-title">
              {productName}
            </h1>

            {ratingCount > 0 && (
              <a
                className={styles.rate}
                href="#avaliacoes"
                data-role="pdp-rating"
              >
                <Stars avg={ratingAvg} />
                <span className={styles.srOnly}>Nota </span>
                <b>{ratingAvg.toFixed(1).replace('.', ',')}/5</b>
                <span className={styles.srOnly}> de 5, </span>
                <span>
                  {ratingCount.toLocaleString('pt-BR')} {ratingLabel}
                </span>
              </a>
            )}

            {summary && (
              <p className={styles.short} data-role="pdp-summary">
                {summary}
              </p>
            )}

            {(price > 0 || installmentsOk) && (
              <div className={styles.pprice} data-role="pdp-prices">
                {discount > 0 && (
                  <s className={styles.listPrice} data-role="pdp-list-price">
                    <span className={styles.srOnly}>De </span>
                    {money(listPrice)}
                  </s>
                )}
                {headline > 0 && (
                  <div className={styles.pbig} data-role="pdp-price">
                    {discount > 0 && (
                      <span className={styles.srOnly}>Por </span>
                    )}
                    {money(headline)}
                    {pixValue !== null && (
                      <>
                        {' '}
                        <span className={styles.pix} data-role="pdp-pix">
                          {pixLabel}
                        </span>
                      </>
                    )}
                  </div>
                )}
                {installmentsOk && (
                  <div className={styles.inst} data-role="pdp-installment">
                    {pixValue !== null ? `${money(price)} ` : ''}
                    {installmentText}
                  </div>
                )}
                {canPay && paymentLabel && (
                  <>
                    <button
                      type="button"
                      className={styles.linkbtn}
                      aria-expanded={payOpen}
                      aria-controls={`${uid}-pay`}
                      onClick={() => setPayOpen(o => !o)}
                      data-role="pdp-payment-btn"
                    >
                      {svg(16, CARD)}
                      {paymentLabel}
                    </button>
                    {payOpen && (
                      <div
                        id={`${uid}-pay`}
                        className={styles.paybox}
                        data-role="pdp-payment"
                      >
                        {pixValue !== null && (
                          <p>
                            <b>{paymentPixLabel}:</b> {money(pixValue)}
                            {pixOff > 0 ? ` (desconto de ${pixOff}%)` : ''}
                          </p>
                        )}
                        {installmentsOk && (
                          <p>
                            <b>{paymentCardLabel}:</b> {installmentText}
                          </p>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {colorAxes.map(({ axis, idx }) => {
              const current = axis.options.find(
                o => o.value === active[axis.name]
              );
              return (
                <div key={axis.name} data-role="pdp-axis">
                  <p className={styles.lbl}>
                    {colorLabel || axis.name}
                    {current && <span>: {current.label}</span>}
                  </p>
                  <div className={styles.opts}>
                    {axis.options.map((o, oi) => {
                      const on = o.value === active[axis.name];
                      return axisLink(
                        axis,
                        idx,
                        oi,
                        `${styles.opt}${on ? ` ${styles.optOn}` : ''}`,
                        <>
                          {o.src ? (
                            <img
                              src={o.src}
                              alt=""
                              width={64}
                              height={64}
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <span
                              className={styles.optNoImg}
                              style={
                                o.color ? { background: o.color } : undefined
                              }
                              aria-hidden="true"
                            />
                          )}
                          {o.label}
                        </>,
                        on
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {sizeAxis && needSize && (
              <div data-role="pdp-sizes">
                <div className={styles.szhead}>
                  <p className={styles.lbl} id={`${uid}-szl`}>
                    {sizeLabel || sizeAxis.name}
                    {selSize && <span>: {selSize}</span>}
                  </p>
                  {hasGuide && sizeGuideLabel && (
                    <button
                      ref={guideOpenerRef}
                      type="button"
                      className={styles.linkbtn}
                      aria-haspopup="dialog"
                      aria-expanded={guideOpen}
                      onClick={() => setGuideOpen(true)}
                      data-role="pdp-guide-btn"
                    >
                      {svg(16, RULER)}
                      {sizeGuideLabel}
                    </button>
                  )}
                </div>
                <div
                  ref={sizesRef}
                  key={shake}
                  className={`${styles.pszs}${shake > 0 ? ` ${styles.shake}` : ''}`}
                  role="group"
                  aria-labelledby={`${uid}-szl`}
                  aria-describedby={sizeError ? `${uid}-szerr` : undefined}
                >
                  {sizeAxis.options.map(o => (
                    <button
                      key={o.value}
                      type="button"
                      className={styles.psz}
                      disabled={!o.available}
                      aria-pressed={selSize === o.value}
                      aria-label={
                        o.available ? o.label : `${o.label}, esgotado`
                      }
                      onClick={() => pickSize(o.value)}
                      data-role="pdp-size"
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
                {sizeError && (
                  <p
                    id={`${uid}-szerr`}
                    className={styles.err}
                    role="alert"
                    data-role="pdp-size-error"
                  >
                    {sizeErrorLabel}
                  </p>
                )}
              </div>
            )}

            {otherAxes.map(({ axis, idx }) => {
              const current = axis.options.find(
                o => o.value === active[axis.name]
              );
              return (
                <div key={axis.name} data-role="pdp-axis">
                  <p className={styles.lbl}>
                    {axis.name}
                    {current && <span>: {current.label}</span>}
                  </p>
                  <div className={styles.pszs}>
                    {axis.options.map((o, oi) => {
                      const on = o.value === active[axis.name];
                      return o.available ? (
                        axisLink(
                          axis,
                          idx,
                          oi,
                          `${styles.psz} ${styles.pszLink}`,
                          o.label,
                          on
                        )
                      ) : (
                        <span
                          key={o.value}
                          className={`${styles.psz} ${styles.pszOut}`}
                          aria-label={`${o.label}, esgotado`}
                        >
                          {o.label}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <button
              ref={buyRef}
              type="button"
              className={styles.buy}
              onClick={onBuy}
              aria-disabled={buyDisabled || undefined}
              data-role="pdp-buy"
            >
              {buyContent}
            </button>

            {promises.some(p => p?.title || p?.text) && (
              <div className={styles.promise} data-role="pdp-promises">
                {promises
                  .filter(p => p?.title || p?.text)
                  .map((p, i) => (
                    <div
                      key={i}
                      className={`${styles.pr}${i === 0 ? ` ${styles.prHi}` : ''}`}
                    >
                      {svg(20, i === 0 ? BOLT : i === 1 ? TRUCK : CARD)}
                      <p>
                        {p.title && <b>{p.title}</b>}
                        {p.title && p.text ? ' — ' : ''}
                        {p.text}
                      </p>
                    </div>
                  ))}
              </div>
            )}

            <form
              className={styles.cep}
              onSubmit={onCep}
              data-role="pdp-shipping"
            >
              <label className={styles.lbl} htmlFor={`${uid}-cep`}>
                {shippingLabel}
              </label>
              <div className={styles.cepRow}>
                <input
                  id={`${uid}-cep`}
                  className={styles.cepInput}
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={9}
                  placeholder={cepPlaceholder}
                  value={cep}
                  onChange={e => setCep(formatPostalCode(e.target.value))}
                />
                <button type="submit" className={styles.cepBtn}>
                  {cepButtonLabel}
                </button>
              </div>
              {calculou && (
                <ul
                  className={styles.shipList}
                  aria-live="polite"
                  data-role="pdp-shipping-options"
                >
                  {FRETE.map(o => {
                    const eta = o.eta;
                    const free = o.price <= 0;
                    return (
                      <li key={o.id} className={styles.shipRow}>
                        <span>
                          {o.friendlyName}
                          {eta ? ` · ${eta}` : ''}
                        </span>
                        <b>
                          {free && freeShippingLabel
                            ? freeShippingLabel
                            : precoFrete(o.price)}
                        </b>
                      </li>
                    );
                  })}
                </ul>
              )}
            </form>

            {shareLabel && (
              <div className={styles.share} data-role="pdp-share">
                <span>{shareLabel}</span>
                <a
                  className={styles.round}
                  href={`https://wa.me/?text=${encodeURIComponent(`${productName} ${shareUrl}`.trim())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Compartilhar no WhatsApp"
                >
                  {svg(20, WHATS)}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* ── barra fixa de compra (aparece quando o botão principal sai da tela) ── */}
        <div
          className={`${styles.sbar}${showBar ? ` ${styles.sbarOn}` : ''}`}
          aria-hidden={!showBar}
          data-role="pdp-sbar"
        >
          <div className={styles.sbarIn}>
            {images[0] && (
              <img
                src={images[0].url}
                alt=""
                width={56}
                height={56}
                loading="lazy"
                decoding="async"
              />
            )}
            <p className={styles.sbarName}>{productName}</p>
            {headline > 0 && (
              <div className={styles.sbarPrice}>
                <b>
                  {money(headline)}
                  {pixValue !== null && (
                    <span className={styles.pix}> {pixLabel}</span>
                  )}
                </b>
                {installmentsOk && (
                  <span>
                    {pixValue !== null ? `${money(price)} ` : ''}
                    {installmentText}
                  </span>
                )}
              </div>
            )}
            <button
              type="button"
              className={styles.buySm}
              onClick={onBuy}
              aria-disabled={buyDisabled || undefined}
              tabIndex={showBar ? 0 : -1}
            >
              {inStock ? buyLabel : soldOutButtonLabel || buyLabel}
            </button>
          </div>
        </div>

        {/* ── gaveta "Guia de tamanhos" ── */}
        {guideOpen && (
          <>
            <div
              className={styles.scrim}
              onClick={closeGuide}
              aria-hidden="true"
            />
            <aside
              className={styles.drawer}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${uid}-gt`}
              data-role="pdp-guide"
            >
              <div className={styles.dTop}>
                <h2 id={`${uid}-gt`} className={styles.dTitle}>
                  {sizeGuideLabel}
                </h2>
                <button
                  ref={guideCloseRef}
                  type="button"
                  className={styles.x}
                  aria-label="Fechar guia de tamanhos"
                  onClick={closeGuide}
                >
                  {svg(20, <path d="M6 6l12 12M18 6 6 18" />)}
                </button>
              </div>
              <div className={styles.dBody}>
                {table.rows.length > 0 && (
                  <>
                    {sizeNote && <p className={styles.note}>{sizeNote}</p>}
                    <div className={styles.tbl}>
                      <table>
                        <thead>
                          <tr>
                            <th scope="col">{table.head}</th>
                            {table.cols.map((c, i) => (
                              <th key={i} scope="col">
                                {c}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {table.rows.map((r, i) => (
                            <tr key={i}>
                              <th scope="row">{r[0]}</th>
                              {r.slice(1).map((c, k) => (
                                <td key={k}>{c}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
                {guideImage && (
                  <img
                    className={styles.gimg}
                    src={guideImage}
                    alt={`${sizeGuideLabel} — ${productName}`}
                    loading="lazy"
                    decoding="async"
                  />
                )}
                {guideContactLabel && guideContactUrl && (
                  <a
                    className={styles.lineBtn}
                    href={guideContactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {svg(18, WHATS)}
                    {guideContactLabel}
                  </a>
                )}
              </div>
            </aside>
          </>
        )}

        {/* ── lightbox ── */}
        {lbOpen && images[slide] && (
          <div
            className={styles.lightbox}
            role="dialog"
            aria-modal="true"
            aria-label="Imagem ampliada"
            data-role="pdp-lightbox"
          >
            <button
              ref={lbCloseRef}
              type="button"
              className={`${styles.round} ${styles.lbX}`}
              aria-label="Fechar"
              onClick={() => setLbOpen(false)}
            >
              {svg(20, <path d="M6 6l12 12M18 6 6 18" />)}
            </button>
            {images.length > 1 && (
              <button
                type="button"
                className={`${styles.round} ${styles.lbPrev}`}
                onClick={() => setSlide(s => Math.max(0, s - 1))}
                disabled={slide <= 0}
                aria-label="Imagem anterior"
              >
                {svg(20, <path d="m15 6-6 6 6 6" />, { strokeWidth: 2 })}
              </button>
            )}
            <img
              src={images[slide].url}
              alt={
                images[slide].alternateName ||
                `${productName} — imagem ${slide + 1}`
              }
            />
            {images.length > 1 && (
              <button
                type="button"
                className={`${styles.round} ${styles.lbNext}`}
                onClick={() =>
                  setSlide(s => Math.min(images.length - 1, s + 1))
                }
                disabled={slide >= images.length - 1}
                aria-label="Próxima imagem"
              >
                {svg(20, <path d="m9 6 6 6-6 6" />, { strokeWidth: 2 })}
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ProductInfo18.conteudoPadrao = MOCK;
