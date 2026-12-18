'use client';

import React, { useId, useMemo } from 'react';

import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useCategoriaDaLoja } from '@/hooks/useCategoriaDaLoja';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import {
  categoriaDoExemplo,
  faqEmHtml,
  paragrafosEmHtml,
} from '@/utils/categoriaDaLoja';

import styles from './index.module.css';

/**
 * Espelha `organisms/CategorySeoFaq18` do faststore.starter (família 18, Esporte; desenho `.sobre`
 * da PLP): chamada em caixa alta, título grande, parágrafos, botão escuro opcional e a imagem à
 * direita (no mobile, antes do texto); abaixo, as perguntas frequentes em acordeão `<details>`.
 * Mesmo markup, classes e `data-role`; o CSS é derivado do SCSS de lá.
 *
 * Lá o texto ("one") e as perguntas ("two") vêm dos banners do Intelligent Search, em HTML; aqui
 * são o exemplo do mock.ts de lá, no mesmo formato, e passam pelas mesmas `separar`/`lerPerguntas`.
 * Com a categoria da loja (`useCategoriaDaLoja`), o texto do CS entra como HTML ESCAPADO no mesmo
 * formato (`paragrafosEmHtml`/`faqEmHtml`) e o título é o `aboutTitle` com o nome dela.
 *
 * Divergência: sem arte no repo, a caixa da imagem aparece sempre (o recorte do desenho), como
 * lá no palco; sem `view_promotion` (preview não emite evento).
 */

interface CategoryDescription18Conteudo {
  eyebrow?: string;
  aboutTitle?: string;
  buttonLabel?: string;
  buttonUrl?: string;
  imageDesktop?: string;
  imageMobile?: string;
  imageAlt?: string;
  faqTitle?: string;
}

const MOCK: CategoryDescription18Conteudo = {
  eyebrow: 'SOBRE A CATEGORIA',
  aboutTitle: 'Sobre {Categoria}',
  buttonLabel: 'VER TODOS OS PRODUTOS',
  buttonUrl: '/',
  faqTitle: 'Perguntas frequentes',
};

// O `categorySeoFaq18MockContexto` do mock.ts de lá.
const NOME = 'Liga Nacional';
const SOBRE_HTML =
  '<h2>Camisas oficiais da Liga Nacional</h2>' +
  '<p>As camisas oficiais dos maiores times da Liga Nacional você encontra só aqui: Clube Serra, Clube Atlântico, Clube Capital, Clube Interior, Clube Litoral, Clube Planalto, Clube Vale e muito mais.</p>' +
  '<p>São as mesmas camisas usadas pelos atletas nos jogos da temporada, com tecido respirável, elasticidade e o escudo do clube em patch bordado. Use os filtros de tamanho, marca e preço para chegar mais rápido à sua.</p>' +
  '<p>Compre com envio para todo o Brasil e parcele em até 6x sem juros.</p>';
const FAQ_HTML =
  '<details><summary>Como escolher o tamanho da camisa?</summary><p>Confira a tabela de medidas na página de cada produto e compare com uma camisa que já serve em você.</p></details>' +
  '<details><summary>As camisas são oficiais?</summary><p>Sim. Todas as camisas desta categoria são produtos oficiais licenciados dos clubes.</p></details>';

interface Pergunta {
  q: string;
  a: string;
}

const semTags = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** `<h2>` inicial vira título; o resto é o corpo. */
function separar(html: string): { titulo: string; corpo: string } {
  const resto = html.trim();
  const h = /^\s*<h2[^>]*>([\s\S]*?)<\/h2>/i.exec(resto);
  if (!h) return { titulo: '', corpo: resto };
  return { titulo: semTags(h[1]), corpo: resto.slice(h[0].length).trim() };
}

/** FAQ da área "two" → pares pergunta/resposta (details/summary ou h3/h4 + texto). */
function lerPerguntas(html: string): Pergunta[] {
  const out: Pergunta[] = [];
  const details =
    /<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;
  let m: RegExpExecArray | null;
  while ((m = details.exec(html)))
    out.push({ q: semTags(m[1]), a: m[2].trim() });
  if (out.length) return out;
  const partes = html.split(/(<h[34][^>]*>[\s\S]*?<\/h[34]>)/i);
  for (let i = 1; i < partes.length; i += 2) {
    out.push({ q: semTags(partes[i]), a: (partes[i + 1] ?? '').trim() });
  }
  return out.filter(p => p.q);
}

