'use client';

import React, { useState } from 'react';
import type { Swiper as SwiperType } from 'swiper';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';

import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useTemWishlist } from '@/hooks/useTemWishlist';
import { useProdutosDaLoja } from '@/hooks/useProdutosDaLoja';
import { useFichaDoProduto } from '@/hooks/useFichaDoProduto';

import styles from './index.module.css';

/**
 * Espelha `organisms/ProductDetails06` do faststore.starter — a PDP inteira, com
 * as duas moléculas que o bloco compõe inline (`SizeFitAlert06`, o aviso de forma,
 * e `ShippingSimulator06`, o cálculo de frete no seu estado vazio, que é o que a
 * página mostra antes de alguém digitar o CEP).
 *
 * O que sai: `usePDP`, `useBuyButton`, `useWishList`, `useSession`, `useAuth`, o
 * rating e os similars por GraphQL, o avise-me e o tracking. O conteúdo é o mesmo
 * `mock.ts` da origem, com uma troca obrigatória: as imagens vinham do CDN de um
 * cliente e aqui são `placehold.co` nas mesmas medidas — o catálogo é público e
 * nenhum template daqui aponta para o CDN de uma loja. Geometria não muda: quem
 * dimensiona as fotos é o CSS.
 *
 * Fica o `useState` do slide ativo, do tamanho escolhido, do popover de
 * compartilhar e do modal do guia — é o que faz o preview responder ao clique —,
 * e o do carrossel de cores travado, que tira as setas como na origem.
 *
 * Do CS vêm só os rótulos e as opções, com os nomes do `section.schema` do
 * ProductDetails06 do starter (`barText`, `consulteLabel`, `fretePill*`,
 * `cep*`, `envio*`, `troca*`, `aviseMeLabel`, `buyLabel`, `shareInstagramUrl`);
 * produto, preço, avaliação e fotos seguem os de exemplo. Ficam fora do tipo
 * `aviseSuccessMsg`, `aviseSubtitle` e os ícones de compartilhar
 * (sem lugar no markup), e o guia de medidas, que não é campo do schema.
 */
const IMAGENS_EXEMPLO = [
  { url: 'https://placehold.co/800x800/efefef/999999?text=Foto+1', alternateName: 'Sapato — vista lateral' },
  { url: 'https://placehold.co/800x800/ececec/999999?text=Foto+2', alternateName: 'Par — vista em ângulo' },
  { url: 'https://placehold.co/800x800/e9e9e9/999999?text=Foto+3', alternateName: 'Vista superior' },
  { url: 'https://placehold.co/800x800/e6e6e6/999999?text=Foto+4', alternateName: 'Detalhe do couro' },
];

const CORES = [
  { name: 'Sneaker Impulse 7614-570D', href: '#', image: 'https://placehold.co/425x425/e8e8e8/999999?text=Cor+1' },
  { name: 'Sneaker Impulse 7614-570C', href: '#', image: 'https://placehold.co/425x425/dedede/999999?text=Cor+2', active: true },
  { name: 'Sneaker Impulse 7614-570B', href: '#', image: 'https://placehold.co/425x425/d4d4d4/999999?text=Cor+3' },
];

const TAMANHOS = [
  { label: '37', value: '37', available: false },
  { label: '38', value: '38' },
  { label: '39', value: '39' },
  { label: '40', value: '40' },
  { label: '41', value: '41' },
  { label: '42', value: '42' },
  { label: '43', value: '43' },
  { label: '44', value: '44', available: false },
];

const TRILHA = [
  { item: '/calcados', name: 'Calçados' },
  { item: '/calcados/outlet', name: 'Outlet' },
];

const EXEMPLO = {
  nome: 'Sapato Masculino Preto Liverpool',
  refId: '4077-281G',
  preco: 287.92,
  precoDe: 359.9,
  parcelaN: 7,
  parcelaValor: 41.13,
  avaliacao: { media: 4.5, total: 32 },
  forma: 'Grande',
};

/* Mesmo HTML de descrição da origem: a altura dele é o que empurra o bloco de
   características, então o texto é copiado sem cortes. */
const DESCRICAO_HTML =
  'A bota abotinada masculina Toronto preta da une sofisticação, conforto e tecnologia em um único modelo. Produzida em couro legítimo, apresenta visual moderno com toque urbano, ideal para homens que valorizam estilo em todas as ocasiões.<br><br>O modelo conta com uma calcanheira de alta frequência revestida em microfibra, proporcionando conforto superior e melhor adaptação aos pés. O solado em TR com <strong>tecnologia FLOAT</strong> garante leveza, amortecimento e mais conforto durante o uso.<br><br>Com <strong>tecnologia DRY</strong>, a bota auxilia na absorção da umidade, mantendo os pés secos por mais tempo, mesmo em rotinas intensas.<br><br>Perfeita para compor looks casuais ou sociais modernos, a bota Toronto preta é a escolha certa para quem busca praticidade, conforto e elegância.<br><br><strong>Destaques do Produto:</strong> <br>• Estilo: Abotinado e Moderno. <br>• Materiais: Couro. <br>• Solado: TR. <br>• Cadarço: Convencional (De Amarrar). <br>• Altura do Solado parte traseira: 2,5 cm<br>• Altura do Solado parte dianteira: 1 cm <br><br><strong>Dúvidas frequentes:</strong> <br><em>Qual é a altura do cano do calçado?</em> <br>O modelo possui cano de altura média, com aproximadamente 12 cm, cobrindo o tornozelo e proporcionando mais estabilidade, conforto e estilo. <br><br><em>O modelo é confortável para uso diário?</em> <br>Sim! O modelo conta com tecnologia FLOAT<strong> </strong>no solado, que proporciona amortecimento e mais conforto durante o dia. <br><br><em>O que são as </em><strong><em>tecnologias DRY e FLOAT?</em></strong> <br>A tecnologia DRY auxilia na absorção da umidade, mantendo os pés secos. Já a FLOAT atua no solado, oferecendo maior amortecimento e conforto ao caminhar. <br><br><em>Combina mais com looks casuais ou sociais?</em> <br>Com ambos! A proposta é versátil, indo do casual ao social moderno.';

