import React from 'react';

import styles from './index.module.css';
import {
  FONTES_11,
  referencia11,
} from '@/components/templates/common/template_11/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';
import { useFichaDoProduto } from '@/hooks/useFichaDoProduto';

/**
 * Espelha `molecules/ProductDescription11` do faststore.starter (família 11, Grade; desenho
 * `ProductDescription11`): uma caixa de filetes com a cabeça "[N°024] Descrição e ficha
 * técnica"; à esquerda a descrição e o desenho técnico, à direita a ficha em grade de 2
 * colunas e a lista numerada de materiais. Mesmo markup, classes e `data-role`; o CSS é
 * derivado do SCSS de lá.
 *
 * Conteúdo = o `mock.ts` de lá (rótulos + produto de exemplo), já resolvido como o starter
 * resolve: as especificações "Desenho técnico" e "Materiais" saem da ficha e viram o bloco
 * do desenho (o mesmo bloco liso em data URI do mock) e a lista numerada. Sai o `usePDP`.
 *
 * Os rótulos e o `hiddenSpecs` são do CMS e vêm do `useConteudoDaSecao`. Descrição, ficha,
 * desenho e materiais são do produto: até o produto em destaque da loja existir (fase de
 * produtos), o produto de exemplo do `mock.ts` de lá. O tipo não traz `drawingSpecName` nem
 * `materialsSpecName`: eles dizem qual especificação do produto real vira o desenho e os
 * materiais, e o exemplo já vem resolvido (o 1-conteudo os lista como não desenhados).
 */

interface ProductDescription11Conteudo {
  title?: string;
  descriptionLabel?: string;
  drawingLabel?: string;
  materialsLabel?: string;
  /** Especificações a esconder da ficha, separadas por vírgula ("Peso, Cabo"). */
  hiddenSpecs?: string;
  /** Rótulo da linha da marca na ficha (vazio = sem a linha). */
  brandLabel?: string;
  /** Rótulo da linha da referência na ficha (vazio = sem a linha). */
  referenceLabel?: string;
}

const MOCK: ProductDescription11Conteudo = {
  title: 'Descrição e ficha técnica',
  descriptionLabel: 'Descrição',
  drawingLabel: 'Desenho técnico',
  materialsLabel: 'Materiais',
  hiddenSpecs: '',
  brandLabel: 'Marca',
};

const SKU = '024';

// O "desenho técnico" do exemplo: um bloco liso (no ar é a imagem da especificação do produto).
const DRAWING_URL = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900"><rect width="1200" height="900" fill="#F3F3F3"/></svg>'
)}`;

const DESCRIPTION_HTML =
  '<p>A Arco nasceu de um desenho de 1:5 feito à mão: uma base pesada, um braço que gira em dois pontos e uma cúpula pequena que direciona a luz sem ofuscar. Funciona na escrivaninha, no criado-mudo ou ao lado da poltrona de leitura.</p>';

const SPECS: Array<{ name: string; value: string }> = [
  { name: 'Altura', value: '52 cm' },
  { name: 'Largura', value: '45 cm' },
  { name: 'Profundidade', value: '18 cm' },
  { name: 'Peso', value: '2,4 kg' },
  { name: 'Cúpula', value: 'Ø 16 cm' },
  { name: 'Lâmpada', value: 'LED 8 W · E27' },
  { name: 'Temperatura', value: '2700 K' },
  { name: 'Tensão', value: 'Bivolt' },
  { name: 'Cabo', value: '1,8 m têxtil' },
  { name: 'Garantia', value: '2 anos' },
];

const MATERIALS = [
  'Base em aço carbono com pintura eletrostática',
  'Braço em aço com articulação de latão',
  'Cúpula em alumínio repuxado',
  'Cabo têxtil trançado com interruptor',
];

const two = (n: number) => String(n).padStart(2, '0');

/** Como o starter compara nomes: sem acento, sem caixa, sem espaço nas pontas. */
const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();

export default function ProductDescription11() {
  const { title, descriptionLabel, drawingLabel, materialsLabel, hiddenSpecs, brandLabel, referenceLabel } =
    useConteudoDaSecao(MOCK);
  const daLoja = useProdutosDaLoja()?.[0];
  const ficha = useFichaDoProduto(daLoja);
  // Texto do CS, nunca HTML: o /p é público. Linha em branco separa parágrafos.
  const paragrafos = ficha.description?.split(/\n\s*\n/).filter(p => p.trim()) ?? [];
  const ref = referencia11(daLoja ? daLoja.id.replace(/\D/g, '') : SKU);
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
    <div className={styles.productDescription11Box}>
      <link rel="stylesheet" href={FONTES_11} />
      <section
        className={styles.productDescription11}
        aria-label={title || 'Detalhes do produto'}
        data-role="pd-root"
      >
        <div className={styles.box}>
          {(title || ref) && (
            <div className={styles.headRow}>
              <h2 className={styles.title} data-role="pd-title">
                {ref && <span className={styles.ref}>[{ref}]</span>}
                {title}
              </h2>
            </div>
          )}
          <div className={styles.cols}>
            <div className={styles.left}>
              <div className={styles.description} data-role="pd-description">
                {descriptionLabel && (
                  <span className={styles.label}>{descriptionLabel}</span>
                )}
                {ficha.description ? (
                  <div className={styles.html}>
                    {paragrafos.map((p, i) => (
                      <p key={i} style={{ whiteSpace: 'pre-line' }}>
                        {p.trim()}
                      </p>
                    ))}
                  </div>
                ) : (
                  <div
                    className={styles.html}
                    dangerouslySetInnerHTML={{ __html: DESCRIPTION_HTML }}
                  />
                )}
              </div>
              {!daLoja && (
              <figure className={styles.drawing} data-role="pd-drawing">
                <img
                  src={DRAWING_URL}
                  alt={drawingLabel || ''}
                  width={1200}
                  height={900}
                  loading="lazy"
                  decoding="async"
                />
                {drawingLabel && (
                  <figcaption className={styles.drawingLabel}>
                    {drawingLabel}
                  </figcaption>
                )}
              </figure>
              )}
            </div>
            <div className={styles.right}>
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
              {!daLoja && (
              <div className={styles.materials} data-role="pd-materials">
                {materialsLabel && (
                  <span className={styles.label}>{materialsLabel}</span>
                )}
                <ol className={styles.materialList}>
                  {MATERIALS.map((m, i) => (
                    <li key={`${m}-${i}`}>
                      <span className={styles.materialNum} aria-hidden="true">
                        [{two(i + 1)}]
                      </span>
                      {m}
                    </li>
                  ))}
                </ol>
              </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ProductDescription11.conteudoPadrao = MOCK;
