import React from 'react';
import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import styles from './index.module.css';

/**
 * Espelha `molecules/Despacho18` do faststore.starter (família 18, Esporte). Mesmo markup, mesmas
 * classes, mesmos `data-role` e as mesmas vars de Nível 1; o CSS é derivado do SCSS de lá.
 * Conteúdo = o mock.ts de lá. A seção fica dentro do envelope `.despacho18Box` (container das
 * @container). Sem divergência deliberada.
 */

export type Despacho18Icon =
  | 'clock'
  | 'truck'
  | 'box'
  | 'bolt'
  | 'store'
  | 'shield';

/** O conteúdo da seção: os campos do `section.schema` do Despacho18. */
interface Despacho18Conteudo {
  icon?: Despacho18Icon;
  /** Trecho do título destacado em amarelo (vem antes do resto do título). */
  highlight?: string;
  /** Resto do título, no branco. */
  title?: string;
  /** Nota em letra miúda sob o título. */
  note?: string;
}

// Conteúdo do mock.ts do starter (textos do desenho `.despacho`).
const MOCK: Despacho18Conteudo = {
  icon: 'clock',
  highlight: 'PEDIDO APROVADO ATÉ O MEIO-DIA',
  title: '— SEU PEDIDO É DESPACHADO NO MESMO DIA*',
  note: '*EXCETO PARA PEDIDOS COM CAMISAS PERSONALIZADAS E CAMISETAS',
};

const ICONES: Record<Despacho18Icon, React.ReactNode> = {
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  truck: (
    <>
      <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </>
  ),
  box: (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="M4 7.5 12 12l8-4.5M12 12v9" />
    </>
  ),
  bolt: <path d="M13 3 5 13.5h6L10 21l8-10.5h-6z" />,
  store: (
    <>
      <path d="M4 10v10h16V10" />
      <path d="M3 10l2-6h14l2 6" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </>
  ),
};

export default function Despacho18() {
  const { icon, highlight, title, note } = useConteudoDaSecao(MOCK);
  if (!highlight && !title && !note) return null;

  return (
    <div className={styles.despacho18Box}>
      <section
        className={styles.despacho18}
        aria-label="Despacho"
        data-role="dp-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <div className={styles.inner}>
          <div className={styles.box}>
            {icon && ICONES[icon] && (
              <span
                className={styles.badge}
                aria-hidden="true"
                data-role="dp-icon"
              >
                <svg
                  className={styles.icon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {ICONES[icon]}
                </svg>
              </span>
            )}
            <div className={styles.copy}>
              {(highlight || title) && (
                <p className={styles.title} data-role="dp-title">
                  {highlight && (
                    <span className={styles.highlight}>{highlight}</span>
                  )}
                  {highlight && title ? ' ' : ''}
                  {title}
                </p>
              )}
              {note && (
                <p className={styles.note} data-role="dp-note">
                  {note}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
Despacho18.conteudoPadrao = MOCK;
