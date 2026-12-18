import {
  LAYOUTS,
  type LayoutItem,
  type LayoutKey,
  type Pagina,
} from '@/data/layoutData';
import type { LayoutSelection } from '@/hooks/useLayoutGenerator';
import type { Platform } from '@/types/platform';
import type { ConteudoDaSecao } from '@/types/conteudo';
import type { FrameColors, FrameFonts } from '@/types/frameMessage';
import { contrastOn } from './themeStyle';
import { TOKEN_DO_NIVEL1 } from './nivel1Tokens';
import {
  COMMON_SINGLETON_SELECTIONS,
  NON_DUPLICABLE_SELECTIONS,
} from './sectionRules';

/**
 * "Por template": o cliente escolhe uma FAMÍLIA inteira (o valor de `template`
 * dos itens do catálogo) e recebe todos os slots preenchidos com ela.
 *
 * A lista de templates é DERIVADA do catálogo, não escrita à mão: família nova
 * que entrar no `layoutData.ts` aparece aqui sozinha quando for completa.
 *
 * Regra de "completo": a família cobre, NA PLATAFORMA ESCOLHIDA, todos os slots
 * de `SLOTS_OBRIGATORIOS` — o que o catálogo já trata como estrutura de página:
 *   - common: os singletons comuns de `sectionRules` (header, footer,
 *     breadcrumb, spot), que toda página carrega;
 *   - home: a abertura (`banner-main`, singleton) e a vitrine (`showcase`, a
 *     única peça da home que mostra produto, com o spot da família);
 *   - category / product: o singleton que É a página — a grade da PLP
 *     (`category-main`) e a compra da PDP (`product-info`).
 * Família incompleta NÃO aparece: escolher um template promete uma loja
 * pronta, e uma página vazia ou com peça de outra família quebraria isso.
 */
export const SLOTS_OBRIGATORIOS: Record<Pagina, readonly string[]> = {
  common: [...COMMON_SINGLETON_SELECTIONS],
  home: ['banner-main', 'showcase'],
  category: ['category-main'],
  product: ['product-info'],
};

/** Nome das famílias 09 a 14 (`.familias-contrato.md`). As anteriores ficam
 *  com nome neutro — o repo é público, e o sufixo de algumas é um cliente. */
const NOMES: Record<string, string> = {
  '9': 'Editorial',
  '10': 'Varejo',
  '11': 'Grade',
  '12': 'Suave',
  '13': 'Noturno',
  '14': 'Esportiva',
  '15': 'Luxo',
  '16': 'Infantil',
  '17': 'Pet',
  '18': 'Esporte',
};

/**
 * Ordem padrão das seções em cada página. A da home segue o mapa do desenho das
 * famílias 09–13 (`design-familias-09-13/README.md`): abertura, régua,
 * categorias, vitrines, banners, editorial, depoimentos, marcas, newsletter.
 * Pop-up e ajuda flutuante vão por último: são camadas, não blocos da página.
 * Slot fora da lista entra depois dos conhecidos, na ordem do catálogo.
 */
const ORDEM: Record<Pagina, readonly string[]> = {
  common: ['header', 'breadcrumb', 'spot', 'footer'],
  home: [
    'banner-main',
    'banner-full',
    'home-carousel',
    'ruler',
    'categories',
    'multi-categories',
    'showcase',
    'banner-grid',
    'countdown',
    'banner-side',
    'editorial',
    'client-review',
    'brands',
    'newsletter',
  ],
  category: [
    'category-title',
    'category-banner',
    'category-main',
    'category-description',
  ],
  product: [
    'banner-top',
    'product-info',
    'product-description',
    'product-banner',
    'product-reviews',
    'product-related',
  ],
};
const CAMADAS = ['popup-news', 'help-float'];

/**
 * A "cara" de cada família: os tokens globais (Nível 2) e as fontes do desenho,
 * aplicados junto com as peças. Só as cores AUTORAIS — as três de texto sobre
 * fundo (`--text-color-base`, `--text-color-secundary`, `--text-tertiary-color`)
 * o editor deriva do fundo por contraste. Token que a família não usa fica como
 * está. Família sem entrada (01–08) mantém a paleta e as fontes atuais.
 *
 * GERADO, não escrito à mão (script do kit das famílias, fora do repo): para
 * cada token, os hex que a tabela "Nível 1 → Nível 2" dos `_bases/<Comp>NN/
 * notas.md` do faststore.starter liga a ele; fica o da paleta do contrato
 * (`.familias-contrato.md` §1) e, num token de FUNDO, o que os papéis de fundo
 * (`*-bg`) usam — acento e tag que caem num token de fundo pintam letra, não
 * área —, e entre esses o mais votado. O comentário de cada linha traz os votos.
 * Fontes = contrato §1 (título → primária; texto → secundária e terciária). A 13 herda a
 * marca desde 12/11/2026 (antes só trazia as fontes); a entrada dela é escrita à mão.
 */
export type CoresDoTema = Partial<
  Record<
    | 'colorPrimary'
    | 'colorSecondary'
    | 'colorPrimaryBackground'
    | 'colorSecondaryBackground'
    | 'colorTertiaryBackground'
    | 'colorFooter'
    | 'colorFooterText',
    string
  >
>;
export type TemaDaFamilia = {
  colors?: CoresDoTema;
  fonts?: { fontPrimary: string; fontSecondary: string; fontTertiary: string };
};

