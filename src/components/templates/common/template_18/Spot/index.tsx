import React from 'react';

import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';
import type { ProdutoNormal } from '@/utils/produtos';

import styles from './index.module.css';

/**
 * Espelha `molecules/ProductCard18` do faststore.starter (família 18, Esporte; desenho `Spot18`).
 * Mesmo markup, mesmas classes, mesmos `data-role` e as mesmas vars de Nível 1; o CSS é
 * derivado do SCSS de lá. Conteúdo = `utils/spotMocks/familia18` de lá (camisas de clubes
 * genéricos, joelheira, meião, o esgotado e as notas do palco), sem foto: vale o recorte
 * neutro do quadro.
 *
 * `ProductCard18` é exportado para as vitrines, a PLP e os relacionados da 18. O card não
 * baixa fonte (quem baixa é a seção de lista), igual a lá. Pílulas no canto: o rótulo fixo da
 * lista (`badge`), o "-N%" e "ÚLTIMAS UNIDADES" (estoque real 1 a 5). No hover (só com mouse) sobe
 * o painel escuro "Adicionar rápido · escolha o tamanho". O preço grande é o do Pix, com "no
 * pix" e a linha "R$ preço em até Nx de R$ y sem juros"; sem Pix, o preço principal é o `price`.
 * Esgotado: pílula "Esgotado", nome e preço apagados e "AVISE-ME" com contorno.
 *
 * Divergências deliberadas: sem commerce ("COMPRAR AGORA" não faz nada), sem analytics e com
 * a nota vinda do produto (lá, do `getProductRating`). Sem favoritos, como lá.
 */

export const FONTES_18 =
  'https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800&family=Montserrat:wght@400;500;600;700&display=swap';

export type Produto18 = {
  id: string;
  name: string;
  brand: string;
  price: number;
  listPrice: number;
  /** Melhor parcelamento; 0 some a linha. */
  installments: number;
  installmentValue: number;
  /** Valor no Pix; 0 some o "no pix" e o preço grande vira o `price`. */
  pix: number;
  inStock: boolean;
  /** Tamanhos em estoque (o painel "Adicionar rápido"); vazio some o painel. */
  sizes: string[];
  /** Estoque real de 1 a 5 unidades: acende "ÚLTIMAS UNIDADES". */
  lastUnits?: boolean;
  /** Nota e contagem (lá, `getProductRating`); 0 some as estrelas. */
  rating: number;
  ratingCount: number;
  image?: string;
};

export const produto18 = (
  id: string,
  name: string,
  brand: string,
  price: number,
  listPrice: number,
  installments: number,
  installmentValue: number,
  pix = 0,
  inStock = true,
  sizes: string[] = [],
  rating = 0,
  ratingCount = 0
): Produto18 => ({
  id,
  name,
  brand,
  price,
  listPrice,
  installments,
  installmentValue,
  pix,
  inStock,
  sizes,
  rating,
  ratingCount,
});

const TAM = ['P', 'M', 'G', 'GG'];

/** O mock de `utils/spotMocks/familia18` (com as notas do palco). */
export const PRODUTOS_18: Produto18[] = [
  produto18(
    'camisa-clube-vale-2026-azul-fem',
    'Camisa Clube Vale 2026/27 Azul - Feminina',
    'Clube Vale',
    223,
    229.9,
    6,
    38.32,
    223,
    true,
    TAM,
    4.9,
    38
  ),
  produto18(
    'camisa-clube-interior-2026-preta-masc',
    'Camisa de Jogo Clube Interior 2026/27 Preta - Masculina',
    'Clube Interior',
    223,
    229.9,
    6,
    38.32,
    223,
    true,
    TAM,
    4.8,
    52
  ),
  produto18(
    'camisa-clube-atlantico-2026-branca-masc',
    'Camisa de Jogo Clube Atlântico 2026/27 Branca - Masculina',
    'Clube Atlântico',
    265.91,
    279.9,
    6,
    46.65,
    265.91,
    true,
    TAM,
    4.7,
    27
  ),
  produto18(
    'joelheira-profissional-par',
    'Joelheira Profissional Acolchoada (par)',
    'Linha Exclusiva',
    89.9,
    89.9,
    3,
    29.97,
    87.2,
    true,
    ['P', 'M', 'G'],
    4.6,
    91
  ),
  produto18(
    'meiao-esportivo-cano-alto',
    'Meião Esportivo Cano Alto',
    'Linha Exclusiva',
    39.9,
    39.9,
    1,
    39.9,
    38.7,
    true,
    [],
    4.8,
    64
  ),
];

/** O esgotado do card (estado "Esgotado": sem preço Pix, sem botão de compra). */
export const ESGOTADO_18: Produto18 = produto18(
  'camisa-clube-serra-2026-vermelha-masc',
  'Camisa de Jogo Clube Serra 2026/27 Vermelha - Masculina',
  'Clube Serra',
  249.9,
  249.9,
  0,
  0,
  0,
  false,
  TAM,
  4.8,
  42
);

