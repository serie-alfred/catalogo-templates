'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import { FONTES_13, ProductCard13, produto13, deProduto13, type Produto13 } from '@/components/templates/common/template_13/Spot';
import CardDaLoja from '@/components/templates/CardDaLoja';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';

import styles from './index.module.css';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';

/**
 * Espelha os relacionados da família 13 do faststore.starter (desenho `ProductRelated13`):
 * a moldura da seção NATIVA `CrossSellingShelf` que o override `overrides/CrossSellingShelf13`
 * pele (`section > h2 + [data-fs-product-shelf]`, como o palco `CrossSellingShelf13Stage` de lá
 * a reproduz), com o carrossel `organisms/ProductShowcase13` dentro e o ProductCard13 em cada
 * slot. Mesmo markup, classes e `data-role`; o CSS junta as duas folhas de lá. Produtos = o
 * `mock.ts` do ProductShowcase13. As classes globais do core (`section`,
 * `text__title-section`…) ficam como no DOM nativo; nenhuma regra delas é necessária aqui.
 *
 * Divergências deliberadas: sem a consulta da seção nativa nem analytics.
 */

const PRODUTOS: Produto13[] = [
  produto13('moletom-oversized-logo', 'Moletom Oversized Logo', 349.9, 6, 58.32),
  produto13('calca-cargo-ripstop', 'Calça Cargo Ripstop', 399.9, 6, 66.65),
  produto13('camiseta-boxy-heavy-260g', 'Camiseta Boxy Heavy 260 g', 179.9, 6, 29.98),
  produto13('bone-five-panel-nylon', 'Boné Five Panel Nylon', 149.9, 3, 49.97),
];

const Seta = ({ dir }: { dir: 'prev' | 'next' }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d={dir === 'next' ? 'm9 6 6 6-6 6' : 'm15 6-6 6 6 6'} />
  </svg>
);

/** O conteúdo da seção: o `title` nativo da seção CrossSellingShelf (CMS). */
interface ProductRelated13Conteudo {
  title?: string;
}

const MOCK: ProductRelated13Conteudo = {
  title: 'Quem viu, também viu',
};

export default function ProductRelated13() {
  const conteudo = useConteudoDaSecao(MOCK);
  // Os da loja, menos o primeiro (é ele que a PDP mostra), quando há mais de um.
  const daLoja = useProdutosDaLoja();
  const daPdp = daLoja && daLoja.length > 1 ? daLoja.slice(1) : daLoja;
  const itens = daPdp
    ? daPdp.map(produto => ({ produto, card: deProduto13(produto) }))
    : PRODUTOS.map(card => ({ produto: undefined, card }));

  const railRef = useRef<HTMLUListElement>(null);
  const [trilho, setTrilho] = useState({ inicio: true, fim: true, pos: 0, vis: 1 });

  const medir = useCallback(() => {
    const el = railRef.current;
    if (!el || !el.scrollWidth) return;
    setTrilho({
      inicio: el.scrollLeft <= 1,
      fim: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
      pos: el.scrollWidth > el.clientWidth ? el.scrollLeft / (el.scrollWidth - el.clientWidth) : 0,
      vis: el.scrollWidth ? Math.min(1, el.clientWidth / el.scrollWidth) : 1,
    });
  }, []);

  useEffect(() => {
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, [medir, itens.length]);

  const passo = (dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir * el.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  return (
    <div className={styles.crossSellingShelf13Box}>
      <section className={`section section-product-shelf layout__section ${styles.crossSellingShelf13}`}>
        <h2 className="text__title-section layout__content">{conteudo.title}</h2>
        <div data-fs-product-shelf>
          <div className={styles.productShowcase13} data-lista="productShowcase13" id="quem-viu-tambem-viu" data-role="rel-carousel">
            {/* As fontes da família (o título é o h2 nativo da seção, fora deste nó). */}
            <link rel="stylesheet" href={FONTES_13} />
            <div className={styles.arrows}>
              <button type="button" className={styles.arrow} onClick={() => passo(-1)} disabled={trilho.inicio} aria-label="Produtos anteriores">
                <Seta dir="prev" />
              </button>
              <button type="button" className={styles.arrow} onClick={() => passo(1)} disabled={trilho.fim} aria-label="Próximos produtos">
                <Seta dir="next" />
              </button>
            </div>
            <ul ref={railRef} className={styles.rail} onScroll={medir} data-role="rel-list">
              {itens.map(({ produto, card: p }) => (
                <li key={p.id} className={styles.slide}>
                  <CardDaLoja familia="Spot13" produto={produto}>
                    <ProductCard13 product={p} badge={produto?.badge} />
                  </CardDaLoja>
                </li>
              ))}
            </ul>
            {itens.length > 1 && trilho.vis < 1 && (
              <div className={styles.progress} aria-hidden="true">
                <span style={{ width: `${trilho.vis * 100}%`, left: `${trilho.pos * (1 - trilho.vis) * 100}%` }} />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ProductRelated13.conteudoPadrao = MOCK;