export const TEMA_DAS_FAMILIAS: Record<string, TemaDaFamilia> = {
  '9': {
    colors: {
      colorFooter: '#f7f4ef', // --background-footer: #F7F4EF×1 [só papéis de fundo: #F7F4EF×1]
      colorFooterText: '#1d1b18', // --text-color-footer: #1D1B18×1 #9C4A2F×1
      colorPrimary: '#1d1b18', // --text-primary-color: #1D1B18×31 #5E574F×1 [fora da paleta do contrato: #5E574F]
      colorPrimaryBackground: '#1d1b18', // --background-primary-color: #9C4A2F×8 #1D1B18×5 #F7F4EF×1 [só papéis de fundo: #1D1B18×5 #F7F4EF×1]
      colorSecondaryBackground: '#1d1b18', // --background-secundary-color: #1D1B18×1 [só papéis de fundo: #1D1B18×1]
    },
    fonts: {
      fontPrimary: 'Fraunces',
      fontSecondary: 'Figtree',
      fontTertiary: 'Figtree',
    },
  },
  '10': {
    colors: {
      colorFooter: '#ffffff', // --background-footer: #FFFFFF×1 [só papéis de fundo: #FFFFFF×1]
      colorFooterText: '#101828', // --text-color-footer: #101828×1
      colorPrimary: '#101828', // --text-primary-color: #101828×23 #475467×1 [fora da paleta do contrato: #475467]
      colorPrimaryBackground: '#1340d8', // --background-primary-color: #1340D8×22 #FFFFFF×1 [fora da paleta do contrato: #FFFFFF] [só papéis de fundo: #1340D8×7]
      colorSecondaryBackground: '#1340d8', // --background-secundary-color: #1340D8×4 #FFCF24×2 [só papéis de fundo: #FFCF24×1 #1340D8×3]
      colorTertiaryBackground: '#ffcf24', // --background-tertiary-color: #FFCF24×4 #D92D20×4 [fora da paleta do contrato: #D92D20] [só papéis de fundo: #FFCF24×2]
    },
    fonts: {
      fontPrimary: 'Archivo',
      fontSecondary: 'Archivo',
      fontTertiary: 'Archivo',
    },
  },
  '11': {
    colors: {
      colorFooter: '#ffffff', // --background-footer: #FFFFFF×1 [só papéis de fundo: #FFFFFF×1]
      colorFooterText: '#0a0a0a', // --text-color-footer: #0A0A0A×1
      colorPrimary: '#0a0a0a', // --text-primary-color: #0A0A0A×34
      colorPrimaryBackground: '#0a0a0a', // --background-primary-color: #0A0A0A×10 #FF4F00×5 #FFFFFF×1 [só papéis de fundo: #FF4F00×1 #0A0A0A×7 #FFFFFF×1]
      colorSecondaryBackground: '#ffffff', // --background-secundary-color: #FFFFFF×1 [só papéis de fundo: #FFFFFF×1]
      colorTertiaryBackground: '#0a0a0a', // --background-tertiary-color: #FF4F00×2 #0A0A0A×1 [só papéis de fundo: #0A0A0A×1]
    },
    fonts: {
      fontPrimary: 'Geist',
      fontSecondary: 'Geist Mono',
      fontTertiary: 'Geist Mono',
    },
  },
  '12': {
    colors: {
      colorFooter: '#f4dcd6', // --background-footer: #F4DCD6×1 [só papéis de fundo: #F4DCD6×1]
      colorFooterText: '#3b1f33', // --text-color-footer: #3B1F33×1
      colorPrimary: '#3b1f33', // --text-primary-color: #3B1F33×27
      colorPrimaryBackground: '#7a2e5f', // --background-primary-color: #7A2E5F×23 [só papéis de fundo: #7A2E5F×8]
      colorSecondaryBackground: '#f4dcd6', // --background-secundary-color: #F4DCD6×5 [só papéis de fundo: #F4DCD6×4]
      colorTertiaryBackground: '#dce6da', // --background-tertiary-color: #DCE6DA×3 [só papéis de fundo: #DCE6DA×3]
    },
    fonts: {
      fontPrimary: 'Young Serif',
      fontSecondary: 'Nunito Sans',
      fontTertiary: 'Nunito Sans',
    },
  },
  '13': {
    // Escrito à mão (12/11/2026), não pelo script: a 13 passou a herdar a marca pelos pares
    // fundo↔texto derivado — seção escura no secundário, lima no primário, rodapé no do rodapé.
    // Os textos derivados (branco/preto) que divergem do desenho voltam em NIVEL1_DAS_FAMILIAS.
    colors: {
      colorFooter: '#0d0d0d',
      colorFooterText: '#f4f4f0',
      colorPrimaryBackground: '#c8ff2e',
      colorSecondaryBackground: '#0d0d0d',
    },
    fonts: {
      fontPrimary: 'Barlow Condensed',
      fontSecondary: 'Barlow',
      fontTertiary: 'Barlow',
    },
  },
  '14': {
    colors: {
      colorFooter: '#0b1b33', // --background-footer: #0B1B33×1 [só papéis de fundo: #0B1B33×1]
      colorFooterText: '#ffffff', // --text-color-footer: #FFFFFF×1 #D9F99D×1
      colorPrimary: '#0b1b33', // --text-primary-color: #0B1B33×25
      colorPrimaryBackground: '#e4002b', // --background-primary-color: #E4002B×22 #0B1B33×1 [só papéis de fundo: #E4002B×6 #0B1B33×1]
      colorSecondaryBackground: '#0b1b33', // --background-secundary-color: #0B1B33×8 #D9F99D×1 [só papéis de fundo: #0B1B33×6]
      colorTertiaryBackground: '#d9f99d', // --background-tertiary-color: #D9F99D×2 [só papéis de fundo: #D9F99D×1]
    },
    fonts: {
      fontPrimary: 'Saira',
      fontSecondary: 'Inter',
      fontTertiary: 'Inter',
    },
  },
  '15': {
    colors: {
      colorFooter: '#1a1714', // --background-footer: #1A1714×1 [só papéis de fundo: #1A1714×1]
      colorFooterText: '#faf8f4', // --text-color-footer: #FAF8F4×1 #C9A961×1 [fora da paleta do contrato: #C9A961]
      colorPrimary: '#1a1714', // --text-primary-color: #1A1714×27 #4A433C×1 [fora da paleta do contrato: #4A433C]
      colorPrimaryBackground: '#1a1714', // --background-primary-color: #7A5F1C×19 #1A1714×7 #FAF8F4×1 [só papéis de fundo: #7A5F1C×2 #1A1714×6 #FAF8F4×1]
      colorSecondaryBackground: '#1a1714', // --background-secundary-color: #1A1714×1 [só papéis de fundo: #1A1714×1]
    },
    fonts: {
      fontPrimary: 'Cormorant Garamond',
      fontSecondary: 'Manrope',
      fontTertiary: 'Manrope',
    },
  },
  '16': {
    colors: {
      colorFooter: '#2a2350', // --background-footer: #2A2350×1 [só papéis de fundo: #2A2350×1]
      colorFooterText: '#fffbf2', // --text-color-footer: #FFFBF2×1
      colorPrimary: '#2a2350', // --text-primary-color: #2A2350×22
      colorPrimaryBackground: '#5b4bdb', // --background-primary-color: #5B4BDB×23 [só papéis de fundo: #5B4BDB×8]
      colorSecondaryBackground: '#ffc93c', // --background-secundary-color: #FFC93C×6 #22B8A7×1 [só papéis de fundo: #FFC93C×4 #22B8A7×1]
      colorTertiaryBackground: '#ff6f61', // --background-tertiary-color: #FF6F61×4 #FFC93C×2 #22B8A7×1 [só papéis de fundo: #FF6F61×2 #FFC93C×1]
    },
    fonts: {
      fontPrimary: 'Fredoka',
      fontSecondary: 'Nunito',
      fontTertiary: 'Nunito',
    },
  },
  '17': {
    colors: {
      colorFooter: '#0e2f38', // --background-footer: #0E2F38×3 [só papéis de fundo: #0E2F38×3]
      colorFooterText: '#ffffff', // --text-color-footer: #FFFFFF×3
      colorPrimary: '#0e2f38', // --text-primary-color: #0E2F38×28
      colorPrimaryBackground: '#0e6b73', // --background-primary-color: #0E6B73×23 [só papéis de fundo: #0E6B73×7]
      colorSecondaryBackground: '#0e6b73', // --background-secundary-color: #FFA24C×1 #0E6B73×1 [só papéis de fundo: #0E6B73×1]
      colorTertiaryBackground: '#ffa24c', // --background-tertiary-color: #FFA24C×8 [só papéis de fundo: #FFA24C×4]
    },
    fonts: {
      fontPrimary: 'Bricolage Grotesque',
      fontSecondary: 'DM Sans',
      fontTertiary: 'DM Sans',
    },
  },
  '18': {
    // Escrito à mão (17/12/2026) a partir da paleta do protótipo
    // (a especificação da família 18): navy no texto, no fundo secundário e no rodapé; o verde do CTA no primário; o
    // azul claro da marca no terciário; o azul de link no texto secundário.
    colors: {
      colorFooter: '#0f2238',
      colorFooterText: '#ffffff',
      colorPrimary: '#0f2238',
      colorSecondary: '#155e95',
      colorPrimaryBackground: '#2ad230',
      colorSecondaryBackground: '#0f2238',
      colorTertiaryBackground: '#4aa0d6',
    },
    fonts: {
      fontPrimary: 'Inter',
      fontSecondary: 'Montserrat',
      fontTertiary: 'Montserrat',
    },
  },
};

