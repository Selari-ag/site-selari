// Mensagem pronta do WhatsApp conforme a página: assim a conversa já mostra de onde a pessoa veio.
// Vale para os botões da página, do topo, do rodapé e o flutuante. Página nova de profissão: acrescentar uma linha em "proprias".
import { posts } from './blog';

export const mensagemGeral = 'Oi, vi o site da Selari e quero o meu. Meu Instagram é @';

const proprias: Record<string, string> = {
  '/site-para-nutricionista/': 'Oi, sou nutricionista, vi a página da Selari e quero o meu site. Meu Instagram é @',
  '/site-para-salao-de-beleza/': 'Oi, tenho um salão, vi a página da Selari e quero o meu site. O Instagram do salão é @',
  '/site-para-barbearia/': 'Oi, tenho uma barbearia, vi a página da Selari e quero o meu site. O Instagram da barbearia é @',
  '/site-para-esteticista/': 'Oi, trabalho com estética, vi a página da Selari e quero o meu site. Meu Instagram é @',
  '/gerador-de-link-whatsapp/': 'Oi, usei o gerador de link da Selari e quero o meu site. Meu Instagram é @',
  '/blog/': 'Oi, vi o blog da Selari e quero o meu site. Meu Instagram é @',
};

export async function mensagemDaPagina(caminho: string) {
  const pagina = caminho.replace(/\/*$/, '/');
  if (proprias[pagina]) return proprias[pagina];
  const slug = /^\/blog\/([^/]+)\/$/.exec(pagina)?.[1];
  const post = slug && (await posts()).find((p) => p.id === slug);
  if (post) return `Oi, li “${post.data.curto ?? post.data.titulo}” no blog da Selari e quero o meu site. Meu Instagram é @`;
  return mensagemGeral;
}
