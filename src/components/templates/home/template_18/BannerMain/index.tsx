import React, { useRef, useState } from 'react';
import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import styles from './index.module.css';

/**
 * Espelha `organisms/BannerMain18` do faststore.starter (família 18, Esporte). Mesmo markup, mesmas
 * classes, mesmos `data-role` e as mesmas vars de Nível 1; o CSS é derivado do SCSS de lá. Conteúdo
 * = o mock.ts de lá. A seção fica dentro do envelope `.bannerMain18Box` (container das @container).
 * Sem divergência deliberada: sem arte no mock, vale o placeholder do CSS.
 */

export interface BannerMain18Slide {
  url?: string;
  imageDesktop?: string;
  imageMobile?: string;
  imageAlt?: string;
}

/** O conteúdo da seção: os campos do `section.schema` do BannerMain18. */
interface BannerMain18Conteudo {
  slides: BannerMain18Slide[];
}

// Conteúdo do mock.ts do starter: um slide só (1 banner = sem pontos nem setas).
const MOCK: BannerMain18Conteudo = {
  slides: [
    { url: '/s', imageAlt: 'Coleção de camisas oficiais — ver produtos' },
  ],
};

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

export default function BannerMain18() {
  const { slides } = useConteudoDaSecao(MOCK);
  const [atual, setAtual] = useState(0);
  const toqueX = useRef<number | null>(null);

  if (!slides.length) return null;
  const total = slides.length;
  const ir = (i: number) => setAtual((i + total) % total);
  const idx = Math.min(atual, total - 1);
  const s = slides[idx];

  return (
    <div className={styles.bannerMain18Box}>
      <section
        className={styles.bannerMain18}
        aria-roledescription="carrossel"
        aria-label="Destaques"
        data-role="bm-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <div className={styles.inner}>
          <div
            className={styles.frame}
            onTouchStart={e => (toqueX.current = e.touches[0].clientX)}
            onTouchEnd={e => {
              if (toqueX.current === null || total < 2) return;
              const dx = e.changedTouches[0].clientX - toqueX.current;
              toqueX.current = null;
              if (Math.abs(dx) > 40) ir(idx + (dx < 0 ? 1 : -1));
            }}
          >
            <a
              className={styles.media}
              href={s.url || '#'}
              aria-label={s.imageAlt || 'Ver destaque'}
              data-role="bm-image"
            >
              {(s.imageDesktop || s.imageMobile) && (
                <picture className={styles.art}>
                  {s.imageMobile && (
                    <source media="(max-width: 960px)" srcSet={s.imageMobile} />
                  )}
                  <img
                    src={s.imageDesktop || s.imageMobile}
                    alt=""
                    width={1920}
                    height={510}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                </picture>
              )}
            </a>
            {total > 1 && (
              <>
                <button
                  type="button"
                  className={`${styles.arrow} ${styles.arrowPrev}`}
                  onClick={() => ir(idx - 1)}
                  aria-label="Slide anterior"
                  data-role="bm-prev"
                >
                  <Chevron dir="prev" />
                </button>
                <button
                  type="button"
                  className={`${styles.arrow} ${styles.arrowNext}`}
                  onClick={() => ir(idx + 1)}
                  aria-label="Próximo slide"
                  data-role="bm-next"
                >
                  <Chevron dir="next" />
                </button>
              </>
            )}
          </div>
          {total > 1 && (
            <div className={styles.dots} data-role="bm-nav">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  className={styles.dotBtn}
                  onClick={() => ir(i)}
                  aria-current={i === idx}
                  aria-label={
                    i === idx ? `Slide ${i + 1}, atual` : `Slide ${i + 1}`
                  }
                  data-role="bm-dot"
                >
                  <span
                    className={`${styles.dot}${i === idx ? ` ${styles.dotOn}` : ''}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
BannerMain18.conteudoPadrao = MOCK;
