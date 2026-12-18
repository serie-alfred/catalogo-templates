import React, { useId } from 'react';

import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useFichaDoProduto } from '@/hooks/useFichaDoProduto';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';

import styles from './index.module.css';

/**
 * Espelha `molecules/ProductDescription18` do faststore.starter (família 18, Esporte; desenho
 * `.pnav` + `.pdet`): barra de âncoras sticky e, abaixo, acordeões `<details open>` com a descrição,
 * a tabela de medidas, a ficha em linhas e as perguntas; as imagens da descrição numa coluna sticky
 * à direita. Mesmo markup, classes e `data-role`; o CSS é derivado do SCSS de lá.
 *
 * Lá descrição, tabela, ficha e imagens vêm do produto da PDP (`description` em HTML e
 * `properties`); aqui é o exemplo do mock.ts de lá, já resolvido, ou o 1º produto da loja
 * (`useProdutosDaLoja`) com a descrição e a ficha dele (ou as que o CS escreveu na seção). O texto do
 * CS entra como TEXTO em parágrafos, nunca HTML (o /p é público). Os rótulos, a tabela do CMS, as
 * perguntas e o `hiddenSpecs` vêm do `useConteudoDaSecao`; ficam fora do tipo `sizeTableSpecName` e
 * `imagesSpecName` (dizem QUAL especificação do produto vira a tabela e as imagens).
 *
 * Divergência: com produto da loja não há as imagens de exemplo (o cadastro não tem a
 * especificação de imagens).
 */
interface ProductDescription18Conteudo {
  navLabel?: string;
  descriptionTitle?: string;
  sizeTitle?: string;
  specsTitle?: string;
  faqTitle?: string;
  sizeColumns?: string;
  sizeRows?: { size?: string; values?: string }[];
  sizeNote?: string;
  hiddenSpecs?: string;
  brandLabel?: string;
  referenceLabel?: string;
  faq?: { question?: string; answer?: string }[];
}

const MOCK: ProductDescription18Conteudo = {
  navLabel: 'Seções do produto',
  descriptionTitle: 'Descrição',
  sizeTitle: 'Tabela de medidas',
  specsTitle: 'Características',
  faqTitle: 'Perguntas frequentes',
  sizeColumns: 'ALTURA, LARGURA',
  sizeRows: [
    { size: 'P', values: '68 cm, 50 cm' },
    { size: 'M', values: '71 cm, 52 cm' },
    { size: 'G', values: '73 cm, 54 cm' },
    { size: 'GG', values: '75 cm, 56 cm' },
  ],
  sizeNote: '(As medidas são aproximadas, podendo sofrer pequenas variações.)',
  hiddenSpecs: 'Tabela de medidas, Imagem do guia de tamanhos',
  brandLabel: 'Marca',
  referenceLabel: 'Referência',
  faq: [
    {
      question: 'Como escolher o tamanho?',
      answer:
        'Compare as medidas da tabela com uma camisa que já serve em você e escolha o tamanho mais próximo.',
    },
    {
      question: 'A camisa é oficial?',
      answer:
        'Sim, é um produto oficial licenciado, com patch do escudo e etiqueta de autenticidade.',
    },
  ],
};

