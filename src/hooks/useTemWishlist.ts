import { useContext } from 'react';
import { PlataformaContext } from '@/context/ConteudoContext';

/**
 * A Tray não tem lista de desejos no tema (limitação da plataforma): coração,
 * link "Favoritos" e "favoritar" não são desenhados na loja, então a réplica
 * também não os mostra. Nas outras plataformas segue como está.
 */
export function useTemWishlist(): boolean {
  return useContext(PlataformaContext) !== 'Tray';
}

/** Item de lista (menu, rodapé) que aponta para a lista de desejos. */
export function ehLinkDeWishlist(item: { label?: string; name?: string; url?: string }): boolean {
  const texto = `${item.label ?? item.name ?? ''} ${item.url ?? ''}`;
  return /wishlist|favorit|lista de desejo/i.test(texto);
}
