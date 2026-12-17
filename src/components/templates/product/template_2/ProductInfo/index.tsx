import React, { useState } from 'react';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useTemWishlist } from '@/hooks/useTemWishlist';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';
import styles from './index.module.css';

/** O conteúdo da seção: os rótulos do `section.schema` do ProductInfo02 que a réplica desenha (produto, preço e cores são de exemplo). */
interface ProductInfo02Conteudo {
  skuLabel?: string;
  offerTagLabel?: string;
  newTagLabel?: string;
  installmentPrefix?: string;
  installmentOf?: string;
  withInterestLabel?: string;
  paymentMethodsLabel?: string;
  colorsTitle?: string;
  sizesTitle?: string;
  favoriteLabel?: string;
  buyLabel?: string;
  shippingTitle?: string;
  shippingPlaceholder?: string;
  shippingButton?: string;
  noCepLabel?: string;
  noCepUrl?: string;
}

const MOCK: ProductInfo02Conteudo = {
  skuLabel: 'SKU:',
  offerTagLabel: 'OFERTA',
  newTagLabel: 'Novo',
  installmentPrefix: 'Em',
  installmentOf: 'de',
  withInterestLabel: 'com juros',
  paymentMethodsLabel: 'Ver todas as formas de pagamentos',
  colorsTitle: 'Cores disponíveis',
  sizesTitle: 'Escolha Tamanho',
  favoriteLabel: 'Adicionar aos Favoritos',
  buyLabel: 'Adicionar ao carrinho',
  shippingTitle: 'Calcule seu frete',
  shippingPlaceholder: '00000-000',
  shippingButton: 'Calcular',
  noCepLabel: 'Não sei meu CEP',
  noCepUrl: 'https://buscacepinter.correios.com.br/app/endereco/index.php',
};

// A nota do mock do starter (`mockRating.average` do ProductInfo02): nenhuma estrela acesa.
const NOTA_MOCK = 0;

