'use client';
import React, { useState } from 'react';
import type { Swiper as SwiperType } from 'swiper';
import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode, Thumbs, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/thumbs';
import 'swiper/css/free-mode';
import 'swiper/css/pagination';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useTemWishlist } from '@/hooks/useTemWishlist';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';
import styles from './index.module.css';

/** O conteúdo da seção: os campos do `section.schema` do ProductInfo01 (só o rótulo; produto e preço são de exemplo). */
interface ProductInfo01Conteudo {
  trustMessage?: string;
}

const MOCK: ProductInfo01Conteudo = {
  trustMessage: '* Aqui sua compra é 100% segura, compre com tranquilidade.',
};

// Espelha molecules/ProductGallery01 do faststore.starter:
// thumbs (vertical, FreeMode) sincronizados com a imagem principal.
const SLIDE_HEIGHT = 74;
const SLIDES_PER_VIEW = 4;
const SPACE_BETWEEN = 8;

const COLORS: { key: string; className?: string }[] = [
  { key: 'default' },
  { key: 'red', className: 'red' },
];

const reais = (n: number) =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ProductInfo = () => {
  const { trustMessage } = useConteudoDaSecao(MOCK);
  // O produto é o 1º da loja quando o CS cadastrou; senão o de exemplo.
  const pLoja = useProdutosDaLoja()?.[0];
  const [escolhas, setEscolhas] = useState<Record<number, number>>({});
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('G');
  const [selectedColor, setSelectedColor] = useState('default');
  const [isFavorited, setIsFavorited] = useState(false);
  const temWishlist = useTemWishlist();
  const [cep, setCep] = useState('');
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);

  const thumbnailHeight =
    SLIDES_PER_VIEW * SLIDE_HEIGHT + (SLIDES_PER_VIEW - 1) * SPACE_BETWEEN;

  const desconto =
    pLoja && pLoja.listPrice > pLoja.price
      ? Math.round((1 - pLoja.price / pLoja.listPrice) * 100)
      : 0;

  const exemplo = {
    sku: '205',
    name: 'Produto 2',
    price: '600,00',
    listPrice: '600,00',
    installment: 'R$ 66,76',
    description: 'Data de lançamento: 25/03/2022\nDisponibilidade: Imediata',
    images: [
      'https://placehold.co/482x482',
      'https://placehold.co/482x482',
      'https://placehold.co/482x482',
      'https://placehold.co/482x482',
    ],
    sizes: ['M', 'G', 'GG'],
  };
  const product = pLoja
    ? {
        ...exemplo,
        sku: '',
        name: pLoja.name,
        price: reais(pLoja.price),
        listPrice: reais(pLoja.listPrice),
        installment: `R$ ${reais(pLoja.installmentValue)}`,
        images: pLoja.images.length ? pLoja.images : exemplo.images.slice(0, 1),
      }
    : exemplo;

  const handleQuantityChange = (value: number) => {
    const newQuantity = quantity + value;
    if (newQuantity > 0) {
      setQuantity(newQuantity);
    }
  };

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size);
  };

  const handleCepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 8) {
      setCep(value);
    }
  };

  const formatCep = (value: string) => {
    if (value.length > 5) {
      return value.replace(/(\d{5})(\d{3})/, '$1-$2');
    }
    return value;
  };

  return (
    <div className={styles.product__info}>
      <div className={`${styles.info__container} component__container`}>
        <div className={styles.info__row}>
          {/* Seção Esquerda - Galeria de Imagens */}
          <div className={styles.info__left}>
            <div className={styles.info__position}>
              <div className={styles.info__image}>
                <div className={styles.productGallery}>
                  <div className={styles.conteudo}>
                    {/* Miniaturas (thumbs) — Swiper vertical sincronizado */}
                    <div className={styles.produtoImagemMiniaturas}>
                      <Swiper
                        breakpointsBase="container"
                        direction="vertical"
                        className={styles.swiperThumbnail}
                        style={{ height: thumbnailHeight }}
                        modules={[FreeMode, Thumbs]}
                        onSwiper={setThumbsSwiper}
                        spaceBetween={SPACE_BETWEEN}
                        slidesPerView={SLIDES_PER_VIEW}
                        freeMode
                        watchSlidesProgress
                      >
                        {product.images.map((image, index) => (
                          <SwiperSlide key={index}>
                            <img
                              src={image}
                              title={product.name}
                              alt={product.name}
                            />
                          </SwiperSlide>
                        ))}
                      </Swiper>
                    </div>

                    {/* Imagem principal — Swiper sincronizado com as thumbs */}
                    <div className={styles.produtoImagem}>
                      <Swiper
                        breakpointsBase="container"
                        className={styles.swiper}
                        thumbs={{
                          swiper:
                            thumbsSwiper && !thumbsSwiper.destroyed
                              ? thumbsSwiper
                              : null,
                        }}
                        modules={[Thumbs, Pagination]}
                        pagination={{ clickable: true }}
                        spaceBetween={0}
                        slidesPerView={1}
                      >
                        {product.images.map((image, index) => (
                          <SwiperSlide key={index}>
                            <img
                              src={image}
                              title={product.name}
                              alt={product.name}
                              className={styles.mainImg}
                            />
                          </SwiperSlide>
                        ))}
                      </Swiper>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Seção Direita - Informações do Produto */}
          <div className={styles.info__right}>
            <div className={styles.info__content}>
              <div className={styles.content__positon}>
                <div className={styles.content__inner}>
                  {product.sku && (
                    <span className={styles.content__sku}>
                      SKU: {product.sku}
                    </span>
                  )}
                  <h1 className={styles.productName}>{product.name}</h1>

                  <div className={styles.content__stars}>
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} height="12" viewBox="0 0 12 12" width="12">
                        <path
                          d="M7.00776 1.01041L8.03431 3.08048C8.17431 3.36864 8.54759 3.64504 8.86259 3.69797L10.7232 4.00965C11.9131 4.20961 12.1931 5.07998 11.3356 5.93859L9.88914 7.39704C9.64414 7.64403 9.51003 8.12038 9.58581 8.46151L9.99997 10.2669C10.3266 11.696 9.57414 12.2488 8.32015 11.5019L6.57616 10.461C6.26121 10.2728 5.74211 10.2728 5.42127 10.461L3.67732 11.5019C2.42912 12.2488 1.67088 11.6901 1.99751 10.2669L2.41163 8.46151C2.48745 8.12038 2.3533 7.64403 2.10832 7.39704L0.66182 5.93859C-0.189753 5.07998 0.0843847 4.20961 1.27425 4.00965L3.13488 3.69797C3.44401 3.64504 3.8173 3.36864 3.95729 3.08048L4.98383 1.01041C5.54377 -0.112844 6.45366 -0.112844 7.00776 1.01041Z"
                          fill="#B8B8B8"
                        />
                      </svg>
                    ))}
                    <span>(0) avaliações</span>
                  </div>

                  {(!pLoja || desconto > 0) && (
                    <div className={styles.content__productTag}>
                      <div className={styles.tagDiscount}>
                        <span>- {pLoja ? desconto : 13}%</span>
                      </div>
                    </div>
                  )}

                  <div className={styles.content__price}>
                    <div className={styles.produtoPreco}>
                      <div className={styles.preco}>
                        {(!pLoja || desconto > 0) && (
                          <div className={styles.precoBefore}>
                            <span className={styles.precoDe}>
                              De R$<span>{product.listPrice}</span>
                            </span>
                            <span className={styles.precoDiscountFlag}>
                              <span>-{pLoja ? desconto : 13}% Off</span>
                            </span>
                          </div>
                        )}

                        <span className={styles.precoPrincipal}>
                          R$ <span>{product.price}</span>
                        </span>
                        {(!pLoja || pLoja.installments > 0) && (
                          <div className={styles.infoPreco}>
                            <span className={styles.precoParc}>
                              Em {pLoja ? pLoja.installments : 10}x
                            </span>
                            <span className={styles.precoParc}> de </span>
                            <span className={styles.precoParc}>
                              {product.installment}
                            </span>
                            {!pLoja && (
                              <span className={styles.precoParc}> com juros </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className={styles.produtoFormasPagamento}>
                      <a className={styles.showPaymentMethods}>
                        Ver todas as formas de pagamentos
                      </a>
                    </div>
                  </div>

                  {pLoja ? (
                    pLoja.variants.length > 0 && (
                      <div className={styles.corVariacao}>
                        {pLoja.variants.map((v, vi) => (
                          <div
                            key={vi}
                            className={styles.menuVars}
                            data-variacao={v.tipo}
                          >
                            <div className={styles.textoVariacao}>
                              <h2>
                                {v.name ||
                                  (v.tipo === 'texto'
                                    ? 'Escolha Tamanho'
                                    : 'Cores disponíveis')}
                              </h2>
                            </div>
                            <ul className={styles.listaCorVariacao}>
                              {v.options.map((o, oi) =>
                                v.tipo === 'texto' ? (
                                  <li
                                    key={oi}
                                    className={`${(escolhas[vi] ?? 0) === oi ? styles.selected : ''}`}
                                    onClick={() =>
                                      setEscolhas(e => ({ ...e, [vi]: oi }))
                                    }
                                  >
                                    <div className={styles.sizeOption}>
                                      {o.label}
                                    </div>
                                  </li>
                                ) : (
                                  <li
                                    key={oi}
                                    className={`${styles.listaItem} ${
                                      (escolhas[vi] ?? 0) === oi
                                        ? styles.selected
                                        : ''
                                    }`}
                                    onClick={() =>
                                      setEscolhas(e => ({ ...e, [vi]: oi }))
                                    }
                                    title={o.label}
                                  >
                                    <div
                                      className={styles.color}
                                      style={
                                        v.tipo === 'imagem' && o.swatchImage
                                          ? {
                                              backgroundImage: `url(${o.swatchImage})`,
                                              backgroundSize: 'cover',
                                              backgroundPosition: 'center',
                                            }
                                          : o.color
                                            ? { backgroundColor: o.color }
                                            : undefined
                                      }
                                    ></div>
                                  </li>
                                )
                              )}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )
                  ) : (
                  <div className={styles.corVariacao}>
                    <div className={styles.menuVars} data-variacao="cor">
                      <div className={styles.textoVariacao}>
                        <h2>Cores disponíveis</h2>
                      </div>
                      <ul className={styles.listaCorVariacao}>
                        {COLORS.map(color => (
                          <li
                            key={color.key}
                            className={`${styles.listaItem} ${
                              selectedColor === color.key ? styles.selected : ''
                            }`}
                            onClick={() => setSelectedColor(color.key)}
                          >
                            <div
                              className={`${styles.color} ${
                                color.className ? styles[color.className] : ''
                              }`}
                            ></div>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className={styles.menuVars} data-variacao="texto">
                      <div className={styles.textoVariacao}>
                        <h2>Escolha Tamanho</h2>
                      </div>
                      <ul className={styles.listaCorVariacao}>
                        {product.sizes.map(size => (
                          <li
                            key={size}
                            className={`${selectedSize === size ? styles.selected : ''}`}
                            onClick={() => handleSizeSelect(size)}
                          >
                            <div className={styles.sizeOption}>{size}</div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  )}

                  {temWishlist && (
<button
                    type="button"
                    className={`${styles.favoriteButton} ${
                      isFavorited ? styles.favorited : ''
                    }`}
                    onClick={() => setIsFavorited(prev => !prev)}
                    aria-label={
                      isFavorited
                        ? 'Remover dos Favoritos'
                        : 'Adicionar aos Favoritos'
                    }
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill={isFavorited ? 'currentColor' : 'none'}
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
                    </svg>
                    {isFavorited
                      ? 'Adicionado aos Favoritos'
                      : 'Adicionar aos Favoritos'}
                  </button>
)}

                  <div className={styles.productFormBox}>
                    <div className={styles.quantidade}>
                      <label>
                        <span
                          className={styles.qtyMinus}
                          onClick={() => handleQuantityChange(-1)}
                        >
                          <svg width="40" height="40" viewBox="0 0 40 40">
                            <path
                              d="M0 20C0 8.95431 8.95431 0 20 0C31.0457 0 40 8.95431 40 20C40 31.0457 31.0457 40 20 40C8.95431 40 0 31.0457 0 20Z"
                              fill="#EFEFF0"
                            />
                            <path
                              d="M13 20H27"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.5"
                            />
                          </svg>
                        </span>
                        <span
                          className={styles.qtyPlus}
                          onClick={() => handleQuantityChange(1)}
                        >
                          <svg width="40" height="40" viewBox="0 0 40 40">
                            <path
                              d="M0 20C0 8.95431 8.95431 0 20 0C31.0457 0 40 8.95431 40 20C40 31.0457 31.0457 40 20 40C8.95431 40 0 31.0457 0 20Z"
                              fill="#EFEFF0"
                            />
                            <path
                              d="M20 13V27"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.5"
                            />
                            <path
                              d="M13 20H27"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.5"
                            />
                          </svg>
                        </span>
                        <input
                          id="quant"
                          name="quant"
                          className={styles.quantityInput}
                          type="text"
                          value={quantity}
                          readOnly
                        />
                      </label>
                    </div>

                    <div className={styles.buyButton}>
                      <button className={styles.botaoComprar} type="button">
                        <span className={styles.botaoCommerceImg}>
                          <svg
                            fill="none"
                            height="24"
                            viewBox="0 0 24 24"
                            width="24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M9 15L15.7078 14.4186C17.8066 14.2368 18.2778 13.76 18.5104 11.5831L19 7"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                            ></path>
                            <path
                              d="M7 7H20"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                            ></path>
                            <path
                              d="M7.5 20C8.32843 20 9 19.3284 9 18.5C9 17.6716 8.32843 17 7.5 17C6.67157 17 6 17.6716 6 18.5C6 19.3284 6.67157 20 7.5 20Z"
                              stroke="currentColor"
                              strokeWidth="1.5"
                            ></path>
                            <path
                              d="M15.5 20C16.3284 20 17 19.3284 17 18.5C17 17.6716 16.3284 17 15.5 17C14.6716 17 14 17.6716 14 18.5C14 19.3284 14.6716 20 15.5 20Z"
                              stroke="currentColor"
                              strokeWidth="1.5"
                            ></path>
                            <path
                              d="M9 18H14"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                            ></path>
                            <path
                              d="M4 4H4.805C5.59223 4 6.27845 4.50748 6.46938 5.23088L8.94877 14.6247C9.07406 15.0994 8.96683 15.6023 8.65687 15.9938L7.86011 17"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                            ></path>
                          </svg>
                          Adicionar ao carrinho
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className={styles.content__message}>
                    <svg
                      fill="none"
                      height="56"
                      viewBox="0 0 56 56"
                      width="56"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M0.5 28C0.5 12.8122 12.8122 0.5 28 0.5C43.1878 0.5 55.5 12.8122 55.5 28C55.5 43.1878 43.1878 55.5 28 55.5C12.8122 55.5 0.5 43.1878 0.5 28Z"
                        stroke="currentColor"
                      ></path>
                      <path
                        d="M37 23V28M19 23C19 26.0645 19 32.7742 19 33.1613C19 34.5438 20.9456 35.3657 24.8369 37.0095C26.4002 37.6698 27.1818 38 28 38V27.3548"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                      ></path>
                      <path
                        d="M31 35C31 35 31.875 35 32.75 37C32.75 37 35.5294 32 38 31"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                      ></path>
                      <path
                        d="M24.3259 25.6914L21.4047 24.2779C19.8016 23.5021 19 23.1142 19 22.5C19 21.8858 19.8016 21.4979 21.4047 20.7221L24.3259 19.3086C26.1288 18.4362 27.0303 18 28 18C28.9697 18 29.8712 18.4362 31.6741 19.3086L34.5953 20.7221C36.1984 21.4979 37 21.8858 37 22.5C37 23.1142 36.1984 23.5021 34.5953 24.2779L31.6741 25.6914C29.8712 26.5638 28.9697 27 28 27C27.0303 27 26.1288 26.5638 24.3259 25.6914Z"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                      ></path>
                      <path
                        d="M22 28L24 29"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                      ></path>
                      <path
                        d="M33 20L23 25"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                      ></path>
                    </svg>
                    {trustMessage && <span>{trustMessage}</span>}
                  </div>

                  <div className={styles.content__shipping}>
                    <span className={styles.shipping__title}>
                      Frete e Entrega
                    </span>

                    <form className={styles.shipping__form}>
                      <label>
                        <input
                          type="text"
                          className={styles.cepMask}
                          value={formatCep(cep)}
                          onChange={handleCepChange}
                          placeholder="00000-000"
                        />
                      </label>
                    </form>

                    <a
                      href="https://buscacepinter.correios.com.br/app/endereco/index.php"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.noCep}
                    >
                      Não sei meu CEP
                    </a>

                    <div className={styles.shippingResults}></div>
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

export default ProductInfo;

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ProductInfo.conteudoPadrao = MOCK;
