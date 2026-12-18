import React, { useState } from 'react';
import { FONTES_18 as FONTES } from '@/components/templates/common/template_18/Spot';
import { useConteudoDaSecao } from '@/hooks/useConteudoDaSecao';
import styles from './index.module.css';

/**
 * Espelha `organisms/Newsletter18` do faststore.starter (família 18, Esporte; `.news` do
 * protótipo). Mesmo markup, mesmas classes, mesmos `data-role` e as mesmas vars de Nível 1; o
 * CSS é derivado do SCSS de lá. Conteúdo = o mock.ts de lá. A seção fica dentro do envelope
 * `.newsletter18Box` (container das @container).
 *
 * Faixa azul clara: à esquerda o título; à direita Nome e E-mail em pílulas brancas e o botão
 * redondo navy com a seta; a confirmação aparece inline sob o formulário. Mobile: tudo numa
 * coluna (nome na linha inteira, e-mail + botão na seguinte).
 *
 * O que sai: a consulta de cadastro (GraphQL) e o analytics. No catálogo o envio só mostra o
 * retorno de sucesso.
 */

/** O conteúdo da seção: os campos do `section.schema` do Newsletter18. */
interface Newsletter18Conteudo {
  title?: string;
  nameLabel?: string;
  namePlaceholder?: string;
  emailLabel?: string;
  emailPlaceholder?: string;
  /** Nome acessível do botão redondo (ele só tem a seta). */
  buttonLabel?: string;
  successMessage?: string;
}

// Conteúdo do mock.ts do starter (textos do `.news`).
const MOCK: Newsletter18Conteudo = {
  title: 'Receba novidades e promoções',
  nameLabel: 'Seu nome',
  namePlaceholder: 'Seu nome',
  emailLabel: 'Seu e-mail',
  emailPlaceholder: 'Seu e-mail',
  buttonLabel: 'Enviar cadastro',
  successMessage:
    'Cadastro feito! Você vai receber nossas novidades e promoções.',
};

export default function Newsletter18() {
  const {
    title,
    nameLabel,
    namePlaceholder,
    emailLabel,
    emailPlaceholder,
    buttonLabel,
    successMessage,
  } = useConteudoDaSecao(MOCK);

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [estado, setEstado] = useState<'idle' | 'ok'>('idle');

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !email.trim()) return;
    setEnviando(true);
    // Catálogo: sem GraphQL nem analytics; o envio só mostra o retorno de sucesso.
    try {
      setEstado('ok');
      setNome('');
      setEmail('');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className={styles.newsletter18Box}>
      <section
        className={styles.newsletter18}
        aria-label={title || 'Newsletter'}
        data-role="nl-root"
      >
        <link rel="stylesheet" href={FONTES} />
        <div className={styles.inner}>
          {title && (
            <h2 className={styles.title} data-role="nl-title">
              {title}
            </h2>
          )}
          <form className={styles.form} onSubmit={enviar} data-role="nl-form">
            <label className={styles.srOnly} htmlFor="nl18-nome">
              {nameLabel || 'Seu nome'}
            </label>
            <input
              id="nl18-nome"
              className={`${styles.input} ${styles.inputName}`}
              type="text"
              name="name"
              autoComplete="name"
              required
              placeholder={namePlaceholder}
              value={nome}
              onChange={e => setNome(e.target.value)}
            />
            <label className={styles.srOnly} htmlFor="nl18-email">
              {emailLabel || 'Seu e-mail'}
            </label>
            <input
              id="nl18-email"
              className={styles.input}
              type="email"
              name="email"
              autoComplete="email"
              required
              placeholder={emailPlaceholder}
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <button
              type="submit"
              className={styles.submit}
              disabled={enviando}
              aria-label={buttonLabel || 'Enviar cadastro'}
              data-role="nl-submit"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
            {estado === 'ok' && (
              <p className={styles.feedback} role="status" data-role="nl-success">
                {successMessage}
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}

/** O mock da seção, para o painel Conteúdo mostrar o valor de partida de cada campo. */
Newsletter18.conteudoPadrao = MOCK;