/**
 * As variáveis de NÍVEL 1 que a peça precisa para bater com o desenho DEPOIS do
 * tema da família: onde o token de Nível 2 serve a vários papéis do desenho (na
 * 09, `--background-primary-color` é o fundo do header, o botão e o acento), um
 * valor só não acerta todos. Aplicadas como `variables` da seção — o painel da
 * direita as mostra como cor própria, com o reset de sempre — e exportadas por
 * componente, como qualquer escolha do usuário.
 *
 * GERADO (script do kit das famílias, fora do repo): para cada var de cor do
 * `variablesSchema`, o hex do desenho é o `default`; o valor que ela resolve sai
 * das cadeias `var(--<n1>, var(--<token>, #hex))` do CSS das réplicas com o token
 * avaliado em `TEMA_DAS_FAMILIAS` (derivadas pelo contraste). Só entra o que
 * diverge — ou cujo token o tema não define. Chave: o `component` do item.
 * A 13 (desde 12/11/2026, quando passou a herdar a marca) saiu do mesmo critério por um
 * script avulso: os textos derivados (branco/preto) voltam ao #F4F4F0/#0D0D0D do desenho.
 *
 * FONTES (escritas à mão, decisão 7 do lote E, 18/11/2026 — D4-03): as cadeias de fonte
 * que iam do Nível 1 direto à fonte do desenho ganharam Nível 2 (`--font-primary` no
 * `*-title-font`, `--font-secundary` no resto). Como as famílias 01 a 08 não trazem
 * fontes em `TEMA_DAS_FAMILIAS` (a loja fica com Roboto/Poppins), a fonte do desenho
 * dessas peças volta como pino — o `default` do schema —, o que também a leva ao config
 * (o export só manda `variables`) e daí ao WebFonts/_variables do tema.
 */
export const NIVEL1_DAS_FAMILIAS: Record<
  string,
  Record<string, Record<string, string>>