// O produto de exemplo do mock.ts de lá (`productDescription18MockProduct`).
const DESCRICAO = [
  'Vista a mesma camisa oficial dos atletas do time! A camisa combina tecnologia, conforto e estilo para você vibrar pelo seu time dentro e fora das quadras.',
  'Tecido leve e respirável, com tratamento que ajuda a manter o corpo seco durante o jogo e escudo em patch bordado.',
];
const SPECS = [
  { name: 'Gênero', value: 'Masculino' },
  { name: 'Modelagem', value: 'Regular' },
  { name: 'Composição', value: '100% poliéster' },
  { name: 'Garantia', value: 'Contra defeitos de fabricação' },
];
const MARCA = 'Marca Quadra';
const SKU = 'CP-AZ-P';
// Imagem de exemplo (o recorte neutro do desenho), sem rede.
const bloco = (hex: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="900"><rect width="720" height="900" fill="${hex}"/></svg>`
  )}`;
const IMAGENS = [bloco('#D9E4EE'), bloco('#C5D6E6')];

const norm = (s: string) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();

const Chevron = () => (
  <svg
    width="20"
    height="20"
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

export default function ProductDescription18() {
  const {
    navLabel,
    descriptionTitle,
    sizeTitle,
    specsTitle,
    faqTitle,
    sizeColumns,
    sizeRows = [],
    sizeNote,
    hiddenSpecs,
    brandLabel,
    referenceLabel,
    faq = [],
  } = useConteudoDaSecao(MOCK);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  // O 1º produto da loja (o mesmo da PDP), quando o CS cadastrou; senão o de exemplo.
  const produto = useProdutosDaLoja()?.[0];
  const ficha = useFichaDoProduto(produto);
  const paragrafos = ficha.description
    ? ficha.description.split(/\n\s*\n/).filter(p => p.trim())
    : produto
      ? []
      : DESCRICAO;

  const hidden = new Set(
    String(hiddenSpecs ?? '')
      .split(',')
      .map(norm)
      .filter(Boolean)
  );
  const specs = (ficha.specs ?? (produto ? [] : SPECS)).filter(
    s => s.name && s.value && !hidden.has(norm(s.name))
  );
  // Marca e referência do cadastro, na frente da ficha, com o rótulo do CMS.
  const cadastro = [
    { name: brandLabel, value: produto ? produto.brand : MARCA },
    { name: referenceLabel, value: produto ? produto.id : SKU },
  ];
  for (const c of cadastro.reverse()) {
    if (c.name && c.value && !specs.some(s => norm(s.name) === norm(c.name!)))
      specs.unshift({ name: c.name, value: c.value });
  }

  const table = {
    head: 'TAMANHO',
    cols: String(sizeColumns ?? '')
      .split(',')
      .map(c => c.trim())
      .filter(Boolean),
    rows: (sizeRows ?? [])
      .filter(r => r?.size)
      .map(r => [
        String(r.size),
        ...String(r.values ?? '')
          .split(',')
          .map(c => c.trim()),
      ]),
  };
  const images = produto ? [] : IMAGENS;

  const perguntas = (faq ?? []).filter(
    f => f?.question?.trim() && f?.answer?.trim()
  );
  const temTabela = table.rows.length > 0;
  const blocos = [
    { id: 'desc', titulo: descriptionTitle, ok: paragrafos.length > 0 },
    { id: 'medidas', titulo: sizeTitle, ok: temTabela },
    { id: 'specs', titulo: specsTitle, ok: specs.length > 0 },
    { id: 'faq', titulo: faqTitle, ok: perguntas.length > 0 },
  ].filter(b => b.ok);

  const secao = (
    id: string,
    titulo: string | undefined,
    corpo: React.ReactNode
  ) => (
    <details
      key={id}
      id={`${uid}-${id}`}
      className={styles.pacc}
      open
      data-role={`pdet-${id}`}
    >
      <summary className={styles.summary}>
        <h2 className={styles.accTitle}>{titulo}</h2>
        <Chevron />
      </summary>
      <div className={styles.accBody}>{corpo}</div>
    </details>
  );

  return (
    <div className={styles.productDescription18Box}>
      <section
        className={styles.productDescription18}
        aria-label={descriptionTitle || 'Descrição do produto'}
        data-role="pdet-root"
      >
        <link rel="stylesheet" href={FONTES_18} />
        {blocos.length > 1 && (
          <nav
            className={styles.pnav}
            aria-label={navLabel || 'Seções do produto'}
            data-role="pdet-nav"
          >
            <div className={styles.pnavIn}>
              {blocos.map(b => (
                <a
                  key={b.id}
                  href={`#${uid}-${b.id}`}
                  className={styles.pnavLink}
                >
                  {b.titulo}
                </a>
              ))}
            </div>
          </nav>
        )}
        <div className={styles.inner}>
          <div className={styles.texto}>
            {paragrafos.length > 0 &&
              secao(
                'desc',
                descriptionTitle,
                <div className={styles.html} data-role="pdet-description">
                  {paragrafos.map((p, i) => (
                    <p key={i} style={{ whiteSpace: 'pre-line' }}>
                      {p.trim()}
                    </p>
                  ))}
                </div>
              )}

            {temTabela &&
              secao(
                'medidas',
                sizeTitle,
                <>
                  {sizeNote && <p className={styles.note}>{sizeNote}</p>}
                  <div className={styles.tbl}>
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">{table.head}</th>
                          {table.cols.map((c, i) => (
                            <th key={i} scope="col">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {table.rows.map((r, i) => (
                          <tr key={i}>
                            <th scope="row">{r[0]}</th>
                            {r.slice(1).map((c, k) => (
                              <td key={k}>{c}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

            {specs.length > 0 &&
              secao(
                'specs',
                specsTitle,
                <dl className={styles.specs} data-role="pdet-specs">
                  {specs.map(s => (
                    <div key={s.name} className={styles.spec}>
                      <dt>{s.name}</dt>
                      <dd>{s.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

            {perguntas.length > 0 &&
              secao(
                'faq',
                faqTitle,
                <div className={styles.faq} data-role="pdet-faq">
                  {perguntas.map((f, i) => (
                    <details key={i} className={styles.faqItem}>
                      <summary className={styles.pergunta}>
                        <span>{f.question}</span>
                        <Chevron />
                      </summary>
                      <p className={styles.resposta}>{f.answer}</p>
                    </details>
                  ))}
                </div>
              )}
          </div>

          {images.length > 0 && (
            <div className={styles.imagens} data-role="pdet-images">
              {images.map((src, i) => (
                <img
                  key={`${i}-${src.slice(-12)}`}
                  src={src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ProductDescription18.conteudoPadrao = MOCK;
