import React from 'react';
import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import styles from './index.module.css';

/**
 * Espelha `organisms/Midia18` do faststore.starter (família 18, Esporte). Mesmo markup, mesmas
 * classes, mesmos `data-role` e as mesmas vars de Nível 1; o CSS é derivado do SCSS de lá.
 * Conteúdo = o mock.ts de lá (sem arte: vale o placeholder). A seção fica dentro do envelope
 * `.midia18Box`. Sem divergência deliberada.
 */

export interface Midia18Item {
  image?: string;
  imageAlt?: string;
  /** Data da matéria, como texto (ex.: "22/02/2024"). */
  date?: string;
  title?: string;
  url?: string;
  /** Rótulo do link (ex.: "Ler mais"). */
  linkLabel?: string;
}

/** O conteúdo da seção: os campos do `section.schema` do Midia18. */
interface Midia18Conteudo {
  title?: string;
  items: Midia18Item[];
  /** Botão centralizado abaixo das matérias. */
  ctaLabel?: string;
  ctaUrl?: string;
}

// Conteúdo do mock.ts do starter (matérias de exemplo, clubes fictícios).
const MOCK: Midia18Conteudo = {
  title: 'SERIE//A na Mídia',
  items: [
    {
      imageAlt: 'Inauguração da loja oficial',
      date: '22/02/2024',
      title:
        'Em parceria com SERIE//A, Clube Litoral lança loja oficial no ginásio do clube',
      url: '#',
      linkLabel: 'Ler mais',
    },
    {
      imageAlt: 'Inauguração da loja especializada',
      date: '22/02/2024',
      title:
        'Com presença de uma campeã olímpica, loja especializada em vôlei é inaugurada em São Paulo',
      url: '#',
      linkLabel: 'Ler mais',
    },
    {
      imageAlt: 'Feira do empreendedor',
      date: '22/02/2024',
      title: 'SERIE//A participa da Feira do Empreendedor do esporte',
      url: '#',
      linkLabel: 'Ler mais',
    },
  ],
  ctaLabel: 'ACESSAR BLOG',
  ctaUrl: '/blog',
};

export default function Midia18() {
  const { title, items, ctaLabel, ctaUrl } = useConteudoDaSecao(MOCK);
  const materias = items.filter(i => i.title || i.image || i.date);
  if (!title && !materias.length && !ctaLabel) return null;

  return (
    <div className={styles.midia18Box}>
      <section
        className={styles.midia18}
        aria-label={title || 'Na mídia'}
        data-role="md-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <div className={styles.inner}>
          {title && (
            <h2 className={styles.heading} data-role="md-title">
              {title}
            </h2>
          )}
          {materias.length > 0 && (
            <div className={styles.list}>
              {materias.map((m, i) => (
                <article key={i} className={styles.item} data-role="md-item">
                  <div className={styles.thumb}>
                    {m.image && (
                      <img
                        src={m.image}
                        alt={m.imageAlt ?? ''}
                        width={650}
                        height={406}
                        loading="lazy"
                        decoding="async"
                      />
                    )}
                  </div>
                  {m.date && <span className={styles.date}>{m.date}</span>}
                  {m.title && <h3 className={styles.name}>{m.title}</h3>}
                  {m.linkLabel && (
                    <a className={styles.link} href={m.url || '#'}>
                      {m.linkLabel}
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
          {ctaLabel && (
            <div className={styles.center}>
              <a className={styles.cta} href={ctaUrl || '#'} data-role="md-cta">
                {ctaLabel}
              </a>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
Midia18.conteudoPadrao = MOCK;
