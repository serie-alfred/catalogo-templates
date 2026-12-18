import React from 'react';
import { FONTES_18 as FONTES } from '@/components/templates/common/template_18/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import styles from './index.module.css';

/**
 * Espelha `organisms/HelpFloatButton18` do faststore.starter (família 18, Esporte; `.wa` do
 * protótipo). Mesmo markup, mesmas classes, mesmos `data-role`; o CSS é derivado do SCSS de lá,
 * com o @media (camada fixa na tela, sem envelope de container). Botão redondo verde WhatsApp
 * (56; 52 no mobile) fixo no canto inferior direito, com o ícone de balão e a sombra do
 * desenho. Só um link, sem painel, chat ao vivo ou status. Conteúdo = o mock.ts de lá.
 *
 * Divergência deliberada: o `body.has-sbar` (a barra fixa de compra da PDP sobe o botão) não
 * existe no canvas; a regra vem do SCSS e só vale na loja.
 */

/** O conteúdo da seção: os campos do `section.schema` do HelpFloatButton18. */
interface HelpFloatButton18Conteudo {
  /** Nome do botão para leitores de tela. */
  buttonLabel?: string;
  /** Link do atendimento (ex.: https://wa.me/…). Vazio esconde o botão. */
  url?: string;
}

// Conteúdo do mock.ts do starter.
const MOCK: HelpFloatButton18Conteudo = {
  buttonLabel: 'Atendimento pelo WhatsApp',
  url: 'https://wa.me/5500000000000',
};

export default function HelpFloat18() {
  const { buttonLabel, url } = useConteudoDaSecao(MOCK);

  if (!url) return null;

  const externo = /^https?:/i.test(url);

  return (
    <div className={styles.helpFloatButton18} data-role="hf-root">
      <link rel="stylesheet" href={FONTES} />
      <a
        className={styles.toggle}
        href={url}
        aria-label={buttonLabel || 'Atendimento pelo WhatsApp'}
        {...(externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        data-role="hf-button"
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z" />
          <path d="M9 10c.5 2 2 3.5 4 4" />
        </svg>
      </a>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
HelpFloat18.conteudoPadrao = MOCK;
