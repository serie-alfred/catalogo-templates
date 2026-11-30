'use client';
import React, { useRef, useState } from 'react';
import type { Swiper as SwiperType } from 'swiper';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';

import styles from './index.module.css';
import Spot from '../../../common/template_1/Spot';
import { LAYOUTS } from '@/data/layoutData';
import { TemplateRegistry } from '@/utils/templateRegistry';
import { useLayout } from '@/context/LayoutContext';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';

/** O conteúdo da seção: os campos do `section.schema` do ProductShelfCustom01 que a réplica desenha. */
interface Showcase01Conteudo {
  title?: string;
  description?: string;
  link?: string;
  viewAllLabel?: string;
}

const MOCK: Showcase01Conteudo = {
  title: 'Título',
  description: 'Os lançamentos que acabaram de chegar na loja',
  link: '',
  viewAllLabel: 'Ver todos',
};

// Espelha organisms/ProductShelfCustom01 do faststore.starter:
// Swiper com Pagination, slidesPerView 2/3/4 por breakpoint e setas custom.
const BREAKPOINTS = {
  0: { slidesPerView: 2 },
  768: { slidesPerView: 3 },
  1024: { slidesPerView: 4 },
};

export default function Showcase() {
  const { selections } = useLayout();
  const daLoja = useProdutosDaLoja();
  const { title, description, link, viewAllLabel } = useConteudoDaSecao(MOCK);
  const swiperRef = useRef<SwiperType | null>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);

  const syncNavState = (swiper: SwiperType) => {
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
  };

  // Spots selecionados no gerador; se nenhum, usa o Spot padrão do template.
  const selectedSpots = selections.filter(item => item.layoutKey === 'spot');

  // Monta ~8 slides (ciclando os spots escolhidos) para o carrossel ter o que rolar;
  // com produtos da loja, um slide por produto.
  const slides = Array.from({ length: daLoja ? daLoja.length : 8 }).map((_, index) => {
    const spot = selectedSpots[index % selectedSpots.length];
    if (spot) {
      const layoutItem = LAYOUTS.spot.items.find(it => it.id === spot.id);
      const SpotComponent = layoutItem
        ? TemplateRegistry[layoutItem.component]
        : null;
      return {
        key: `${spot.uid}-${index}`,
        variables: spot.variables as React.CSSProperties | undefined,
        Component: SpotComponent,
      };
    }
    return { key: `default-${index}`, variables: undefined, Component: null };
  });

  return (
    <div className={styles.home__showcase}>
      <div className={`${styles.showcase__container} component__container`}>
        {title && (
          <div className={styles.showcase__title}>
            <h2>{title}</h2>
            {description && <p className={styles.description}>{description}</p>}
          </div>
        )}

        <div className={styles.showcase__wrapper}>
          <Swiper
            breakpointsBase="container"
            className={styles.showcase__swiper}
            slidesPerView={2}
            modules={[Pagination]}
            pagination={{ clickable: true }}
            breakpoints={BREAKPOINTS}
            onSwiper={swiper => {
              swiperRef.current = swiper;
              syncNavState(swiper);
            }}
            onSlideChange={syncNavState}
            onBreakpoint={syncNavState}
            data-tray-tst="vitrine_home"
          >
            {slides.map(({ key, variables, Component }, index) => (
              <SwiperSlide
                key={key}
                className={styles.swiper__slide}
                style={variables}
                data-tray-tst="vitrine_produto"
                itemScope
                itemType="https://schema.org/SomeProducts"
              >
                {Component ? (
                  <Component soCard produto={daLoja?.[index]} />
                ) : (
                  <Spot soCard produto={daLoja?.[index]} />
                )}
              </SwiperSlide>
            ))}
          </Swiper>

          {!isBeginning && (
            <div
              className={styles.swiper__button__prev}
              onClick={() => swiperRef.current?.slidePrev()}
            >
              <svg
                fill="none"
                height="24"
                viewBox="0 0 24 24"
                width="24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M14 8L10 12L14 16"
                  stroke="#141414"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          )}

          {!isEnd && (
            <div
              className={styles.swiper__button__next}
              onClick={() => swiperRef.current?.slideNext()}
            >
              <svg
                fill="none"
                height="24"
                viewBox="0 0 24 24"
                width="24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10 16L14 12L10 8"
                  stroke="#141414"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          )}
        </div>

        {link && (
          <a href={link} className={styles.linkButton}>
            <span>{viewAllLabel}</span>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M14 17L19 12" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M14 7L19 12" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        )}
      </div>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
Showcase.conteudoPadrao = MOCK;