/** Rótulo fixo de vitrine de exemplo (a pílula azul do desenho). */
export const BADGE_18 = 'PRODUTO OFICIAL';

export const money18 = (n: number) =>
  `R$ ${n
    .toFixed(2)
    .replace('.', ',')
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

const STAR =
  'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z';

/** As 5 estrelas do desenho (14 px); as que passam da nota ficam apagadas. */
const Stars = ({ media }: { media: number }) => (
  <span className={styles.stars} aria-hidden="true">
    {[0, 1, 2, 3, 4].map(i => (
      <svg
        key={i}
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="currentColor"
        opacity={media >= i + 0.5 ? 1 : 0.28}
      >
        <path d={STAR} />
      </svg>
    ))}
  </span>
);

export type ProductCard18Props = {
  product: Produto18;
  /** Rótulo fixo do CMS da lista (igual em todos os cards), na pílula azul. Vazio esconde. */
  badge?: string;
  /** `false` some as estrelas (loja sem app de avaliação). */
  showRating?: boolean;
  /** Contrato do `ProductCard17`: o card 18 não tem coração e ignora. */
  showWishlist?: boolean;
  /** Rótulos vindos do CMS da lista; vazios caem no texto do desenho. */
  buyLabel?: string;
  soldOutLabel?: string;
  soldOutText?: string;
  notifyLabel?: string;
};

export function ProductCard18({
  product,
  badge,
  showRating = true,
  buyLabel,
  soldOutLabel,
  soldOutText,
  notifyLabel,
}: ProductCard18Props) {
  const href = '#';
  const name = product.name;
  const price = product.price;
  const listPrice = product.listPrice ?? price;
  const inStock = product.inStock;
  const discount =
    inStock && listPrice > price
      ? Math.round((1 - price / listPrice) * 100)
      : 0;
  const parcelado = inStock && product.installments > 0;
  const pix = inStock && product.pix ? product.pix : 0;
  const tamanhos = inStock ? product.sizes : [];
  const ultimas = inStock && !!product.lastUnits;
  const comprar = buyLabel || 'COMPRAR AGORA';
  const media = product.rating || 0;
  const total = product.ratingCount || 0;

  return (
    <article
      className={`${styles.productCard18}${inStock ? '' : ` ${styles.soldOut}`}`}
      data-role="spot"
      data-spot="Spot18"
    >
      <div className={styles.media}>
        <a
          className={styles.mediaLink}
          href={href}
          tabIndex={-1}
          aria-hidden="true"
          data-role="spot-image"
        >
          {product.image ? (
            <img
              className={styles.img}
              src={product.image}
              alt={name}
              width={640}
              height={640}
            />
          ) : (
            // Produto sem foto: o recorte neutro do desenho.
            <span className={styles.placeholder} />
          )}
        </a>

        <div className={styles.pills} data-role="spot-tags">
          {!inStock && (
            <span
              className={`${styles.pill} ${styles.pillOut}`}
              data-role="spot-out-of-stock"
            >
              {soldOutLabel || 'Esgotado'}
            </span>
          )}
          {inStock && badge && (
            <span className={styles.pill} data-role="spot-tag">
              {badge}
            </span>
          )}
          {discount > 0 && (
            <span className={styles.pill} data-role="spot-discount">
              -{discount}%
            </span>
          )}
          {ultimas && (
            <span className={`${styles.pill} ${styles.pillWarn}`}>
              ÚLTIMAS UNIDADES
            </span>
          )}
        </div>

        {tamanhos.length > 0 && (
          <div
            className={styles.quick}
            role="group"
            aria-label="Adicionar rápido"
            data-role="spot-quick"
          >
            <span>Adicionar rápido · escolha o tamanho</span>
            <div className={styles.sizes}>
              {tamanhos.map(t => (
                <a
                  key={t}
                  className={styles.size}
                  href={href}
                  aria-label={`Tamanho ${t}: ver ${name}`}
                >
                  {t}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className={styles.info}>
        {showRating ? (
          <div
            className={`${styles.rating}${total > 0 ? '' : ` ${styles.vazio}`}`}
            data-role="spot-rating"
          >
            {total > 0 && (
              <>
                <span className={styles.srOnly}>
                  Nota {media.toFixed(1).replace('.', ',')} de 5
                </span>
                <Stars media={media} />
                <span aria-hidden="true" data-role="spot-rating-count">
                  ({total.toLocaleString('pt-BR')})
                </span>
              </>
            )}
          </div>
        ) : null}

        <h3 className={styles.name}>
          <a href={href} data-role="spot-name">
            {name}
          </a>
        </h3>

        <div className={styles.priceRow} data-role="spot-price">
          {discount > 0 && (
            <s className={styles.listPrice} data-role="spot-list-price">
              <span className={styles.srOnly}>De </span>
              {money18(listPrice)}
            </s>
          )}
          <b className={styles.price}>{money18(pix || price)}</b>
          {pix > 0 && (
            <span className={styles.pix} data-role="spot-pix">
              no pix
            </span>
          )}
        </div>

        {parcelado ? (
          <span className={styles.installment} data-role="spot-installments">
            {pix > 0 ? `${money18(price)} em até ` : 'em até '}
            {product.installments}x de {money18(product.installmentValue)} sem
            juros
          </span>
        ) : (
          <span
            className={`${styles.installment} ${styles.vazio}`}
            aria-hidden="true"
          >
            &nbsp;
          </span>
        )}

        {!inStock && (
          <span className={styles.outText} data-role="spot-unavailable">
            {soldOutText || 'Avisamos por e-mail quando voltar'}
          </span>
        )}
      </div>

      {inStock ? (
        <button
          type="button"
          className={styles.buy}
          aria-label={`${comprar}: ${name}`}
          data-role="spot-buy"
        >
          {comprar}
        </button>
      ) : (
        <a
          className={`${styles.buy} ${styles.notify}`}
          href={href}
          data-role="spot-notify"
        >
          {notifyLabel || 'AVISE-ME'}
        </a>
      )}
    </article>
  );
}

/**
 * Um produto da LOJA (`useProdutosDaLoja`) no formato deste card. As vitrines, a PLP e os
 * relacionados da 18 usam o mesmo, e o `CardDaLoja` o usa quando o card escolhido é este e a
 * lista é de outra família. Sem Pix e sem nota: o cadastro do produto não os tem. Os
 * tamanhos saem da variação de texto cujo nome diz "tamanho" (só as opções disponíveis).
 */
export function deProduto18(p: ProdutoNormal): Produto18 {
  const tam = p.variants.find(
    v => v.tipo === 'texto' && /tamanho/i.test(v.name)
  );
  return {
    id: p.id,
    name: p.name,
    brand: p.brand,
    price: p.price,
    listPrice: p.listPrice,
    installments: p.installments,
    installmentValue: p.installmentValue,
    pix: 0,
    inStock: p.inStock,
    sizes: tam ? tam.options.filter(o => o.available).map(o => o.label) : [],
    rating: 0,
    ratingCount: 0,
    image: p.images[0],
  };
}

/**
 * O item "Spot" mostra o quadro do desenho `Spot18`: Padrão, Hover (painel de tamanhos aberto)
 * e Esgotado lado a lado, com a pílula do desenho na 1ª coluna; no mobile, 2 colunas sem a do
 * hover.
 */
export default function Spot18({
  soCard = false,
  produto,
}: {
  soCard?: boolean;
  /** O produto da loja do slot (via `CardDaLoja`), numa lista de outra família. */
  produto?: ProdutoNormal;
}) {
  const daLoja = useProdutosDaLoja();
  const [padrao] = PRODUTOS_18;
  // Dentro de uma lista (vitrine, grade, relacionados) de qualquer família o spot é só o
  // card (`CardDaLoja`), sem o quadro do desenho nem envelope de container: as
  // @container do card respondem à largura da lista, como as @media na loja.
  if (soCard)
    return (
      <>
        <link rel="stylesheet" href={FONTES_18} />
        <ProductCard18 product={produto ? deProduto18(produto) : padrao} />
      </>
    );
  // No item do catálogo ("Todas as páginas"), os três primeiros produtos da loja ocupam o
  // lugar dos três estados de exemplo.
  const colunas = daLoja
    ? daLoja.slice(0, 3).map((p, i) => ({
        rotulo: `Produto ${i + 1}`,
        produto: deProduto18(p),
        badge: undefined as string | undefined,
        hover: false,
      }))
    : [
        { rotulo: 'Padrão', produto: padrao, badge: BADGE_18, hover: false },
        {
          rotulo: 'Hover · adicionar rápido',
          produto: padrao,
          badge: BADGE_18,
          hover: true,
        },
        { rotulo: 'Esgotado', produto: ESGOTADO_18, badge: undefined, hover: false },
      ];
  return (
    <div className={styles.productCard18Box}>
      <link rel="stylesheet" href={FONTES_18} />
      <div className={styles.spotStage}>
        <div className={styles.spotGrid}>
          {colunas.map((c, i) => (
            <div
              key={i}
              className={`${styles.spotCol}${c.hover ? ` ${styles.spotHoverCol}` : ''}`}
            >
              <span className={styles.spotLabel}>{c.rotulo}</span>
              <ProductCard18 product={c.produto} badge={c.badge} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
