import React from 'react';

import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';

import styles from './index.module.css';

/**
 * Espelha `molecules/ProductDescriptionBanner01` do faststore.starter — o banner da
 * PDP: as duas artes (desktop e mobile) e o link, que o CMS da seção troca, ou o HTML
 * livre do campo `descriptionBanner` do produto (a origem prefere o CMS quando ele traz a
 * imagem do desktop). Aqui vale o do CMS, por baixo do que o CS subir
 * (`useConteudoDaSecao`), com as classes `desktop__only`/`mobile__only` que os
 * seletores de atributo do CSS esperam.
 */
interface ProductBanner01Conteudo {
  desktopSrc?: string;
  mobileSrc?: string;
  alt?: string;
  href?: string;
}

const MOCK: ProductBanner01Conteudo = {
  desktopSrc:
    'https://placehold.co/1200x420/2b2b2b/f2f2f2?text=Banner+do+produto+(desktop)',
  mobileSrc:
    'https://placehold.co/720x720/2b2b2b/f2f2f2?text=Banner+do+produto+(mobile)',
  alt: 'Banner do produto',
  href: '',
};

export default function ProductBanner() {
  const { desktopSrc, mobileSrc, alt, href } = useConteudoDaSecao(MOCK);

  if (!desktopSrc) return null;

  const artes = (
    <>
      <img
        data-role="pdb-img-d"
        className="desktop__only"
        src={desktopSrc}
        alt={alt ?? ''}
      />
      <img
        data-role="pdb-img-m"
        className="mobile__only"
        src={mobileSrc || desktopSrc}
        alt={alt ?? ''}
      />
    </>
  );

  return (
    <div className={styles.root}>
      <div className={styles.container}>
        <div className={styles.productDescription} data-role="pdb-banner">
          {href ? <a href={href}>{artes}</a> : artes}
        </div>
      </div>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ProductBanner.conteudoPadrao = MOCK;
