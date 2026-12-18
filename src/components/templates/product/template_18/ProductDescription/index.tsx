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
 * Divergências: com produto da loja não há as imagens de exemplo (o cadastro não tem a
 * especificação de imagens); lá as imagens vêm da especificação do produto, com a lista `images`
 * do CMS como alternativa, e aqui só a lista (item sem arte = bloco cinza, só no catálogo); o título
 * `<h3>` do exemplo vem do HTML de descrição do produto lá.
 */
interface ProductDescription18Conteudo {
  navLabel?: string;
  navDescription?: string;
  navSize?: string;
  navSpecs?: string;
  navFaq?: string;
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
  specsNote?: string;
  images?: { image?: string; imageAlt?: string }[];
  faq?: { question?: string; answer?: string }[];
}

const MOCK: ProductDescription18Conteudo = {
  navLabel: 'Seções do produto',
  navDescription: 'Descrição do produto',
  navSize: 'Tabela de dimensões e tamanhos',
  navSpecs: 'Principais características',
  navFaq: 'Perguntas frequentes',
  descriptionTitle: 'Descrição do produto',
  sizeTitle: 'TABELA DE DIMENSÕES E TAMANHOS',
  specsTitle: 'PRINCIPAIS CARACTERÍSTICAS',
  faqTitle: 'PERGUNTAS FREQUENTES',
  sizeColumns: 'ALTURA, LARGURA',
  sizeRows: [
    { size: 'P', values: 'Altura: 68 cm, Largura: 50 cm' },
    { size: 'M', values: 'Altura: 71 cm, Largura: 52 cm' },
    { size: 'G', values: 'Altura: 73 cm, Largura: 54 cm' },
    { size: 'GG', values: 'Altura: 75 cm, Largura: 56 cm' },
    { size: '3G', values: 'Altura: 84 cm, Largura: 62 cm' },
  ],
  sizeNote:
    '(As medidas são aproximadas, podendo sofrer pequenas variações. As medidas correspondem a apenas um lado da camisa)',
  hiddenSpecs: 'Tabela de medidas, Imagem do guia de tamanhos',
  brandLabel: '',
  referenceLabel: '',
  specsNote:
    '* A cor da foto pode sofrer pequena alteração de acordo com o monitor',
  // Sem arte no mock: cada item vale um bloco cinza quadrado (placeholder).
  images: [{ imageAlt: 'Especificações do produto' }, { imageAlt: 'Benefícios do produto' }],
  faq: [
    {
      question: '1) Esta camisa é a oficial do time?',
      answer:
        'Sim, é a mesma camisa que os jogadores usam ao longo da temporada. Esta camisa disponível é na modelagem masculina.',
    },
    {
      question: '2) Qual é a data de envio da camisa?',
      answer:
        'Esta camisa oficial tem envio imediato. Em caso de compra aprovada até o meio-dia, ela é despachada no mesmo dia. Se for aprovada após o meio-dia, a camisa é enviada no próximo dia útil.',
    },
    {
      question: '3) Se eu precisar trocar a camisa, como devo fazer?',
      answer:
        'Basta seguir as orientações da nossa política de trocas. O documento está disponível na parte inferior do site da nossa loja.',
    },
    {
      question: '4) A loja é confiável?',
      answer:
        'Estamos no mercado há anos vendendo produtos para fãs e praticantes de esporte. Você pode conferir mais sobre o nosso trabalho no nosso perfil nas redes sociais e na página de avaliações de clientes reais.',
    },
  ],
};

