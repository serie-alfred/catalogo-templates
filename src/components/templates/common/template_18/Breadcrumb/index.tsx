import React from 'react';

import { FONTES_18 } from '@/components/templates/common/template_18/Spot';

import styles from './index.module.css';

/**
 * Espelha `overrides/Breadcrumb18` do faststore.starter (família 18, Esporte; `.crumbs` do
 * protótipo): a seção nativa `Breadcrumb` (raiz `.breadcrumbSection18`) com a trilha
 * `BreadcrumbTrail18` dentro. Mesmo markup, mesmas classes, mesmos `data-role`; o CSS é
 * derivado de `sass/breadcrumb18.module.scss`.
 *
 * "Página Inicial" e os níveis anteriores em cinza, separados por setas, e o nível atual em
 * navy semibold. Mobile: a mesma trilha numa linha só, que rola de lado. Trilha de exemplo
 * (lá ela vem do contexto da PLP/PDP, e vazia não renderiza: some na home).
 */

const TRILHA_18 = [
  { name: 'Liga Nacional', item: '/liga-nacional' },
  { name: 'Camisas de jogo', item: '/liga-nacional/camisas-de-jogo' },
];

const Seta = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export default function Breadcrumb18() {
  const trilha = TRILHA_18;

  return (
    <div className={styles.breadcrumbSection18Box}>
      <section className={styles.breadcrumbSection18}>
        <div className={styles.breadcrumb18} data-role="breadcrumb">
          <link rel="stylesheet" href={FONTES_18} />
          <nav className={styles.nav} aria-label="Você está em">
            <ol className={styles.list}>
              <li className={styles.item} data-role="breadcrumb-item">
                <a
                  className={styles.link}
                  href="/"
                  data-role="breadcrumb-home"
                >
                  Página Inicial
                </a>
              </li>
              {trilha.map((c, i) => {
                const ultimo = i === trilha.length - 1;
                return (
                  <React.Fragment key={`${c.item}-${i}`}>
                    <li
                      className={styles.sep}
                      aria-hidden="true"
                      data-role="breadcrumb-sep"
                    >
                      <Seta />
                    </li>
                    <li className={styles.item} data-role="breadcrumb-item">
                      {ultimo ? (
                        <span
                          className={styles.current}
                          aria-current="page"
                          data-role="breadcrumb-current"
                        >
                          {c.name}
                        </span>
                      ) : (
                        <a
                          className={styles.link}
                          href={c.item || '/'}
                          data-role="breadcrumb-link"
                        >
                          {c.name}
                        </a>
                      )}
                    </li>
                  </React.Fragment>
                );
              })}
            </ol>
          </nav>
        </div>
      </section>
    </div>
  );
}
