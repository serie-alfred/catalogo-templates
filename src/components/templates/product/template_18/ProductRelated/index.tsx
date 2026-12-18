'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import {
  deProduto18,
  FONTES_18,
  PRODUTOS_18,
  ProductCard18,
} from '@/components/templates/common/template_18/Spot';
import CardDaLoja from '@/components/templates/CardDaLoja';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';

import styles from './index.module.css';

/**
 * Espelha os relacionados da família 18 do faststore.starter: o override
 * `overrides/CrossSellingShelf18` da seção NATIVA `CrossSellingShelf` (moldura
 * `sass/crossSellingShelf18.module.scss`) com o carrossel `Rail18` e o ProductCard18 dentro — o
 * mesmo DOM da seção nativa: `section > h2 + [data-fs-product-shelf] > carrossel`. Os produtos são os
 * de exemplo da família (os do Spot18), ou os da loja.
 *
 * Divergências deliberadas: sem a consulta "quem viu também viu" e sem analytics.
 */

const Seta = ({ dir }: { dir: 'prev' | 'next' }) => (
  <svg
    width="20"
    height="20"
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

/** O conteúdo da seção: o `title` nativo da seção CrossSellingShelf (CMS). */
interface ProductRelated18Conteudo {
  title?: string;
}

const MOCK: ProductRelated18Conteudo = {
  title: 'Quem viu este produto também viu',
};

export default function ProductRelated18() {
  const conteudo = useConteudoDaSecao(MOCK);
  // Os da loja, menos o primeiro (é ele que a PDP mostra), quando há mais de um.
  const daLoja = useProdutosDaLoja();
  const daPdp = daLoja && daLoja.length > 1 ? daLoja.slice(1) : daLoja;
  const produtos = daPdp ? daPdp.map(deProduto18) : PRODUTOS_18.slice(0, 6);
  const railRef = useRef<HTMLUListElement>(null);
  const [trilho, setTrilho] = useState({ inicio: true, fim: true });

  const medir = useCallback(() => {
    const el = railRef.current;
    if (!el || !el.scrollWidth) return;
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
    if (!el) return;
    el.scrollBy({
      left: dir * el.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  };

  if (!produtos.length) return null;

  return (
    <div className={styles.crossSellingShelf18Box}>
      <section
        className={`section section-product-shelf layout__section ${styles.crossSellingShelf18}`}
      >
        <h2 className="text__title-section layout__content">
          {conteudo.title}
        </h2>
        <div data-fs-product-shelf>
          <div
            className={styles.rail18}
            data-lista="crossSellingShelf18"
            id="quem-viu-tambem-viu"
            data-role="rel-carousel"
          >
            {/* As fontes da família (o título é o h2 nativo da seção, fora deste nó). */}
            <link rel="stylesheet" href={FONTES_18} />
            <div className={styles.arrows}>
              <button
                type="button"
                className={styles.arrow}
                onClick={() => passo(-1)}
                disabled={trilho.inicio}
                aria-label="Produtos anteriores"
              >
                <Seta dir="prev" />
              </button>
              <button
                type="button"
                className={styles.arrow}
                onClick={() => passo(1)}
                disabled={trilho.fim}
                aria-label="Próximos produtos"
              >
                <Seta dir="next" />
              </button>
            </div>
            <ul
              ref={railRef}
              className={styles.railList}
              onScroll={medir}
              data-role="rel-list"
            >
              {produtos.map((p, i) => (
                <li key={p.id} className={styles.slide}>
                  <CardDaLoja familia="Spot18" produto={daPdp?.[i]}>
                    <ProductCard18 product={p} badge={daPdp?.[i]?.badge} />
                  </CardDaLoja>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ProductRelated18.conteudoPadrao = MOCK;
