import React from 'react';

import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';
import { useFichaDoProduto } from '@/hooks/useFichaDoProduto';

import styles from './index.module.css';

/**
 * Espelha `molecules/ProductDescription16` do faststore.starter (família 16, Infantil; desenho
 * `ProductDescription16`): o título em Fredoka e a descrição; os destaques em cartões brancos com
 * a bolinha verde-água numerada e inclinada; a ficha técnica num cartão creme com linhas
 * tracejadas e a imagem da descrição ao lado. Mesmo markup, classes e `data-role`; o CSS é
 * derivado do SCSS de lá.
 *
 * O `title` e o `hiddenSpecs` são do CMS e vêm do `useConteudoDaSecao`. Lá descrição, destaques,
 * ficha e imagem vêm do produto da PDP; aqui são o exemplo do mock.ts de lá (a imagem é o bloco
 * lilás de exemplo, um SVG inline sem rede). `featuresSpecName` e `imageSpecName` dizem QUAL
 * especificação do produto vira os destaques e a imagem: sem produto real, não têm o que mostrar.
 */
const FONTES =
  'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700;800&display=swap';

interface ProductDescription16Conteudo {
  title?: string;
  /** Especificações a esconder, separadas por vírgula ("Detalhes, Garantia"). */
  hiddenSpecs?: string;
  /** Rótulo da linha da marca na ficha (vazio = sem a linha). */
  brandLabel?: string;
  /** Rótulo da linha da referência na ficha (vazio = sem a linha). */
  referenceLabel?: string;
}

const MOCK: ProductDescription16Conteudo = {
  title: 'Feito para noites tranquilas',
  hiddenSpecs: 'Detalhes',
  brandLabel: 'Marca',
  referenceLabel: 'Referência',
};

/** Como o starter compara nomes: sem acento, sem caixa, sem espaço nas pontas. */
const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();

const NOME = 'Pijama Algodão Estrelinhas';
const DESCRICAO =
  'O Pijama Estrelinhas é de algodão macio, com modelagem folgada para a criança se mexer à vontade na cama. A estampa é feita com tinta à base d’água, que não pesa no tecido e não desbota.';
const FEATURES = [
  { title: 'Algodão macio', text: 'Tecido 100% algodão, respirável e gostoso de vestir, sem etiqueta pinicando no pescoço.' },
  { title: 'Estampa que dura', text: 'As estrelinhas continuam bonitas depois de muitas lavagens na máquina.' },
  { title: 'Fácil de vestir', text: 'Gola com abertura ampla e elástico suave na cintura, para a criança se vestir sozinha.' },
];
const SPECS = [
  { name: 'Composição', value: '100% algodão' },
  { name: 'Faixa etária', value: '2 a 10 anos' },
  { name: 'Peças', value: 'Blusa manga longa e calça' },
  { name: 'Lavagem', value: 'Máquina, água fria' },
  { name: 'Garantia', value: '[00] dias' },
];
const IMAGEM = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600"><rect width="1200" height="600" fill="#E8E3F3"/></svg>'
)}`;

export default function ProductDescription16() {
  const { title: TITLE, hiddenSpecs, brandLabel, referenceLabel } = useConteudoDaSecao(MOCK);
  const escondidas = new Set(
    String(hiddenSpecs ?? '')
      .split(',')
      .map(norm)
      .filter(Boolean)
  );
  // O 1º produto da loja (o mesmo da PDP), quando o CS cadastrou; senão o produto de exemplo.
  const produto = useProdutosDaLoja()?.[0];
  const ficha = useFichaDoProduto(produto);
  // Texto do CS, nunca HTML: o /p é público. Linha em branco separa parágrafos.
  const paragrafos = ficha.description?.split(/\n\s*\n/).filter(p => p.trim()) ?? [];
  // Os destaques do exemplo não são do cliente: com produto, só a descrição, a ficha e a foto.
  const features = produto ? [] : FEATURES;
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
    <div className={styles.productDescription16Box}>
      <section className={styles.productDescription16} aria-label={TITLE || 'Descrição do produto'} data-role="pd-root">
        <link rel="stylesheet" href={FONTES} />
        <div className={styles.inner}>
          <div className={styles.head} data-role="pd-head">
            {TITLE && <h2 className={styles.title}>{TITLE}</h2>}
            <div className={styles.intro} data-role="pd-description">
              {ficha.description
                ? paragrafos.map((p, i) => (
                    <p key={i} style={{ whiteSpace: 'pre-line' }}>
                      {p.trim()}
                    </p>
                  ))
                : <p>{DESCRICAO}</p>}
            </div>
          </div>

          {features.length > 0 && (
          <div className={styles.cards} data-role="pd-features">
            {features.map((f, i) => (
              <article key={f.title} className={styles.card}>
                <span className={styles.cardNum} aria-hidden="true">
                  {i + 1}
                </span>
                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{f.title}</h3>
                  <p className={styles.cardText}>{f.text}</p>
                </div>
              </article>
            ))}
          </div>
          )}

          <div className={styles.bottom}>
            <dl className={styles.specs} data-role="pd-specs">
              {specs.map(s => (
                <div key={s.name} className={styles.spec}>
                  <dt>{s.name}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
            <figure className={styles.figure} data-role="pd-image">
              <img src={produto ? (produto.images[1] ?? produto.images[0] ?? IMAGEM) : IMAGEM} alt={TITLE ? `${TITLE} — ${produto ? produto.name : NOME}` : ''} width={1200} height={600} loading="lazy" decoding="async" />
            </figure>
          </div>
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ProductDescription16.conteudoPadrao = MOCK;
