import React, { useEffect, useRef, useState } from 'react';

import CartSidebar18, {
  CART_18_QUANTIDADE,
} from '@/components/templates/_shared/CartSidebar18';
import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useLayout } from '@/context/LayoutContext';
import { useAbrirNoCanvas } from '@/hooks/useAbrirNoCanvas';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';

import styles from './index.module.css';

/**
 * Espelha `organisms/Header18` do faststore.starter (família 18, Esporte; `.topbar` + `.hdr` +
 * `.nav` + `.mega` + `#drawer` do protótipo). Mesmo markup, mesmas classes, mesmos `data-role`
 * e as mesmas vars de Nível 1; o CSS é derivado do SCSS de lá. Conteúdo = o mock.ts de lá.
 *
 * Régua navy com as mensagens rotativas (setas, troca a cada 5 s; pausa no hover/foco); a barra
 * branca (88, 72 ao rolar, com sombra): burger (mobile), logo, busca em pílula com sugestões,
 * "Minha conta" e o carrinho com o contador azul claro; abaixo, a barra de departamentos com o
 * megamenu (colunas com título azul + card de destaque). Mobile: o menu abre a gaveta da
 * esquerda com acordeões; a busca fica numa linha própria sob a barra. Sem favoritos.
 *
 * Divergências deliberadas:
 *  - Logo: o da seção (campo `logo` do schema), senão o que o usuário enviou no /gerador; sem
 *    nenhum, `brandName` ou a marca em texto do mock ("SERIE//A"), no mesmo `.logo`.
 *  - Fixo ao rolar: lá a raiz é `sticky` com `top: -36px` (a régua rola para fora); aqui quem
 *    fixa o header é o wrapper `.preview-sticky-header` do `ThemeRenderer`, que o mantém inteiro.
 *  - Busca sem GraphQL: as sugestões filtram os rótulos do menu; enviar só fecha a gaveta.
 *  - Carrinho: contador e gaveta (`_shared/CartSidebar18`) com o item do `mockCart`. A gaveta
 *    do carrinho e a do menu ficam FORA do envelope `.header18Box`: o container-type dele
 *    prenderia a camada fixa.
 *  - Sem trava de scroll do <body> com o menu aberto (travaria o editor), sem Tab preso na
 *    gaveta e sem item "atual" (`aria-current`): o canvas não tem rota.
 */

interface Header18TopbarItem {
  text?: string;
  /** Com link, a mensagem vira link; sem, texto. */
  url?: string;
}

interface Header18MenuLink {
  label?: string;
  url?: string;
}

/** Coluna do megamenu: título (azul) + links. */
interface Header18MenuColumn {
  label?: string;
  url?: string;
  children?: Header18MenuLink[];
}

interface Header18MenuItem {
  label?: string;
  url?: string;
  /**
   * Megamenu. Com 2º nível que tem filhos, cada filho é uma COLUNA (título + links); sem filhos
   * nos filhos, os filhos são os links de uma coluna única titulada pelo próprio item.
   */
  children?: Header18MenuColumn[];
  /** Card de destaque do megamenu: rótulo na pílula (padrão = rótulo do item), link e imagem. */
  featureLabel?: string;
  featureUrl?: string;
  featureImage?: string;
}

/** O conteúdo da seção: os campos do `section.schema` do Header18. */
interface Header18Conteudo {
  viewAllLabel?: string;
  /** Mensagens rotativas da régua. */
  topbarItems?: Header18TopbarItem[];
  /** Imagem do logo. Vazio: a marca em texto (`brandName`). */
  logo?: string;
  logoAlt?: string;
  brandName?: string;
  menu?: Header18MenuItem[];
  searchPlaceholder?: string;
  accountLabel?: string;
  cartLabel?: string;
  /** Valor mínimo (R$) do frete grátis; 0 esconde a barra do carrinho. */
  freeShippingMin?: number;
  /** Desconto do Pix (%); 0 esconde a linha Pix do carrinho. */
  pixDiscountPercent?: number;
}

