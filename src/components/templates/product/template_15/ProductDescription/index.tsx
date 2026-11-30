import React from 'react';

import styles from './index.module.css';
import { FONTES_15 } from '@/components/templates/common/template_15/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';
import { useFichaDoProduto } from '@/hooks/useFichaDoProduto';

/**
 * Espelha `molecules/ProductDescription15` do faststore.starter (família 15, Luxo; desenho
 * `ProductDescription15`): a chamada dourada, o título em serifa com o trecho em itálico e a
 * descrição centrados; três destaques com o numeral romano em itálico dourado entre o fio
 * dourado e um fio apagado; a ficha técnica em linhas e a imagem da descrição ao lado. Mesmo
 * markup, classes e `data-role`; o CSS é derivado do SCSS de lá.
 *
 * Conteúdo = o `mock.ts` de lá (chamada, título e produto de exemplo), já resolvido como o
 * starter resolve: a especificação "Destaques" vira os destaques ("Título: texto"), a "Imagem
 * da descrição" vira a figura (o bloco areia em data URI do mock) e as demais especificações
 * viram a ficha, menos a escondida no CMS ("Detalhes da peça") e o guia de medidas. Sai o
 * `usePDP`.
 *
 * Do CS vêm a chamada, o título e o `hiddenSpecs` (`useConteudoDaSecao`); `featuresSpecName` e
 * `imageSpecName` só dizem QUAL especificação do produto vira destaque e imagem, e aqui o
 * produto é o de exemplo (fora do tipo).
 */

interface ProductDescription15Conteudo {
  eyebrow?: string;
  title?: string;
  titleEmphasis?: string;
  /** Especificações a esconder da ficha, separadas por vírgula. */
  hiddenSpecs?: string;
  /** Rótulo da linha da marca na ficha (vazio = sem a linha). */
  brandLabel?: string;
  /** Rótulo da linha da referência na ficha (vazio = sem a linha). */
  referenceLabel?: string;
}

const MOCK: ProductDescription15Conteudo = {
  eyebrow: 'A peça em detalhes',
  title: 'Feito para',
  titleEmphasis: 'durar gerações',
  hiddenSpecs: 'Detalhes da peça',
  brandLabel: 'Marca',
  referenceLabel: 'Referência',
};
const PRODUCT_NAME = 'Anel Solitário Ouro 18k';
const DESCRIPTION_HTML =
  '<p>Cada solitário é montado à mão no nosso ateliê e passa por inspeção individual antes de seguir no estojo da maison.</p>';
const FEATURES = [
  'Ouro 18k maciço: Liga 750 com acabamento polido espelhado, que não escurece com o uso diário.',
  'Seis garras: Garras finas que deixam a luz atravessar o diamante por todos os ângulos.',
  'Origem certificada: Diamante com certificado de laboratório independente e rastreio de origem.',
];
const SPECS = [
  { name: 'Metal', value: 'Ouro amarelo 18k' },
  { name: 'Pedra', value: 'Diamante, lapidação brilhante' },
  { name: 'Peso da pedra', value: '[0,00] ct' },
  { name: 'Cor e pureza', value: '[G] · [VS1]' },
  { name: 'Largura do aro', value: '[0,0] mm' },
  { name: 'Garantia', value: '[00] meses' },
];
const IMAGE_URL = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600"><rect width="1200" height="600" fill="#E6DFD2"/></svg>'
)}`;
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

/** Como o starter compara nomes: sem acento, sem caixa, sem espaço nas pontas. */
const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();

/** "Título: texto" → { title, text }; sem ":" fica só o título. */
const split = (line: string) => {
  const i = line.indexOf(':');
  return i > 0 ? { title: line.slice(0, i).trim(), text: line.slice(i + 1).trim() } : { title: line.trim(), text: '' };
};

export default function ProductDescription15() {
  const { eyebrow, title, titleEmphasis, hiddenSpecs, brandLabel, referenceLabel } = useConteudoDaSecao(MOCK);
  // O 1º produto da loja (o mesmo da PDP), quando o CS cadastrou; senão o produto de exemplo.
  const produto = useProdutosDaLoja()?.[0];
  const ficha = useFichaDoProduto(produto);
  // Texto do CS, nunca HTML: o /p é público. Linha em branco separa parágrafos.
  const paragrafos = ficha.description?.split(/\n\s*\n/).filter(p => p.trim()) ?? [];
  // Os destaques do exemplo não são do cliente: com produto, só a descrição, a ficha e a foto.
  const features = produto ? [] : FEATURES.map(split);
  const heading = [title, titleEmphasis].filter(Boolean).join(' ');
  const escondidas = new Set(
    String(hiddenSpecs ?? '')
      .split(',')
      .map(norm)
      .filter(Boolean)
  );
  const specs = (ficha.specs ?? SPECS).filter(s => !escondidas.has(norm(s.name)));
  // Marca e referência do produto da loja, na frente da ficha, com o rótulo do CS (o exemplo não tem).
  const cadastro = [
    { name: brandLabel, value: produto?.brand ?? '' },
    { name: referenceLabel, value: produto?.id ?? '' },
  ];
  for (const c of cadastro.reverse()) {
    if (c.name && c.value && !specs.some(sp => norm(sp.name) === norm(c.name!)))
      specs.unshift({ name: c.name, value: c.value });
  }

  return (
    <div className={styles.productDescription15Box}>
      <section className={styles.productDescription15} aria-label={heading || 'Descrição do produto'} data-role="pd-root">
        <link rel="stylesheet" href={FONTES_15} />
        <div className={styles.inner}>
          <div className={styles.head} data-role="pd-head">
            {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
            {heading && (
              <h2 className={styles.title}>
                {title} {titleEmphasis && <em>{titleEmphasis}</em>}
              </h2>
            )}
            {ficha.description ? (
              paragrafos.length > 0 && (
                <div className={styles.intro} data-role="pd-description">
                  {paragrafos.map((p, i) => (
                    <p key={i} style={{ whiteSpace: 'pre-line' }}>
                      {p.trim()}
                    </p>
                  ))}
                </div>
              )
            ) : (
              <div className={styles.intro} data-role="pd-description" dangerouslySetInnerHTML={{ __html: DESCRIPTION_HTML }} />
            )}
          </div>

          {features.length > 0 && (
          <div className={styles.features} data-role="pd-features">
            {features.map((f, i) => (
              <article key={`${f.title}-${i}`} className={styles.feature}>
                <span className={styles.numeral} aria-hidden="true">
                  {ROMAN[i] ?? i + 1}
                </span>
                <div className={styles.featureBody}>
                  <h3 className={styles.featureTitle}>{f.title}</h3>
                  {f.text && <p className={styles.featureText}>{f.text}</p>}
                </div>
              </article>
            ))}
          </div>
          )}

          <div className={styles.bottom}>
            {specs.length > 0 && (
              <dl className={styles.specs} data-role="pd-specs">
                {specs.map(s => (
                  <div key={s.name} className={styles.spec}>
                    <dt>{s.name}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <figure className={styles.figure} data-role="pd-image">
              <img src={produto ? (produto.images[1] ?? produto.images[0] ?? IMAGE_URL) : IMAGE_URL} alt={`${heading} — ${produto ? produto.name : PRODUCT_NAME}`} width={1200} height={600} loading="lazy" decoding="async" />
            </figure>
          </div>
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ProductDescription15.conteudoPadrao = MOCK;
