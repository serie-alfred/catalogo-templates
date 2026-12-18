import React from 'react';
import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import styles from './index.module.css';

/**
 * Espelha `organisms/Ugc18` do faststore.starter (família 18, Esporte). Mesmo markup, mesmas
 * classes, mesmos `data-role` e as mesmas vars de Nível 1; o CSS é derivado do SCSS de lá.
 * Conteúdo = o mock.ts de lá (sem foto: vale o placeholder). A seção fica dentro do envelope
 * `.ugc18Box`. Sem divergência deliberada.
 */

export interface Ugc18Item {
  image?: string;
  imageAlt?: string;
}

/** O conteúdo da seção: os campos do `section.schema` do Ugc18. */
interface Ugc18Conteudo {
  title?: string;
  subtitle?: string;
  items: Ugc18Item[];
}

// Conteúdo do mock.ts do starter (textos do desenho `.ugc`).
const MOCK: Ugc18Conteudo = {
  title: 'Clientes reais usando produtos comprados no SERIE//A',
  subtitle: 'Imagens foram compartilhadas nas redes sociais',
  items: [
    { imageAlt: 'Cliente usando produto comprado no SERIE//A' },
    { imageAlt: 'Cliente usando produto comprado no SERIE//A' },
    { imageAlt: 'Cliente usando produto comprado no SERIE//A' },
    { imageAlt: 'Cliente usando produto comprado no SERIE//A' },
  ],
};

export default function Ugc18() {
  const { title, subtitle, items } = useConteudoDaSecao(MOCK);
  if (!title && !subtitle && !items.length) return null;

  return (
    <div className={styles.ugc18Box}>
      <section
        className={styles.ugc18}
        aria-label={title || 'Fotos de clientes'}
        data-role="ug-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <div className={styles.inner}>
          {(title || subtitle) && (
            <div className={styles.head}>
              {title && (
                <h2 className={styles.title} data-role="ug-title">
                  {title}
                </h2>
              )}
              {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            </div>
          )}
          {items.length > 0 && (
            <div className={styles.grid}>
              {items.map((it, i) => (
                <div key={i} className={styles.photo} data-role="ug-item">
                  {it.image && (
                    <img
                      src={it.image}
                      alt={it.imageAlt ?? ''}
                      width={470}
                      height={748}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
Ugc18.conteudoPadrao = MOCK;
