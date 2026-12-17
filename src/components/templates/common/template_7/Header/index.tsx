'use client';

import { useTemWishlist } from '@/hooks/useTemWishlist';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import CartSidebar01 from '@/components/templates/_shared/CartSidebar01';
import { buildSearchSuggestions } from '@/components/templates/_shared/searchSuggestions';
import { useNomeDaLoja } from '@/hooks/useNomeDaLoja';
import { useLayout } from '@/context/LayoutContext';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';

import styles from './index.module.css';
import { useAbrirNoCanvas } from '@/hooks/useAbrirNoCanvas';

/**
 * Espelha `organisms/Header07` do faststore.starter — o de VERDADE.
 *
 * O mock anterior deste slot renderizava um header de moda masculina
 * streetwear enquanto o `path` entregava este, de outra família: 6% de classes e
 * 7% de palavras em comum com a origem. Ver ACHADOS-EM-ABERTO.md, 11/09.
 *
 * O que sai em relação à origem, e por quê:
 *  • `useRouter`/`formatSearchState` → os links são `href`, o preview não navega;
 *  • `useSuggestions`/`useSearchHistory`/`useTopSearch` → `buildSearchSuggestions`,
 *    o mesmo helper que os outros headers do catálogo usam;
 *  • `ProfileChallenge` → renderiza o ramo deslogado (não há sessão aqui);
 *  • `useCart`/`useCartToggleButton`/`useCartInstance` → estado local + 1 item;
 *  • o wordmark da marca → `useLayout().logo` com fallback "SERIE//A", como
 *    manda o /from-faststore: o catálogo é público e mostra a marca do usuário.
 *
 * Conteúdo = o mock.ts de lá, por baixo do que o CS subir (`useConteudoDaSecao`,
 * campos do schema de lá); o `logoSrc` do CS vale mais que o logo do /gerador.
 * `megaImage.src` fica fora do tipo: o markup do mega menu não desenha imagem.
 *
 * O mini-cart usa o `_shared/CartSidebar01` na variante 01, a mesma do Header01
 * (a Wake usa a sacola da família 01 nas famílias 01 a 08). O texto abaixo
 * explica a `variant="07"`, que este header usava até 13/11.
 *
 * Este comentário afirmava que a gaveta era um delta conhecido e que portar o
 * 07 seria "reescrever classe a classe", porque "a pele é a base do FastStore,
 * não a do 07". Medido em 21/09, isso não se sustentava: no `.starter`,
 * `diff CartSidebar01/style.module.scss CartSidebar07/style.module.scss` não
 * muda NENHUMA propriedade de layout (0 linhas com display/flex/grid/position/
 * width/height), 61 das 110 linhas alteradas são cor, e só UM seletor difere
 * entre os dois arquivos. A pele do 01 já é a do 07.
 *
 * O delta real são duas cores do seletor de quantidade: o círculo do 07 é
 * pintado por `--background-primary-color` (a marca) e o do 01 por
 * `--cart-text` (o texto). É o que a `variant` reconcilia — ver o bloco
 * "Variante 07" em `_shared/CartSidebar01/index.module.css`.
 */
const MAX_SUGGESTIONS = 5;

interface MegaLink {
  name?: string;
  url?: string;
  highlight?: boolean;
}

interface MegaColumn {
  title?: string;
  url?: string;
  links?: MegaLink[];
}

interface MegaImage {
  quote?: string;
  linkLabel?: string;
  url?: string;
  alt?: string;
}

interface NavItem {
  label?: string;
  url?: string;
  highlight?: boolean;
  hasMega?: boolean;
  megaColumns?: MegaColumn[];
  megaImage?: MegaImage;
}

interface Header07Conteudo {
  accountLabel?: string;
  favoritesLabel?: string;
  seeAllLabel?: string;
  suggestionsTitle?: string;
  popularTitle?: string;
  logoSrc?: string;
  logoAlt?: string;
  topbarNotices: { text?: string }[];
  searchPlaceholder?: string;
  mobileSearchPlaceholder?: string;
  accountUrl?: string;
  wishlistUrl?: string;
  whatsappUrl?: string;
  navItems: NavItem[];
  drawerBenefits: { text?: string }[];
  whatsappLabel?: string;
}