// O mock.ts do starter.
const MOCK: Header18Conteudo = {
  topbarItems: [
    { text: 'BEM-VINDO À MAIOR LOJA DE ESPORTE DO BRASIL' },
    { text: 'CAMISAS OFICIAIS DAS SELEÇÕES E DOS CLUBES' },
    { text: 'COLEÇÃO EXCLUSIVA PARA QUEM AMA ESPORTE' },
    { text: 'EM ATÉ 6X SEM JUROS' },
    { text: 'ENVIO PARA TODO O BRASIL' },
  ],
  brandName: 'SERIE//A',
  menu: [
    {
      label: 'LIGA NACIONAL',
      url: '/liga-nacional',
      featureLabel: 'Liga Nacional',
      children: [
        {
          label: 'Times',
          url: '/liga-nacional',
          children: [
            { label: 'Clube Litoral', url: '/liga-nacional/clube-litoral' },
            { label: 'Clube Serra', url: '/liga-nacional/clube-serra' },
            { label: 'Clube Planalto', url: '/liga-nacional/clube-planalto' },
            { label: 'Clube Atlântico', url: '/liga-nacional/clube-atlantico' },
            { label: 'Clube Capital', url: '/liga-nacional/clube-capital' },
            { label: 'Clube Interior', url: '/liga-nacional/clube-interior' },
            { label: 'Clube Vale', url: '/liga-nacional/clube-vale' },
          ],
        },
      ],
    },
    { label: 'SELEÇÕES', url: '/selecoes' },
    {
      label: 'FITNESS',
      url: '/fitness',
      featureLabel: 'Fitness',
      children: [
        {
          label: 'Fitness',
          url: '/fitness',
          children: [
            { label: 'Calça', url: '/fitness/calca' },
            { label: 'Camisa', url: '/fitness/camisa' },
            { label: 'Legging', url: '/fitness/legging' },
            { label: 'Regata', url: '/fitness/regata' },
            { label: 'Shorts', url: '/fitness/shorts' },
            { label: 'Top', url: '/fitness/top' },
          ],
        },
      ],
    },
    {
      label: 'HOMENS',
      url: '/homens',
      featureLabel: 'Homens',
      children: [
        {
          label: 'Clubes',
          children: [
            { label: 'Clube Litoral', url: '/homens/clube-litoral' },
            { label: 'Clube Serra', url: '/homens/clube-serra' },
            { label: 'Clube Planalto', url: '/homens/clube-planalto' },
            { label: 'Clube Atlântico', url: '/homens/clube-atlantico' },
          ],
        },
        {
          label: 'Seleções',
          children: [
            { label: 'Brasil', url: '/homens/brasil' },
            { label: 'Itália', url: '/homens/italia' },
            { label: 'Japão', url: '/homens/japao' },
          ],
        },
        {
          label: 'Categorias',
          children: [
            { label: 'Bermuda/Shorts', url: '/homens/bermuda-shorts' },
            { label: 'Camisetas casuais', url: '/homens/camisetas-casuais' },
            { label: 'Fitness', url: '/homens/fitness' },
          ],
        },
      ],
    },
    {
      label: 'MULHERES',
      url: '/mulheres',
      featureLabel: 'Mulheres',
      children: [
        {
          label: 'Clubes',
          children: [
            { label: 'Clube Litoral', url: '/mulheres/clube-litoral' },
            { label: 'Clube Capital', url: '/mulheres/clube-capital' },
            { label: 'Clube Vale', url: '/mulheres/clube-vale' },
          ],
        },
        {
          label: 'Categorias',
          children: [
            { label: 'Bermuda/Shorts', url: '/mulheres/bermuda-shorts' },
            { label: 'Camisetas casuais', url: '/mulheres/camisetas-casuais' },
            { label: 'Fitness', url: '/mulheres/fitness' },
          ],
        },
      ],
    },
    {
      label: 'ACESSÓRIOS',
      url: '/acessorios',
      featureLabel: 'Acessórios',
      children: [
        {
          label: 'Acessórios',
          url: '/acessorios',
          children: [
            { label: 'Joelheira', url: '/acessorios/joelheira' },
            { label: 'Manguito', url: '/acessorios/manguito' },
            { label: 'Meia', url: '/acessorios/meia' },
          ],
        },
      ],
    },
    {
      label: 'LINHA EXCLUSIVA',
      url: '/linha-exclusiva',
      featureLabel: 'Linha exclusiva',
      children: [
        {
          label: 'Linha exclusiva',
          url: '/linha-exclusiva',
          children: [
            { label: 'Camisa', url: '/linha-exclusiva/camisa' },
            { label: 'Camiseta', url: '/linha-exclusiva/camiseta' },
            { label: 'Moletom', url: '/linha-exclusiva/moletom' },
            { label: 'Presentes', url: '/linha-exclusiva/presentes' },
            { label: 'Retrô', url: '/linha-exclusiva/retro' },
          ],
        },
      ],
    },
    {
      label: 'TIMES',
      url: '/times',
      featureLabel: 'Times',
      children: [
        {
          label: 'Seleções',
          url: '/times',
          children: [
            { label: 'Brasil', url: '/times/brasil' },
            { label: 'China', url: '/times/china' },
            { label: 'Cuba', url: '/times/cuba' },
            { label: 'EUA', url: '/times/eua' },
            { label: 'Itália', url: '/times/italia' },
            { label: 'Japão', url: '/times/japao' },
          ],
        },
        {
          label: 'Clubes',
          url: '/times',
          children: [
            { label: 'Clube Litoral', url: '/times/clube-litoral' },
            { label: 'Clube Serra', url: '/times/clube-serra' },
            { label: 'Clube Planalto', url: '/times/clube-planalto' },
            { label: 'Clube Atlântico', url: '/times/clube-atlantico' },
            { label: 'Clube Capital', url: '/times/clube-capital' },
            { label: 'Clube Interior', url: '/times/clube-interior' },
            { label: 'Clube Vale', url: '/times/clube-vale' },
          ],
        },
      ],
    },
    {
      label: 'NAVEGUE POR',
      url: '/navegue-por',
      featureLabel: 'Navegue por',
      children: [
        {
          label: 'Navegue por',
          url: '/navegue-por',
          children: [
            { label: 'Acabaram de chegar', url: '/navegue-por/novidades' },
            { label: 'Bermudas e shorts', url: '/navegue-por/bermudas' },
            { label: 'Bolsas e mochilas', url: '/navegue-por/bolsas' },
            { label: 'Camisas', url: '/navegue-por/camisas' },
            { label: 'Regatas', url: '/navegue-por/regatas' },
            { label: 'Camisetas casuais', url: '/navegue-por/camisetas' },
            { label: 'Fitness', url: '/navegue-por/fitness' },
            { label: 'Moletons e jaquetas', url: '/navegue-por/moletons' },
            { label: 'Presentes', url: '/navegue-por/presentes' },
            { label: 'Torcer pela seleção', url: '/navegue-por/selecao' },
          ],
        },
      ],
    },
  ],
  searchPlaceholder: 'Olá, o que você procura?',
  accountLabel: 'Minha conta',
  cartLabel: 'Carrinho',
  viewAllLabel: 'Ver tudo',
  freeShippingMin: 399.9,
  pixDiscountPercent: 3,
};

