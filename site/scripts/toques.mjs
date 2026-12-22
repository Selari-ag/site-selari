// Mostra os toques nos botões de WhatsApp do site (precisa do wrangler logado):
//   npm run toques        os últimos 30 dias
//   npm run toques 90     os últimos 90 dias (o contador guarda 180)
import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { codigoPagina } from '../src/scripts/codigo-pagina.mjs';

const NS = '3057f66829a049aea3d1c969445eae5e';
const dias = Number(process.argv[2]) || 30;
const sh = async (c) => (await promisify(exec)(c, { encoding: 'utf8', maxBuffer: 1e8 })).stdout;

const mapa = await (await fetch('https://selari.com.br/sitemap-0.xml')).text();
const paginas = new Map([...mapa.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).map((p) => [codigoPagina(p), p]));

const chaves = JSON.parse(await sh(`npx wrangler kv key list --namespace-id ${NS} --remote --prefix v:`));
const registros = [];
for (let i = 0; i < chaves.length; i += 6) {
  registros.push(...await Promise.all(chaves.slice(i, i + 6).map(async (k) => JSON.parse(await sh(`npx wrangler kv key get "${k.name}" --namespace-id ${NS} --remote --text`)))));
}
const desde = Date.now() - dias * 864e5;
const linhas = new Map();
for (const v of registros) {
  const m = /^site_([a-z0-9]{6})_(.+)$/.exec(v.r || '');
  if (!m || Date.parse(v.inicio) < desde) continue;
  const chave = `${paginas.get(m[1]) ?? '(página fora do mapa do site)'} · ${m[2]}`;
  const l = linhas.get(chave) ?? { pessoas: 0, toques: 0, celular: 0 };
  l.pessoas++; l.toques += v.botaoWhats; if (v.celular) l.celular++;
  linhas.set(chave, l);
}
console.log(`Toques nos últimos ${dias} dias (página · botão):`);
for (const [k, l] of [...linhas].sort((a, b) => b[1].pessoas - a[1].pessoas)) console.log(`${String(l.pessoas).padStart(4)} visita(s) · ${l.toques} toque(s) · ${l.celular} no celular · ${k}`);
if (!linhas.size) console.log('Nenhum toque ainda.');