const comCategoria = (tpl: string, nome: string) =>
  tpl
    .replace(/\{categoria\}/g, nome.toLocaleLowerCase('pt-BR'))
    .replace(/\{Categoria\}/g, nome);

const Chevron = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export default function CategoryDescription18() {
  const categoria = useCategoriaDaLoja();
  const {
    eyebrow,
    aboutTitle,
    buttonLabel,
    buttonUrl,
    imageDesktop,
    imageMobile,
    imageAlt,
    faqTitle,
  } = useConteudoDaSecao(MOCK);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const nome = categoria?.name || NOME;
  const sobreHtml = categoria?.paragrafos.length
    ? paragrafosEmHtml(categoria.paragrafos)
    : categoria
      ? ''
      : SOBRE_HTML;
  const faqHtml = categoria?.faq.length
    ? faqEmHtml(categoria.faq)
    : categoria
      ? ''
      : FAQ_HTML;

  const { titulo, corpo } = useMemo(() => separar(sobreHtml), [sobreHtml]);
  const perguntas = useMemo(() => lerPerguntas(faqHtml), [faqHtml]);

  const temSobre = !!semTags(corpo);
  const temFaq = perguntas.length > 0 || !!semTags(faqHtml);
  const tituloSobre = titulo || comCategoria(aboutTitle || '', nome);
  const temImagem = !!(imageDesktop || imageMobile);
  const temBotao = !!(buttonLabel && buttonUrl);

  return (
    <div className={styles.categorySeoFaq18Box}>
      <section
        className={styles.categorySeoFaq18}
        aria-label={tituloSobre || faqTitle || 'Sobre a categoria'}
        data-role="cd-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        <div className={styles.inner}>
          {temSobre && (
            <div className={styles.sobre} data-role="cd-about">
              <div className={styles.texto}>
                {eyebrow && (
                  <span className={styles.eyebrow} data-role="cd-eyebrow">
                    {eyebrow}
                  </span>
                )}
                {tituloSobre && (
                  <h2 className={styles.titulo} data-role="cd-title">
                    {tituloSobre}
                  </h2>
                )}
                <div
                  className={styles.corpo}
                  data-role="cd-text"
                  dangerouslySetInnerHTML={{ __html: corpo }}
                />
                {temBotao && (
                  <a
                    className={styles.botao}
                    href={buttonUrl}
                    data-role="cd-button"
                  >
                    {buttonLabel}
                  </a>
                )}
              </div>
              <span className={styles.imagem} data-role="cd-image">
                {temImagem && (
                  <picture>
                    {imageMobile && (
                      <source media="(max-width: 960px)" srcSet={imageMobile} />
                    )}
                    <img
                      src={imageDesktop || imageMobile}
                      alt={imageAlt ?? ''}
                      width={1101}
                      height={902}
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
                )}
              </span>
            </div>
          )}

          {temFaq && (
            <div className={styles.faq} data-role="cd-faq">
              {faqTitle && <h2 className={styles.faqTitulo}>{faqTitle}</h2>}
              <div className={styles.faqLista}>
                {perguntas.map((p, i) => (
                  <details
                    key={i}
                    className={styles.faqItem}
                    open={i === 0 || undefined}
                    data-role="cd-faq-item"
                  >
                    <summary
                      id={`${uid}-q${i}`}
                      className={styles.pergunta}
                      data-role="cd-question"
                    >
                      <span>{p.q}</span>
                      <Chevron />
                    </summary>
                    <div
                      className={styles.resposta}
                      data-role="cd-answer"
                      dangerouslySetInnerHTML={{ __html: p.a }}
                    />
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
CategoryDescription18.conteudoPadrao = MOCK;

/** A categoria de exemplo, para o painel partir do que a tela mostra (FichaDaCategoria). */
CategoryDescription18.categoriaPadrao = categoriaDoExemplo({
  nome: NOME,
  sobreHtml: SOBRE_HTML,
  faqHtml: FAQ_HTML,
});