> = {
  '1': {
    Ruler01: {
      '--ruler-font': 'Arial, sans-serif',
    },
  },
  '2': {
    Footer02: {
      '--footer-font': "'Noto Sans', sans-serif",
    },
  },
  '3': {
    ProductInfo03: {
      '--prod-info-font': "'Inter', sans-serif",
      '--prod-gallery-font': "'Inter', sans-serif",
    },
  },
  '4': {
    ProductInfo04: {
      '--prod-info-font': "'Inter', sans-serif",
      '--prod-gallery-font': "'Inter', sans-serif",
    },
  },
  '5': {
    Header05: {
      '--header-font-mono':
        "'JetBrains Mono', 'IBM Plex Mono', ui-monospace, Menlo, monospace",
    },
    Footer05: {
      '--footer-font-mono':
        "'JetBrains Mono', 'IBM Plex Mono', ui-monospace, Menlo, monospace",
    },
  },
  '6': {
    CategoryTitle06: {
      '--plp-title-font': "'League Spartan', sans-serif",
    },
    CategoryMain06: {
      '--plp-title-font': "'League Spartan', sans-serif",
    },
  },
  '8': {
    Header08: {
      '--header-font': "'Manrope', sans-serif",
    },
    Footer08: {
      '--footer-font': "'Manrope', sans-serif",
      '--footer-legal-font': "'Red Hat Display', sans-serif",
    },
    Categories08: {
      '--categories-font': "'Open Sans', sans-serif",
      '--categories-body-font': "'Open Sans', sans-serif",
    },
    BannerMain08: {
      '--banner-main-title-font': "'Inter', sans-serif",
      '--banner-main-font': "'Inter', sans-serif",
    },
    Ruler08: {
      '--benefits-font': "'Manrope', sans-serif",
    },
    ShelfBanner08: {
      '--showcase-title-font': "'Open Sans', sans-serif",
      '--showcase-font': "'Open Sans', sans-serif",
    },
    Showcase08: {
      '--showcase-title-font': "'Open Sans', sans-serif",
      '--showcase-font': "'Open Sans', sans-serif",
    },
    Newsletter08: {
      '--newsletter-font': "'Manrope', sans-serif",
    },
    Countdown08: {
      '--countdown-title-font': "'Inter', sans-serif",
      '--countdown-font': "'Inter', sans-serif",
    },
    Editorial08: {
      '--editorial-title-font': "'Open Sans', sans-serif",
      '--editorial-font': "'Open Sans', sans-serif",
    },
  },
  '9': {
    Header09: {
      '--header-topbar-text': '#f7f4ef',
      '--header-bg': '#f7f4ef',
      '--header-text': '#1d1b18',
      '--header-accent': '#9c4a2f',
    },
    Spot09: {
      '--spot-tag-text': '#9c4a2f',
      '--spot-btn-text': '#f7f4ef',
    },
    Footer09: {
      '--footer-accent': '#9c4a2f',
    },
    HelpFloat09: {
      '--help-header-text': '#f7f4ef',
    },
    PopupNews09: {
      '--popup-button-text': '#f7f4ef',
    },
    Newsletter09: {
      '--newsletter-desc-color': '#5e574f',
    },
    CategoryMain09: {
      '--cat-main-accent': '#9c4a2f',
    },
    ProductInfo09: {
      '--pdp-accent': '#9c4a2f',
      '--pdp-button-text': '#f7f4ef',
      '--pdp-size-active-text': '#f7f4ef',
    },
    ProductReviews09: {
      '--prod-reviews-accent': '#9c4a2f',
    },
    Countdown09: {
      '--countdown-accent': '#9c4a2f',
    },
  },
  '10': {
    Header10: {
      '--header-bg': '#ffffff',
      '--header-text': '#101828',
      '--header-accent-text': '#101828',
    },
    Spot10: {
      '--spot-tag-bg': '#d92d20',
      '--spot-tag-text': '#ffffff',
    },
    Footer10: {
      '--footer-legal-text': '#475467',
    },
    BannerMain10: {
      '--banner-main-button-text': '#101828',
      '--banner-main-promo-button-bg': '#101828',
    },
    BannerGrid10: {
      '--banner-grid-highlight-cta-bg': '#101828',
    },
    ProductInfo10: {
      '--pdp-shipping-btn-bg': '#101828',
    },
    PopupNews10: {
      '--popup-accent': '#ffcf24',
    },
    Newsletter10: {
      '--newsletter-button-text': '#101828',
    },
    Countdown10: {
      '--countdown-bg': '#ffcf24',
      '--countdown-text': '#101828',
    },
  },
  '11': {
    Header11: {
      '--header-bg': '#ffffff',
      '--header-text': '#0a0a0a',
      '--header-accent': '#ff4f00',
      '--header-accent-text': '#0a0a0a',
    },
    Spot11: {
      '--spot-btn-bg': '#ff4f00',
      '--spot-btn-text': '#0a0a0a',
    },
    BannerMain11: {
      '--banner-main-accent': '#ff4f00',
    },
    BannerGrid11: {
      '--banner-grid-accent': '#ff4f00',
      '--banner-grid-accent-text': '#0a0a0a',
    },
    CategoryMain11: {
      '--cat-main-accent': '#ff4f00',
    },
    ProductInfo11: {
      '--pdp-accent': '#ff4f00',
    },
    Countdown11: {
      '--countdown-accent': '#ff4f00',
      '--countdown-accent-text': '#0a0a0a',
    },
  },
  '12': {
    Header12: {
      '--header-text': '#3b1f33',
    },
    Spot12: {
      '--spot-tag-text': '#3b1f33',
    },
    Breadcrumb12: {
      '--breadcrumb-text': '#3b1f33',
    },
    BannerMain12: {
      '--banner-main-text': '#3b1f33',
    },
    Newsletter12: {
      '--newsletter-title-color': '#3b1f33',
    },
    CategoryDescription12: {
      '--cat-desc-text': '#3b1f33',
    },
  },
  '13': {
    Header13: {
      '--header-text': '#f4f4f0',
      '--header-topbar-text': '#0d0d0d',
      '--cart-text': '#f4f4f0',
      '--cart-button-text': '#0d0d0d',
    },
    Spot13: {
      '--spot-text': '#f4f4f0',
      '--spot-tag-text': '#0d0d0d',
      '--spot-btn-text': '#0d0d0d',
    },
    Breadcrumb13: {
      '--breadcrumb-text': '#f4f4f0',
    },
    Brand13: {
      '--brands-text': '#f4f4f0',
    },
    Categories13: {
      '--categories-title-color': '#f4f4f0',
      '--categories-text': '#f4f4f0',
    },
    BannerMain13: {
      '--banner-main-text': '#f4f4f0',
      '--banner-main-button-text': '#0d0d0d',
    },
    Ruler13: {
      '--ruler-text': '#f4f4f0',
    },
    BannerGrid13: {
      '--banner-grid-title-color': '#f4f4f0',
      '--banner-grid-text': '#f4f4f0',
    },
    ShelfBanner13: {
      '--banner-side-text': '#f4f4f0',
      '--showcase-text': '#f4f4f0',
      '--showcase-title-color': '#f4f4f0',
    },
    Showcase13: {
      '--showcase-text': '#f4f4f0',
      '--showcase-title-color': '#f4f4f0',
    },
    CategoryTitle13: {
      '--cat-title-text': '#f4f4f0',
    },
    HelpFloat13: {
      '--help-bg': '#171717',
      '--help-text': '#f4f4f0',
      '--help-header-text': '#0d0d0d',
    },
    PopupNews13: {
      '--popup-text': '#f4f4f0',
      '--popup-button-text': '#0d0d0d',
    },
    Newsletter13: {
      '--newsletter-title-color': '#0d0d0d',
      '--newsletter-desc-color': '#0d0d0d',
      '--newsletter-button-text': '#c8ff2e',
    },
    ClientReview13: {
      '--socialproof-text': '#f4f4f0',
    },
    CategoryMain13: {
      '--cat-main-text': '#f4f4f0',
    },
    CategoryDescription13: {
      '--cat-desc-text': '#f4f4f0',
    },
    ProductDescription13: {
      '--prod-desc-text': '#f4f4f0',
    },
    ProductInfo13: {
      '--pdp-text': '#f4f4f0',
      '--pdp-button-text': '#0d0d0d',
    },
    ProductReviews13: {
      '--prod-reviews-text': '#f4f4f0',
    },
    ProductRelated13: {
      '--showcase-text': '#f4f4f0',
      '--showcase-title-color': '#f4f4f0',
    },
    Countdown13: {
      '--countdown-text': '#f4f4f0',
    },
    Editorial13: {
      '--editorial-text': '#f4f4f0',
    },
  },
  '14': {
    Spot14: {
      '--spot-tag-text': '#0b1b33',
    },
    Footer14: {
      '--footer-accent': '#d9f99d',
    },
    BannerMain14: {
      '--banner-main-accent': '#d9f99d',
    },
    HelpFloat14: {
      '--help-header-bg': '#0b1b33',
    },
    PopupNews14: {
      '--popup-accent': '#d9f99d',
    },
    Countdown14: {
      '--countdown-accent': '#d9f99d',
    },
    // D2-06 (18/11/2026): botões "ativos" leem o primário da marca (#e4002b na 14); o navy do
    // desenho fica no Nível 1 de texto de cada seção para o template não mudar.
    CategoryMain14: {
      '--cat-main-text': '#0b1b33',
    },
    ProductInfo14: {
      '--pdp-text': '#0b1b33',
    },
    ProductReviews14: {
      '--prod-reviews-text': '#0b1b33',
    },
    Editorial14: {
      '--editorial-text': '#0b1b33',
      '--editorial-bg': '#f1f4f8',
    },
  },
  '15': {
    Header15: {
      '--header-bg': '#faf8f4',
      '--header-text': '#1a1714',
      '--header-accent': '#7a5f1c',
      '--header-topbar-text': '#faf8f4',
    },
    Spot15: {
      '--spot-tag-bg': '#7a5f1c',
      '--spot-tag-text': '#faf8f4',
      '--spot-btn-text': '#faf8f4',
    },
    Breadcrumb15: {
      '--breadcrumb-accent': '#7a5f1c',
    },
    Footer15: {
      '--footer-accent': '#c9a961',
    },
    Brand15: {
      '--brands-accent': '#7a5f1c',
    },
    Categories15: {
      '--categories-accent': '#7a5f1c',
    },
    BannerMain15: {
      '--banner-main-text': '#faf8f4',
      '--banner-main-button-bg': '#faf8f4',
    },
    Ruler15: {
      '--ruler-icon': '#7a5f1c',
    },
    BannerGrid15: {
      '--banner-grid-accent': '#7a5f1c',
    },
    ShelfBanner15: {
      '--banner-side-text': '#faf8f4',
      '--showcase-accent': '#7a5f1c',
    },
    Showcase15: {
      '--showcase-accent': '#7a5f1c',
    },
    CategoryTitle15: {
      '--cat-title-accent': '#7a5f1c',
    },
    HelpFloat15: {
      '--help-header-text': '#faf8f4',
    },
    PopupNews15: {
      '--popup-button-bg': '#7a5f1c',
      '--popup-button-text': '#faf8f4',
    },
    Newsletter15: {
      '--newsletter-desc-color': '#4a433c',
      '--newsletter-button-text': '#faf8f4',
    },
    ClientReview15: {
      '--socialproof-accent': '#7a5f1c',
    },
    CategoryMain15: {
      '--cat-main-accent': '#7a5f1c',
      '--cat-main-bg': '#faf8f4', // letra dos botões "ativos" (D2-06): o papel do desenho
    },
    CategoryDescription15: {
      '--cat-desc-accent': '#7a5f1c',
    },
    ProductDescription15: {
      '--prod-desc-accent': '#7a5f1c',
    },
    ProductInfo15: {
      '--pdp-accent': '#7a5f1c',
      '--pdp-button-text': '#faf8f4',
      '--pdp-bg': '#faf8f4', // letra do tamanho selecionado (D2-06): o papel do desenho
    },
    ProductReviews15: {
      '--prod-reviews-accent': '#7a5f1c',
      '--prod-reviews-bg': '#faf8f4', // letra da página ativa e do "Enviar" (D2-06)
    },
    ProductRelated15: {
      '--showcase-accent': '#7a5f1c',
    },
    Countdown15: {
      '--countdown-accent': '#7a5f1c',
    },
    Editorial15: {
      '--editorial-accent': '#7a5f1c',
    },
  },
  '16': {
    Header16: {
      '--header-text': '#2a2350',
      '--header-topbar-text': '#2a2350',
    },
    Spot16: {
      '--spot-tag-bg': '#ffc93c',
      '--spot-tag-text': '#2a2350',
    },
    Breadcrumb16: {
      '--breadcrumb-bg': '#fffbf2',
    },
    BannerMain16: {
      '--banner-main-text': '#2a2350',
    },
    Ruler16: {
      '--ruler-bg': '#22b8a7',
      '--ruler-text': '#2a2350',
    },
    ShelfBanner16: {
      '--banner-side-text': '#2a2350',
    },
    CategoryTitle16: {
      '--cat-title-text': '#2a2350',
    },
    PopupNews16: {
      '--popup-text': '#2a2350',
    },
    Newsletter16: {
      '--newsletter-button-text': '#2a2350',
    },
    ProductDescription16: {
      '--prod-desc-text': '#2a2350',
      '--prod-desc-accent': '#22b8a7',
    },
    ProductInfo16: {
      '--pdp-text': '#2a2350',
      '--pdp-accent': '#ffc93c',
      '--pdp-bg': '#fffbf2', // letra do "Calcular" (D2-06): o papel do desenho
    },
    ProductReviews16: {
      '--prod-reviews-text': '#2a2350', // fundo da página ativa e do "Enviar" (D2-06): o navy do desenho
      '--prod-reviews-bg': '#fffbf2',
    },
    Countdown16: {
      '--countdown-accent-text': '#2a2350',
    },
  },
  '17': {
    Header17: {
      '--header-text': '#0e2f38',
    },
    Spot17: {
      '--spot-tag-text': '#0e2f38',
    },
    Footer17: {
      '--footer-bg': '#0e2f38',
      '--footer-accent': '#ffa24c',
    },
    BannerMain17: {
      '--banner-main-text': '#0e2f38',
    },
    ShelfBanner17: {
      '--showcase-text': '#0e2f38',
    },
    Showcase17: {
      '--showcase-text': '#0e2f38',
    },
    PopupNews17: {
      '--popup-text': '#0e2f38',
    },
    Newsletter17: {
      '--newsletter-button-text': '#0e2f38',
    },
    CategoryMain17: {
      '--cat-main-text': '#0e2f38',
    },
    ProductInfo17: {
      '--pdp-text': '#0e2f38',
    },
    ProductReviews17: {
      '--prod-reviews-text': '#0e2f38', // fundo da página ativa (D2-06): o escuro do desenho
    },
    ProductRelated17: {
      '--showcase-text': '#0e2f38',
    },
    Countdown17: {
      '--countdown-accent-text': '#0e2f38',
    },
  },
  '18': {
    Header18: {
      '--header-badge-text': '#0f2238',
      '--cart-button-text': '#0b2a10',
    },
    Spot18: {
      '--spot-tag-bg': '#1a27c8',
      '--spot-btn-text': '#0b2a10',
    },
    Newsletter18: {
      '--newsletter-title-color': '#0f2238',
    },
    CategoryMain18: {
      '--cat-main-button-text': '#0b2a10',
      '--cat-main-badge-text': '#0f2238',
    },
    ProductInfo18: {
      '--pdp-button-text': '#0b2a10',
    },
  },
};

