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

// Minutos de leitura: 200 palavras por minuto
export const minutos = (corpo = '') => Math.max(1, Math.round(corpo.split(/\s+/).length / 200));

// Assuntos da lista do blog. Saem do "tema" e do endereço do artigo: artigo novo entra sozinho no lugar certo.
// arte = vagalume do assunto (peças em public/previa); cena = a arte já tem fundo e ocupa o quadro todo; peca = desenho recortado para o topo do artigo
export const assuntos = [
  { id: 'preco', nome: 'Quanto custa', arte: 'pote', l: 458, a: 470 },
  { id: 'google', nome: 'Google e ChatGPT', arte: 'mapa-900', l: 900, a: 675, cena: true, peca: { arte: 'placa', l: 230, a: 320 } },
  { id: 'ia', nome: 'Fazer site com IA', arte: 'oficina-688', webp: 'oficina', l: 688, a: 564, cena: true, peca: { arte: 'luneta-480', webp: 'luneta', l: 640, a: 577 } },
  { id: 'salao', nome: 'Salão de beleza', arte: 'vagalume-secador', l: 620, a: 685 },
  { id: 'regras', nome: 'Regras da profissão', arte: 'jaleco', l: 680, a: 668 },
  { id: 'guias', nome: 'Mais guias', arte: 'vagalume-bilhete', l: 620, a: 691 },
];
export function assuntoDe(p: { id: string; data: { tema?: string } }) {
  const t = p.data.tema;
  const id = p.id.startsWith('site-para-') ? 'regras'
    : t === 'ia' ? (/(criar|fazer)-site/.test(p.id) ? 'ia' : 'google')
    : assuntos.some((a) => a.id === t) ? t : 'guias';
  return assuntos.find((a) => a.id === id)!;
}
