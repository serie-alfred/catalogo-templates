'use client';

import React, { useId, useRef, useState } from 'react';

import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';

import styles from './index.module.css';

/**
 * Espelha `organisms/ProductReviews18` do faststore.starter (família 18, Esporte; desenho `.revs`
 * da PDP). Mesmo markup, classes e `data-role`; o CSS é derivado do SCSS de lá.
 *
 * Título e subtítulo; à esquerda o cartão escuro da nota (a média grande "4,7 / 5", as estrelas,
 * "Com base em N opiniões", o selo e "Escrever avaliação"); à direita o trilho de cartões brancos
 * com as setas. Lá a nota e as avaliações vêm do Reviews and Ratings da VTEX (ou do widget da
 * Trustvox); aqui são o exemplo do mock.ts de lá (4,7 em 877; nomes genéricos). O formulário abre
 * e confirma em estado local, sem enviar nada.
 *
 * Os rótulos, o formulário e o `maxReviews` são do CMS e vêm do `useConteudoDaSecao`. Divergência:
 * sem o ramo da Trustvox.
 */
interface ProductReviews18Conteudo {
  title?: string;
  subtitle?: string;
  countLabel?: string;
  verifiedLabel?: string;
  starSingular?: string;
  starPlural?: string;
  writeLabel?: string;
  emptyText?: string;
  prevLabel?: string;
  nextLabel?: string;
  maxReviews?: number;
  formRatingLabel?: string;
  formTitleLabel?: string;
  formTextLabel?: string;
  formNameLabel?: string;
  formSubmitLabel?: string;
  formSuccess?: string;
  formError?: string;
}

const MOCK: ProductReviews18Conteudo = {
  title: 'Avaliações dos clientes',
  subtitle: 'Veja o que quem comprou diz sobre este produto',
  countLabel: 'Com base em {total} opiniões',
  verifiedLabel: 'Avaliações Verificadas',
  starSingular: 'estrela',
  starPlural: 'estrelas',
  writeLabel: 'Escrever avaliação',
  emptyText:
    'Este produto ainda não tem avaliações. Seja o primeiro a avaliar!',
  prevLabel: 'Avaliações anteriores',
  nextLabel: 'Próximas avaliações',
  maxReviews: 8,
  formRatingLabel: 'Sua nota',
  formTitleLabel: 'Título',
  formTextLabel: 'Sua avaliação',
  formNameLabel: 'Seu nome',
  formSubmitLabel: 'Enviar avaliação',
  formSuccess: 'Obrigado! Sua avaliação aparece aqui depois da moderação.',
  formError:
    'Não foi possível enviar agora. Entre na sua conta e tente de novo.',
};

interface Review18 {
  id?: string | null;
  title?: string | null;
  text?: string | null;
  rating?: number | null;
  reviewerName?: string | null;
  reviewDateTime?: string | null;
  location?: string | null;
}

// Média do desenho: 4,7 em 877. Avaliações de exemplo do mock.ts de lá.
const SUMMARY = { average: 4.7, totalCount: 877 };
const BASE: Array<
  Pick<Review18, 'rating' | 'title' | 'text' | 'reviewerName' | 'location'>
> = [
  {
    rating: 5,
    title: 'Camisa igual à dos jogos',
    text: 'Chegou antes do prazo, o tecido é leve e o escudo é bordado. O tamanho M serviu certinho.',
    reviewerName: 'Cliente A.',
    location: 'Curitiba',
  },
  {
    rating: 5,
    title: 'Vale cada centavo',
    text: 'Qualidade muito boa, a cor é a mesma da foto. Já usei em dois jogos e não esquentou.',
    reviewerName: 'Cliente B.',
    location: 'Recife',
  },
  {
    rating: 4,
    title: 'Boa, mas veio dobrada',
    text: 'A camisa é ótima. Só chegou com vincos da embalagem, que saíram na primeira lavagem.',
    reviewerName: 'Cliente C.',
    location: 'Belo Horizonte',
  },
  {
    rating: 5,
    title: 'Presente aprovado',
    text: 'Comprei de presente e a pessoa amou. A tabela de medidas ajudou a escolher o tamanho.',
    reviewerName: 'Cliente D.',
    location: 'Porto Alegre',
  },
];
const REVIEWS: Review18[] = [0, 1].flatMap(p =>
  BASE.map((r, i) => ({
    ...r,
    id: `r${p * 4 + i + 1}`,
    reviewDateTime: '2026-10-14T12:00:00Z',
  }))
);

