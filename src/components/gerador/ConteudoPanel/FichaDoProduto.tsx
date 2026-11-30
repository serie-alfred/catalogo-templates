'use client';

import React from 'react';

import { useLayout } from '@/context/LayoutContext';
import { SCHEMA_DA_LOJA } from '@/data/conteudo/schemaDaLoja';
import { CHAVE_DA_FICHA, fichaDoConteudo } from '@/hooks/useFichaDoProduto';
import type { ProdutoDaLoja, ValorDeConteudo } from '@/types/conteudo';
import { pedirFocoNaLoja } from '@/utils/focoNaLoja';
import Campo from './Campo';

import styles from './index.module.css';

const CAMPOS_DO_PRODUTO = SCHEMA_DA_LOJA.produtos.items?.properties ?? {};

/**
 * A descrição e a ficha, na aba Conteúdo da seção da PDP que as desenha. Na loja elas vêm
 * SEMPRE do cadastro do produto; aqui o CS pode escrevê-las na própria seção, sem cadastrar
 * produto (fica no Nível 1, `content.fichaDoProduto`). Quando o 1º produto da loja tem esse
 * texto, é ele que a seção mostra: o campo fica travado, dizendo de onde vem e levando ao produto.
 */
export default function FichaDoProduto({
  campos,
  uid,
  conteudo,
}: {
  campos: readonly ('description' | 'specs')[];
  uid: string;
  conteudo: unknown;
}) {
  const { conteudoLoja, setConteudoDaSecao, setRailTarget } = useLayout();
  const produtos: ProdutoDaLoja[] = Array.isArray(conteudoLoja?.produtos) ? conteudoLoja.produtos : [];
  const primeiro = produtos[0];
  const daSecao = fichaDoConteudo(conteudo);

  const doProduto = (campo: 'description' | 'specs') => {
    const v = primeiro?.[campo];
    return campo === 'description'
      ? typeof v === 'string' && v.trim() !== ''
      : Array.isArray(v) && v.length > 0;
  };

  const mudar = (campo: 'description' | 'specs', valor: ValorDeConteudo | undefined) => {
    const proximo: Record<string, unknown> = { ...daSecao };
    if (valor === undefined) delete proximo[campo];
    else proximo[campo] = valor;
    setConteudoDaSecao(
      uid,
      CHAVE_DA_FICHA,
      Object.keys(proximo).length ? (proximo as ValorDeConteudo) : undefined
    );
  };

  const irAoProduto = () => {
    setRailTarget('loja');
    pedirFocoNaLoja('produtos');
  };

  return (
    <div className={styles.campos} data-ficha-do-produto>
      <p className={styles.daLoja}>
        Na loja, a descrição e as especificações vêm sempre do cadastro do produto. Aqui você pode
        escrevê-las direto na seção, sem cadastrar produto.
      </p>
      {campos.map(campo => {
        const travado = doProduto(campo);
        return (
          <div key={campo} className={styles.campoDaSecao} data-campo-ficha={campo} data-travado={travado || undefined}>
            <fieldset disabled={travado} className={travado ? styles.fichaTravada : undefined}>
              <Campo
                chave={campo}
                schema={CAMPOS_DO_PRODUTO[campo]}
                valor={(travado ? primeiro?.[campo] : daSecao[campo]) as ValorDeConteudo | undefined}
                onChange={v => mudar(campo, v)}
                id={`ficha-${campo}`}
              />
            </fieldset>
            {travado && (
              <p className={styles.daLoja} data-ficha-do-produto="do-produto">
                Puxando do produto <strong>{primeiro?.name || 'Produto 1'}</strong>.{' '}
                <button type="button" onClick={irAoProduto}>
                  Editar no produto
                </button>
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