const reais = (n: number) =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ProductInfo = () => {
  const {
    skuLabel,
    offerTagLabel,
    newTagLabel,
    installmentPrefix,
    installmentOf,
    withInterestLabel,
    paymentMethodsLabel,
    colorsTitle,
    sizesTitle,
    favoriteLabel,
    buyLabel,
    shippingTitle,
    shippingPlaceholder,
    shippingButton,
    noCepLabel,
    noCepUrl,
  } = useConteudoDaSecao(MOCK);
  const [quantity, setQuantity] = useState(1);
  const temWishlist = useTemWishlist();
  const [selectedSize, setSelectedSize] = useState('G');
  const [cep, setCep] = useState('');
  // O produto é o 1º da loja quando o CS cadastrou; senão o de exemplo.
  const pLoja = useProdutosDaLoja()?.[0];
  const [escolhas, setEscolhas] = useState<Record<number, number>>({});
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
    <div className={styles.product__info} data-role="root">
      <div className={`${styles.info__container} component__container`}>
        <div className={styles.info__row}>
          {/* Seção Esquerda - Galeria de Imagens */}
          <div className={styles.info__left}>
            <div className={styles.info__position}>
              <div className={styles.info__image}>
                <div className={styles.productGallery} data-role="gallery">
                  <div className={styles.conteudo}>
                    <div className={styles.produtoImagemMiniaturas} data-role="thumbs">
                      <div className={styles.miniaturasWrapper}>
                        <ul className={styles.miniaturasList}>
                          {product.images.map((image, index) => (
                            <li key={index} className={styles.miniaturaItem}>
                              <span className={styles.produtoImagemMiniatura}>
                                <a
                                  href={image}
                                  className={styles.cloudZoomGallery}
                                >
                                  <img
                                    src={image}
                                    title={product.name}
                                    alt={product.name}
                                    data-role="thumb"
                                    className={`${index === 0 ? styles.selected : ""}`}
                                  />
                                </a>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className={styles.produtoImagem}>
                      <div className={styles.wrap}>
                        <a
                          href={product.images[0]}
                          className={styles.containerThumb}
                          title={product.name}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <img
                            src={product.images[0]}
                            title={product.name}
                            alt={product.name}
                            className={styles.photo}
                            data-role="main-image"
                          />
                        </a>
                      </div>
                    </div>
                    <div className={`${styles.swiperPagination}`} data-role="dots">
                      <span
                        className={`${styles.swiperPaginationBullet} ${styles.swiperPaginationBulletActive}`}
                      ></span>
                      <span
                        className={`${styles.swiperPaginationBullet}`}
                      ></span>
                      <span
                        className={`${styles.swiperPaginationBullet}`}
                      ></span>
                      <span
                        className={`${styles.swiperPaginationBullet}`}
                        role="button"
                        aria-label="Go to slide 4"
                      ></span>
                      <span
                        className={`${styles.swiperPaginationBullet}`}
                        role="button"
                        aria-label="Go to slide 5"
                      ></span>
                      <span
                        className={`${styles.swiperPaginationBullet}`}
                        role="button"
                        aria-label="Go to slide 6"
                      ></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Seção Direita - Informações do Produto */}
          <div className={styles.info__right}>
            <div className={styles.info__content} data-role="info">
              <div className={styles.content__positon}>
                <div className={styles.content__inner}>
  
                  <h1 className={styles.productName} data-role="title">{product.name}</h1>
                  <div className={styles.info__container_inf}>
                    {product.sku && (
                      <span className={styles.content__sku} data-role="sku">
                        {skuLabel} <b>{product.sku}</b>
                      </span>
                    )}
                    <div className={styles.content__stars} data-role="rating">
                      {/* Como no starter: estrela acesa (.starOn, --prod-info-rating) até a nota e
                          apagada (.starOff, o texto a 28%) depois dela. Nota 0, a do mock do starter. */}
                      {[...Array(5)].map((_, i) => (
                        <svg key={i} height="12" viewBox="0 0 12 12" width="12" className={i < NOTA_MOCK ? styles.starOn : styles.starOff}>
                          <path
                            d="M7.00776 1.01041L8.03431 3.08048C8.17431 3.36864 8.54759 3.64504 8.86259 3.69797L10.7232 4.00965C11.9131 4.20961 12.1931 5.07998 11.3356 5.93859L9.88914 7.39704C9.64414 7.64403 9.51003 8.12038 9.58581 8.46151L9.99997 10.2669C10.3266 11.696 9.57414 12.2488 8.32015 11.5019L6.57616 10.461C6.26121 10.2728 5.74211 10.2728 5.42127 10.461L3.67732 11.5019C2.42912 12.2488 1.67088 11.6901 1.99751 10.2669L2.41163 8.46151C2.48745 8.12038 2.3533 7.64403 2.10832 7.39704L0.66182 5.93859C-0.189753 5.07998 0.0843847 4.20961 1.27425 4.00965L3.13488 3.69797C3.44401 3.64504 3.8173 3.36864 3.95729 3.08048L4.98383 1.01041C5.54377 -0.112844 6.45366 -0.112844 7.00776 1.01041Z"
                          />
                        </svg>
                      ))}
                    </div>
                  </div>
              
                 

                  <div className={styles.content__productTag} data-role="tags">
                    {offerTagLabel && (!pLoja || desconto > 0) && (
                      <div className={styles.tagFeatured} data-role="tag-offer">
                        <span>{offerTagLabel}</span>
                      </div>
                    )}
                    {(pLoja ? pLoja.badge : newTagLabel) && (
                      <div className={styles.tagNew} data-role="tag-new">
                        <span>{pLoja ? pLoja.badge : newTagLabel}</span>
                      </div>
                    )}
                  </div>

                  <div className={styles.content__price} data-role="price-block">
                    <div className={styles.produtoPreco}>
                      <div className={styles.preco}>
                        {(!pLoja || desconto > 0) && (
                          <div className={styles.precoBefore}>
                            <span className={styles.precoDe} data-role="list-price">
                              R$<span>{product.listPrice}</span>
                            </span>
                            <span className={styles.precoDiscountFlag} data-role="discount">
                              <span>-{pLoja ? desconto : 13}%</span>
                            </span>
                          </div>
                        )}

                        <span className={styles.precoPrincipal} data-role="price">
                          R$ <span>{product.price}</span>
                        </span>
                        {(!pLoja || pLoja.installments > 0) && (
                          <div className={styles.infoPreco} data-role="installment">
                            <span className={styles.precoParc}>
                              {installmentPrefix
                                ? `${installmentPrefix} ${pLoja ? pLoja.installments : 10}x`
                                : `${pLoja ? pLoja.installments : 10}x`}
                            </span>
                            <span className={styles.precoParc}> {installmentOf} </span>
                            <span className={styles.precoParc}>
                              {product.installment}
                            </span>
                            {!pLoja && (
                              <span className={styles.precoParc}> {withInterestLabel} </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className={styles.produtoFormasPagamento}>
                      <a className={styles.showPaymentMethods} data-role="payment-link">
                        {paymentMethodsLabel}
                      </a>
                    </div>
                  </div>

                  {pLoja ? (
                    pLoja.variants.length > 0 && (
                      <div className={styles.corVariacao} data-role="variations">
                        {pLoja.variants.map((v, vi) => (
                          <div
                            key={vi}
                            className={styles.menuVars}
                            data-variacao={v.tipo}
                          >
                            <div className={styles.textoVariacao}>
                              <h2 data-role={v.tipo === 'texto' ? 'sizes-title' : 'colors-title'}>
                                {v.name || (v.tipo === 'texto' ? sizesTitle : colorsTitle)}
                              </h2>
                            </div>
                            <ul className={styles.listaCorVariacao}>
                              {v.options.map((o, oi) =>
                                v.tipo === 'texto' ? (
                                  <li
                                    key={oi}
                                    className={`${(escolhas[vi] ?? 0) === oi ? styles.selected : ''}`}
                                    onClick={() => setEscolhas(e => ({ ...e, [vi]: oi }))}
                                    data-role="size-option"
                                  >
                                    <div className={styles.sizeOption}>{o.label}</div>
                                  </li>
                                ) : (
                                  <li
                                    key={oi}
                                    className={`${styles.listaItem} ${(escolhas[vi] ?? 0) === oi ? styles.selected : ''}`}
                                    onClick={() => setEscolhas(e => ({ ...e, [vi]: oi }))}
                                    title={o.label}
                                    data-role="color-option"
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
                  <div className={styles.corVariacao} data-role="variations">
                    <div className={styles.menuVars} data-variacao="cor">
                      <div className={styles.textoVariacao}>
                        <h2 data-role="colors-title">{colorsTitle}</h2>
                      </div>
                      <ul className={styles.listaCorVariacao}>
                        <li className={`${styles.listaItem} ${styles.selected}`} data-role="color-option">
                          <div className={styles.color}></div>
                        </li>
                        <li className={`${styles.listaItem}`} data-role="color-option">
                          <div className={`${styles.color} ${styles.red}`}></div>
                        </li>
                      </ul>
                    </div>
                    <div className={styles.menuVars} data-variacao="texto">
                      <div className={styles.textoVariacao}>
                        <h2 data-role="sizes-title">{sizesTitle}</h2>
                      </div>
                      <ul className={styles.listaCorVariacao}>
                        {product.sizes.map(size => (
                          <li
                            key={size}
                            className={`${selectedSize === size ? styles.selected : ''}`}
                            onClick={() => handleSizeSelect(size)}
                            data-role="size-option"
                          >
                            <div className={styles.sizeOption}>{size}</div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  )}

                  {temWishlist && (
<div className={styles.favoriteButton} data-role="favorite">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>
                    {favoriteLabel}
                  </div>
)}

                  <div className={styles.productFormBox} data-role="buy-box">
                    <div className={styles.quantidade} data-role="quantity">
                      <label>
                        <span
                          className={styles.qtyMinus}
                          data-role="qty-minus"
                          onClick={() => handleQuantityChange(-1)}
                        >
                          <svg
                            width="10"
                            height="6"
                            viewBox="0 0 10 6"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M1.66659 1.33325L4.99992 4.66659L8.33325 1.33325"
                              stroke="#B8B8B8"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                        <span
                          className={styles.qtyPlus}
                          data-role="qty-plus"
                          onClick={() => handleQuantityChange(1)}
                        >
                          <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path
                              d="M8.33341 4.66675L5.00008 1.33341L1.66675 4.66675"
                              stroke="#141414"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                        <input
                          id="quant"
                          name="quant"
                          className={styles.quantityInput}
                          data-role="qty-input"
                          type="text"
                          value={1}
                          readOnly
                        />
                      </label>
                    </div>

                    <div className={styles.buyButton}>
                      <button className={styles.botaoComprar} type="button" data-role="buy-button">
                        <span className={styles.botaoCommerceImg}>
                        <svg fill="none" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
                          <path d="M9 15L15.7078 14.4186C17.8066 14.2368 18.2778 13.76 18.5104 11.5831L19 7" stroke="white" strokeWidth="1.5" strokeLinecap="round"></path>
                          <path d="M7 7H20" stroke="white" strokeWidth="1.5" strokeLinecap="round"></path>
                          <path d="M7.5 20C8.32843 20 9 19.3284 9 18.5C9 17.6716 8.32843 17 7.5 17C6.67157 17 6 17.6716 6 18.5C6 19.3284 6.67157 20 7.5 20Z" stroke="white" strokeWidth="1.5"></path>
                          <path d="M15.5 20C16.3284 20 17 19.3284 17 18.5C17 17.6716 16.3284 17 15.5 17C14.6716 17 14 17.6716 14 18.5C14 19.3284 14.6716 20 15.5 20Z" stroke="white" strokeWidth="1.5"></path>
                          <path d="M9 18H14" stroke="white" strokeWidth="1.5" strokeLinecap="round"></path>
                          <path d="M4 4H4.805C5.59223 4 6.27845 4.50748 6.46938 5.23088L8.94877 14.6247C9.07406 15.0994 8.96683 15.6023 8.65687 15.9938L7.86011 17" stroke="white" strokeWidth="1.5" strokeLinecap="round"></path>
                        </svg>
                          {buyLabel}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className={styles.content__shipping} data-role="shipping">
                    <span className={styles.shipping__title} data-role="shipping-title">
                    {shippingTitle}
                    </span>

                    <form className={styles.shipping__form}>
                      <label>
                        <input
                          type="text"
                          className={styles.cepMask}
                          data-role="cep-input"
                          value={formatCep(cep)}
                          onChange={handleCepChange}
                          placeholder={shippingPlaceholder}
                        />
                      </label>
                      <button className={styles.shipping__send} type="button" data-role="shipping-submit">
                        {shippingButton}
                      </button>
                    </form>

                    <a
                      href={noCepUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.noCep}
                      data-role="no-cep"
                    >
                      {noCepLabel}
                    </a>

                    <div className={styles.shippingResults} data-role="shipping-results"></div>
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