const MOCK: Header07Conteudo = {
  accountLabel: 'Minha conta',
  favoritesLabel: 'Favoritos',
  seeAllLabel: 'Ver todos',
  suggestionsTitle: 'Sugestões',
  popularTitle: 'Mais procurados',
  topbarNotices: [
    { text: '✦ Mais de 100 mil ambientes transformados com conforto e estilo' },
    { text: '✦ Frete grátis Sul e Sudeste acima de R$699' },
    { text: '✦ Até 10× sem juros no cartão' },
    { text: '✦ 5% de desconto no Pix' },
  ],
  searchPlaceholder: 'Buscar produtos...',
  mobileSearchPlaceholder: 'Buscar produtos...',
  accountUrl: '/account',
  wishlistUrl: '/favoritos',
  whatsappUrl: 'https://wa.me/5511999999999',
  navItems: [
    { label: 'Inverno', url: '/inverno' },
    { label: 'Saldos', url: '/saldos', highlight: true },
    {
      label: 'Tapetes',
      url: '/tapetes',
      hasMega: true,
      megaColumns: [
        {
          title: 'Por ambiente',
          url: '/tapetes/ambientes',
          links: [
            { name: 'Tapete para Sala', url: '/tapetes/sala' },
            { name: 'Tapete para Quarto', url: '/tapetes/quarto' },
            { name: 'Tapete para Banheiro', url: '/tapetes/banheiro' },
            { name: 'Tapete para Cozinha', url: '/tapetes/cozinha' },
            { name: 'Tapete de Entrada', url: '/tapetes/entrada' },
          ],
        },
        {
          title: 'Por tipo',
          url: '/tapetes/tipos',
          links: [
            { name: 'Passadeiras', url: '/tapetes/passadeiras' },
            { name: 'Capachos', url: '/tapetes/capachos' },
            { name: 'Tapetes Orgânicos', url: '/tapetes/organicos' },
            { name: 'Tapetes Belgas', url: '/tapetes/belgas' },
            { name: 'Tapetes Sisal', url: '/tapetes/sisal' },
          ],
        },
        {
          title: 'Destaques',
          url: '/tapetes/destaques',
          links: [
            { name: 'Novidades 2026 →', url: '/tapetes/novidades', highlight: true },
            { name: 'Mais vendidos →', url: '/tapetes/mais-vendidos', highlight: true },
            { name: 'Com desconto', url: '/tapetes/desconto' },
            { name: 'Coleção Inverno', url: '/tapetes/inverno' },
          ],
        },
      ],
      megaImage: {
        quote: '"O tapete certo transforma completamente o ambiente"',
        linkLabel: 'Guia de tamanhos',
        url: '/tapetes/guia-de-tamanhos',
        alt: 'Guia de tamanhos de tapetes',
      },
    },
    { label: 'Cama', url: '/cama' },
    { label: 'Mesa & Cozinha', url: '/mesa-cozinha' },
    { label: 'Banho', url: '/banho' },
    { label: 'Decoração', url: '/decoracao' },
    { label: 'Infantil', url: '/infantil' },
    { label: 'Marcas', url: '/marcas' },
  ],
  drawerBenefits: [
    { text: 'Frete grátis Sul/Sudeste acima de R$699' },
    { text: 'Até 10× sem juros · 5% de desconto no Pix' },
  ],
  whatsappLabel: 'Atendimento WhatsApp',
};

/** Sugestões de busca sem termo digitado: não são campo do schema. */
const SUGESTOES_PADRAO = [
  'tapete sala',
  'jogo de cama',
  'toalha de banho',
  'manta sofá',
  'tapete quarto',
];

// ── Ícones (traçado do design) ───────────────────────────────────────────────
const SearchIcon = ({ s = 14 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);
const HeartIcon = ({ s = 20 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);
const AccountIcon = ({ s = 20 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);
const CartIcon = ({ s = 20 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
);
const MenuIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);
const CloseIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const ChevronRight = ({ color = 'currentColor' }: { color?: string }) => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" aria-hidden="true">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);
const ChevronUp = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <polyline points="18 15 12 9 6 15" />
  </svg>
);
const TruckMini = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <rect x="1" y="3" width="15" height="13" />
    <path d="M16 8h4l3 5v4h-7V8z" />
    <circle cx="5.5" cy="18.5" r="2.5" />
    <circle cx="18.5" cy="18.5" r="2.5" />
  </svg>
);
const CardMini = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
  </svg>
);
const WHATSAPP_GLYPH =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.892 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.480-8.413Z';
/* Glifo oficial do WhatsApp (simple-icons): ocupa o viewBox 0..24 inteiro e é
   opticamente centrado. O path anterior era um "phone" de outline com o desenho
   corrompido (parte caía em y negativo), o que cortava o topo dentro do viewBox. */
const WhatsIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="#25D366" aria-hidden="true" focusable="false">
    <path d={WHATSAPP_GLYPH} />
  </svg>
);
/* Botão flutuante: mesmo glifo, maior e em branco sobre a bolha verde. */
const WhatsFloatIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="#fff" aria-hidden="true" focusable="false">
    <path d={WHATSAPP_GLYPH} />
  </svg>
);

export default function Header() {
  const { logo: logoDaLoja } = useLayout();
  const nomeDaLoja = useNomeDaLoja();
  const {
    logoSrc,
    logoAlt,
    topbarNotices,
    searchPlaceholder,
    mobileSearchPlaceholder,
    accountUrl,
    wishlistUrl,
    whatsappUrl,
    navItems,
    drawerBenefits,
    whatsappLabel,
    accountLabel,
    favoritesLabel,
    seeAllLabel,
    suggestionsTitle,
    popularTitle,
  } = useConteudoDaSecao(MOCK);
  const temWishlist = useTemWishlist();
  const logo = logoSrc || logoDaLoja;
  const topbarMessages = topbarNotices
    .map(n => n.text)
    .filter((t): t is string => !!t);

  const [cartOpen, setCartOpen] = useState(false);
  useAbrirNoCanvas('carrinho', setCartOpen);
  const cartQtd = 1;

  // topbar rotativa (mobile)
  const [tbIndex, setTbIndex] = useState(0);
  useEffect(() => {
    const n = topbarMessages.length;
    if (n <= 1) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const id = setInterval(() => setTbIndex(i => (i + 1) % n), 3000);
    return () => clearInterval(id);
  }, [topbarMessages.length]);

  const [activeMega, setActiveMega] = useState<number | null>(null);
  const closeMega = useCallback(() => setActiveMega(null), []);

  const [term, setTerm] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const sugestoes = buildSearchSuggestions(
    term,
    SUGESTOES_PADRAO,
    MAX_SUGGESTIONS
  );
  const showSuggest = searchOpen && sugestoes.length > 0;

  useEffect(() => {
    if (!searchOpen) return;
    const t = setTimeout(() => searchRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, [searchOpen]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  useAbrirNoCanvas('menu', setDrawerOpen);
  const [openItems, setOpenItems] = useState<Record<number, boolean>>({});
  const [openCols, setOpenCols] = useState<Record<string, boolean>>({});
  const toggleItem = useCallback(
    (i: number) => setOpenItems(c => ({ ...c, [i]: !c[i] })),
    []
  );
  const toggleCol = useCallback(
    (key: string) => setOpenCols(c => ({ ...c, [key]: !c[key] })),
    []
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      closeMega();
      setDrawerOpen(false);
      setSearchOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [closeMega]);

  const BrandLogo = ({ variant }: { variant: 'd' | 'm' | 'drawer' }) => {
    const logoRole = variant === 'd' ? 'logo' : variant === 'm' ? 'm-logo' : undefined;
    const nameRole =
      variant === 'd' ? 'brand-name' : variant === 'm' ? 'm-brand-name' : undefined;
    const tagRole =
      variant === 'd'
        ? 'brand-tagline'
        : variant === 'm'
          ? 'm-brand-tagline'
          : undefined;
    return (
      <a className={styles.logo} href="/" aria-label="Página inicial" data-role={logoRole}>
        <span className={styles.brandName} data-role={nameRole}>
          {logo ? <img src={logo} alt={logoAlt || 'Logo'} className={styles.brandLogo} /> : nomeDaLoja || 'SERIE//A'}
        </span>
        {/* Como no starter: a tagline só acompanha a marca em texto; com logo, sai. */}
        {!logo && (
          <span className={styles.brandTagline} data-role={tagRole}>
            casa · conforto · estilo
          </span>
        )}
      </a>
    );
  };

  return (
    <div className={styles.header07Root}>
      {/* A casca carrega o container-type; as camadas `position: fixed`
          (busca, drawer, mini-cart) ficam FORA dela. */}
      <div className={styles.headerShell}>
        {/* ══ DESKTOP ══ */}
        <div className={styles.desktop} onMouseLeave={closeMega}>
          <div className={styles.topbar} data-role="topbar" aria-label="Avisos da loja">
            {topbarMessages.map((m, i) => (
              <span key={i} className={styles.topbarGroup}>
                {i > 0 && (
                  <span className={styles.topbarSep} aria-hidden="true">
                    |
                  </span>
                )}
                <span className={styles.topbarMsg} data-role="topbar-msg">
                  {m}
                </span>
              </span>
            ))}
          </div>

          <div className={styles.headerStack}>
            <header className={styles.bar} data-role="bar">
              <BrandLogo variant="d" />

              <nav className={styles.nav} data-role="nav" aria-label="Menu principal">
                {navItems.map((item, i) =>
                  item.hasMega ? (
                    <button
                      key={i}
                      type="button"
                      className={`${styles.navLink} ${styles.navMega}${activeMega === i ? ` ${styles.active}` : ''}`}
                      data-role="nav-link"
                      aria-expanded={activeMega === i}
                      onMouseEnter={() => setActiveMega(i)}
                    >
                      {item.label}
                    </button>
                  ) : (
                    <a
                      key={i}
                      href={item.url ?? '#'}
                      className={`${styles.navLink}${item.highlight ? ` ${styles.navSale}` : ''}`}
                      data-role="nav-link"
                      onMouseEnter={closeMega}
                    >
                      {item.label}
                    </a>
                  )
                )}
              </nav>

              <div className={styles.actions} data-role="actions" onMouseEnter={closeMega}>
                <button
                  type="button"
                  className={styles.searchPill}
                  data-role="search-pill"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Buscar produtos"
                >
                  <SearchIcon s={14} />
                  <span className={styles.searchText} data-role="search-text">
                    {searchPlaceholder}
                  </span>
                </button>
                {temWishlist && (
                  <a
                    href={wishlistUrl || '#'}
                    className={styles.iconBtn}
                    data-role="wishlist-btn"
                    aria-label="Favoritos"
                  >
                    <HeartIcon />
                  </a>
                )}
                {/* ProfileChallenge na origem: sem sessão aqui, fica o ramo deslogado */}
                <a
                  href="/api/io/login"
                  className={styles.iconBtn}
                  data-role="account-btn"
                  aria-label="Entre ou cadastre-se"
                >
                  <AccountIcon />
                </a>
                <button
                  type="button"
                  className={styles.iconBtn}
                  data-role="cart-btn"
                  onClick={() => setCartOpen(true)}
                  aria-label="Abrir sacola"
                >
                  <CartIcon />
                  <span className={styles.cartBadge} data-role="cart-badge">
                    {cartQtd}
                  </span>
                </button>
              </div>
            </header>

            {navItems.map((item, i) =>
              item.hasMega ? (
                <div
                  key={i}
                  className={`${styles.mega}${activeMega === i ? ` ${styles.open}` : ''}`}
                  onMouseEnter={() => setActiveMega(i)}
                  aria-hidden={activeMega !== i}
                >
                  {(item.megaColumns ?? []).map((col, c) => (
                    <div key={c} className={styles.megaCol}>
                      {col.title &&
                        (col.url ? (
                          <a
                            className={styles.megaColTitle}
                            href={col.url}
                            onClick={closeMega}
                          >
                            {col.title}
                          </a>
                        ) : (
                          <p className={styles.megaColTitle}>{col.title}</p>
                        ))}
                      <div className={styles.megaLinks}>
                        {(col.links ?? []).map((link, l) => (
                          <a
                            key={l}
                            href={link.url ?? '#'}
                            className={link.highlight ? styles.megaLinkHi : undefined}
                            onClick={closeMega}
                          >
                            {link.name}
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                  {item.megaImage && (
                    <a
                      className={styles.megaImage}
                      href={item.megaImage.url ?? '#'}
                      onClick={closeMega}
                    >
                      <span className={styles.megaImageCaption}>
                        {item.megaImage.quote && (
                          <span className={styles.megaQuote}>{item.megaImage.quote}</span>
                        )}
                        {item.megaImage.linkLabel && (
                          <span className={styles.megaImageLink}>
                            {item.megaImage.linkLabel} →
                          </span>
                        )}
                      </span>
                    </a>
                  )}
                </div>
              ) : null
            )}
          </div>
        </div>

        {/* ══ MOBILE ══ */}
        <div className={styles.mobile}>
          <div className={styles.mTopbar} data-role="m-topbar" aria-label="Avisos da loja">
            <span className={styles.mTopbarMsg} data-role="m-topbar-msg">
              {topbarMessages[tbIndex % (topbarMessages.length || 1)]}
            </span>
          </div>

          <header className={styles.mBar} data-role="m-bar">
            <button
              type="button"
              className={styles.mHamburger}
              data-role="m-hamburger"
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={drawerOpen}
            >
              <MenuIcon />
            </button>
            <BrandLogo variant="m" />
            <div className={styles.mActions} data-role="m-actions">
              <button
                type="button"
                className={styles.mIconBtn}
                data-role="m-search-icon"
                onClick={() => setSearchOpen(true)}
                aria-label="Buscar"
              >
                <SearchIcon s={19} />
              </button>
              <button
                type="button"
                className={styles.mIconBtn}
                data-role="m-cart-btn"
                onClick={() => setCartOpen(true)}
                aria-label="Abrir sacola"
              >
                <CartIcon s={19} />
                <span className={styles.mCartBadge} data-role="m-cart-badge">
                  {cartQtd}
                </span>
              </button>
            </div>
          </header>
        </div>
      </div>

      {/* ══ BUSCA (compartilhada) ══ */}
      <div
        className={`${styles.searchOverlay}${searchOpen ? ` ${styles.open}` : ''}`}
        onClick={e => {
          if (e.target === e.currentTarget) setSearchOpen(false);
        }}
      >
        <div className={styles.searchOverlayInner}>
          <form
            className={styles.searchOverlayForm}
            role="search"
            onSubmit={e => {
              e.preventDefault();
              setSearchOpen(false);
            }}
          >
            <SearchIcon s={18} />
            <input
              ref={searchRef}
              type="search"
              placeholder={searchPlaceholder}
              value={term}
              onChange={e => setTerm(e.target.value)}
            />
            <button
              type="button"
              className={styles.searchOverlayClose}
              onClick={() => setSearchOpen(false)}
              aria-label="Fechar busca"
            >
              &times;
            </button>
          </form>

          {showSuggest && (
            <div
              className={styles.searchSuggest}
              role="listbox"
              aria-label="Sugestões de busca"
            >
              <div className={styles.suggestGroup}>
                <p className={styles.suggestTitle}>
                  {term.trim() ? suggestionsTitle : popularTitle}
                </p>
                {sugestoes.map((t, i) => (
                  <button
                    key={i}
                    type="button"
                    className={styles.suggestTerm}
                    onClick={() => {
                      setTerm(t);
                      setSearchOpen(false);
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ══ DRAWER MOBILE ══ */}
      <div
        className={`${styles.drawerOverlay}${drawerOpen ? ` ${styles.open}` : ''}`}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className={`${styles.drawer}${drawerOpen ? ` ${styles.open}` : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <div className={styles.drawerHead}>
          <BrandLogo variant="drawer" />
          <button
            type="button"
            className={styles.drawerClose}
            onClick={() => setDrawerOpen(false)}
            aria-label="Fechar menu"
          >
            <CloseIcon />
          </button>
        </div>

        <div className={styles.drawerSearch}>
          <button
            type="button"
            className={styles.mSearchPill}
            onClick={() => {
              setDrawerOpen(false);
              setSearchOpen(true);
            }}
            aria-label="Buscar"
          >
            <SearchIcon s={13} />
            <span className={styles.mSearchText}>
              {mobileSearchPlaceholder || searchPlaceholder}
            </span>
          </button>
        </div>

        <nav className={styles.drawerNav} aria-label="Menu mobile">
          {navItems.map((item, i) =>
            item.hasMega ? (
              <div
                key={i}
                className={`${styles.drawerItem} ${styles.drawerAccordion}${openItems[i] ? ` ${styles.open}` : ''}`}
              >
                <button
                  type="button"
                  className={styles.drawerRow}
                  aria-expanded={!!openItems[i]}
                  onClick={() => toggleItem(i)}
                >
                  <span className={styles.drawerLabelActive}>{item.label}</span>
                  {openItems[i] ? <ChevronUp /> : <ChevronRight color="#C8BAA8" />}
                </button>
                <div className={styles.drawerSub}>
                  {(item.megaColumns ?? []).map((col, c) => {
                    const key = `${i}-${c}`;
                    const opened = !!openCols[key];
                    return col.title ? (
                      <div
                        key={c}
                        className={`${styles.drawerCol}${opened ? ` ${styles.open}` : ''}`}
                      >
                        <button
                          type="button"
                          className={styles.drawerColRow}
                          aria-expanded={opened}
                          onClick={() => toggleCol(key)}
                        >
                          <span className={styles.drawerColLabel}>{col.title}</span>
                          {opened ? <ChevronUp /> : <ChevronRight color="#C8BAA8" />}
                        </button>
                        <div className={styles.drawerColSub}>
                          {(col.links ?? []).map((link, l) => (
                            <a
                              key={l}
                              href={link.url ?? '#'}
                              className={link.highlight ? styles.drawerLinkHi : undefined}
                              onClick={() => setDrawerOpen(false)}
                            >
                              {link.name}
                            </a>
                          ))}
                          {col.url && (
                            <a
                              href={col.url}
                              className={styles.drawerSeeAll}
                              onClick={() => setDrawerOpen(false)}
                            >
                              {seeAllLabel}
                            </a>
                          )}
                        </div>
                      </div>
                    ) : (
                      (col.links ?? []).map((link, l) => (
                        <a
                          key={`${c}-${l}`}
                          href={link.url ?? '#'}
                          className={link.highlight ? styles.drawerLinkHi : undefined}
                          onClick={() => setDrawerOpen(false)}
                        >
                          {link.name}
                        </a>
                      ))
                    );
                  })}
                  {item.url && (
                    <a
                      href={item.url}
                      className={styles.drawerSeeAll}
                      onClick={() => setDrawerOpen(false)}
                    >
                      {seeAllLabel}
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div key={i} className={styles.drawerItem}>
                <a
                  href={item.url ?? '#'}
                  className={styles.drawerRow}
                  onClick={() => setDrawerOpen(false)}
                >
                  <span
                    className={item.highlight ? styles.drawerLabelSale : styles.drawerLabel}
                  >
                    {item.label}
                  </span>
                  <ChevronRight color={item.highlight ? '#C07A5A' : '#C8BAA8'} />
                </a>
              </div>
            )
          )}

          <div className={styles.drawerAccount}>
            <a
              href={accountUrl || '#'}
              className={styles.drawerAccountRow}
              onClick={() => setDrawerOpen(false)}
            >
              <AccountIcon s={15} />
              <span>{accountLabel}</span>
            </a>
            {temWishlist && (
              <a
                href={wishlistUrl || '#'}
                className={styles.drawerAccountRow}
                onClick={() => setDrawerOpen(false)}
              >
                <HeartIcon s={15} />
                <span>{favoritesLabel}</span>
              </a>
            )}
            <a
              href={whatsappUrl || '#'}
              className={styles.drawerAccountRow}
              onClick={() => setDrawerOpen(false)}
            >
              <WhatsIcon />
              <span>{whatsappLabel}</span>
            </a>
          </div>

          <div className={styles.drawerBenefits}>
            {drawerBenefits.map((b, i) => (
              <div key={i} className={styles.drawerBenefit}>
                {i === 0 ? <TruckMini /> : <CardMini />}
                <span>{b.text}</span>
              </div>
            ))}
          </div>
        </nav>
      </aside>

      {/* WhatsApp flutuante — mesmo link do drawer mobile (`whatsappUrl`),
          agora fixo na tela inteira. FORA da `.headerShell`: o `container-type`
          dela faria o `position: fixed` ancorar no header em vez da viewport. */}
      <a
        href={whatsappUrl || '#'}
        className={styles.whatsappFloat}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Fale conosco no WhatsApp"
        data-role="whatsapp-float"
      >
        <WhatsFloatIcon />
      </a>

      <CartSidebar01
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        item={{
          name: 'Tapete Belga Sala Trama Alta 200×250',
          image: 'https://placehold.co/150x150/d4c4b0/2c2420?text=Tapete',
          variations: [
            { label: 'Cor', option: 'Areia' },
            { label: 'Tamanho', option: '200×250' },
          ],
          price: 899.9,
          listPrice: 1099.9,
        }}
      />
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
Header.conteudoPadrao = MOCK;
