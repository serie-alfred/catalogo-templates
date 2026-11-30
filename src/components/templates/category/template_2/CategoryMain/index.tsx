import React, { useState } from 'react';
import styles from './index.module.css';
import { useLayout } from '@/context/LayoutContext';
import { LAYOUTS } from '@/data/layoutData';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';
import { TemplateRegistry } from '@/utils/templateRegistry';
import Spot from '@/components/templates/common/template_2/Spot';

/** O conteúdo da seção: os campos do `section.schema` do MainCategory02 (categoria, filtros e produtos são de exemplo). */
interface CategoryMain02Conteudo {
  pageSize?: number;
  filterLabel?: string;
  clearAllLabel?: string;
  sortButtonLabel?: string;
  sortLabel?: string;
  emptyMessage?: string;
}

const MOCK: CategoryMain02Conteudo = {
  pageSize: 12,
  filterLabel: 'Filtrar',
  clearAllLabel: 'Limpar',
  sortButtonLabel: 'Ordenar Por',
  sortLabel: 'Ordenar por',
  emptyMessage: 'Nenhum produto encontrado',
};

const CategoryMain = () => {
  const { pageSize, filterLabel, clearAllLabel, sortButtonLabel, sortLabel, emptyMessage } =
    useConteudoDaSecao(MOCK);
  const [showFilters, setShowFilters] = useState(false);
  const [showSort, setShowSort] = useState(false);
  const { selections } = useLayout();
  // Com produtos da loja, a grade mostra todos (um card por produto).
  const daLoja = useProdutosDaLoja();

  // Filtra os spots selecionados
  const selectedSpots = selections.filter(item => item.layoutKey === 'spot');

  // Dados fixos para substituir as variáveis Twig
  // 12 produtos: um card por posição da grade (a página da categoria do starter
  // mostra o mesmo número).
  // O CS escolhe quantos (produtos por página); sem valor válido, 12.
  const total = daLoja
    ? daLoja.length
    : Math.max(1, Math.min(Math.round(pageSize ?? 0) || 12, 50));
  const products = Array.from({ length: total }, (_, i) => ({ id: i + 1 }));

  const brands = [
    { id: 1, name: 'Marca A', count: 12 },
    { id: 2, name: 'Marca B', count: 8 },
    { id: 3, name: 'Marca C', count: 15 },
  ];

  const categories = [
    { id: 1, name: 'Categoria 1', count: 10 },
    { id: 2, name: 'Categoria 2', count: 7 },
    { id: 3, name: 'Categoria 3', count: 13 },
  ];

  const prices = [
    { from: 0, to: 50, count: 5 },
    { from: 50, to: 100, count: 12 },
    { from: 100, to: 200, count: 8 },
    { from: 200, to: 0, count: 3 },
  ];

  const availability = [
    { name: 'Em estoque', count: 20 },
    { name: 'Fora de estoque', count: 5 },
  ];

  const properties = [
    {
      key: 'Tamanho',
      values: [
        { key: 'P', count: 10 },
        { key: 'M', count: 15 },
        { key: 'G', count: 8 },
      ],
    },
    {
      key: 'Cor',
      values: [
        { key: 'Azul', count: 7 },
        { key: 'Vermelho', count: 12 },
        { key: 'Verde', count: 5 },
      ],
    },
  ];

  // Componente de paginação
  const Pagination = () => (
    <div className={styles.pagination} data-role="pagination">
      <div className={styles.paginateLinks}>
        <a href="#" className={`${styles.pageLink} ${styles.pageCurrent}`} data-role="page-current">
          1
        </a>
        <a href="#" className={styles.pageLink} data-role="page-link">
          2
        </a>
        <a href="#" className={`${styles.pageLink} ${styles.pageNext}`} data-role="page-next">
          {'>'}
        </a>
      </div>
    </div>
  );

  // Componente de filtro
  const Filter = () => (
    <div className={`${styles.filter} ${showFilters ? styles.filterOpen : ''}`} data-role="filter">
      <div className={styles.filterClose} onClick={() => setShowFilters(false)}>
        <div className={styles.closeInner} data-role="filter-close">
          <svg
            fill="none"
            height="16"
            viewBox="0 0 16 16"
            width="16"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g clipPath="url(#clip0_358_5868)">
              <path
                d="M12.5 3.5L3.5 12.5"
                stroke="black"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
              />
              <path
                d="M12.5 12.5L3.5 3.5"
                stroke="black"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
              />
            </g>
            <defs>
              <clipPath id="clip0_358_5868">
                <rect fill="white" height="16" width="16" />
              </clipPath>
            </defs>
          </svg>
        </div>
      </div>

      <span className={styles.filterTitleForm} data-role="filter-title">
        {filterLabel}
        {clearAllLabel && (
          <button type="button" className={styles.filterButtonClear} data-role="filter-clear">
            {clearAllLabel}
            <svg fill="none" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M17.75 9.66699V19.1114C17.75 20.1546 16.9043 21.0003 15.8611 21.0003H8.30556C7.26235 21.0003 6.41667 20.1546 6.41667 19.1114V9.66699" stroke="#0F0F0F" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
              <path d="M10.1944 10.6115V17.2226" stroke="#0F0F0F" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
              <path d="M13.9722 10.6115V17.2226" stroke="#0F0F0F" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
              <path d="M19.1666 6.83367H4.99996" stroke="#0F0F0F" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
              <path d="M15.8611 6.8337L15.3473 5.29237C15.0903 4.52068 14.3681 4.00017 13.5548 4.00037H10.6119C9.7978 3.99936 9.07466 4.52002 8.81742 5.29237L8.30553 6.8337" stroke="#0F0F0F" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
          </button>
        )}
      </span>

      <form className={styles.filterForm} method="get">
        <input type="hidden" name="loja" value="1" />

        {categories.length > 0 && (
          <div className={styles.filterBlock} data-role="filter-block">
            <span className={styles.filterTitleActive} data-role="filter-block-title">
              Categorias
              <div className={styles.filterArrow}>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M8 10L12 14L16 10"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </span>

            <ul className={styles.filterList} data-role="filter-list">
              {categories.map(category => (
                <li key={category.id} className={styles.filterItem} data-role="filter-item">
                  <div className={styles.fakeInput} data-role="filter-check"></div>
                  <label
                    className={styles.filterLabel}
                    htmlFor={`category-${category.id}`}
                  >
                    <span className={styles.filterName} data-role="filter-name">{category.name}</span>
                    <span className={styles.filterCount} data-role="filter-count">
                      ({category.count})
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}

        {prices.length > 0 && (
          <div className={styles.filterBlock} data-role="filter-block">
            <span className={styles.filterTitleActive} data-role="filter-block-title">
              Preço
              <div className={styles.filterArrow}>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M8 10L12 14L16 10"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </span>

            <ul className={styles.filterList} data-role="filter-list">
              {prices.map((price, index) => (
                <li key={index} className={styles.filterItem} data-role="filter-item">
                  <div className={styles.fakeInput} data-role="filter-check"></div>

                  <label
                    className={styles.filterLabel}
                    htmlFor={`price-${index}`}
                  >
                    <span className={styles.filterName} data-role="filter-name">
                      {index === 0
                        ? `Até R$ ${price.to}`
                        : index === prices.length - 1
                          ? `Acima de R$ ${price.from}`
                          : `De R$ ${price.from} à R$ ${price.to}`}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}

        {availability.length > 0 && (
          <div className={styles.filterBlock} data-role="filter-block">
            <span className={styles.filterTitleActive} data-role="filter-block-title">
              Disponibilidade
              <div className={styles.filterArrow}>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M8 10L12 14L16 10"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </span>

            <ul className={styles.filterList} data-role="filter-list">
              {availability.map((item, index) => (
                <li key={index} className={styles.filterItem} data-role="filter-item">
                  <div className={styles.fakeInput} data-role="filter-check"></div>

                  <label
                    className={styles.filterLabel}
                    htmlFor={`availability-${index}`}
                  >
                    <span className={styles.filterName} data-role="filter-name">{item.name}</span>
                    <span className={styles.filterCount} data-role="filter-count">({item.count})</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}

        {brands.length > 0 && (
          <div className={styles.filterBlock} data-role="filter-block">
            <span className={styles.filterTitleActive} data-role="filter-block-title">
              Marcas
              <div className={styles.filterArrow}>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M8 10L12 14L16 10"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </span>

            <ul className={styles.filterList} data-role="filter-list">
              {brands.map(brand => (
                <li key={brand.id} className={styles.filterItem} data-role="filter-item">
                  <div className={styles.fakeInput} data-role="filter-check"></div>

                  <label
                    className={styles.filterLabel}
                    htmlFor={`brand-${brand.id}`}
                  >
                    <span className={styles.filterName} data-role="filter-name">{brand.name}</span>
                    <span className={styles.filterCount} data-role="filter-count">({brand.count})</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}

        {properties.length > 0 &&
          properties.map(property => (
            <div key={property.key} className={styles.filterBlock} data-role="filter-block">
              <span className={styles.filterTitleActive} data-role="filter-block-title">
                {property.key}
                <div className={styles.filterArrow}>
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M8 10L12 14L16 10"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </span>

              <ul className={styles.filterList} data-role="filter-list">
                {property.values.map(value => (
                  <li key={value.key} className={styles.filterItem} data-role="filter-item">
                    <div className={styles.fakeInput} data-role="filter-check"></div>

                    <label
                      className={styles.filterLabel}
                      htmlFor={`prop-${property.key}-${value.key}`}
                    >
                      <span className={styles.filterName} data-role="filter-name">{value.key}</span>
                      <span className={styles.filterCount} data-role="filter-count">
                        ({value.count})
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </form>
    </div>
  );

  return (
    <div className={styles.categoryMain} data-role="cat-main">
      <div className={`component__container`}>
        {/* Botões de filtro e ordenação */}
        <div className={styles.categoryButtons} data-role="buttons">
          <div className={styles.buttonsContainer}>
            <div className={styles.buttonsRow}>
              <div className={styles.buttonsWrapper}>
                <span
                  className={styles.buttonsFilter}
                  data-role="btn-filter"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <svg
                    fill="none"
                    height="24"
                    viewBox="0 0 24 24"
                    width="24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M11 4H21"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M13 19H21"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M3 19H7"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M3 11.5H13"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M3 4H5"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M19 11.5H21"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M9.5 2C9.0341 2 8.8011 2 8.6173 2.07612C8.3723 2.17761 8.1776 2.37229 8.0761 2.61732C8 2.80109 8 3.03406 8 3.5V4.5C8 4.96594 8 5.19891 8.0761 5.38268C8.1776 5.62771 8.3723 5.82239 8.6173 5.92388C8.8011 6 9.0341 6 9.5 6C9.9659 6 10.1989 6 10.3827 5.92388C10.6277 5.82239 10.8224 5.62771 10.9239 5.38268C11 5.19891 11 4.96594 11 4.5V3.5C11 3.03406 11 2.80109 10.9239 2.61732C10.8224 2.37229 10.6277 2.17761 10.3827 2.07612C10.1989 2 9.9659 2 9.5 2Z"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M11.5 17C11.0341 17 10.8011 17 10.6173 17.0761C10.3723 17.1776 10.1776 17.3723 10.0761 17.6173C10 17.8011 10 18.0341 10 18.5V19.5C10 19.9659 10 20.1989 10.0761 20.3827C10.1776 20.6277 10.3723 20.8224 10.6173 20.9239C10.8011 21 11.0341 21 11.5 21C11.9659 21 12.1989 21 12.3827 20.9239C12.6277 20.8224 12.8224 20.6277 12.9239 20.3827C13 20.1989 13 19.9659 13 19.5V18.5C13 18.0341 13 17.8011 12.9239 17.6173C12.8224 17.3723 12.6277 17.1776 12.3827 17.0761C12.1989 17 11.9659 17 11.5 17Z"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M14.5 9.5C14.0341 9.5 13.8011 9.5 13.6173 9.57612C13.3723 9.67761 13.1776 9.87229 13.0761 10.1173C13 10.3011 13 10.5341 13 11V12C13 12.4659 13 12.6989 13.0761 12.8827C13.1776 13.1277 13.3723 13.3224 13.6173 13.4239C13.8011 13.5 14.0341 13.5 14.5 13.5C14.9659 13.5 15.1989 13.5 15.3827 13.4239C15.6277 13.3224 15.8224 13.1277 15.9239 12.8827C16 12.6989 16 12.4659 16 12V11C16 10.5341 16 10.3011 15.9239 10.1173C15.8224 9.87229 15.6277 9.67761 15.3827 9.57612C15.1989 9.5 14.9659 9.5 14.5 9.5Z"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                  </svg>
                  {filterLabel}
                  <svg
                    fill="none"
                    height="24"
                    viewBox="0 0 24 24"
                    width="24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M10 16L14 12L10 8"
                      stroke="#F5F5F5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                  </svg>
                </span>

                <span
                  className={styles.buttonsOrder}
                  data-role="btn-order"
                  onClick={() => setShowSort(!showSort)}
                >
                  <svg
                    fill="none"
                    height="24"
                    viewBox="0 0 25 24"
                    width="25"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M11.5 10H18.5"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M11.5 14H16.5"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M11.5 18H14.5"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M11.5 6H21.5"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M7.5 18.8125C7.10678 19.255 6.06018 21 5.5 21M5.5 21C4.93982 21 3.89322 19.255 3.5 18.8125M5.5 21V15"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M3.5 5.1875C3.89322 4.74501 4.93982 3 5.5 3M5.5 3C6.06018 3 7.10678 4.74501 7.5 5.1875M5.5 3V9"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                  </svg>
                  {sortButtonLabel}
                  <svg
                    fill="none"
                    height="24"
                    viewBox="0 0 24 24"
                    width="24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M10 16L14 12L10 8"
                      stroke="#F5F5F5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                    />
                  </svg>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de produtos */}
        <div className={styles.categoryList}>
          <div className={styles.listContainer}>
            <div className={styles.listRow}>
              <div className={styles.listFilter}>
                <div className={styles.filterMask}></div>
                <Filter />
              </div>

              <div
                className={`${styles.listOrderMobile} ${showSort ? styles.orderMobileOpen : ''}`}
                data-role="order-mobile"
              >
                <div className={styles.orderWrapper}>
                  <div className={styles.orderTitle} data-role="order-title">
                    {sortLabel}
                    <div
                      className={styles.orderClose}
                      onClick={() => setShowSort(false)}
                    >
                      <svg
                        fill="none"
                        height="16"
                        viewBox="0 0 16 16"
                        width="16"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <g clipPath="url(#clip0_358_5868)">
                          <path
                            d="M12.5 3.5L3.5 12.5"
                            stroke="black"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                          />
                          <path
                            d="M12.5 12.5L3.5 3.5"
                            stroke="black"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_358_5868">
                            <rect fill="white" height="16" width="16" />
                          </clipPath>
                        </defs>
                      </svg>
                    </div>
                  </div>
                  <div className={styles.orderInner} data-role="order-options">
                    {[
                      'Lançamentos',
                      'Mais vendidos',
                      'Menor preço',
                      'Maior preço',
                      'Maior desconto',
                      'Nome, A a Z',
                      'Nome, Z a A',
                      'Relevância',
                    ].map((label, i) => (
                      <span key={label} className={i === 0 ? styles.active : undefined}>
                        {label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.listShowcase}>
                <div className={styles.listWrapper}>
                  <div className={styles.listOrder}>
                    <div className={styles.filterTotal} data-role="total">
                      <span>
                        Mostrando <b>{total}</b> de {daLoja ? total : 14}
                      </span>
                    </div>

                    <div className={styles.listTotalMobile} data-role="total-mobile">
                      <input type="hidden" id="def_page_size" value="28" />
                      <span>
                        Mostrando <b>{daLoja ? total : 6}</b> de {daLoja ? total : 28}
                      </span>
                    </div>

                    <div className={styles.listFields} data-role="sort">
                      {/* Filtro de marcas */}
                      <strong data-role="sort-label">{sortLabel}:</strong>
                      <div className={styles.brandFilter}>
                        <select className={styles.brandSelect} data-role="sort-select">
                          <option value="">Lançamentos</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className={styles.listSpots}>
                    {products.length > 0 ? (
                      <div className={styles.showcaseCatalog}>
                        <div className={styles.showcaseList} data-role="spots">
                          {products.map((product, produtoIndex) => (
                            <div key={product.id} className={styles.listSpot} data-role="list-spot">
                              {(() => {
                                const spot = selectedSpots[0] as
                                  | { id: string; uid: string; variables?: Record<string, string> }
                                  | undefined;
                                const layoutItem = spot
                                  ? LAYOUTS.spot.items.find(it => it.id === spot.id)
                                  : undefined;
                                const SpotComponent = layoutItem
                                  ? TemplateRegistry[layoutItem.component]
                                  : undefined;
                                return SpotComponent ? (
                                  <div style={spot?.variables as React.CSSProperties}>
                                    <SpotComponent soCard produto={daLoja?.[produtoIndex]} />
                                  </div>
                                ) : (
                                  <div>
                                    <Spot soCard produto={daLoja?.[produtoIndex]} />
                                  </div>
                                );
                              })()}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className={styles.productNotFound} data-role="empty">
                        {emptyMessage}
                      </p>
                    )}
                  </div>

                  <div className={styles.listPagination}>
                    <Pagination />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryMain;

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
CategoryMain.conteudoPadrao = MOCK;