const ESPECIFICACOES = [
  { name: 'Peso do Produto', value: '1,040', icon: 'https://placehold.co/28x28/f4f4f4/999999?text=%20' },
];

interface ProductInfoConteudo {
  barText?: string;
  consulteLabel?: string;
  fretePillBold?: string;
  fretePillText?: string;
  cepPlaceholder?: string;
  cepButtonLabel?: string;
  envioIconUrl?: string;
  envioBold?: string;
  envioText?: string;
  trocaIconUrl?: string;
  trocaBold?: string;
  trocaText?: string;
  cashbackText?: string;
  descriptionTitle?: string;
  specsTitle?: string;
  aviseMeLabel?: string;
  buyLabel?: string;
  shareInstagramUrl?: string;
}

const MOCK: ProductInfoConteudo = {
  barText: '🔥 Envio no mesmo dia, para pedidos feitos até 12h! ⏰',
  consulteLabel: 'Consulte prazo e valores',
  fretePillBold: 'Frete grátis',
  fretePillText: 'acima R$349,90',
  cepPlaceholder: 'Calcule seu frete',
  cepButtonLabel: 'Calcular',
  envioIconUrl: 'https://placehold.co/24x24/f4f4f4/999999?text=%20',
  envioBold: 'Envio imediato',
  envioText: 'para todo o Brasil!',
  trocaIconUrl: 'https://placehold.co/24x24/f4f4f4/999999?text=%20',
  trocaBold: 'Troca fácil',
  trocaText: 'em até 7 dias úteis.',
  descriptionTitle: 'Descrição',
  specsTitle: 'Características',
  aviseMeLabel: 'AVISE-ME',
  buyLabel: 'COMPRAR AGORA',
  shareInstagramUrl: '#',
};

/** O guia de medidas não é campo do schema: segue fixo. */
const GUIA = {
  sizeGuideLabel: 'Guia de medidas',
  sizeGuideImage: 'https://placehold.co/600x461/f0f0f0/999999?text=Guia+de+medidas',
};

const CashbackIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
    <path d="M2.20152 3.15662H3.95932C4.1349 3.15662 4.25684 3.58966 3.95759 3.63857C3.21755 3.56941 2.28791 3.73702 1.57092 3.64223C1.47461 3.62952 1.43799 3.5804 1.37982 3.51081L1.36388 1.01275C1.41558 0.735258 1.8469 0.860861 1.8469 1.0442V2.802C3.10056 1.32837 4.91718 0.350692 6.86241 0.189756C14.259 -0.422748 17.8076 9.12288 11.7909 13.4718C7.20776 16.7847 0.513737 13.7502 0.16989 8.10728C0.162565 7.98621 0.149854 7.45686 0.185617 7.38189C0.200483 7.35043 0.262746 7.31058 0.296786 7.30002C0.770114 7.15266 0.628568 7.81277 0.651836 8.07691C1.1034 13.1708 6.75404 16.0655 11.1329 13.3301C15.2561 10.7544 15.4582 4.73819 11.4815 1.92407C8.54028 -0.157323 4.46647 0.364911 2.20152 3.15662Z" fill="currentColor" stroke="currentColor" strokeWidth="0.323164" strokeMiterlimit="10"/>
    <path d="M7.48006 4.92523C8.09687 4.88322 8.67965 5.10017 9.00971 5.63727C9.145 5.85746 9.42831 6.59104 9.00949 6.63434C8.70916 6.66537 8.75505 6.2933 8.70421 6.10414C8.63828 5.85939 8.37716 5.59936 8.14793 5.49939C7.842 5.36603 6.74562 5.36581 6.42267 5.46363C5.72743 5.67411 5.40621 6.51736 5.85454 7.11543C6.34877 7.7749 7.05262 7.52046 7.75604 7.5685C10.0415 7.7247 9.70666 10.9139 7.48049 10.6982C7.44796 10.9005 7.54771 11.6505 7.42469 11.7643C7.33205 11.8498 7.16788 11.8534 7.0761 11.7643C6.91689 11.6098 7.03237 10.9314 6.99704 10.6982C6.34511 10.7562 5.69275 10.4544 5.41052 9.84961C5.31227 9.63934 5.12979 9.05549 5.47256 8.99387C5.76858 8.94066 5.73734 9.34849 5.794 9.53076C5.87415 9.78821 6.10316 10.0323 6.35222 10.1338C6.66504 10.2611 7.81507 10.2577 8.13479 10.1428C8.87053 9.8787 9.09588 8.92105 8.53013 8.37534C7.73988 7.61267 6.43538 8.58216 5.51285 7.45777C4.59162 6.33509 5.621 4.76796 6.99747 4.92523C7.04831 4.67209 6.84881 3.87473 7.2099 3.82906C7.67762 3.77003 7.41133 4.65184 7.48006 4.92523Z" fill="currentColor" stroke="currentColor" strokeWidth="0.323164" strokeMiterlimit="10"/>
  </svg>
);