const INTERVALO_REGUA = 5000;

const svg = (
  w: number,
  children: React.ReactNode,
  sw = '1.8',
  className?: string
) => (
  <svg
    className={className}
    width={w}
    height={w}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={sw}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const Ico = {
  menu: svg(24, <path d="M4 7h16M4 12h16M4 17h16" />),
  close: svg(22, <path d="M6 6l12 12M18 6 6 18" />),
  prev: svg(14, <path d="m15 6-6 6 6 6" />),
  next: svg(14, <path d="m9 6 6 6-6 6" />),
  search: (w: number) =>
    svg(
      w,
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </>
    ),
  user: (w: number) =>
    svg(
      w,
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
      </>
    ),
  cart: svg(
    26,
    <>
      <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" />
      <circle cx="10" cy="20" r="1.3" />
      <circle cx="17" cy="20" r="1.3" />
    </>
  ),
  down: svg(14, <path d="m6 9 6 6 6-6" />),
  arrow: (w: number) => svg(w, <path d="M5 12h14M13 6l6 6-6 6" />),
};

/** Colunas do megamenu a partir do 2º/3º nível do CMS. */
function colunasDe(
  item: Header18MenuItem
): { titulo: string; url?: string; links: Header18MenuLink[] }[] {
  const filhos = item.children ?? [];
  if (filhos.some(c => c.children?.length)) {
    return filhos.map(c => ({
      titulo: c.label ?? '',
      url: c.url,
      links: c.children?.length
        ? c.children
        : c.url
          ? [{ label: c.label, url: c.url }]
          : [],
    }));
  }
  return [{ titulo: item.label ?? '', url: item.url, links: filhos }];
}

export default function Header18() {
  const { logo: logoEnviado } = useLayout();
  const {
    topbarItems = [],
    logo: logoDaSecao,
    logoAlt,
    brandName,
    menu = [],
    searchPlaceholder,
    accountLabel,
    cartLabel,
    viewAllLabel,
    freeShippingMin,
    pixDiscountPercent,
  } = useConteudoDaSecao(MOCK);
  const logo = logoDaSecao || logoEnviado || undefined;
  // As sugestões da busca filtram os rótulos do menu que a seção mostra.
  const termosDoMenu = menu.map(m => m.label ?? '').filter(Boolean);

  const [cartOpen, setCartOpen] = useState(false);
  useAbrirNoCanvas('carrinho', setCartOpen);
  const [totalItems, setTotalItems] = useState(CART_18_QUANTIDADE);
  const abrirCarrinho = () => setCartOpen(true);

  const [termo, setTermo] = useState('');
  const [sugestoesAbertas, setSugestoesAbertas] = useState(false);
  const [gaveta, setGaveta] = useState(false);
  const [rolou, setRolou] = useState(false);
  const [mega, setMega] = useState<number | null>(null);
  const [aberto, setAberto] = useState<number | null>(null);
  const [msg, setMsg] = useState(0);
  const [pausada, setPausada] = useState(false);
  const [bump, setBump] = useState(false);
  const fecharRef = useRef<HTMLButtonElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const totalAnterior = useRef(totalItems);

  const termoLimpo = termo.trim();
  // Termo curto: sem sugestão (o core pula a consulta com menos de 2 letras).
  const termos: { value: string }[] =
    termoLimpo.length < 2
      ? []
      : termosDoMenu
          .filter(t => t.toLowerCase().includes(termoLimpo.toLowerCase()))
          .map(value => ({ value }));
  const temSugestao = termos.length > 0;

  const mensagens = topbarItems.filter(t => t.text);

  // Barra encolhe e ganha sombra ao rolar (a janela é a do iframe do canvas).
  useEffect(() => {
    const onScroll = () => setRolou(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Régua rotativa: pausa no hover/foco e com movimento reduzido.
  useEffect(() => {
    if (mensagens.length < 2 || pausada) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(
      () => setMsg(m => (m + 1) % mensagens.length),
      INTERVALO_REGUA
    );
    return () => window.clearInterval(id);
  }, [mensagens.length, pausada]);

  // Contador "pula" quando entra item.
  useEffect(() => {
    if (totalItems > totalAnterior.current) {
      setBump(true);
      const id = window.setTimeout(() => setBump(false), 400);
      totalAnterior.current = totalItems;
      return () => window.clearTimeout(id);
    }
    totalAnterior.current = totalItems;
  }, [totalItems]);

  // Gaveta do menu: foco no fechar e ESC fecha.
  useEffect(() => {
    if (!gaveta) return;
    fecharRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setGaveta(false);
      burgerRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [gaveta]);

  const irPara = (t: string) => {
    const limpo = t.trim();
    if (!limpo) return;
    setTermo(limpo);
    setSugestoesAbertas(false);
    setGaveta(false);
  };

  const buscar = (e: React.FormEvent) => {
    e.preventDefault();
    irPara(termo);
  };

  const conta = (
    conteudo: React.ReactNode,
    className: string,
    rotulo?: string
  ) => (
    <a
      className={className}
      href="/account"
      aria-label={rotulo}
      data-role="hd-account"
    >
      {conteudo}
    </a>
  );

  const nomeCarrinho = cartLabel || 'Carrinho';
  const rotuloCarrinho = `Abrir ${nomeCarrinho.toLowerCase()}, ${totalItems} ${totalItems === 1 ? 'item' : 'itens'}`;
  const rotuloConta = accountLabel || 'Minha conta';
  const contador = totalItems > 99 ? '99+' : totalItems;
  const marca = brandName || 'SERIE//A';
  const todos = viewAllLabel || 'Ver tudo';

  const fecharMega = (e: React.FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null))
      setMega(null);
  };

  return (
    <>
      <div className={styles.header18Box}>
        <header
          className={`${styles.header18}${mensagens.length > 0 ? ` ${styles.comRegua}` : ''}${rolou ? ` ${styles.scrolled}` : ''}`}
          data-role="hd-root"
        >
          <link rel="stylesheet" href={FONTES_18} />

          {mensagens.length > 0 && (
            <div
              className={styles.topbar}
              data-role="hd-topbar"
              onMouseEnter={() => setPausada(true)}
              onMouseLeave={() => setPausada(false)}
              onFocus={() => setPausada(true)}
              onBlur={() => setPausada(false)}
            >
              <div className={styles.topbarIn}>
                {mensagens.length > 1 && (
                  <button
                    type="button"
                    className={styles.topbarArrow}
                    aria-label="Mensagem anterior"
                    onClick={() =>
                      setMsg(m => (m - 1 + mensagens.length) % mensagens.length)
                    }
                  >
                    {Ico.prev}
                  </button>
                )}
                <div
                  className={styles.topbarMsgs}
                  aria-live={pausada ? 'polite' : 'off'}
                >
                  {mensagens.map((m, i) => {
                    const on = i === msg % mensagens.length;
                    return (
                      <span
                        key={i}
                        className={`${styles.topbarMsg}${on ? ` ${styles.on}` : ''}`}
                        aria-hidden={!on}
                      >
                        {m.url ? (
                          <a href={m.url} tabIndex={on ? 0 : -1}>
                            {m.text}
                          </a>
                        ) : (
                          m.text
                        )}
                      </span>
                    );
                  })}
                </div>
                {mensagens.length > 1 && (
                  <button
                    type="button"
                    className={styles.topbarArrow}
                    aria-label="Próxima mensagem"
                    onClick={() => setMsg(m => (m + 1) % mensagens.length)}
                  >
                    {Ico.next}
                  </button>
                )}
              </div>
            </div>
          )}

          <div className={styles.bar} data-role="hd-bar">
            <div className={styles.barIn}>
              <button
                ref={burgerRef}
                type="button"
                className={`${styles.burger} ${styles.mob}`}
                aria-label="Abrir menu"
                aria-expanded={gaveta}
                aria-controls="hd18-menu"
                onClick={() => setGaveta(true)}
                data-role="hd-menu-button"
              >
                {Ico.menu}
              </button>

              <a
                className={styles.logo}
                href="/"
                aria-label={logoAlt || `${marca}, página inicial`}
                data-role="hd-logo"
              >
                {logo ? (
                  <img src={logo} alt="" height={64} />
                ) : (
                  <span className={styles.logoText}>{marca}</span>
                )}
              </a>

              <form
                className={styles.search}
                role="search"
                onSubmit={buscar}
                autoComplete="off"
                data-role="hd-search"
              >
                <label className={styles.srOnly} htmlFor="hd18-busca">
                  Buscar produtos
                </label>
                <input
                  id="hd18-busca"
                  className={styles.searchInput}
                  type="search"
                  placeholder={searchPlaceholder}
                  value={termo}
                  aria-controls="hd18-sugestoes"
                  aria-expanded={temSugestao && sugestoesAbertas}
                  onChange={e => {
                    setTermo(e.target.value);
                    setSugestoesAbertas(true);
                  }}
                  onFocus={() => setSugestoesAbertas(true)}
                  onBlur={() => setSugestoesAbertas(false)}
                />
                <button
                  type="submit"
                  className={styles.searchSubmit}
                  aria-label="Buscar"
                >
                  {Ico.search(18)}
                </button>
                {temSugestao && sugestoesAbertas && (
                  <div
                    id="hd18-sugestoes"
                    className={styles.suggestions}
                    data-role="hd-suggestions"
                  >
                    <p className={styles.suggestTitle}>SUGESTÕES</p>
                    <div className={styles.suggestTerms}>
                      {termos.slice(0, 5).map(t => (
                        <button
                          key={t.value}
                          type="button"
                          className={styles.suggestTerm}
                          onMouseDown={e => e.preventDefault()}
                          onClick={() => irPara(t.value)}
                        >
                          {t.value}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </form>

              <div className={styles.actions}>
                {conta(
                  <>
                    {Ico.user(22)}
                    <span className={styles.accountLabel}>{rotuloConta}</span>
                  </>,
                  styles.account,
                  rotuloConta
                )}
                <button
                  type="button"
                  className={styles.cart}
                  onClick={abrirCarrinho}
                  aria-label={rotuloCarrinho}
                  data-role="hd-cart"
                >
                  {Ico.cart}
                  <span
                    className={`${styles.cartCount}${bump ? ` ${styles.bump}` : ''}`}
                    data-role="hd-badge"
                    aria-hidden="true"
                  >
                    {contador}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {menu.length > 0 && (
            <nav
              className={`${styles.nav} ${styles.dsk}`}
              aria-label="Departamentos"
              data-role="hd-nav"
              onMouseLeave={() => setMega(null)}
              onBlur={fecharMega}
              onKeyDown={e => e.key === 'Escape' && setMega(null)}
            >
              <ul className={styles.navList}>
                {menu.map((item, i) => {
                  const temMega = !!item.children?.length;
                  const aberta = mega === i;
                  return (
                    <li
                      key={i}
                      className={`${styles.navEntry}${aberta ? ` ${styles.open}` : ''}`}
                      onMouseEnter={() => setMega(temMega ? i : null)}
                    >
                      <a
                        className={styles.navItem}
                        href={item.url || '#'}
                        aria-haspopup={temMega ? 'true' : undefined}
                        aria-expanded={temMega ? aberta : undefined}
                        aria-controls={temMega ? `hd18-mega-${i}` : undefined}
                        onFocus={() => setMega(temMega ? i : null)}
                        data-role="hd-menu-item"
                      >
                        {item.label}
                        {temMega && Ico.down}
                      </a>
                    </li>
                  );
                })}
              </ul>
              {menu.map((item, i) => {
                if (!item.children?.length) return null;
                const colunas = colunasDe(item);
                return (
                  <div
                    key={i}
                    id={`hd18-mega-${i}`}
                    className={`${styles.mega}${mega === i ? ` ${styles.megaOpen}` : ''}`}
                    role="region"
                    aria-label={item.label}
                    data-role="hd-submenu"
                  >
                    <div className={styles.megaIn}>
                      <div
                        className={`${styles.megaCols}${colunas.length === 1 ? ` ${styles.megaColsOne}` : ''}`}
                      >
                        {colunas.map((c, j) => (
                          <div key={j} className={styles.megaCol}>
                            <p className={styles.megaTitle}>{c.titulo}</p>
                            <ul>
                              {c.links.map((l, k) => (
                                <li key={k}>
                                  <a href={l.url || '#'}>{l.label}</a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <a
                        className={styles.feature}
                        href={item.featureUrl || item.url || '#'}
                        data-role="hd-feature"
                      >
                        {item.featureImage && (
                          <img src={item.featureImage} alt="" />
                        )}
                        <span className={styles.featureLabel}>
                          {item.featureLabel || item.label}
                          {Ico.arrow(16)}
                        </span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </nav>
          )}
        </header>
      </div>

      {gaveta && (
        <div className={styles.drawerBox}>
          <div className={`${styles.header18} ${styles.drawerRoot}`}>
            <div
              className={styles.scrim}
              onClick={() => setGaveta(false)}
              aria-hidden="true"
            />
            <div
              id="hd18-menu"
              className={styles.drawer}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              data-role="hd-drawer"
            >
              <div className={styles.drawerTop}>
                <a
                  className={`${styles.logo} ${styles.logoSm}`}
                  href="/"
                  aria-label={logoAlt || `${marca}, página inicial`}
                >
                  {logo ? (
                    <img src={logo} alt="" height={44} />
                  ) : (
                    <span className={styles.logoText}>{marca}</span>
                  )}
                </a>
                <button
                  ref={fecharRef}
                  type="button"
                  className={styles.drawerClose}
                  onClick={() => setGaveta(false)}
                  aria-label="Fechar menu"
                >
                  {Ico.close}
                </button>
              </div>
              <div className={styles.drawerBody}>
                {conta(
                  <>
                    {Ico.user(20)}
                    {rotuloConta}
                  </>,
                  styles.drawerLink
                )}
                {menu.map((item, i) => {
                  const colunas = item.children?.length ? colunasDe(item) : [];
                  return item.children?.length ? (
                    <div key={i} className={styles.drawerAcc}>
                      <button
                        type="button"
                        className={styles.drawerSummary}
                        aria-expanded={aberto === i}
                        aria-controls={`hd18-acc-${i}`}
                        onClick={() => setAberto(aberto === i ? null : i)}
                      >
                        {item.label}
                        <span
                          className={`${styles.chev}${aberto === i ? ` ${styles.chevOpen}` : ''}`}
                        >
                          {Ico.down}
                        </span>
                      </button>
                      {aberto === i && (
                        <div
                          id={`hd18-acc-${i}`}
                          className={styles.drawerPanel}
                        >
                          {colunas.map((c, j) => (
                            <React.Fragment key={j}>
                              {(colunas.length > 1 ||
                                c.titulo !== item.label) && (
                                <p className={styles.drawerHead}>{c.titulo}</p>
                              )}
                              {c.links.map((l, k) => (
                                <a key={k} href={l.url || '#'}>
                                  {l.label}
                                </a>
                              ))}
                            </React.Fragment>
                          ))}
                          {item.url && (
                            <a className={styles.drawerAll} href={item.url}>
                              <span className={styles.srOnly}>{todos}: </span>
                              {item.label}
                              {Ico.arrow(16)}
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <a
                      key={i}
                      className={styles.drawerLink}
                      href={item.url || '#'}
                    >
                      {item.label}
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <CartSidebar18
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onTotalChange={setTotalItems}
        freeShippingMin={freeShippingMin}
        pixDiscountPercent={pixDiscountPercent}
      />
    </>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
Header18.conteudoPadrao = MOCK;
