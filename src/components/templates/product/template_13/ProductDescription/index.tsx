import React from 'react';

import styles from './index.module.css';
import { FONTES_13 } from '@/components/templates/common/template_13/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';
import { useFichaDoProduto } from '@/hooks/useFichaDoProduto';

/**
 * Espelha `molecules/ProductDescription13` do faststore.starter (família 13, Noturno; desenho
 * `ProductDescription13`): o título enorme em condensada com a descrição ao lado; as
 * tecnologias em cartões numerados ("01" em verde, título e texto); a ficha técnica em linhas
 * entre filetes e a imagem da descrição ao lado. Mesmo markup, classes e `data-role`; o CSS é
 * derivado do SCSS de lá.
 *
 * Conteúdo = o `mock.ts` de lá (título + produto de exemplo), já resolvido como o starter
 * resolve: a especificação "Tecnologia" vira os cartões ("Título: texto"), a "Imagem da
 * descrição" vira a figura (o bloco grafite em data URI do mock) e as demais especificações
 * viram a ficha, menos a escondida no CMS ("Detalhes") e o guia de medidas. Sai o `usePDP`.
 *
 * O título e o `hiddenSpecs` são do CMS e vêm do `useConteudoDaSecao`. O tipo não traz
 * `featuresSpecName` nem `imageSpecName`: dizem qual especificação do produto vira os cartões
 * e a figura, e o produto de exemplo já vem resolvido (o 1-conteudo os lista como não
 * desenhados).
 */

/** O conteúdo da seção: os campos do `section.schema` do ProductDescription13. */
interface ProductDescription13Conteudo {
  title?: string;
  /** Especificações a esconder, separadas por vírgula ("Detalhes, Gênero"). */
  hiddenSpecs?: string;
  /** Rótulo da linha da marca na ficha (vazio = sem a linha). */
  brandLabel?: string;
  /** Rótulo da linha da referência na ficha (vazio = sem a linha). */
  referenceLabel?: string;
}

const MOCK: ProductDescription13Conteudo = {
  title: 'Tecnologia',
  hiddenSpecs: 'Detalhes',
  brandLabel: 'Marca',
  referenceLabel: 'Referência',
};

const PRODUCT_NAME = 'Tênis Runner V2 Preto/Lima';
const DESCRIPTION_HTML =
  '<p>O Runner V2 foi desenhado para quilômetros no asfalto e para a volta pra casa depois do rolê.</p>';
const FEATURES = [
  'Amortecimento: Espuma de alta resposta na entressola devolve energia a cada passada sem perder estabilidade.',
  'Cabedal respirável: Mesh técnico com ventilação nas laterais e fios refletivos que aparecem no farol.',
  'Solado de borracha: Desenho em gomos que segura em piso molhado e aguenta o desgaste do dia a dia.',
];
const SPECS = [
  { name: 'Cabedal', value: 'Mesh técnico' },
  { name: 'Entressola', value: 'Espuma de alta resposta' },
  { name: 'Solado', value: 'Borracha' },
  { name: 'Drop', value: '[00 mm]' },
  { name: 'Peso', value: '[000 g] no tamanho 41' },
  { name: 'Garantia', value: '[00] dias' },
];
const IMAGE_URL = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600"><rect width="1200" height="600" fill="#1E1E1E"/></svg>'
)}`;

/** Como o starter compara nomes: sem acento, sem caixa, sem espaço nas pontas. */
const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();

const two = (n: number) => String(n).padStart(2, '0');

/** "Título: texto" → { title, text }; sem ":" fica só o título. */
const split = (line: string) => {
  const i = line.indexOf(':');
  return i > 0 ? { title: line.slice(0, i).trim(), text: line.slice(i + 1).trim() } : { title: line.trim(), text: '' };
};

export default function ProductDescription13() {
  const { title: TITLE = '', hiddenSpecs, brandLabel, referenceLabel } = useConteudoDaSecao(MOCK);
  const daLoja = useProdutosDaLoja()?.[0];
  const ficha = useFichaDoProduto(daLoja);
  // Texto do CS, nunca HTML: o /p é público. Linha em branco separa parágrafos.
  const paragrafos = ficha.description?.split(/\n\s*\n/).filter(p => p.trim()) ?? [];
  // Na loja não há "tecnologias" no cadastro: os cartões saem e a ficha vem das especificações.
  const features = daLoja ? [] : FEATURES.map(split);
  const nome = daLoja ? daLoja.name : PRODUCT_NAME;
  const imagem = daLoja ? (daLoja.images[1] ?? daLoja.images[0]) : IMAGE_URL;
  const escondidas = new Set(
    String(hiddenSpecs ?? '')
      .split(',')
      .map(norm)
      .filter(Boolean)
  );
  const specs = (ficha.specs ?? SPECS).filter(s => !escondidas.has(norm(s.name)));
  // Marca e referência do produto da loja, na frente da ficha, com o rótulo do CS (o exemplo não tem).
  const cadastro = [
    { name: brandLabel, value: daLoja?.brand ?? '' },
    { name: referenceLabel, value: daLoja?.id ?? '' },
  ];
  for (const c of cadastro.reverse()) {
    if (c.name && c.value && !specs.some(sp => norm(sp.name) === norm(c.name!)))
      specs.unshift({ name: c.name, value: c.value });
  }

  return (
    <div className={styles.productDescription13Box}>
      <section className={styles.productDescription13} aria-label={TITLE || 'Descrição'} data-role="pd-root">
        <link rel="stylesheet" href={FONTES_13} />
        <div className={styles.inner}>
          <div className={styles.head} data-role="pd-head">
            {TITLE && <h2 className={styles.title}>{TITLE}</h2>}
            {ficha.description ? (
              <div className={styles.intro} data-role="pd-description">
                {paragrafos.map((p, i) => (
                  <p key={i} style={{ whiteSpace: 'pre-line' }}>
                    {p.trim()}
                  </p>
                ))}
              </div>
            ) : (
              <div className={styles.intro} data-role="pd-description" dangerouslySetInnerHTML={{ __html: DESCRIPTION_HTML }} />
            )}
          </div>

          {features.length > 0 && (
          <div className={styles.cards} data-role="pd-features">
            {features.map((f, i) => (
              <article key={`${f.title}-${i}`} className={styles.card}>
                <span className={styles.cardNum} aria-hidden="true">
                  {two(i + 1)}
                </span>
                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{f.title}</h3>
                  {f.text && <p className={styles.cardText}>{f.text}</p>}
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
            {imagem && (
              <figure className={styles.figure} data-role="pd-image">
                <img src={imagem} alt={TITLE ? `${TITLE} — ${nome}` : nome} width={1200} height={600} loading="lazy" decoding="async" />
              </figure>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ProductDescription13.conteudoPadrao = MOCK;