// O produto de exemplo do mock.ts de lá (`productDescription18MockProduct`).
const NOME = 'Camisa de Vôlei Clube Litoral 2026/27 Azul - Masculina';
const DESCRICAO = [
  'Vista a mesma camisa utilizada pelos atletas do time! A Camisa de Jogo 2026/27 é o uniforme usado durante os jogos e competições da temporada. Uma oportunidade especial para vestir as cores de uma das equipes mais tradicionais e demonstrar sua paixão pelo esporte.',
  'Com identidade visual marcante e acabamento que valoriza cada detalhe do uniforme, a camisa representa a força e a tradição do clube dentro das quadras. O escudo oficial aplicado em patch bordado reforça a autenticidade da peça e evidencia o orgulho de representar o time.',
  'Desenvolvida com tecnologias que proporcionam elasticidade, conforto e liberdade de movimentos, oferece flexibilidade para cada jogada. Sua composição de 90% poliéster e 10% elastano contribui para um ajuste confortável ao corpo, ideal para quem busca conforto e desempenho dentro e fora das quadras.',
  'Outro diferencial são os recortes laterais em tela, que favorecem a circulação de ar e a transpiração, contribuindo para uma sensação de maior frescor durante a prática esportiva.',
  'A Camisa Oficial de jogo 2026/27 é perfeita para jogar, praticar atividades físicas, acompanhar as partidas no ginásio ou representar seu time do coração no dia a dia.',
];
const SPECS = [
  { name: 'Tipo', value: 'Camisa de jogo masculina' },
  { name: 'Material', value: '90% poliéster e 10% elastano' },
  { name: 'Gravação', value: 'Sublimação, patch bordado' },
  { name: 'Cor', value: 'Azul*' },
  { name: 'Origem', value: 'Nacional' },
  {
    name: 'Garantia do produto contra defeitos de fabricação',
    value: '90 dias corridos após o recebimento',
  },
];
const MARCA = 'Marca Quadra';
const SKU = 'CP-AZ-P';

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
    navDescription,
    navSize,
    navSpecs,
    navFaq,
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
    specsNote,
    images: imagensCs = [],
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
  // Com produto da loja não há as imagens de exemplo (o cadastro não tem a especificação);
  // valem as do CS, e sem arte nelas o mock desenha o placeholder.
  const images = (imagensCs ?? []).filter(i => i && (i.image || !produto));

  const perguntas = (faq ?? []).filter(
    f => f?.question?.trim() && f?.answer?.trim()
  );
  const temTabela = table.rows.length > 0;
  const blocos = [
    { id: 'desc', titulo: navDescription || descriptionTitle, ok: paragrafos.length > 0 },
    { id: 'medidas', titulo: navSize || sizeTitle, ok: temTabela },
    { id: 'specs', titulo: navSpecs || specsTitle, ok: specs.length > 0 },
    { id: 'faq', titulo: navFaq || faqTitle, ok: perguntas.length > 0 },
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
        <div className={styles.inner}>
          {blocos.length > 1 && (
            <nav
              className={styles.pnav}
              aria-label={navLabel || 'Seções do produto'}
              data-role="pdet-nav"
            >
                {blocos.map(b => (
                  <a
                    key={b.id}
                    href={`#${uid}-${b.id}`}
                    className={styles.pnavLink}
                  >
                    {b.titulo}
                  </a>
                ))}
            </nav>
          )}
          <div className={styles.cols}>
          <div className={styles.texto}>
            {paragrafos.length > 0 &&
              secao(
                'desc',
                descriptionTitle,
                <div className={styles.html} data-role="pdet-description">
                  {!produto && <h3>{NOME}</h3>}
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
                <>
                  <dl className={styles.specs} data-role="pdet-specs">
                    {specs.map(s => (
                      <div key={s.name} className={styles.spec}>
                        <dt>{s.name}</dt>
                        <dd>{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                  {specsNote && <p className={styles.note}>{specsNote}</p>}
                </>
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
              {images.map((im, i) =>
                im.image ? (
                  <img
                    key={`${i}-${im.image.slice(-12)}`}
                    src={im.image}
                    alt={im.imageAlt ?? ''}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div key={i} className={styles.imgPh} role="img" aria-label={im.imageAlt ?? ''} />
                )
              )}
            </div>
          )}
          </div>
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ProductDescription18.conteudoPadrao = MOCK;