export type TemplateCompleto = {
  /** Valor de `template` no catálogo ("9"). */
  template: string;
  /** "09 · Editorial" ou "Template 01". */
  nome: string;
  /** Itens da família na plataforma, um por peça, já na ordem de aplicação. */
  itens: { layoutKey: LayoutKey; item: LayoutItem }[];
  /** Thumbs da prévia: header, banner principal, vitrine e footer. */
  previa: string[];
  /** Paleta e fontes globais do desenho, quando a família tem. */
  tema?: TemaDaFamilia;
  /** Quantas peças ganham variáveis de Nível 1 próprias (NIVEL1_DAS_FAMILIAS). */
  comCorPropria: number;
};

function pad(template: string) {
  return template.padStart(2, '0');
}

export function nomeDoTemplate(template: string): string {
  const nome = NOMES[template];
  return nome ? `${pad(template)} · ${nome}` : `Template ${pad(template)}`;
}

function posicao(item: LayoutItem): number {
  const pagina = item.pagina[0];
  const lista = ORDEM[pagina] ?? [];
  const i = lista.indexOf(item.selection);
  if (i >= 0) return i;
  if (CAMADAS.includes(item.selection))
    return 2000 + CAMADAS.indexOf(item.selection);
  return 1000;
}

/** Os itens de uma família numa plataforma, sem slot singleton repetido. */
function itensDaFamilia(template: string, platform: Platform) {
  const todos = (Object.keys(LAYOUTS) as LayoutKey[]).flatMap(layoutKey =>
    LAYOUTS[layoutKey].items
      .filter(i => i.template === template && i.platforms.includes(platform))
      .map(item => ({ layoutKey, item }))
  );
  const vistos = new Set<string>();
  const unicos = todos.filter(({ item }) => {
    const unico =
      NON_DUPLICABLE_SELECTIONS.has(item.selection) ||
      item.selection === 'showcase';
    if (!unico) return true;
    const chave = `${item.pagina[0]}:${item.selection}`;
    if (vistos.has(chave)) return false;
    vistos.add(chave);
    return true;
  });
  // `sort` é estável: empate mantém a ordem do catálogo.
  return unicos.sort((a, b) => posicao(a.item) - posicao(b.item));
}