const STAR_PATH =
  'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z';
/** Cinco estrelas: as `n` primeiras cheias, as outras só com o contorno. */
const Stars = ({ n, className }: { n: number; className: string }) => (
  <span className={className} aria-hidden="true">
    {[0, 1, 2, 3, 4].map(i =>
      i < n ? (
        <svg key={i} viewBox="0 0 24 24" fill="currentColor">
          <path d={STAR_PATH} />
        </svg>
      ) : (
        <svg
          key={i}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        >
          <path d={STAR_PATH} />
        </svg>
      )
    )}
  </span>
);
const Star = ({ filled, size = 26 }: { filled: boolean; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="1.5"
    aria-hidden="true"
  >
    <path d={STAR_PATH} />
  </svg>
);
const Arrow = ({ dir }: { dir: 'prev' | 'next' }) => (
  <svg
    width="20"
    height="20"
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

const clampMax = (n: unknown, fallback: number) => {
  const v = Math.round(Number(n));
  return Number.isFinite(v) && v >= 1 ? Math.min(20, v) : fallback;
};
/** "14/10/2026". */
const formatDate = (raw?: string | null) => {
  if (!raw) return '';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
};
const decimal = (n: number) => n.toFixed(1).replace('.', ',');
const count = (n: number) => n.toLocaleString('pt-BR');

export default function ProductReviews18() {
  const {
    title,
    subtitle,
    countLabel,
    verifiedLabel,
    starSingular,
    starPlural,
    writeLabel,
    emptyText,
    prevLabel,
    nextLabel,
    maxReviews,
    formRatingLabel,
    formTitleLabel,
    formTextLabel,
    formNameLabel,
    formSubmitLabel,
    formSuccess,
  } = useConteudoDaSecao(MOCK);
  const uid = useId();
  const max = clampMax(maxReviews, 8);

  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewName, setReviewName] = useState('');
  const [formState, setFormState] = useState<'idle' | 'ok'>('idle');
  const railRef = useRef<HTMLDivElement>(null);

  const total: number = Number(SUMMARY.totalCount);
  const avg: number = Number(SUMMARY.average);
  const reviews: Review18[] = REVIEWS.slice(0, max);

  const scrollRail = (dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    el.scrollBy({
      left: dir * el.clientWidth * 0.9,
      behavior: reduce ? 'auto' : 'smooth',
    });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1) return;
    setFormState('ok');
  };

  const countText = (countLabel ?? '').replace(/\{total\}/g, count(total));

  return (
    <div className={styles.productReviews18Box}>
      <section
        id="avaliacoes"
        className={styles.productReviews18}
        aria-label={title || 'Avaliações'}
        data-role="rv-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <div className={styles.inner}>
          {(title || subtitle) && (
            <div className={styles.head}>
              {title && (
                <h2 className={styles.title} data-role="rv-title">
                  {title}
                </h2>
              )}
              {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            </div>
          )}

          <div className={styles.body}>
            <aside className={styles.score} data-role="rv-summary">
              {total > 0 ? (
                <>
                  <div className={styles.big} data-role="rv-average">
                    <span aria-hidden="true">{decimal(avg)}</span>
                    <small aria-hidden="true"> / 5</small>
                    <span className={styles.srOnly}>
                      Nota média {decimal(avg)} de 5
                    </span>
                  </div>
                  <Stars n={Math.round(avg)} className={styles.starsBig} />
                  {countText && <p className={styles.countText}>{countText}</p>}
                  {verifiedLabel && (
                    <p className={styles.verified}>{verifiedLabel}</p>
                  )}
                </>
              ) : (
                emptyText && <p className={styles.empty}>{emptyText}</p>
              )}
              {writeLabel && (
                <button
                  type="button"
                  className={styles.write}
                  onClick={() => setFormOpen(o => !o)}
                  aria-expanded={formOpen}
                  aria-controls={`${uid}-form`}
                  data-role="rv-write"
                >
                  {writeLabel}
                </button>
              )}
            </aside>

            {reviews.length > 0 && (
              <div className={styles.railWrap}>
                <div
                  ref={railRef}
                  className={styles.rail}
                  tabIndex={0}
                  role="group"
                  aria-label={title || 'Avaliações'}
                  data-role="rv-list"
                >
                  {reviews.map((r, i) => {
                    const nota = Math.max(
                      0,
                      Math.min(5, Math.round(Number(r.rating ?? 0)))
                    );
                    const author = [
                      r.reviewerName,
                      r.location,
                      formatDate(r.reviewDateTime),
                    ]
                      .map(s => String(s ?? '').trim())
                      .filter(Boolean)
                      .join(' · ');
                    return (
                      <article
                        key={r.id ?? i}
                        className={styles.review}
                        data-role="rv-review"
                      >
                        <span className={styles.srOnly}>
                          {nota} de 5 estrelas
                        </span>
                        {nota > 0 && (
                          <Stars n={nota} className={styles.starsSmall} />
                        )}
                        {r.title && (
                          <h3 className={styles.reviewTitle}>{r.title}</h3>
                        )}
                        {r.text && (
                          <p className={styles.reviewText}>{r.text}</p>
                        )}
                        {author && (
                          <span className={styles.author}>{author}</span>
                        )}
                      </article>
                    );
                  })}
                </div>
                {reviews.length > 1 && (
                  <div className={styles.arrows}>
                    <button
                      type="button"
                      className={styles.arrow}
                      onClick={() => scrollRail(-1)}
                      aria-label={prevLabel || 'Avaliações anteriores'}
                    >
                      <Arrow dir="prev" />
                    </button>
                    <button
                      type="button"
                      className={styles.arrow}
                      onClick={() => scrollRail(1)}
                      aria-label={nextLabel || 'Próximas avaliações'}
                    >
                      <Arrow dir="next" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {formOpen && (
            <form
              id={`${uid}-form`}
              className={styles.form}
              onSubmit={onSubmit}
              data-role="rv-form"
            >
              {formState === 'ok' ? (
                <p className={styles.formOk} role="status">
                  {formSuccess}
                </p>
              ) : (
                <>
                  <fieldset className={styles.rate}>
                    <legend className={styles.label}>{formRatingLabel}</legend>
                    <div className={styles.rateStars}>
                      {[1, 2, 3, 4, 5].map(n => (
                        <label key={n} className={styles.rateStar}>
                          <input
                            type="radio"
                            name={`${uid}-rating`}
                            value={n}
                            checked={rating === n}
                            onChange={() => setRating(n)}
                            required
                          />
                          <span className={styles.srOnly}>
                            {n} {n === 1 ? starSingular : starPlural}
                          </span>
                          <Star filled={n <= rating} />
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <label className={styles.field}>
                    <span className={styles.label}>{formTitleLabel}</span>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={reviewTitle}
                      onChange={e => setReviewTitle(e.target.value)}
                    />
                  </label>
                  <label className={styles.field}>
                    <span className={styles.label}>{formTextLabel}</span>
                    <textarea
                      required
                      rows={4}
                      maxLength={2000}
                      value={reviewText}
                      onChange={e => setReviewText(e.target.value)}
                    />
                  </label>
                  <label className={styles.field}>
                    <span className={styles.label}>{formNameLabel}</span>
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      maxLength={80}
                      value={reviewName}
                      onChange={e => setReviewName(e.target.value)}
                    />
                  </label>
                  <button
                    type="submit"
                    className={styles.submit}
                    disabled={rating < 1}
                  >
                    {formSubmitLabel}
                  </button>
                </>
              )}
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ProductReviews18.conteudoPadrao = MOCK;
