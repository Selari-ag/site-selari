// Mostra os toques nos botões de WhatsApp do site (precisa do wrangler logado):
//   npm run toques        os últimos 30 dias
//   npm run toques 90     os últimos 90 dias (o contador guarda 180)
import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { codigoPagina } from '../src/scripts/codigo-pagina.mjs';

const NS = '3057f66829a049aea3d1c969445eae5e';
const dias = Number(process.argv[2]) || 30;
const sh = async (c) => (await promisify(exec)(c, { encoding: 'utf8', maxBuffer: 1e8 })).stdout;

const mapa = await (await fetch('https://selari.com.br/sitemap-0.xml')).text();
const paginas = new Map([...mapa.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).map((p) => [codigoPagina(p), p]));

const chaves = JSON.parse(await sh(`npx wrangler kv key list --namespace-id ${NS} --remote --prefix v:`));
// Lê todos de uma vez (até 100 por pedido); um por um levava quase 1 minuto
const pasta = await mkdtemp(join(tmpdir(), 'toques-'));
const registros = [];
for (let i = 0; i < chaves.length; i += 100) {
  const lista = join(pasta, 'chaves.json');
  await writeFile(lista, JSON.stringify(chaves.slice(i, i + 100).map((k) => k.name)));
  const saida = await sh(`npx wrangler kv bulk get "${lista}" --namespace-id ${NS} --remote`);
  const lidos = JSON.parse(saida.slice(saida.indexOf('{'), saida.lastIndexOf('}') + 1));
  for (const v of Object.values(lidos)) registros.push(JSON.parse(typeof v === 'string' ? v : v.value));
}
await rm(pasta, { recursive: true });
if (registros.length !== chaves.length) console.log(`Atenção: li ${registros.length} de ${chaves.length} registros.`);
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