function completa(itens: { item: LayoutItem }[]): boolean {
  return (Object.keys(SLOTS_OBRIGATORIOS) as Pagina[]).every(pagina =>
    SLOTS_OBRIGATORIOS[pagina].every(sel =>
      itens.some(
        ({ item }) => item.selection === sel && item.pagina.includes(pagina)
      )
    )
  );
}

/** Templates completos na plataforma, do mais novo para o mais antigo. */
export function templatesCompletos(
  platform: Platform | null
): TemplateCompleto[] {
  if (!platform) return [];
  const familias = new Set(
    Object.values(LAYOUTS).flatMap(s => s.items.map(i => i.template))
  );
  return [...familias]
    .map(template => ({ template, itens: itensDaFamilia(template, platform) }))
    .filter(({ itens }) => completa(itens))
    .sort((a, b) => Number(b.template) - Number(a.template))
    .map(({ template, itens }) => {
      const thumb = (sel: string) =>
        itens.find(({ item }) => item.selection === sel)?.item.image ?? '';
      return {
        template,
        nome: nomeDoTemplate(template),
        itens,
        tema: TEMA_DAS_FAMILIAS[template],
        comCorPropria: itens.filter(
          ({ item }) => NIVEL1_DAS_FAMILIAS[template]?.[item.component]
        ).length,
        previa: ['header', 'banner-main', 'showcase', 'footer']
          .map(thumb)
          .filter(Boolean),
      };
    });
}

/**
 * A paleta e as fontes com que a família fica, partindo de `base`: a mesma
 * regra do `vestirTemplate` do editor — a família sobrepõe só o que define, e as
 * três cores de texto sobre fundo saem do contraste com o fundo resultante. A
 * vitrine `/templates` passa `TEMA_INICIAL`, que é com o que uma aba nova do
 * editor aplica a família; o estágio `2-vitrine` do funil compara os dois.
 */
