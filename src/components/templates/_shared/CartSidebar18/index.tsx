import React, { useEffect, useRef, useState } from 'react';

import { FONTES_18 } from '@/components/templates/common/template_18/Spot';

import styles from './index.module.css';

/**
 * Espelha `organisms/CartSidebar18` do faststore.starter (família 18, Esporte; `#cart` do
 * protótipo): o minicarrinho que o Header18 abre. Mesmo markup, mesmas classes, mesmos
 * `data-role` e as mesmas vars de Nível 1 (`--cart-*`); o CSS é derivado do SCSS de lá.
 *
 * Gaveta branca à direita (440): "Carrinho (N)" com o fechar redondo; a barra de frete grátis
 * (faixa azul clara, texto e trilho); itens com a foto, o nome, a variação, a quantidade em
 * pílula − / + e o preço da linha, "Remover" sublinhado; no pé, subtotal, a linha Pix,
 * "Finalizar compra" verde e "Continuar comprando" com contorno. Mobile: tela inteira.
 *
 * Divergências deliberadas:
 *  - Sem portal no <body>: as vars do tema vêm de um wrapper acima do componente. Quem dá o
 *    container das `@container` é o envelope `.cartSidebar18Box` (ver "Só no catálogo").
 *  - Sem carrinho real: o item do `mockCart` do starter, o mesmo que o palco mostra. O
 *    contador soma as quantidades, como o `totalItems` do core. + / −, remover e o estado
 *    vazio funcionam só para o usuário ver o comportamento.
 *  - Sem trava de scroll do <body>: no canvas ela travaria o editor.
 */

export type CartSidebar18Props = {
  open: boolean;
  onClose: () => void;
  /** O contador do header acompanha o + / − / remover da gaveta. */
  onTotalChange?: (total: number) => void;
  /** Valor mínimo (R$) do frete grátis; vazio ou 0 esconde a barra. */
  freeShippingMin?: number;
  /** Desconto do Pix (%) da config da loja; vazio ou 0 esconde a linha Pix. */
  pixDiscountPercent?: number;
};

type ItemCarrinho18 = {
  id: string;
  name: string;
  variations: Record<string, string>;
  price: number;
  quantity: number;
};

// O mesmo item do `mockCart` global do starter (`utils/mockCart`), como nas outras famílias.
// A foto fica de fora (a URL da origem é de CDN de loja); vale o quadro claro do `.lineImage`.
const ITENS_18: ItemCarrinho18[] = [
  {
    id: 'mock-cart-item-4077-281G',
    name: 'Sapato Masculino Preto Liverpool',
    variations: { Cor: 'Preto', Tamanho: '41' },
    price: 287.92,
    quantity: 1,
  },
];

/** Quantidade inicial do carrinho de exemplo — o Header18 usa no contador. */
export const CART_18_QUANTIDADE = ITENS_18.reduce((n, i) => n + i.quantity, 0);

const format = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const svg = (w: number, children: React.ReactNode, sw = '1.8') => (
  <svg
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
  close: svg(20, <path d="M6 6l12 12M18 6 6 18" />),
  minus: svg(16, <path d="M5 12h14" />, '2'),
  plus: svg(16, <path d="M12 5v14M5 12h14" />, '2'),
};

function CartLine18({
  item,
  onQuantity,
  onRemove,
}: {
  item: ItemCarrinho18;
  onQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}) {
  const variacao = Object.keys(item.variations)
    .filter(k => item.variations[k])
    .map(k => `${k}: ${item.variations[k]}`)
    .join(' · ');
  const name = item.name;

  return (
    <li className={styles.line} data-role="cart-item">
      <span className={styles.lineImage} />
      <div className={styles.lineBody}>
        <span className={styles.lineName} data-role="cart-item-name">
          {name}
        </span>
        {variacao && <span className={styles.lineVariation}>{variacao}</span>}
        <div className={styles.lineRow}>
          <div
            className={styles.qty}
            role="group"
            aria-label={`Quantidade de ${name}`}
          >
            <button
              type="button"
              aria-label="Diminuir quantidade"
              disabled={item.quantity <= 1}
              onClick={() => onQuantity(item.id, item.quantity - 1)}
            >
              {Ico.minus}
            </button>
            <span className={styles.qtyValue} aria-live="polite">
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label="Aumentar quantidade"
              onClick={() => onQuantity(item.id, item.quantity + 1)}
            >
              {Ico.plus}
            </button>
          </div>
          <strong className={styles.linePrice} data-role="cart-item-price">
            {format(item.price * item.quantity)}
          </strong>
        </div>
        <button
          type="button"
          className={styles.remove}
          onClick={() => onRemove(item.id)}
          aria-label={`Remover ${name}`}
          data-role="cart-item-remove"
        >
          Remover
        </button>
      </div>
    </li>
  );
}

