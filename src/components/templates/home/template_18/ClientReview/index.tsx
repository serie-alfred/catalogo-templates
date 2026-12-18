import React from 'react';
import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import styles from './index.module.css';

/**
 * Espelha `organisms/ClientReview18` do faststore.starter (família 18, Esporte). Mesmo markup,
 * mesmas classes, mesmos `data-role` e as mesmas vars de Nível 1; o CSS é derivado do SCSS de lá.
 * Conteúdo = o mock.ts de lá (nota, contagem e textos são do CMS; nada é calculado). A seção fica
 * dentro do envelope `.clientReview18Box`. Sem divergência deliberada.
 */

export interface ClientReview18Review {
  /** Nota de 1 a 5 (estrelas e "5/5"). */
  rating?: number;
  title?: string;
  /** Data da opinião (ex.: "14/12/2026"). */
  date?: string;
  /** Data da experiência de compra (opcional). */
  experienceDate?: string;
  /** Autor, de preferência só as iniciais (ex.: "P.P."). */
  author?: string;
}

/** O conteúdo da seção: os campos do `section.schema` do ClientReview18. */
interface ClientReview18Conteudo {
  title?: string;
  subtitle?: string;
  /** Nota geral, como texto (ex.: "4.7"). Vazia esconde o cartão escuro. */
  score?: string;
  summary?: string;
  sealLabel?: string;
  linkLabel?: string;
  linkUrl?: string;
  reviews: ClientReview18Review[];
}

// Conteúdo do mock.ts do starter (textos do desenho `.revs`; autores só com iniciais).
const MOCK: ClientReview18Conteudo = {
  score: '4.7',
  summary: 'Com base em 877 opiniões submetidas ao controle',
  sealLabel: 'Avaliações Verificadas',
  linkLabel: 'Ver todas as avaliações neste site',
  linkUrl: '/avaliacoes',
  reviews: [
    {
      rating: 5,
      title: 'Super fácil e intuitivo',
      date: '14/12/2026',
      experienceDate: '12/11/2026',
      author: 'P.P.',
    },
    {
      rating: 5,
      title: 'Tudo ótimo com a compra',
      date: '13/12/2026',
      experienceDate: '04/11/2026',
      author: 'M.G.',
    },
    {
      rating: 5,
      title: 'Rápido e fácil',
      date: '12/12/2026',
      experienceDate: '11/11/2026',
      author: 'D.R.',
    },
    {
      rating: 5,
      title: 'Tudo certo. Entrega super rápida e eficiente.',
      date: '06/12/2026',
      experienceDate: '30/10/2026',
      author: 'L.C.',
    },
  ],
};

const STAR =
  'M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.9l-5.3 2.7 1-5.8-4.2-4.1 5.9-.9z';

const Stars = ({
  nota,
  className,
  label,
}: {
  nota: number;
  className: string;
  label: string;
}) => (
  <span className={className} role="img" aria-label={label}>
    {[0, 1, 2, 3, 4].map(i => (
      <svg
        key={i}
        className={nota >= i + 0.5 ? undefined : styles.starOff}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d={STAR} />
      </svg>
    ))}
  </span>
);

const meta = (r: ClientReview18Review) => {
  if (!r.date && !r.author) return '';
  const data = r.date ? `Opinião de ${r.date}` : 'Opinião';
  const exp = r.experienceDate
    ? `, logo após uma experiência de ${r.experienceDate}`
    : '';
  const autor = r.author ? ` por ${r.author}` : '';
  return `${data}${exp}${autor}.`;
};

export default function ClientReview18() {
  const {
    title,
    subtitle,
    score,
    summary,
    sealLabel,
    linkLabel,
    linkUrl,
    reviews,
  } = useConteudoDaSecao(MOCK);
  if (!reviews.length && !score) return null;
  const nota = Math.min(
    5,
    Math.max(0, Number(String(score ?? '').replace(',', '.')) || 0)
  );

  return (
    <div className={styles.clientReview18Box}>
      <section
        className={styles.clientReview18}
        aria-label={title || 'Avaliações'}
        data-role="cr-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <div className={styles.inner}>
          {(title || subtitle) && (
            <div className={styles.head}>
              {title && (
                <h2 className={styles.title} data-role="cr-title">
                  {title}
                </h2>
              )}
              {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            </div>
          )}
          <div className={styles.revs}>
            {score && (
              <div className={styles.score} data-role="cr-score">
                <div className={styles.big}>
                  {score} <small>/ 5</small>
                </div>
                <Stars
                  nota={nota}
                  className={styles.scoreStars}
                  label={`Nota ${score} de 5`}
                />
                {summary && <p className={styles.summary}>{summary}</p>}
                {sealLabel && <b className={styles.seal}>{sealLabel}</b>}
                {linkLabel && (
                  <a
                    className={styles.link}
                    href={linkUrl || '#'}
                    data-role="cr-link"
                  >
                    {linkLabel}
                  </a>
                )}
              </div>
            )}
            {reviews.length > 0 && (
              <ul
                className={styles.rail}
                tabIndex={0}
                aria-label="Avaliações"
                data-role="cr-list"
              >
                {reviews.map((r, i) => {
                  const n = Math.min(5, Math.max(0, Number(r.rating) || 0));
                  return (
                    <li key={i} className={styles.slide}>
                      <article className={styles.rev} data-role="cr-card">
                        {n > 0 && (
                          <Stars
                            nota={n}
                            className={styles.stars}
                            label={`Nota ${n} de 5`}
                          />
                        )}
                        {n > 0 && <b className={styles.nota}>{n}/5</b>}
                        {r.title && (
                          <p className={styles.revTitle}>{r.title}</p>
                        )}
                        {meta(r) && <p className={styles.meta}>{meta(r)}</p>}
                      </article>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ClientReview18.conteudoPadrao = MOCK;
