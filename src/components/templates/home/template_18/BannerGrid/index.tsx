import React from 'react';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import styles from './index.module.css';

/**
 * Espelha `molecules/BannerGrid18` do faststore.starter (família 18, Esporte). Mesmo markup, mesmas
 * classes, mesmos `data-role` e as mesmas vars de Nível 1; o CSS é derivado do SCSS de lá. Conteúdo
 * = o mock.ts de lá (dois quadrados, sem arte: vale o placeholder). A seção fica dentro do envelope
 * `.bannerGrid18Box`. Sem divergência deliberada.
 */

export type BannerGrid18Format = 'square' | 'wide';

export interface BannerGrid18Banner {
  /** Formato da arte: quadrado (640 × 640) ou largo (1280 × 640). */
  format?: BannerGrid18Format;
  url?: string;
  imageDesktop?: string;
  imageMobile?: string;
  imageAlt?: string;
}

/** O conteúdo da seção: os campos do `section.schema` do BannerGrid18. */
interface BannerGrid18Conteudo {
  banners: BannerGrid18Banner[];
}

// Conteúdo do mock.ts do starter.
const MOCK: BannerGrid18Conteudo = {
  banners: [
    {
      format: 'square',
      url: '/camisas',
      imageAlt: 'Camisas oficiais da temporada',
    },
    {
      format: 'square',
      url: '/acessorios',
      imageAlt: 'Acessórios para treinar',
    },
  ],
};

export default function BannerGrid18() {
  const { banners } = useConteudoDaSecao(MOCK);
  if (!banners.length) return null;

  return (
    <div className={styles.bannerGrid18Box}>
      <section
        className={styles.bannerGrid18}
        aria-label="Destaques"
        data-role="bg-root"
      >
        <ul className={styles.grid}>
          {banners.map((b, i) => {
            const largo = b.format === 'wide';
            return (
              <li key={i} className={styles.item} data-role="bg-item">
                <a
                  className={`${styles.card}${largo ? ` ${styles.wide}` : ''}`}
                  href={b.url || '#'}
                  aria-label={b.imageAlt || undefined}
                >
                  <span className={styles.art} data-role="bg-image">
                    {(b.imageDesktop || b.imageMobile) && (
                      <picture>
                        {b.imageMobile && (
                          <source
                            media="(max-width: 960px)"
                            srcSet={b.imageMobile}
                          />
                        )}
                        <img
                          src={b.imageDesktop || b.imageMobile}
                          alt={b.imageAlt ?? ''}
                          width={largo ? 1280 : 640}
                          height={640}
                          loading="lazy"
                          decoding="async"
                        />
                      </picture>
                    )}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
BannerGrid18.conteudoPadrao = MOCK;