export default function CartSidebar18({
  open,
  onClose,
  onTotalChange,
  freeShippingMin = 0,
  pixDiscountPercent = 0,
}: CartSidebar18Props) {
  const [items, setItems] = useState<ItemCarrinho18[]>(ITENS_18);
  const closeRef = useRef<HTMLButtonElement>(null);

  const totalItems = items.reduce((n, i) => n + i.quantity, 0);
  const subTotal = items.reduce((n, i) => n + i.price * i.quantity, 0);

  useEffect(() => {
    onTotalChange?.(totalItems);
  }, [totalItems, onTotalChange]);

  const onQuantity = (id: string, quantity: number) => {
    if (quantity < 1) return;
    setItems(prev => prev.map(i => (i.id === id ? { ...i, quantity } : i)));
  };
  const remover = (id: string) =>
    setItems(prev => prev.filter(i => i.id !== id));

  // ESC fecha e o foco vai para o "fechar" ao abrir.
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const minimo = Number(freeShippingMin) || 0;
  const faltam = Math.max(minimo - subTotal, 0);
  const progresso =
    minimo > 0 ? Math.min(100, Math.round((subTotal / minimo) * 100)) : 0;
  const pix = Number(pixDiscountPercent) || 0;
  const subtotalPix = subTotal * (1 - pix / 100);

  return (
    <div className={styles.cartSidebar18Box}>
      <div
        className={`${styles.cartSidebar18}${open ? ` ${styles.open}` : ''}`}
        data-role="cart-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <div className={styles.overlay} onClick={onClose} aria-hidden="true" />
        <aside
          className={styles.drawer}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart18-titulo"
          aria-hidden={!open}
          {...(!open ? ({ inert: true } as Record<string, boolean>) : {})}
        >
          <div className={styles.head}>
            <h2
              id="cart18-titulo"
              className={styles.title}
              data-role="cart-title"
            >
              Carrinho ({totalItems})
            </h2>
            <button
              ref={closeRef}
              type="button"
              className={styles.close}
              onClick={onClose}
              aria-label="Fechar carrinho"
            >
              {Ico.close}
            </button>
          </div>

          {items.length === 0 ? (
            <div className={styles.empty} data-role="cart-empty">
              <p className={styles.emptyText}>Seu carrinho está vazio.</p>
              <button
                type="button"
                className={styles.continue}
                onClick={onClose}
              >
                Continuar comprando
              </button>
            </div>
          ) : (
            <>
              {minimo > 0 && (
                <div className={styles.ship} data-role="cart-free-shipping">
                  <p className={styles.shipText}>
                    {faltam > 0 ? (
                      <>
                        Faltam <b>{format(faltam)}</b> para você ganhar{' '}
                        <b>frete grátis</b>
                      </>
                    ) : (
                      <>
                        Você ganhou <b>frete grátis</b>!
                      </>
                    )}
                  </p>
                  <div
                    className={styles.bar}
                    role="progressbar"
                    aria-label="Progresso para o frete grátis"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progresso}
                  >
                    <i style={{ width: `${progresso}%` }} />
                  </div>
                </div>
              )}

              <ul className={styles.list}>
                {items.map(item => (
                  <CartLine18
                    key={item.id}
                    item={item}
                    onQuantity={onQuantity}
                    onRemove={remover}
                  />
                ))}
              </ul>

              <div className={styles.footer}>
                <div className={styles.row}>
                  <span>Subtotal</span>
                  <b data-role="cart-subtotal">{format(subTotal)}</b>
                </div>
                {pix > 0 && (
                  <div className={`${styles.row} ${styles.pixRow}`}>
                    <span>no pix</span>
                    <b data-role="cart-pix">{format(subtotalPix)}</b>
                  </div>
                )}
                <button
                  type="button"
                  className={styles.checkout}
                  data-role="cart-checkout"
                >
                  Finalizar compra
                </button>
                <button
                  type="button"
                  className={styles.continue}
                  onClick={onClose}
                  data-role="cart-continue"
                >
                  Continuar comprando
                </button>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
