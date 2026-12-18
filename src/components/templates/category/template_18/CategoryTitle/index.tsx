'use client';

import React, { useEffect, useId, useRef, useState } from 'react';

import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useCategoriaDaLoja } from '@/hooks/useCategoriaDaLoja';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';
import { categoriaDoExemplo } from '@/utils/categoriaDaLoja';

import styles from './index.module.css';

/**
 * Espelha `organisms/CategoryTitle18` do faststore.starter (família 18, Esporte; desenho
 * `.cat-head` + `.cat-chips`). Mesmo markup, classes e `data-role`; o CSS é derivado do SCSS de lá.
 * O nome da categoria em Inter 800 com a contagem pequena ao lado, o texto SEO em 2 linhas com
 * "Ler mais"/"Ler menos" (o botão só aparece quando o texto passa de 2 linhas) e os chips de
 * subcategoria.
 *
 * Os campos de CMS são os três rótulos. Lá nome, contagem, texto e chips vêm do contexto da PLP;
 * aqui o nome e o texto são os da categoria da loja (`useCategoriaDaLoja`), a contagem a dos
 * produtos da loja, e os chips os do exemplo do mock.ts de lá. O chip, que lá liga/desliga a
 * subcategoria pela store de busca, aqui alterna num `useState`.
 */

interface Subcat {
  value: string;
  label: string;
}

interface CategoryTitle18Conteudo {
  countLabel?: string;
  readMoreLabel?: string;
  readLessLabel?: string;
}

const MOCK: CategoryTitle18Conteudo = {
  countLabel: 'produtos',
  readMoreLabel: 'Ler mais',
  readLessLabel: 'Ler menos',
};

// O `categoryTitle18MockContexto` do mock.ts de lá.
const TITULO = 'Liga Nacional';
const TOTAL = 24;
const DESCRICAO =
  'As camisas oficiais dos maiores times da Liga Nacional você encontra só aqui. Tem o uniforme do Clube Serra, Clube Atlântico, Clube Capital, Clube Interior, Clube Litoral, Clube Planalto e muito mais. Realize o sonho de ter a camisa do seu time do coração.';
const SUBCATS: Subcat[] = [
  { value: 'clube-litoral', label: 'Clube Litoral' },
  { value: 'clube-serra', label: 'Clube Serra' },
  { value: 'clube-planalto', label: 'Clube Planalto' },
  { value: 'clube-atlantico', label: 'Clube Atlântico' },
  { value: 'clube-capital', label: 'Clube Capital' },
  { value: 'clube-interior', label: 'Clube Interior' },
  { value: 'clube-vale', label: 'Clube Vale' },
];

export default function CategoryTitle18() {
  const categoria = useCategoriaDaLoja();
  const title = categoria?.name || TITULO;
  const description = categoria?.paragrafos.length
    ? categoria.paragrafos.join(' ')
    : categoria
      ? ''
      : DESCRICAO;
  const total = useProdutosDaLoja()?.length ?? TOTAL;
  const { countLabel, readMoreLabel, readLessLabel } = useConteudoDaSecao(MOCK);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [ativa, setAtiva] = useState('');

  // "Ler mais" só quando o texto passa de 2 linhas (mede com o texto recolhido).
  const textoRef = useRef<HTMLParagraphElement>(null);
  const [aberto, setAberto] = useState(false);
  const [passa, setPassa] = useState(false);
  useEffect(() => {
    const el = textoRef.current;
    if (!el) return;
    const medir = () => {
      if (!aberto) setPassa(el.scrollHeight > el.clientHeight + 1);
    };
    medir();
    // Remede quando a caixa muda e quando a fonte chega (com 2 linhas, a caixa não muda).
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(medir);
    ro?.observe(el);
    document.fonts?.ready.then(medir);
    window.addEventListener('resize', medir);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', medir);
    };
  }, [description, aberto]);

  const escolher = (e: React.MouseEvent, value: string) => {
    e.preventDefault();
    setAtiva(a => (a === value ? '' : value));
  };

  return (
    <div className={styles.categoryTitle18Box}>
      <section
        className={styles.categoryTitle18}
        aria-label="Categoria"
        data-role="ct-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <div className={styles.inner}>
          <div className={styles.head}>
            <h1 className={styles.title} data-role="ct-title">
              {title}{' '}
              <small className={styles.count} data-role="ct-count">
                {total.toLocaleString('pt-BR')}
                {countLabel ? ` ${countLabel}` : ''}
              </small>
            </h1>
            {description && (
              <>
                <p
                  id={`${uid}-seo`}
                  ref={textoRef}
                  className={`${styles.seo}${aberto ? ` ${styles.seoOpen}` : ''}`}
                  data-role="ct-description"
                >
                  {description}
                </p>
                {(passa || aberto) && (
                  <button
                    type="button"
                    className={styles.more}
                    aria-expanded={aberto}
                    aria-controls={`${uid}-seo`}
                    onClick={() => setAberto(v => !v)}
                    data-role="ct-more"
                  >
                    {aberto
                      ? readLessLabel || 'Ler menos'
                      : readMoreLabel || 'Ler mais'}
                  </button>
                )}
              </>
            )}
          </div>
          <nav
            className={styles.chips}
            aria-label="Subcategorias"
            data-role="ct-chips"
          >
            <ul className={styles.chipList}>
              {SUBCATS.map(s => {
                const on = ativa === s.value;
                return (
                  <li key={s.value} className={styles.chipItem}>
                    <a
                      className={`${styles.chip}${on ? ` ${styles.chipActive}` : ''}`}
                      href="#"
                      aria-current={on ? 'page' : undefined}
                      onClick={e => escolher(e, s.value)}
                      data-role="ct-chip"
                    >
                      {s.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
CategoryTitle18.conteudoPadrao = MOCK;

/** A categoria de exemplo, para o painel partir do que a tela mostra (FichaDaCategoria). */
CategoryTitle18.categoriaPadrao = categoriaDoExemplo({
  nome: TITULO,
  paragrafos: [DESCRICAO],
});
