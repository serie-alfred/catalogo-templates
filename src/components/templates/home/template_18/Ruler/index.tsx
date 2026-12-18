import React from 'react';
import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import styles from './index.module.css';

/**
 * Espelha `molecules/BenefitsStrip18` do faststore.starter (família 18, Esporte). Mesmo markup,
 * mesmas classes, mesmos `data-role` e as mesmas vars de Nível 1; o CSS é derivado do SCSS de lá.
 * Conteúdo = o mock.ts de lá. A seção fica dentro do envelope `.benefitsStrip18Box` (container das
 * @container). Sem divergência deliberada.
 */

export type BenefitsStrip18Icon =
  | 'card'
  | 'truck'
  | 'shield'
  | 'pix'
  | 'exchange'
  | 'store'
  | 'gift';

export interface BenefitsStrip18Benefit {
  icon?: BenefitsStrip18Icon;
  /** Título em negrito (ex.: "Frete grátis"). */
  title?: string;
  /** Linha de apoio logo depois do título. */
  text?: string;
  /** Opcional: o benefício vira link. */
  url?: string;
}

/** O conteúdo da seção: os campos do `section.schema` do BenefitsStrip18. */
interface BenefitsStrip18Conteudo {
  benefits: BenefitsStrip18Benefit[];
}

// Conteúdo do mock.ts do starter (textos do desenho `.bens`).
const MOCK: BenefitsStrip18Conteudo = {
  benefits: [
    {
      icon: 'card',
      title: 'Pague parcelado',
      text: 'em até 6x sem juros no cartão. Desconto de 3% no PIX',
    },
    {
      icon: 'truck',
      title: 'Frete grátis',
      text: 'para o Sul e Sudeste nas compras acima de R$399,90',
    },
    {
      icon: 'shield',
      title: 'Clientes satisfeitos',
      text: 'avaliação com nota 4.7/5 no Avaliações Verificadas',
    },
  ],
};

const ICONES: Record<BenefitsStrip18Icon, React.ReactNode> = {
  card: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18M7 15h4" />
    </>
  ),
  truck: (
    <>
      <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </>
  ),
  pix: (
    <>
      <path d="M12 3l9 9-9 9-9-9z" />
      <path d="M9 12h6" />
    </>
  ),
  exchange: (
    <>
      <path d="M4 9h11a5 5 0 0 1 0 10H8" />
      <path d="m8 5-4 4 4 4" />
    </>
  ),
  store: (
    <>
      <path d="M4 10v10h16V10" />
      <path d="M3 10l2-6h14l2 6" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  gift: (
    <>
      <rect x="3" y="8" width="18" height="5" rx="1" />
      <path d="M5 13v8h14v-8M12 8v13" />
      <path d="M12 8c-2-4-6-3-5 0M12 8c2-4 6-3 5 0" />
    </>
  ),
};

export default function Ruler18() {
  const { benefits } = useConteudoDaSecao(MOCK);
  if (!benefits.length) return null;

  return (
    <div className={styles.benefitsStrip18Box}>
      <section
        className={styles.benefitsStrip18}
        aria-label="Benefícios"
        data-role="rl-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <ul className={styles.list}>
          {benefits.map((b, i) => {
            const corpo = (
              <>
                <span className={styles.badge} aria-hidden="true">
                  {b.icon && ICONES[b.icon] && (
                    <svg
                      className={styles.icon}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {ICONES[b.icon]}
                    </svg>
                  )}
                </span>
                <p className={styles.copy}>
                  {b.title && (
                    <strong className={styles.title}>{b.title}</strong>
                  )}
                  {b.text && <span className={styles.text}>{b.text}</span>}
                </p>
              </>
            );
            return (
              <li key={i} className={styles.item} data-role="rl-item">
                {b.url ? (
                  <a className={styles.row} href={b.url}>
                    {corpo}
                  </a>
                ) : (
                  <div className={styles.row}>{corpo}</div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
Ruler18.conteudoPadrao = MOCK;
