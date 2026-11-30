import React from 'react';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';
import { useFichaDoProduto } from '@/hooks/useFichaDoProduto';

import styles from './index.module.css';

export default function ProductDescription() {
  // A descrição é a do 1º produto da loja (a mesma da PDP), em texto puro (o /p é público).
  // Ordem: o texto do produto da loja → o que o CS escreveu na seção → o exemplo.
  const produto = useProdutosDaLoja()?.[0];
  const ficha = useFichaDoProduto(produto);
  const paragrafos =
    ficha.description?.split(/\n\s*\n/).filter(p => p.trim()) ?? [];
  const specs = ficha.specs ?? [];
  return (
    <div className={styles.productDescription}>
      <div className={`${styles.descriptionContainer} component__container`}>
        <div className={styles.descriptionRow}>
          <div className={styles.descriptionTitle}>
            <h2>Descrição</h2>
          </div>

          {/* Tabs fixas */}
          <div id="ProdBlock" className={styles.hidden}>
            <div
              id="ProdAbas"
              className={`${styles.abasProduto} ${styles.hidden}`}
            >
              <ul>
                <li id="description" className={styles.aberta}>
                  <a
                    href="#"
                    data-tab-container-id="container1"
                    data-tab-url="/descricao"
                  >
                    Descrição
                  </a>
                </li>
                <li id="downloads">
                  <a
                    href="#"
                    data-tab-container-id="container2"
                    data-tab-url="/downloads"
                  >
                    Downloads
                  </a>
                </li>
              </ul>
            </div>

            {/* Conteúdos fixos das abas */}
            <div className={styles.customContent}>
              <p>Conteúdo personalizado da aba.</p>
            </div>
            <div className={styles.downloadsContent}>
              <p>Conteúdo fixo de downloads.</p>
            </div>
          </div>

          {/* Descrição fixa */}
          <div className={styles.descriptionWrapper}>
            {paragrafos.length || specs.length ? (
              <>
                {paragrafos.map((p, i) => (
                  <p key={i} style={{ whiteSpace: 'pre-line' }}>
                    {p.trim()}
                  </p>
                ))}
                {specs.map(s => (
                  <p key={s.name}>
                    <strong>{s.name}: </strong>
                    {s.value}
                  </p>
                ))}
              </>
            ) : (
              <p>
                <strong>Lorem Ipsum </strong> is simply dummy text of the
                printing and typesetting industry. Lorem Ipsum has been the
                industry standard dummy text ever since the 1500s
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
