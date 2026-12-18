import React, { useState } from 'react';

import { FONTES_18 } from '@/components/templates/common/template_18/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import { useLogoDoRodape } from '@/hooks/useLogoDoRodape';

import styles from './index.module.css';

/**
 * Espelha `organisms/Footer18` do faststore.starter (família 18, Esporte; `.foot` do
 * protótipo). Mesmo markup, mesmas classes, mesmos `data-role` e as mesmas vars de Nível 1; o
 * CSS é derivado do SCSS de lá. Conteúdo = o mock.ts de lá.
 *
 * Faixa navy: à esquerda a "Central de atendimento" (título azul claro, e-mail e redes em botões
 * redondos com contorno; o logo, se houver, vem acima), depois as colunas de links
 * (Institucional), o Pagamento (selos brancos em texto) e a Segurança (selos com contorno);
 * abaixo de um filete, `.legal`: o nome da loja, a linha legal e o crédito "Desenvolvido por:
 * SÉRIE//A". Mobile: as colunas viram acordeão entre filetes (todas abertas de início).
 *
 * Divergência deliberada: logo = o da seção (campo `logo` do schema), senão o que o usuário
 * enviou para o rodapé no /gerador; sem nenhum, nada acima do atendimento (como lá).
 */

type Footer18Social = 'youtube' | 'instagram' | 'x' | 'linkedin' | 'facebook';
type Footer18Payment =
  | 'visa'
  | 'mastercard'
  | 'diners'
  | 'hipercard'
  | 'elo'
  | 'amex'
  | 'aura'
  | 'boleto'
  | 'pix';

/** O conteúdo da seção: os campos do `section.schema` do Footer18. */
interface Footer18Conteudo {
  /** Imagem do logo (opcional). Vazio: sem logo no rodapé. */
  logo?: string;
  logoAlt?: string;
  contactTitle?: string;
  emailLabel?: string;
  /** Link do e-mail (ex.: mailto:…); vazio = texto. */
  emailUrl?: string;
  whatsappLabel?: string;
  whatsappUrl?: string;
  socials?: { network?: Footer18Social; url?: string }[];
  columns?: { title?: string; links?: { label?: string; url?: string }[] }[];
  paymentTitle?: string;
  payments?: { method?: Footer18Payment }[];
  securityTitle?: string;
  securityItems?: { text?: string }[];
  /** Nome da loja na linha de cima do bloco legal. */
  legalTitle?: string;
  /** Razão social · CNPJ · endereço. */
  copyright?: string;
}

// O mock.ts do starter.
const MOCK: Footer18Conteudo = {
  contactTitle: 'Central de atendimento',
  emailLabel: 'contato@sualoja.com.br',
  emailUrl: 'mailto:contato@sualoja.com.br',
  whatsappLabel: '',
  whatsappUrl: 'https://wa.me/5500000000000',
  socials: [
    { network: 'facebook', url: 'https://www.facebook.com/' },
    { network: 'instagram', url: 'https://www.instagram.com/' },
    { network: 'youtube', url: 'https://www.youtube.com/' },
  ],
  columns: [
    {
      title: 'Institucional',
      links: [
        { label: 'Sobre nós', url: '/institucional/sobre' },
        { label: 'Tem loja física?', url: '/institucional/loja-fisica' },
        {
          label: 'Trocas e devoluções',
          url: '/institucional/trocas-e-devolucoes',
        },
        { label: 'Acompanhe o seu pedido', url: '/account/orders' },
        {
          label: 'Formas de pagamento',
          url: '/institucional/formas-de-pagamento',
        },
        { label: 'Envio do produto', url: '/institucional/envio' },
        { label: 'Cancelamento', url: '/institucional/cancelamento' },
        {
          label: 'Política de privacidade',
          url: '/institucional/privacidade',
        },
        { label: 'Fale com a gente', url: '/institucional/contato' },
      ],
    },
  ],
  paymentTitle: 'Pagamento',
  payments: [
    { method: 'visa' },
    { method: 'mastercard' },
    { method: 'amex' },
    { method: 'elo' },
    { method: 'diners' },
    { method: 'boleto' },
  ],
  securityTitle: 'Segurança',
  securityItems: [{ text: 'SSL' }, { text: 'Google Safe Browsing' }],
  legalTitle: 'SERIE//A | A maior loja de produtos de esporte do Brasil',
  copyright: '[RAZÃO SOCIAL] · CNPJ [00.000.000/0001-00] · [Endereço completo]',
};

const ROTULO_REDE: Record<Footer18Social, string> = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  x: 'X',
  linkedin: 'LinkedIn',
  facebook: 'Facebook',
};

const ROTULO_PAGAMENTO: Record<Footer18Payment, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  diners: 'Diners',
  hipercard: 'Hipercard',
  elo: 'Elo',
  amex: 'Amex',
  aura: 'Aura',
  boleto: 'Boleto',
  pix: 'Pix',
};