export function temaDoTemplate(
  t: TemplateCompleto,
  base: { colors: FrameColors; fonts: FrameFonts }
): { colors: FrameColors; fonts: FrameFonts } {
  const cores = { ...base.colors, ...t.tema?.colors };
  return {
    colors: {
      ...cores,
      colorPrimaryText: contrastOn(cores.colorPrimaryBackground),
      colorSecondaryText: contrastOn(cores.colorSecondaryBackground),
      colorTertiary: contrastOn(cores.colorTertiaryBackground),
    },
    fonts: t.tema?.fonts ?? base.fonts,
  };
}

/**
 * Os pinos de Nível 1 que a família do item fixa nele (`NIVEL1_DAS_FAMILIAS`),
 * já como o pedaço de `LayoutSelection` que os carrega — `{}` quando não há.
 *
 * Toda porta por onde uma seção NASCE passa por aqui: o template completo
 * (`selecoesDoTemplate`), o picker (`toggleSelection`) e a LP inicial
 * (`lpInicial`). Antes só o template os copiava, e a mesma seção ficava com a cor
 * do desenho ou com a do global conforme a porta (D1-04, decisão de 18/11/2026).
 */
export function pinosDoTemplate(
  item: Pick<LayoutItem, 'template' | 'component'>
): { variables?: Record<string, string> } {
  const variables = NIVEL1_DAS_FAMILIAS[item.template]?.[item.component];
  // Cópia: o objeto do mapa não pode virar estado mutável de uma seção.
  return variables ? { variables: { ...variables } } : {};
}

/** Uma seção da sequência do desenho: o componente e, se precisar, o conteúdo dela. */
type SecaoDoDesenho = { component: string; content?: ConteudoDaSecao };

const TITULO = (title: string): SecaoDoDesenho => ({
  component: 'Showcase18',
  content: { title },
});

/** Os depoimentos da loja na categoria e no produto: com o título e o apoio do desenho
 * (na home o bloco vem sem eles). Na PDP o desenho usa este bloco, não o de avaliações
 * do produto. */
const DEPOIMENTOS: SecaoDoDesenho = {
  component: 'ClientReview18',
  content: {
    title: 'O que nossos clientes falam da loja?',
    subtitle: 'Avaliações reais coletadas pelo site Avaliações Verificadas',
  },
};

/**
 * A sequência do desenho, página a página, da família cujo desenho NÃO é "uma seção
 * por slot" na `ORDEM` padrão. A 18 (protótipo da loja de esporte) repete vitrine
 * e banners na home, põe a faixa de despacho entre as vitrines e leva benefícios,
 * fotos de clientes, depoimentos da loja, "sobre" e newsletter à categoria e ao produto;
 * a descrição de SEO da categoria, as avaliações do produto e os relacionados não
 * estão no desenho.
 *
 * Cada entrada vira uma seção com a página DA ENTRADA, não a do item (o export
 * agrupa pela página da seção — ver `mapToConfig` em useLayoutGenerator), e com o
 * `content` dela como Nível 1 (o título de cada vitrine, os banners largos).
 * Página fora do mapa e as camadas (`CAMADAS`) seguem o padrão. Componente que a
 * plataforma não tem fica de fora.
 */
export const COMPOSICAO_DAS_FAMILIAS: Record<
  string,
  Partial<Record<Exclude<Pagina, 'common'>, SecaoDoDesenho[]>>
> = {
  '18': {
    home: [
      { component: 'BannerMain18' },
      { component: 'Ruler18' },
      { component: 'Categories18' },
      TITULO('Acabaram de chegar'),
      { component: 'BannerGrid18' },
      TITULO('Últimas unidades'),
      { component: 'Despacho18' },
      TITULO('Produtos exclusivos'),
      {
        component: 'BannerGrid18',
        content: {
          banners: [
            { format: 'wide', url: '/lancamentos', imageAlt: 'Lançamentos da temporada' },
            { format: 'wide', url: '/treino', imageAlt: 'Linha de treino' },
          ],
        },
      },
      TITULO('Para quem joga vôlei'),
      TITULO('Para quem malha'),
      TITULO('Camisetas para o dia a dia'),
      { component: 'ClientReview18' },
      { component: 'Editorial18' },
      { component: 'Midia18' },
      { component: 'Newsletter18' },
    ],
    category: [
      { component: 'CategoryTitle18' },
      { component: 'CategoryMain18' },
      { component: 'Ruler18' },
      { component: 'Ugc18' },
      DEPOIMENTOS,
      { component: 'Editorial18', content: { title: 'Sobre a loja' } },
      { component: 'Newsletter18' },
    ],
    product: [
      { component: 'ProductInfo18' },
      { component: 'Ugc18' },
      { component: 'ProductDescription18' },
      DEPOIMENTOS,
      { component: 'Ruler18' },
      { component: 'Editorial18', content: { title: 'Sobre a loja' } },
      { component: 'Newsletter18' },
    ],
  },
};

/** As seções da loja com a família inteira, em todas as páginas. */
export function selecoesDoTemplate(t: TemplateCompleto): LayoutSelection[] {
  const secao = (
    { layoutKey, item }: { layoutKey: LayoutKey; item: LayoutItem },
    pagina: string = item.pagina[0],
    content?: ConteudoDaSecao
  ): LayoutSelection => ({
    uid: crypto.randomUUID(),
    id: item.id,
    layoutKey,
    pagina,
    ...pinosDoTemplate(item),
    // Cópia: o conteúdo do mapa não pode virar estado mutável de uma seção.
    ...(content ? { content: structuredClone(content) } : {}),
  });
  const desenho = COMPOSICAO_DAS_FAMILIAS[t.template];
  if (!desenho) return t.itens.map(x => secao(x));

  const porComponente = new Map(t.itens.map(x => [x.item.component, x]));
  const composta = (pagina: string) =>
    pagina in desenho && pagina !== 'common';
  const feitas = new Set<string>();
  return t.itens.flatMap(x => {
    const pagina = x.item.pagina[0];
    if (!composta(pagina) || CAMADAS.includes(x.item.selection))
      return [secao(x)];
    // A página composta entra inteira no lugar do seu primeiro item.
    if (feitas.has(pagina)) return [];
    feitas.add(pagina);
    return (desenho[pagina as Exclude<Pagina, 'common'>] ?? []).flatMap(
      ({ component, content }) => {
        const achado = porComponente.get(component);
        return achado ? [secao(achado, pagina, content)] : [];
      }
    );
  });
}

