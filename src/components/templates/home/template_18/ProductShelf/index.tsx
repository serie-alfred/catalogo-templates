'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import {
  deProduto18,
  ProductCard18,
  FONTES_18,
  PRODUTOS_18,
} from '@/components/templates/common/template_18/Spot';
import CardDaLoja from '@/components/templates/CardDaLoja';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';

/**
 * Espelha `molecules/ProductShelf18` do faststore.starter — o núcleo da vitrine 18
 * (`Showcase18` = ProductShelfCustom18). Mesmo markup, mesmas classes e `data-role`; os cards são
 * o ProductCard18 (common/template_18/Spot).
 *
 * A folha mora na réplica (Showcase) e chega aqui por prop, como na família 17. Produtos = os de
 * exemplo do Spot18 (o mock.ts do núcleo de lá usa os mesmos, sem foto). O card é o da loja
 * (`CardDaLoja`): sem Card de Produto escolhido, ou com o Spot18, o ProductCard18.
 *
 * Divergências deliberadas: sem consulta de coleção nem analytics (`view_item_list`), e sem a
 * raiz de seção do organism (`div.productShelfCustom18`, que lá só recebe as variáveis do painel;
 * aqui quem as recebe é o envelope do canvas).
 */

type Estilos = Record<string, string>;

export type ProductShelf18Props = {
  styles: Estilos;
  title?: string;
  viewAllLabel?: string;
  viewAllUrl?: string;
  tagLabel?: string;
};

const Seta = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const Chevron = ({ dir }: { dir: 'prev' | 'next' }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={dir === 'next' ? 'm9 6 6 6-6 6' : 'm15 6-6 6 6 6'} />
  </svg>
);

export default function ProductShelf18({
  styles: style,
  title,
  viewAllLabel,
  viewAllUrl,
  tagLabel,
}: ProductShelf18Props) {
  const daLoja = useProdutosDaLoja();
  const produtos = daLoja ? daLoja.map(deProduto18) : PRODUTOS_18;
  const listName = title || '';

  const railRef = useRef<HTMLUListElement>(null);
  const [trilho, setTrilho] = useState({ inicio: true, fim: true });
  const medir = useCallback(() => {
    const el = railRef.current;
    if (!el || !el.clientWidth) return;
    setTrilho({
      inicio: el.scrollLeft <= 1,
      fim: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
    });
  }, []);
  useEffect(() => {
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, [medir, produtos.length]);
  const passo = (dir: 1 | -1) => {
    const el = railRef.current;
    if (el)
      el.scrollBy({
        left: dir * el.clientWidth,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      });
  };

  if (!produtos.length) return null;

  return (
    <div className={style.productShelf18Box} data-lista="productShelf18">
      <section
        className={style.productShelf18}
        aria-label={listName || undefined}
        data-role="sh-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <div className={style.inner}>
          <div className={style.head} data-role="sh-head">
            {title && (
              <h2 className={style.title} data-role="sh-title">
                {title}
              </h2>
            )}
            <div className={style.tools}>
              {viewAllLabel && (
                <a
                  className={style.viewAll}
                  href={viewAllUrl || '#'}
                  data-role="sh-view-all"
                >
                  {viewAllLabel}
                  <Seta />
                </a>
              )}
              <button
                type="button"
                className={style.arrow}
                onClick={() => passo(-1)}
                disabled={trilho.inicio}
                aria-label="Produtos anteriores"
                data-role="sh-prev"
              >
                <Chevron dir="prev" />
              </button>
              <button
                type="button"
                className={style.arrow}
                onClick={() => passo(1)}
                disabled={trilho.fim}
                aria-label="Próximos produtos"
                data-role="sh-next"
              >
                <Chevron dir="next" />
              </button>
            </div>
          </div>
          <ul
            ref={railRef}
            className={style.rail}
            onScroll={medir}
            tabIndex={0}
            aria-label={listName || 'Produtos'}
            data-role="sh-list"
          >
            {produtos.map((p, i) => (
              <li key={p.id || i} className={style.slide}>
                <CardDaLoja familia="Spot18" produto={daLoja?.[i]}>
                  <ProductCard18
                    product={p}
                    badge={daLoja?.[i]?.badge || tagLabel}
                  />
                </CardDaLoja>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
