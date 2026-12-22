// Conta os toques nos botões de WhatsApp e o uso do gerador de link. Sem cookie, sem guardar IP e só na hora do toque.
// Guarda: página, botão, quantas vezes, se é celular e o horário (180 dias). Nunca o que a pessoa digitou.
// Usa o mesmo contador dos exemplos (projeto exemplo-arquitetura); o prefixo "site_" separa. Para ler: npm run toques
import { whatsapp } from '../data/site';
import { codigoPagina } from './codigo-pagina.mjs';

const CONTADOR = 'https://selari-arquitetura.pages.dev/api/visita';
const local = /^(localhost|127\.|\[::1\])/.test(location.hostname);
const visita = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const vezes = new Map<string, number>();

function conta(botao: string) {
  // O botão do artigo se chama "blog-endereço-do-artigo"; a página já vai no código, então basta "blog"
  const nome = botao.startsWith('blog-') ? 'blog' : botao;
  const r = `site_${codigoPagina(location.pathname)}_${nome}`.slice(0, 30);
  if (!vezes.has(r)) vezes.set(r, 0);
  vezes.set(r, vezes.get(r)! + 1);
  const ordem = [...vezes.keys()].indexOf(r).toString(36);
  const corpo = JSON.stringify({ id: visita + ordem, r, cel: matchMedia('(max-width: 900px)').matches, whats: vezes.get(r) });
  if (local) { console.info('toque (não enviado)', corpo); return; }
  try {
    if (!navigator.sendBeacon?.(CONTADOR, corpo)) fetch(CONTADOR, { method: 'POST', mode: 'no-cors', body: corpo, keepalive: true }).catch(() => {});
  } catch { /* a contagem nunca pode atrapalhar o botão */ }
}

document.addEventListener('click', (e) => {
  const alvo = e.target instanceof Element ? e.target : null;
  const el = alvo?.closest<HTMLElement>('a[href], #g-copiar');
  if (!el) return;
  if (el.id === 'g-copiar' || el.id === 'g-testar') conta(el.id === 'g-copiar' ? 'gerador-copiar' : 'gerador-testar');
  else if ((el as HTMLAnchorElement).href.startsWith(`https://wa.me/${whatsapp}`)) conta(el.dataset.zap || 'sem-nome');
}, true);

// Campo do Instagram: é um formulário que abre o WhatsApp. Conta só o envio, nunca o @ digitado
document.addEventListener('submit', (e) => {
  const f = e.target as HTMLFormElement;
  if (f.action.startsWith(`https://wa.me/${whatsapp}`)) conta(f.dataset.zap || 'campo');
}, true);
