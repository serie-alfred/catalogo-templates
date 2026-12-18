import React from 'react';
import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import styles from './index.module.css';

/**
 * Espelha `organisms/Editorial18` do faststore.starter (família 18, Esporte). Mesmo markup, mesmas
 * classes, mesmos `data-role` e as mesmas vars de Nível 1; o CSS é derivado do SCSS de lá. Conteúdo
 * = o mock.ts de lá (sem arte: vale o placeholder). A seção fica dentro do envelope
 * `.editorial18Box`. Sem divergência deliberada.
 */

export interface Editorial18Paragraph {
  text?: string;
}

/** O conteúdo da seção: os campos do `section.schema` do Editorial18. */
interface Editorial18Conteudo {
  /** Chamada acima do título (ex.: "DESDE 2015"). */
  kicker?: string;
  title?: string;
  paragraphs: Editorial18Paragraph[];
  /** Botão escuro (opcional; sem rótulo, some). */
  ctaLabel?: string;
  ctaUrl?: string;
  image?: string;
  imageAlt?: string;
}

// Conteúdo do mock.ts do starter (texto genérico de loja de vôlei).
const MOCK: Editorial18Conteudo = {
  kicker: 'DESDE 2015',
  title: 'Nossa paixão é o vôlei',
  paragraphs: [
    {
      text: 'A nossa história começou na arquibancada: de torcedores que queriam vestir o time do coração e não encontravam camisas oficiais em um só lugar.',
    },
    {
      text: 'Hoje reunimos as camisas da seleção e dos principais clubes da Liga Nacional, uma coleção exclusiva e acessórios para quem joga, treina e torce pela modalidade.',
    },
    {
      text: 'Cada lançamento passa por uma curadoria feita por quem vive o vôlei, para você entrar em quadra, ou na arquibancada, com o melhor do esporte.',
    },
  ],
  ctaLabel: 'CONHEÇA A LOJA',
  ctaUrl: '/institucional/sobre',
  imageAlt: 'Equipe da loja com camisas oficiais',
};

export default function Editorial18() {
  const { kicker, title, paragraphs, ctaLabel, ctaUrl, image, imageAlt } =
    useConteudoDaSecao(MOCK);
  const textos = paragraphs.filter(p => p.text);
  if (!kicker && !title && !textos.length && !image) return null;

  return (
    <div className={styles.editorial18Box}>
      <section
        className={styles.editorial18}
        aria-label={title || 'Sobre a loja'}
        data-role="ed-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <div className={styles.inner}>
          <div className={styles.copy}>
            {kicker && (
              <span className={styles.kicker} data-role="ed-kicker">
                {kicker}
              </span>
            )}
            {title && (
              <h2 className={styles.title} data-role="ed-title">
                {title}
              </h2>
            )}
            {textos.map((p, i) => (
              <p key={i} className={styles.text} data-role="ed-text">
                {p.text}
              </p>
            ))}
            {ctaLabel && (
              <a className={styles.cta} href={ctaUrl || '#'} data-role="ed-cta">
                {ctaLabel}
              </a>
            )}
          </div>
          <div className={styles.media} data-role="ed-image">
            {image && (
              <img
                src={image}
                alt={imageAlt ?? ''}
                width={494}
                height={508}
                loading="lazy"
                decoding="async"
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
Editorial18.conteudoPadrao = MOCK;
