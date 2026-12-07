// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync, existsSync } from 'node:fs';

// O blog só entra no sitemap quando tiver pelo menos um post publicado (sem "rascunho: true")
const pastaBlog = './src/content/blog';
const temPost = existsSync(pastaBlog) && readdirSync(pastaBlog).some((f) => f.endsWith('.md') && !/^rascunho:\s*true/m.test(readFileSync(`${pastaBlog}/${f}`, 'utf8')));

// https://astro.build/config
export default defineConfig({
  // Endereço oficial do site (usado em links completos, sitemap e dados para o Google)
  site: 'https://selari.com.br',
  // Estilo dentro da própria página: abre mais rápido (um pedido a menos) e vira um arquivo só
  build: { inlineStylesheets: 'always' },
  // Mapa das páginas para o Google (sitemap-index.xml), gerado a cada publicação. A página 404 e prévias ficam de fora.
  integrations: [sitemap({ filter: (p) => !p.includes('/404') && !p.includes('/previa') && (temPost || !p.includes('/blog')) })],
});
