// Coleções de conteúdo do site. Por enquanto só o blog.
// Cada post é um arquivo .md em src/content/blog/. O nome do arquivo vira o endereço: quanto-custa-um-site.md → /blog/quanto-custa-um-site
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    // Título que aparece no Google (até uns 60 caracteres). Número no título quando tiver: "Quanto custa o Wix em 2026: R$ X no 1º ano"
    titulo: z.string(),
    // Título só da aba e do Google, quando o título do artigo passa de 60 caracteres (sem ele, usa "titulo | Selari")
    tituloGoogle: z.string().optional(),
    // Título curto para a lista do blog (opcional; sem ele, usa o título)
    curto: z.string().optional(),
    // Descrição do Google e da prévia no WhatsApp (até uns 155 caracteres)
    descricao: z.string(),
    // Resposta curta do topo: 2 ou 3 frases com o número principal. É o trecho que o Google e as IAs mais citam.
    resposta: z.string(),
    publicado: z.coerce.date(),
    atualizado: z.coerce.date().optional(),
    // Data em que os preços ou dados foram coletados (aparece no topo quando existe)
    coleta: z.coerce.date().optional(),
    autor: z.string().default('Selari'),
    // Tema do grupo de artigos (ex.: "preco"). Posts do mesmo tema aparecem como "leia também".
    tema: z.string().optional(),
    // Palavra-chave embaixo do título na lista do blog (ex.: Hospedagem). Sem ela, aparece o assunto.
    palavra: z.string().optional(),
    // Perguntas frequentes do fim do post (viram também dados FAQPage para o Google e as IAs)
    perguntas: z.array(z.object({ pergunta: z.string(), resposta: z.string() })).optional(),
    // Planilha com os dados do post, em public/ (ex.: "/dados/precos-sites-2026-12.csv"). Aparece um link para baixar.
    dados: z.string().optional(),
    // Rascunho só aparece no computador (npm run dev), nunca no site no ar
    rascunho: z.boolean().default(false),
  }),
});

export const collections = { blog };
