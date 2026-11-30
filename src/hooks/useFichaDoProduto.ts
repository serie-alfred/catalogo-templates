import { useContext, useMemo } from 'react';

import { SecaoConteudoContext } from '@/context/ConteudoContext';
import { sanitizarConteudo } from '@/utils/conteudo';

/**
 * A descrição e a ficha que a SEÇÃO da PDP guarda no próprio Nível 1, para o CS editar sem
 * cadastrar produto. Mora em `content.fichaDoProduto` (não é campo do schema do CMS: na loja,
 * descrição e ficha são sempre do cadastro do produto).
 */
export const CHAVE_DA_FICHA = 'fichaDoProduto';

export interface Spec {
  name: string;
  value: string;
}
export interface FichaDaSecao {
  description?: string;
  specs?: Spec[];
}

/** A ficha guardada num `content` de seção, já limpa (texto e pares nome/valor). */
export function fichaDoConteudo(conteudo: unknown): FichaDaSecao {
  const bruto = sanitizarConteudo(conteudo)?.[CHAVE_DA_FICHA];
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return {};
  const f = bruto as Record<string, unknown>;
  const description = typeof f.description === 'string' && f.description.trim() ? f.description : undefined;
  const specs = Array.isArray(f.specs)
    ? f.specs
        .map(s => (s && typeof s === 'object' ? (s as Record<string, unknown>) : {}))
        .map(s => ({ name: String(s.name ?? '').trim(), value: String(s.value ?? '').trim() }))
        .filter(s => s.name || s.value)
    : undefined;
  return { description, specs: specs?.length ? specs : undefined };
}

/**
 * O que a seção mostra, em ordem: o texto do produto da loja (quando ele TEM texto) → o que o
 * CS escreveu na seção → `undefined` (a réplica cai no exemplo dela, como antes).
 */
export function useFichaDoProduto(produto?: { description?: string; specs?: Spec[] } | null) {
  const secao = useContext(SecaoConteudoContext);
  const conteudo = secao?.conteudo;
  return useMemo(() => {
    const daSecao = fichaDoConteudo(conteudo);
    const description = produto?.description?.trim() ? produto.description : daSecao.description;
    const specs = produto?.specs?.length ? produto.specs : daSecao.specs;
    return { description, specs };
  }, [produto, conteudo]);
}
