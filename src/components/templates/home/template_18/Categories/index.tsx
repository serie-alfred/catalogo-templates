import React from 'react';
import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import styles from './index.module.css';

/**
 * Espelha `molecules/Categories18` do faststore.starter (família 18, Esporte). Mesmo markup, mesmas
 * classes, mesmos `data-role` e as mesmas vars de Nível 1; o CSS é derivado do SCSS de lá. Conteúdo
 * = o mock.ts de lá (sem arte: vale o placeholder de cada card). A seção fica dentro do envelope
 * `.categories18Box`. Sem divergência deliberada.
 */

export interface Categories18Category {
  name?: string;
  url?: string;
  /** Imagem do card (200 × 179). Sem imagem, o placeholder. */
  image?: string;
  imageAlt?: string;
}

export interface Categories18Time {
  label?: string;
  url?: string;
}

/** O conteúdo da seção: os campos do `section.schema` do Categories18. */
interface Categories18Conteudo {
  title?: string;
  categories: Categories18Category[];
  /** Rótulo da linha de chips (ex.: "TIMES"). Vazio esconde o rótulo. */
  timesLabel?: string;
  times: Categories18Time[];
}

// Conteúdo do mock.ts do starter (textos do desenho `.cats` e `.times`).
const MOCK: Categories18Conteudo = {
  title: 'Escolha pela categoria',
  categories: [
    { name: 'Seleções', url: '/selecoes' },
    { name: 'Liga Nacional', url: '/liga-nacional' },
    { name: 'Acessórios', url: '/acessorios' },
    { name: 'Retrôs', url: '/retros' },
    { name: 'Camisetas', url: '/camisetas' },
    { name: 'Bermudas', url: '/bermudas' },
    { name: 'Jaquetas', url: '/jaquetas' },
  ],
  timesLabel: 'TIMES',
  times: [
    { label: 'Brasil', url: '/brasil' },
    { label: 'Clube Litoral', url: '/clube-litoral' },
    { label: 'Clube Serra', url: '/clube-serra' },
    { label: 'Clube Planalto', url: '/clube-planalto' },
    { label: 'Clube Atlântico', url: '/clube-atlantico' },
    { label: 'Clube Capital', url: '/clube-capital' },
    { label: 'Clube Interior', url: '/clube-interior' },
    { label: 'Clube Vale', url: '/clube-vale' },
  ],
};

export default function Categories18() {
  const { title, categories, timesLabel, times } = useConteudoDaSecao(MOCK);
  if (!categories.length && !times.length) return null;

  return (
    <div className={styles.categories18Box}>
      <section
        className={styles.categories18}
        aria-label={title || 'Categorias'}
        data-role="ct-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <div className={styles.inner}>
          {title && (
            <h2 className={styles.title} data-role="ct-title">
              {title}
            </h2>
          )}
          {categories.length > 0 && (
            <ul className={styles.cats}>
              {categories.map((c, i) => (
                <li key={i} className={styles.cat} data-role="ct-item">
                  <a className={styles.link} href={c.url || '#'}>
                    <span className={styles.media} data-role="ct-image">
                      {c.image && (
                        <img
                          src={c.image}
                          alt={c.imageAlt ?? ''}
                          width={200}
                          height={179}
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                    </span>
                    {c.name && <span className={styles.name}>{c.name}</span>}
                  </a>
                </li>
              ))}
            </ul>
          )}
          {times.length > 0 && (
            <div className={styles.times} data-role="ct-times">
              {timesLabel && (
                <span className={styles.kicker}>{timesLabel}</span>
              )}
              <ul className={styles.chips}>
                {times.map((t, i) => (
                  <li key={i}>
                    <a
                      className={styles.chip}
                      href={t.url || '#'}
                      data-role="ct-chip"
                    >
                      {t.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
Categories18.conteudoPadrao = MOCK;
