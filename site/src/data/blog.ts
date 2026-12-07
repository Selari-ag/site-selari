// Ajuda do blog: lista de posts (sem rascunhos no site no ar) e formato de data.
import { getCollection } from 'astro:content';

export async function posts() {
  const todos = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.rascunho);
  return todos.sort((a, b) => b.data.publicado.valueOf() - a.data.publicado.valueOf());
}

export const dataLonga = (d: Date) =>
  d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const dataIso = (d: Date) => d.toISOString().slice(0, 10);

// "R$" nunca fica numa linha e o número na outra
export const semQuebra = (t: string) => t.replace(/R\$ /g, 'R$ ');