/**
 * Tokens globais que cada cor do painel "Variáveis globais" escreve — inclusive
 * o texto de contraste que o fundo de marca deriva (`contrastOn`).
 */
export const TOKENS_DA_COR_GLOBAL = {
  colorPrimary: ['--text-primary-color'],
  colorSecondary: ['--text-secundary-color'],
  colorPrimaryBackground: [
    '--background-primary-color',
    '--background-primary-color-safe',
    '--text-color-base',
  ],
  colorSecondaryBackground: [
    '--background-secundary-color',
    '--background-secundary-color-safe',
    '--text-color-secundary',
  ],
  colorTertiaryBackground: [
    '--background-tertiary-color',
    '--background-tertiary-color-safe',
    '--text-tertiary-color',
  ],
  colorFooter: ['--background-footer'],
  colorFooterText: ['--text-color-footer'],
} as const;

/**
 * Os pinos de uma seção que entra pelo picker numa loja que NÃO está com o tema
 * da família dela. Cada pino de cor foi calculado contra `TEMA_DAS_FAMILIAS` da
 * família; onde a cor global da loja é outra, o pino solta e a var volta a seguir
 * o token da loja. Sem isso, metade de um par vinha fixa: o card 12 num tema com
 * fundo terciário escuro ganhava o texto #3B1F33 do desenho sobre o fundo da loja
 * (a etiqueta ilegível do teste da Tray, 16/12/2026). Família sem cores no mapa
 * (01–08) mantém os pinos como antes.
 */
export function pinosNaLoja(
  item: Pick<LayoutItem, 'template' | 'component'>,
  cores: Partial<Record<keyof typeof TOKENS_DA_COR_GLOBAL, string>>
): { variables?: Record<string, string> } {
  const pinos = pinosDoTemplate(item);
  const tema = TEMA_DAS_FAMILIAS[String(Number(item.template))]?.colors as
    | Partial<Record<string, string>>
    | undefined;
  const mapa = TOKEN_DO_NIVEL1[item.component];
  if (!pinos.variables || !tema || !mapa) return pinos;
  const tokens = (
    Object.keys(TOKENS_DA_COR_GLOBAL) as (keyof typeof TOKENS_DA_COR_GLOBAL)[]
  )
    .filter(campo => {
      const daFamilia = tema[campo];
      const atual = cores[campo];
      return (
        daFamilia !== undefined &&
        atual !== undefined &&
        atual.toLowerCase() !== daFamilia.toLowerCase()
      );
    })
    .flatMap(campo => TOKENS_DA_COR_GLOBAL[campo] as readonly string[]);
  const variables = { ...pinos.variables };
  for (const [cssVar, seguidos] of Object.entries(mapa)) {
    if (seguidos.some(t => tokens.includes(t))) delete variables[cssVar];
  }
  return Object.keys(variables).length ? { variables } : {};
}

/** Valor fixado pelo template para a var do componente, se houver. */
function fixoDoTemplate(component: string, cssVar: string): string | undefined {
  for (const familia of Object.values(NIVEL1_DAS_FAMILIAS)) {
    const v = familia[component]?.[cssVar];
    if (v !== undefined) return v;
  }
  return undefined;
}

/**
 * Solta os valores de Nível 1 que um template completo fixou nas seções e que
 * seguem um dos `tokens` — para a cor global que o usuário acabou de mudar voltar
 * a pintar essas seções. Só sai o que AINDA é o valor do template: o que o usuário
 * escolheu no painel da direita fica. Devolve o mesmo array quando nada muda.
 */
export function soltarFixosDoTemplate(
  selecoes: LayoutSelection[],
  tokens: readonly string[]
): LayoutSelection[] {
  let mudou = false;
  const saida = selecoes.map(sel => {
    if (!sel.variables) return sel;
    const item = (
      LAYOUTS as Record<string, { items: { id: string; component: string }[] }>
    )[sel.layoutKey]?.items.find(i => i.id === sel.id);
    const mapa = item && TOKEN_DO_NIVEL1[item.component];
    if (!item || !mapa) return sel;
    const variables = { ...sel.variables };
    let mexeu = false;
    for (const [cssVar, seguidos] of Object.entries(mapa)) {
      if (!seguidos.some(t => tokens.includes(t))) continue;
      if (variables[cssVar] === undefined) continue;
      if (variables[cssVar] !== fixoDoTemplate(item.component, cssVar))
        continue;
      delete variables[cssVar];
      mexeu = true;
    }
    if (!mexeu) return sel;
    mudou = true;
    return { ...sel, variables };
  });
  return mudou ? saida : selecoes;
}

/**
 * Com o que uma aba NOVA do /gerador abre: a plataforma e o template completo
 * aplicados de saída, para o editor não começar numa tela vazia. Trocar aqui
 * muda a entrada de todo mundo; `template` aceita "09" ou "9".
 *
 * Só vale para a aba que começa sem nada (ver `abaSemTrabalho` em
 * utils/editorStorage.ts e a hidratação em useLayoutGenerator): recarregar, o
 * "Editar" do /p e um tema reaberto do histórico nunca passam por aqui.
 */
export const ENTRADA_PADRAO: { platform: Platform; template: string } = {
  platform: 'VTEX',
  template: '09', // 09 · Editorial
};

/**
 * O template de `ENTRADA_PADRAO`, se ele for completo na plataforma. Se deixar
 * de ser (catálogo mudou), null: o editor abre vazio, com o convite do canvas.
 */
export function templatePadrao(
  platform: Platform = ENTRADA_PADRAO.platform
): TemplateCompleto | null {
  const alvo = Number(ENTRADA_PADRAO.template);
  const completos = templatesCompletos(platform);
  // Fora da plataforma padrão (a conta de convidado que não tem VTEX), o mesmo
  // template se ele for completo ali; senão o primeiro completo da plataforma.
  return (
    completos.find(t => Number(t.template) === alvo) ??
    (platform === ENTRADA_PADRAO.platform ? null : (completos[0] ?? null))
  );
}