const fmt = (n: number) => n.toFixed(2).replace('.', ',');

/** Quadro de uma cor só: a miniatura da variação em cor (o cadastro dá o hex; fora disso, cinza). */
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const quadro = (hex: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="425" height="425"><rect width="425" height="425" fill="${HEX.test(hex) ? hex : '#D4D4D4'}"/></svg>`
  )}`;
const intPart = (n: number) => String(Math.trunc(n));
const fracPart = (n: number) => n.toFixed(2).split('.')[1];

const StarIcon = ({ frac }: { frac: number }) => (
  <svg width="15" height="14" viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id={`star-${Math.round(frac * 100)}`}>
        <stop offset={`${frac * 100}%`} stopColor="currentColor" />
        <stop offset={`${frac * 100}%`} stopColor="#d8d8d8" />
      </linearGradient>
    </defs>
    <path
      fill={`url(#star-${Math.round(frac * 100)})`}
      d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
    />
  </svg>
);

/* Ícone de compartilhar — path verbatim da origem (12×12, stroke 0.7), em 17px
   como lá. Inline, herda o currentColor do .iconBtn. */
const ShareIcon = () => (
  <svg width="17" height="17" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path
      d="M5.06701 6.63278L10.9577 0.742215M11.1293 1.80716L8.59973 10.0282C8.37304 10.765 8.2596 11.1335 8.06408 11.2557C7.89449 11.3617 7.68452 11.3794 7.49981 11.3027C7.28684 11.2144 7.11397 10.8693 6.76914 10.1796L5.16695 6.97521C5.11223 6.86576 5.08484 6.81127 5.04829 6.76385C5.01585 6.72177 4.97842 6.68386 4.93634 6.65142C4.88999 6.6157 4.83641 6.58891 4.73185 6.53663L1.52009 4.93076C0.830412 4.58592 0.485541 4.41334 0.397169 4.20036C0.320528 4.01565 0.338007 3.80548 0.44397 3.63589C0.566153 3.44034 0.934679 3.32674 1.67167 3.09997L9.89274 0.57041C10.4721 0.392134 10.7619 0.303068 10.9577 0.374914C11.1281 0.437494 11.2625 0.57175 11.3251 0.742215C11.3969 0.937823 11.3074 1.22835 11.1293 1.80716Z"
      stroke="currentColor"
      strokeWidth="0.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* Seta do carrossel de cores — SVG da origem (20×20, apontando para a esquerda; a
   "próxima" é a mesma girada 180° pelo CSS). Não é o caret do palco (7×12, apontando
   para a direita): com ele, e o mesmo giro, as duas setas apontavam para o lado errado. */
const ColorsArrow = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M12.5 16.25L6.25 10L12.5 3.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* Ícone do guia de medidas — SVG verbatim da origem (16×13): o glifo é fill, dentro de
   um <g> recortado, não stroke. */
const GuiaIcon = () => (
  <svg aria-hidden="true" width="16" height="13" viewBox="0 0 16 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#pdp06-guia-clip)">
      <path d="M10.5836 3.78363C9.92113 4.29863 9.11689 4.5914 8.29818 4.76107C7.00328 5.02915 4.94822 5.05243 3.67836 4.675C3.40252 4.59281 3.15313 4.46689 2.89387 4.34837V4.96566C2.89387 5.15614 2.40921 5.28101 2.33689 4.95825C2.37746 4.39845 2.25259 3.68098 2.33795 3.14024C2.50057 2.10953 4.41911 1.88272 5.23817 1.84286C5.51331 1.82946 6.07875 1.80688 6.33096 1.84674C6.58316 1.8866 6.74825 2.118 6.77435 2.35574C6.82655 2.83512 6.74154 3.41079 6.76659 3.90039C6.69463 4.22314 6.20961 4.09827 6.20961 3.90779V2.40865C5.33729 2.41395 4.30094 2.39631 3.48435 2.73459C2.27093 3.23724 3.09211 3.94095 3.94468 4.16212C5.51472 4.56953 8.80013 4.5004 10.1067 3.43089C11.4132 2.36139 9.83647 1.50988 8.89995 1.14726C6.83114 0.345133 3.93903 0.345486 1.97569 1.43686C1.22365 1.85486 0.353444 2.63441 0.635635 3.58998C1.0621 5.03515 2.78875 5.81153 4.18172 5.93463L15.1882 5.93357C15.4856 5.93781 15.7184 6.18966 15.735 6.48032C15.6277 8.06306 15.8729 9.82464 15.735 11.3862C15.7075 11.6977 15.505 11.9139 15.1882 11.933L4.35809 11.9312C2.63496 11.6843 0.605653 10.8179 0.00423287 9.0539L0 3.16493C0.195417 0.672122 4.18842 -0.0859138 6.15811 0.00791473C7.51933 0.0728187 10.9462 0.769831 11.1441 2.46474C11.2562 3.4256 11.07 4.58153 11.1458 5.56285C11.0891 5.92581 10.5836 5.79354 10.5836 5.60024V3.78363ZM15.1692 6.49972L4.21488 6.50148C2.82579 6.3939 1.43353 5.81153 0.565793 4.70075V9.0218C0.565793 9.27436 1.28503 10.032 1.50161 10.2024C1.59826 10.2786 1.71678 10.3816 1.83565 10.4151V8.52797C1.83565 8.33749 2.32032 8.21262 2.39263 8.53538L2.41626 10.7693C3.07447 11.0811 3.78383 11.3167 4.51647 11.3675V9.23345C4.51647 8.98759 5.08085 8.98759 5.08085 9.23345V11.3675H7.19728V9.23345C7.19728 8.98759 7.76166 8.98759 7.76166 9.23345V11.3675H9.8781V9.23345C9.8781 8.98759 10.4425 8.98759 10.4425 9.23345V11.3675H12.5589V9.23345C12.5589 8.98759 13.1233 8.98759 13.1233 9.23345V11.3675H15.1692V6.49972Z" fill="currentColor" />
    </g>
    <defs>
      <clipPath id="pdp06-guia-clip">
        <rect width="15.778" height="11.9332" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

/* SVG verbatim da origem (15×16; o clipPath deslocado é o que o faz renderizar 14×16).
   O #AC5552 é cor semântica de alerta — não é token de tema. */
const AlertIcon = () => (
  <svg width="15" height="16" viewBox="0 0 15 16" fill="none" aria-hidden="true" focusable="false">
    <g clipPath="url(#pdp06-forma-clip)">
      <path d="M1.76685 7.0469C1.97123 6.8269 1.8731 6.30252 1.90935 6.03252C2.03935 5.05627 2.37373 4.11065 2.91998 3.29315C3.0781 3.0569 3.7056 2.4069 3.75498 2.25315C3.91123 1.76752 3.5056 1.47002 3.07185 1.69565C2.73185 1.87252 2.01373 2.94502 1.81248 3.31127C1.3131 4.22252 0.785604 5.8644 0.984979 6.8944C1.04873 7.22377 1.56498 7.26377 1.76685 7.04627V7.0469Z" fill="white" />
      <path d="M14.8895 7.04438C14.982 6.93 14.9638 6.7925 14.9732 6.65875C15.0788 5.15625 14.2795 3.155 13.2526 2.06188C13.0082 1.80125 12.757 1.4875 12.3601 1.67188C11.692 1.98188 12.7995 2.96188 13.0207 3.29375C13.8413 4.52125 13.8663 5.25438 14.0382 6.65125C14.0945 7.10813 14.5951 7.40875 14.8888 7.045L14.8895 7.04438Z" fill="white" />
      <path d="M8.28314 0C9.27564 0.320625 9.47064 1.16563 9.41439 2.11875C10.6244 2.4275 11.7994 3.48438 12.3381 4.60125C13.2113 6.41125 12.5538 8.45312 13.1263 10.3756C13.4063 11.3156 13.94 12.1956 14.535 12.9669C14.79 13.2975 15.1725 13.4469 14.8919 13.9844L14.5606 14.1213L10.3231 14.1337L10.2513 14.1869C10.0163 15.1638 9.29314 15.7638 8.34626 16.0006H7.59626C6.65626 15.7556 5.92189 15.1663 5.69126 14.1869L5.61939 14.1337L1.38189 14.1213L1.05064 13.9844C0.770014 13.4469 1.15251 13.2981 1.40751 12.9669C2.00251 12.1956 2.53626 11.3156 2.81626 10.3756C3.38876 8.45312 2.73189 6.41125 3.60439 4.60125C4.15001 3.47 5.30564 2.435 6.52814 2.11875C6.46876 1.15563 6.67001 0.338125 7.65939 0H8.28439L8.28314 0ZM7.47064 1.875H8.47064C8.41314 1.52562 8.50439 0.955 8.00126 0.930625C7.43626 0.90375 7.54564 1.4925 7.47064 1.875ZM13.4706 13.1875L12.6044 11.6475C11.0456 8.875 13.1513 4.89937 9.72314 3.21625C7.43814 2.09437 4.38689 3.53 4.10189 6.10063C3.89814 7.93937 4.29939 9.89313 3.33626 11.6475L2.47001 13.1875H13.4706ZM9.28314 14.125H6.65814C7.02376 15.3506 8.91814 15.3506 9.28314 14.125Z" fill="#AC5552" />
      <path d="M1.76697 7.0469C1.56509 7.2644 1.04947 7.2244 0.985094 6.89502C0.785094 5.8644 1.31259 4.22315 1.81259 3.31127C2.01322 2.94502 2.73197 1.87252 3.07197 1.69565C3.50572 1.47002 3.91134 1.76752 3.75509 2.25315C3.70572 2.4069 3.07759 3.0569 2.92009 3.29315C2.37322 4.11065 2.03884 5.05627 1.90947 6.03252C1.87384 6.30252 1.97134 6.8269 1.76697 7.0469Z" fill="#AC5552" />
      <path d="M14.8894 7.04439C14.595 7.40814 14.0944 7.10751 14.0388 6.65064C13.8669 5.25376 13.8425 4.52064 13.0213 3.29314C12.7994 2.96189 11.6925 1.98126 12.3606 1.67126C12.7575 1.48689 13.0081 1.80126 13.2531 2.06126C14.28 3.15439 15.0794 5.15626 14.9738 6.65814C14.9644 6.79251 14.9819 6.93001 14.89 7.04376L14.8894 7.04439Z" fill="#AC5552" />
    </g>
    <defs>
      <clipPath id="pdp06-forma-clip">
        <rect width="14.0481" height="16" fill="white" transform="translate(0.941895)" />
      </clipPath>
    </defs>
  </svg>
);

/** Aviso de forma — `molecules/SizeFitAlert06`, só o ramo "Grande" do mock. */
function AvisoDeForma() {
  return (
    <div className={styles.fitAlert} data-role="fit-alert" data-fit="grande" role="note">
      <AlertIcon />
      <p className={styles.fitText}>
        <span>Atenção!</span>
        <strong> Forma Grande</strong>
        {'. Sugerimos'}
        <span> um tamanho menor do que está habituado a usar.</span>
      </p>
    </div>
  );
}

/** `molecules/ShippingSimulator06` no estado vazio: sem CEP, é só o formulário. */
function SimuladorDeFrete() {
  const { cepPlaceholder, cepButtonLabel } = useConteudoDaSecao(MOCK);
  const [cep, setCep] = useState('');
  return (
    <div className={styles.container} data-role="shipping-simulator" data-variant="pdp">
      <form className={styles.form} onSubmit={e => e.preventDefault()}>
        <label htmlFor="postalCodeInput" className={styles.shipSrOnly}>
          Digite seu CEP para calcular o frete
        </label>
        <input
          id="postalCodeInput"
          className={styles.input}
          data-role="cep-input"
          type="tel"
          inputMode="numeric"
          maxLength={9}
          placeholder={cepPlaceholder}
          value={cep}
          onChange={e => setCep(e.target.value)}
        />
        <button className={styles.button} data-role="calc-btn" type="submit">
          {cepButtonLabel}
        </button>
      </form>
    </div>
  );
}

export default function ProductInfo() {
  const {
    barText,
    consulteLabel,
    fretePillBold,
    fretePillText,
    envioIconUrl,
    envioBold,
    envioText,
    trocaIconUrl,
    trocaBold,
    trocaText,
    cashbackText,
    descriptionTitle,
    specsTitle,
    aviseMeLabel,
    buyLabel,
    shareInstagramUrl,
  } = useConteudoDaSecao(MOCK);
  const { sizeGuideLabel, sizeGuideImage } = GUIA;
  // O produto é o 1º da loja quando o CS cadastrou; senão o de exemplo. Cada variação dele
  // vira um bloco no estilo do tipo (texto = chips de tamanho; cor e imagem = miniaturas).
  const pLoja = useProdutosDaLoja()?.[0];
  const ficha = useFichaDoProduto(pLoja);
  const [escolhas, setEscolhas] = useState<Record<number, number>>({});
  const IMAGENS = pLoja
    ? pLoja.images.length
      ? pLoja.images.map((url, i) => ({
          url,
          alternateName: `${pLoja.name} — foto ${i + 1}`,
        }))
      : IMAGENS_EXEMPLO.slice(0, 1)
    : IMAGENS_EXEMPLO;
  const PRODUTO = pLoja
    ? {
        nome: pLoja.name,
        refId: '',
        preco: pLoja.price,
        precoDe: pLoja.listPrice,
        parcelaN: pLoja.installments,
        parcelaValor: pLoja.installmentValue,
        avaliacao: { media: 0, total: 0 },
        forma: 'Grande',
      }
    : EXEMPLO;
  // Descrição em texto puro (o /p é público): um parágrafo por bloco.
  const paragrafos =
    ficha.description?.split(/\n\s*\n/).filter(p => p.trim()) ?? [];
  const [activeIdx, setActiveIdx] = useState(0);
  const [selSize, setSelSize] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [fav, setFav] = useState(false);
  const temWishlist = useTemWishlist();
  const mainSwiperRef = React.useRef<SwiperType | null>(null);
  const colorsSwiperRef = React.useRef<SwiperType | null>(null);
  // sem transbordo (as 3 cores em 3 por vista, no desktop) o Swiper trava — aí as
  // setas não renderizam, como na origem, em vez de ficarem clicáveis sem fazer nada
  const [colorsLocked, setColorsLocked] = useState(false);

  /* tamanho de entrada = o primeiro COM estoque, como na origem */
  const tamanhoPadrao = TAMANHOS.find(t => t.available !== false)?.value ?? null;
  const activeSize = selSize ?? tamanhoPadrao;
  const estrelas = [0, 1, 2, 3, 4].map(i =>
    Math.max(0, Math.min(1, PRODUTO.avaliacao.media - i))
  );

  return (
    /* wrapper só do catálogo: carrega o container-type das @container */
    <div className={styles.pdp06RootWrap}>
      <div className={styles.pdp06Root}>
        {barText && (
          <div className={styles.bar} data-role="bar">
            <p className={styles.barText} data-role="bar-text">
              {barText}
            </p>
          </div>
        )}

        <div className={styles.main} data-role="pdp-main">
          {/* ── GALERIA ── */}
          <div className={styles.galleryCol}>
            <div className={styles.gallery} data-role="gallery">
              <div className={styles.thumbsCol}>
                <div className={styles.thumbsViewport}>
                  <div className={styles.thumbsTrack} style={{ transform: 'translateY(-0px)' }}>
                    {IMAGENS.map((img, i) => (
                      <div
                        key={i}
                        className={`${styles.thumbSlide}${i === activeIdx ? ` ${styles.thumbSlideActive}` : ''}`}
                      >
                        <button
                          type="button"
                          className={styles.thumb}
                          onClick={() => mainSwiperRef.current?.slideTo(i)}
                          aria-label={`Ver imagem ${i + 1} de ${IMAGENS.length}`}
                          aria-pressed={i === activeIdx}
                        >
                          <img src={img.url} alt={img.alternateName} loading="lazy" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.thumbCaret}
                  disabled
                  aria-label="Mais imagens"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
              </div>

              <div className={styles.stage}>
                <Swiper
                  className={styles.mainSwiper}
                  spaceBetween={4}
                  onSwiper={s => {
                    mainSwiperRef.current = s;
                  }}
                  onSlideChange={s => setActiveIdx(s.activeIndex)}
                >
                  {IMAGENS.map((img, i) => (
                    <SwiperSlide key={i} className={styles.mainSlide}>
                      <img
                        className={styles.stageImg}
                        src={img.url}
                        alt={img.alternateName || PRODUTO.nome}
                        loading={i === 0 ? 'eager' : 'lazy'}
                      />
                    </SwiperSlide>
                  ))}
                </Swiper>
                <button
                  type="button"
                  className={`${styles.caret} ${styles.caretPrev}`}
                  onClick={() => mainSwiperRef.current?.slidePrev()}
                  disabled={activeIdx === 0}
                  aria-label="Imagem anterior"
                >
                  <svg width="7" height="12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 0.849121L6 5.84912L1 10.8491" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <button
                  type="button"
                  className={`${styles.caret} ${styles.caretNext}`}
                  onClick={() => mainSwiperRef.current?.slideNext()}
                  disabled={activeIdx >= IMAGENS.length - 1}
                  aria-label="Próxima imagem"
                >
                  <svg width="7" height="12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 0.849121L6 5.84912L1 10.8491" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <div className={styles.dashes} role="tablist" aria-label="Imagens do produto">
                  {IMAGENS.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`${styles.dash}${i === activeIdx ? ` ${styles.dashActive}` : ''}`}
                      onClick={() => mainSwiperRef.current?.slideTo(i)}
                      aria-label={`Imagem ${i + 1}`}
                      aria-current={i === activeIdx}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── INFO ── */}
          <div className={styles.info}>
            <div className={styles.gapRow}>
              <nav className={styles.breadcrumb06} aria-label="Trilha de navegação" data-role="breadcrumb06">
                <div className={styles.breadcrumb06Inner}>
                  <a className={styles.crumbHome} href="/">Home</a>
                  {TRILHA.map((c, i) => {
                    const ultimo = i === TRILHA.length - 1;
                    return (
                      <span key={i} className={styles.crumbSeg}>
                        <span className={styles.crumbSep} aria-hidden="true">
                          <svg width="8" height="8" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                        <a className={ultimo ? `${styles.crumbLink} ${styles.crumbTerm}` : styles.crumbLink} href={c.item}>
                          {c.name}
                        </a>
                      </span>
                    );
                  })}
                </div>
              </nav>
            </div>

            <div className={styles.gapRow}>
              <div className={styles.wishRow} data-role="wish-row">
                <div className={styles.wishRowInner}>
                  <span className={styles.ratingBox}>
                    <span className={styles.starsBox} aria-label={`Avaliação ${PRODUTO.avaliacao.media} de 5`}>
                      {estrelas.map((fr, i) => <StarIcon key={i} frac={fr} />)}
                    </span>
                  </span>
                  <span className={styles.wishActions}>
                    {temWishlist && (
<button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => setFav(f => !f)}
                      aria-label={fav ? 'Remover da lista de desejos' : 'Adicionar à lista de desejos'}
                      aria-pressed={fav}
                    >
                      <span className={styles.heartSvg} aria-hidden="true" />
                    </button>
)}
                    <span className={styles.shareWrap} data-role="share-wrap">
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => setShareOpen(o => !o)}
                        aria-label="Compartilhar"
                        aria-expanded={shareOpen}
                      >
                        <ShareIcon />
                      </button>
                      {shareOpen && (
                        <span className={styles.sharePopover} data-role="share-popover">
                          <a className={`${styles.shareTile} ${styles.shareWpp}`} href="#" aria-label="Compartilhar no WhatsApp" data-role="share-tile">
                            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 17l1.2-3.3A7 7 0 1 1 7 16.2L3 17z" /><path d="M7.5 7.2c.3-.5.8-.5 1.1-.2l.7 1.2c.2.3.1.6-.1.8l-.4.4c.4.9 1.1 1.6 2 2l.4-.4c.2-.2.5-.3.8-.1l1.2.7c.3.3.3.8-.2 1.1-.9.6-2 .5-3-.1a6.2 6.2 0 0 1-2.4-2.4c-.6-1-.7-2.1-.1-3z" /></svg>
                          </a>
                          <a className={`${styles.shareTile} ${styles.shareInsta}`} href={shareInstagramUrl || '#'} aria-label="Abrir o Instagram da marca" data-role="share-tile">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /></svg>
                          </a>
                          <a className={`${styles.shareTile} ${styles.shareFb}`} href="#" aria-label="Compartilhar no Facebook" data-role="share-tile">
                            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21z" /></svg>
                          </a>
                          <button type="button" className={`${styles.shareTile} ${styles.shareCopy}`} aria-label="Copiar o link do produto" data-role="share-tile">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
                          </button>
                          <span className={styles.srOnly} role="status" aria-live="polite" />
                        </span>
                      )}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className={styles.gapRow}>
              <h1 className={styles.name} data-role="name">{PRODUTO.nome}</h1>
            </div>

            {PRODUTO.refId && (
              <div className={styles.gapRowSm}>
                <p className={styles.cod} data-role="cod">
                  <span className={styles.codLabel}>Cod</span>
                  {' : '}
                  <span className={styles.codValue}>{PRODUTO.refId}</span>
                </p>
              </div>
            )}

            {PRODUTO.precoDe > PRODUTO.preco && (
              <div className={styles.gapRowXs}>
                <p className={styles.listPriceWrap}>
                  <span className={styles.listPrice} data-role="list-price">R$ {fmt(PRODUTO.precoDe)}</span>
                </p>
              </div>
            )}

            <div className={styles.priceRow}>
              <span className={styles.sellingWrap}>
                <span className={styles.selling} data-role="selling">
                  <span className={styles.sellingBox}>
                    <span className={styles.sellingCode}>R$</span>
                    <span className={styles.sellingLit}> </span>
                    <span className={styles.sellingInt}>{intPart(PRODUTO.preco)}</span>
                    <span className={styles.sellingComma}>,</span>
                    <span className={styles.sellingFrac}>{fracPart(PRODUTO.preco)}</span>
                  </span>
                </span>
              </span>
              {PRODUTO.parcelaN > 0 && (
                <span className={styles.installments} data-role="installments">
                  {'ou '}
                  <strong className={styles.instNum}>{PRODUTO.parcelaN}</strong>
                  {'x de '}
                  <strong className={styles.instVal}>R$ {fmt(PRODUTO.parcelaValor)}</strong>
                </span>
              )}
            </div>

            {cashbackText && (
              <p className={styles.cashbackRow} data-role="cashback">
                <CashbackIcon />
                <span className={styles.cashbackText}>{cashbackText}</span>
              </p>
            )}

            {pLoja &&
              pLoja.variants.map((v, vi) => {
                const atual =
                  escolhas[vi] ?? Math.max(0, v.options.findIndex(o => o.available));
                const escolher = (oi: number) =>
                  setEscolhas(e => ({ ...e, [vi]: oi }));
                return v.tipo === 'texto' ? (
                  <div key={vi} className={styles.sizeBlock} data-variacao={v.tipo}>
                    <span className={styles.sizeLabel} data-role="size-label">
                      {v.name || 'Tamanho'}
                      {v.options[atual]?.label ? ` ${v.options[atual].label}` : ''}
                    </span>
                    <div className={styles.sizes}>
                      {v.options.map((o, oi) => {
                        const indisponivel = !o.available;
                        return (
                          <button
                            key={oi}
                            type="button"
                            className={`${styles.sizeChip}${atual === oi ? ` ${styles.sizeActive}` : ''}${indisponivel ? ` ${styles.sizeUnavailable}` : ''}`}
                            onClick={() => (indisponivel ? undefined : escolher(oi))}
                            aria-pressed={atual === oi}
                            aria-disabled={indisponivel}
                            aria-label={indisponivel ? `Tamanho ${o.label} indisponível — avise-me` : `Tamanho ${o.label}`}
                          >
                            <span className={styles.sizeText}>{o.label}</span>
                            {indisponivel && <span className={styles.sizeBell} aria-hidden="true" />}
                            {indisponivel && <span className={styles.aviseBalloon} role="tooltip">{aviseMeLabel}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div
                    key={vi}
                    className={styles.colorsBlock}
                    data-role="colors-block"
                    data-variacao={v.tipo}
                  >
                    <p className={styles.colorsTitle} data-role="colors-title">
                      {v.name || 'Cores'}
                    </p>
                    <div className={styles.colorsCarousel}>
                      <Swiper
                        className={styles.colorsSwiper}
                        slidesPerView={2.3}
                        spaceBetween={3}
                        breakpoints={{ 961: { slidesPerView: 3, spaceBetween: 3 } }}
                        watchOverflow
                      >
                        {v.options.map((o, oi) => (
                          <SwiperSlide key={oi} className={styles.colorSlide}>
                            <a
                              className={styles.colorTile}
                              href="#"
                              aria-current={atual === oi ? 'page' : undefined}
                              data-role="color-tile"
                              onClick={e => {
                                e.preventDefault();
                                escolher(oi);
                              }}
                            >
                              <img
                                src={
                                  v.tipo === 'imagem' && o.swatchImage
                                    ? o.swatchImage
                                    : quadro(o.color)
                                }
                                alt={o.label}
                                loading="lazy"
                              />
                            </a>
                          </SwiperSlide>
                        ))}
                      </Swiper>
                    </div>
                  </div>
                );
              })}

            {!pLoja && (
            <div className={styles.colorsBlock} data-role="colors-block" data-variacao="imagem">
              <p className={styles.colorsTitle} data-role="colors-title">Cores</p>
              <div className={styles.colorsCarousel}>
                {!colorsLocked && (
                  <button
                    type="button"
                    className={`${styles.colorsArrow} ${styles.colorsArrowPrev}`}
                    onClick={() => colorsSwiperRef.current?.slidePrev()}
                    aria-label="Cores anteriores"
                  >
                    <ColorsArrow />
                  </button>
                )}
                <Swiper
                  className={styles.colorsSwiper}
                  onSwiper={s => {
                    colorsSwiperRef.current = s;
                    setColorsLocked(!!s.isLocked);
                  }}
                  onResize={s => setColorsLocked(!!s.isLocked)}
                  onBreakpoint={s => setColorsLocked(!!s.isLocked)}
                  slidesPerView={2.3}
                  spaceBetween={3}
                  breakpoints={{ 961: { slidesPerView: 3, spaceBetween: 3 } }}
                  watchOverflow
                >
                  {CORES.map(v => (
                    <SwiperSlide key={v.name} className={styles.colorSlide}>
                      <a
                        className={styles.colorTile}
                        href={v.href}
                        aria-current={v.active ? 'page' : undefined}
                        data-role="color-tile"
                      >
                        <img src={v.image} alt={v.name} loading="lazy" />
                      </a>
                    </SwiperSlide>
                  ))}
                </Swiper>
                {!colorsLocked && (
                  <button
                    type="button"
                    className={`${styles.colorsArrow} ${styles.colorsArrowNext}`}
                    onClick={() => colorsSwiperRef.current?.slideNext()}
                    aria-label="Próximas cores"
                  >
                    <ColorsArrow />
                  </button>
                )}
              </div>
            </div>

            )}

            {!pLoja && (
            <div className={styles.sizeBlock} data-variacao="texto">
              <span className={styles.sizeLabel} data-role="size-label">
                Tamanho{activeSize ? ` ${activeSize}` : ''}
              </span>
              <div className={styles.sizes}>
                {TAMANHOS.map(s => {
                  const indisponivel = s.available === false;
                  return (
                    <button
                      key={s.value}
                      type="button"
                      className={`${styles.sizeChip}${activeSize === s.value ? ` ${styles.sizeActive}` : ''}${indisponivel ? ` ${styles.sizeUnavailable}` : ''}`}
                      onClick={() => (indisponivel ? undefined : setSelSize(s.value))}
                      aria-pressed={activeSize === s.value}
                      aria-disabled={indisponivel}
                      aria-label={indisponivel ? `Tamanho ${s.label} indisponível — avise-me` : `Tamanho ${s.label}`}
                    >
                      <span className={styles.sizeText}>{s.label}</span>
                      {indisponivel && <span className={styles.sizeBell} aria-hidden="true" />}
                      {indisponivel && <span className={styles.aviseBalloon} role="tooltip">{aviseMeLabel}</span>}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className={styles.sizeGuide}
                data-role="guia-btn"
                onClick={() => setGuideOpen(true)}
                aria-haspopup="dialog"
              >
                <GuiaIcon />
                {sizeGuideLabel}
              </button>
              <AvisoDeForma />
            </div>

            )}

            <div className={styles.buyWrap}>
              <button type="button" className={styles.buy} data-role="buy">
                {buyLabel}
              </button>
            </div>

            <div className={styles.shipRow}>
              <p className={styles.consulte} data-role="consulte">{consulteLabel}</p>
              <p className={styles.fretePill} data-role="frete-pill">
                <strong>{fretePillBold}</strong> {fretePillText}
              </p>
            </div>

            <div className={styles.cepWrap}>
              <SimuladorDeFrete />
            </div>

            <div className={styles.envioWrap}>
              <div className={`${styles.infoLine} ${styles.envioLine}`} data-role="envio-row">
                {envioIconUrl && <img className={styles.infoIcon} src={envioIconUrl} alt="" />}
                <p className={styles.infoText}>
                  <strong>{envioBold}</strong> {envioText}
                </p>
              </div>
            </div>
            <div className={styles.trocaWrap}>
              <div className={`${styles.infoLine} ${styles.trocaLine}`} data-role="troca-row">
                {trocaIconUrl && <img className={styles.infoIcon} src={trocaIconUrl} alt="" />}
                <p className={styles.infoText}>
                  <strong>{trocaBold}</strong> {trocaText}
                </p>
              </div>
            </div>

            {(!pLoja || paragrafos.length > 0) && (
              <section className={styles.descBlock}>
                <h2 className={styles.descTitle} data-role="desc-title">{descriptionTitle}</h2>
                {ficha.description ? (
                  <div className={styles.descContent}>
                    {paragrafos.map((p, i) => (
                      <p key={i} style={{ whiteSpace: 'pre-line' }}>
                        {p.trim()}
                      </p>
                    ))}
                  </div>
                ) : (
                  <div
                    className={styles.descContent}
                    dangerouslySetInnerHTML={{ __html: DESCRICAO_HTML }}
                  />
                )}
              </section>
            )}

            {(!pLoja || ficha.specs) && (
              <section className={styles.specs}>
                <h3 className={styles.specTitle} data-role="spec-title">{specsTitle}</h3>
                <div className={styles.specRow} data-role="spec-row">
                  {(ficha.specs ? ficha.specs.map(s => ({ ...s, icon: '' })) : ESPECIFICACOES).map((p, i) => (
                    <div key={i} className={styles.specContent} data-role="spec-content">
                      {p.icon && <img className={styles.specIcon} src={p.icon} alt={p.name} />}
                      <span className={styles.specName} data-role="spec-name">{p.name}</span>
                      <span className={styles.specValue} data-role="spec-value">{p.value}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>

        {guideOpen && (
          <div
            className={styles.guideOverlay}
            role="presentation"
            onClick={e => {
              if (e.target === e.currentTarget) setGuideOpen(false);
            }}
          >
            <div className={styles.guideModal} role="dialog" aria-modal="true" aria-label={sizeGuideLabel}>
              <button
                type="button"
                className={styles.guideClose}
                onClick={() => setGuideOpen(false)}
                aria-label="Fechar guia de medidas"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" /></svg>
              </button>
              <img className={styles.guideImg} src={pLoja?.sizeGuide || sizeGuideImage} alt={`${sizeGuideLabel} — ${PRODUTO.nome}`} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
ProductInfo.conteudoPadrao = MOCK;
