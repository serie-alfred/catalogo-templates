import React from 'react';

import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';

import ProductShelf18 from '../ProductShelf';

import styles from './index.module.css';

/**
 * Espelha `organisms/ProductShelfCustom18`: o núcleo da vitrine 18 (`molecules/ProductShelf18`) com
 * o mock de lá por baixo do que o CS subir (`useConteudoDaSecao`). `collectionId`/`collectionUrl`
 * do schema viram a coleção da loja na fase de produtos; até lá, os produtos são os de exemplo do
 * núcleo.
 */

interface Showcase18Conteudo {
  title?: string;
  viewAllLabel?: string;
  viewAllUrl?: string;
  tagLabel?: string;
}

const MOCK: Showcase18Conteudo = {
  title: 'Acabaram de chegar',
  viewAllLabel: 'Ver todos',
  viewAllUrl: '/s',
};

export default function Showcase18() {
  const c = useConteudoDaSecao(MOCK);
  return <ProductShelf18 styles={styles} {...c} />;
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
Showcase18.conteudoPadrao = MOCK;
