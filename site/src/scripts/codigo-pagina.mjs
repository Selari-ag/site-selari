// Código curto de uma página, ex.: '/blog/quanto-custa-o-wix/' → 'k3x9ab'.
// O contador só aceita 30 letras por registro; scripts/toques.mjs usa a mesma conta para voltar ao endereço.
export function codigoPagina(caminho) {
  let h = 0x811c9dc5;
  for (const c of caminho.replace(/\/+$/, '') || '/') h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(36).padStart(7, '0').slice(-6);
}