const svg = (children: React.ReactNode, w = 20, sw = '1.8') => (
  <svg
    width={w}
    height={w}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={sw}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const ICONE_REDE: Record<Footer18Social, React.ReactNode> = {
  instagram: svg(
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r=".8" />
    </>
  ),
  facebook: svg(
    <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" />
  ),
  youtube: svg(
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="m10 9.5 5 2.5-5 2.5z" />
    </>
  ),
  x: svg(<path d="M4 4h4.5L20 20h-4.5zM20 4l-6.6 7.2M4 20l6.6-7.2" />, 18),
  linkedin: svg(
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" />
    </>
  ),
};

const Seta = ({ aberto }: { aberto: boolean }) =>
  svg(<path d={aberto ? 'm6 15 6-6 6 6' : 'm6 9 6 6 6-6'} />, 18, '2');

const talvezLink = (texto: string, url: string | undefined, externo = false) =>
  url ? (
    <a
      href={url}
      {...(externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {texto}
    </a>
  ) : (
    <span>{texto}</span>
  );

export default function Footer18() {
  const logoEnviado = useLogoDoRodape();
  const {
    logo: logoDaSecao,
    logoAlt,
    contactTitle,
    emailLabel,
    emailUrl,
    whatsappLabel,
    whatsappUrl,
    socials = [],
    columns = [],
    paymentTitle,
    payments = [],
    securityTitle,
    securityItems = [],
    legalTitle,
    copyright,
  } = useConteudoDaSecao(MOCK);
  const logo = logoDaSecao || logoEnviado || undefined;

  // Como no protótipo (`<details open>`): todas abertas; no desktop o estado não importa.
  const [fechadas, setFechadas] = useState<number[]>([]);
  const alternar = (i: number) =>
    setFechadas(f => (f.includes(i) ? f.filter(x => x !== i) : [...f, i]));

  const redes = socials.filter(s => s.network && ICONE_REDE[s.network]);
  const formas = payments
    .map(p => (p.method ? ROTULO_PAGAMENTO[p.method] : ''))
    .filter(Boolean);
  const selos = securityItems.map(s => s.text).filter(Boolean) as string[];
  const temContato = !!(
    contactTitle &&
    (emailLabel || whatsappLabel || redes.length)
  );

  const coluna = (i: number, titulo: string, conteudo: React.ReactNode) => {
    const aberta = !fechadas.includes(i);
    const id = `ft18-coluna-${i}`;
    return (
      <div
        key={i}
        className={`${styles.column}${aberta ? ` ${styles.columnOpen}` : ''}`}
        data-role="ft-column"
      >
        <h2 className={`${styles.columnTitle} ${styles.dsk}`}>{titulo}</h2>
        <button
          type="button"
          className={`${styles.accordion} ${styles.mob}`}
          aria-expanded={aberta}
          aria-controls={id}
          onClick={() => alternar(i)}
        >
          <span className={styles.columnTitle}>{titulo}</span>
          <Seta aberto={aberta} />
        </button>
        <div id={id} className={styles.panel}>
          {conteudo}
        </div>
      </div>
    );
  };

  let n = 0;

  return (
    <div className={styles.footer18Box}>
      <footer className={styles.footer18} data-role="ft-root">
        <link rel="stylesheet" href={FONTES_18} />

        <div className={styles.grid}>
          {temContato && (
            <div className={styles.contact}>
              {logo && (
                <a
                  className={styles.logo}
                  href="/"
                  aria-label={logoAlt || 'Página inicial'}
                  data-role="ft-logo"
                >
                  <img src={logo} alt="" height={48} loading="lazy" />
                </a>
              )}
              <h2 className={styles.columnTitle}>{contactTitle}</h2>
              {emailLabel && (
                <p className={styles.contactLine} data-role="ft-email">
                  {svg(
                    <>
                      <rect x="3" y="5" width="18" height="14" rx="3" />
                      <path d="m4 7 8 6 8-6" />
                    </>
                  )}
                  {talvezLink(emailLabel, emailUrl)}
                </p>
              )}
              {whatsappLabel && (
                <p className={styles.contactLine}>
                  {svg(<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z" />)}
                  {talvezLink(whatsappLabel, whatsappUrl, true)}
                </p>
              )}
              {redes.length > 0 && (
                <ul
                  className={styles.socials}
                  aria-label="Redes sociais"
                  data-role="ft-socials"
                >
                  {redes.map((s, i) => (
                    <li key={i}>
                      <a
                        className={styles.social}
                        href={s.url || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={ROTULO_REDE[s.network as Footer18Social]}
                      >
                        {ICONE_REDE[s.network as Footer18Social]}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {columns.map(col =>
            coluna(
              n++,
              col.title ?? '',
              <nav aria-label={col.title ?? ''}>
                <ul className={styles.linkList}>
                  {(col.links ?? []).map((l, j) => (
                    <li key={j}>
                      <a href={l.url || '#'}>{l.label}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            )
          )}

          {formas.length > 0 &&
            coluna(
              n++,
              paymentTitle || 'Pagamento',
              <ul
                className={styles.pay}
                aria-label="Formas de pagamento"
                data-role="ft-payments"
              >
                {formas.map(f => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}

          {selos.length > 0 &&
            coluna(
              n++,
              securityTitle || 'Segurança',
              <ul
                className={`${styles.pay} ${styles.paySec}`}
                aria-label="Segurança"
                data-role="ft-security"
              >
                {selos.map(s => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            )}
        </div>

        <div className={styles.legal}>
          <div>
            {legalTitle && <h2 className={styles.legalTitle}>{legalTitle}</h2>}
            {copyright && <p data-role="ft-legal">{copyright}</p>}
          </div>
          <a
            className={styles.credit}
            href="https://seriea.com.br/"
            target="_blank"
            rel="noopener noreferrer"
            data-role="ft-credit"
          >
            Desenvolvido por: SÉRIE//A
            <span className={styles.srOnly}> (abre em nova aba)</span>
          </a>
        </div>
      </footer>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
Footer18.conteudoPadrao = MOCK;
