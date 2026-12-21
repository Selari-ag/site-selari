// Avisa o Bing (e os outros buscadores do IndexNow) das páginas do site.
// Uso, depois que o site novo estiver no ar: npm run indexnow
// Sem argumentos, manda todas as páginas do sitemap. Com argumentos, só os endereços passados.
const host = 'selari.com.br';
const key = '907d64c4830752dde55a9d972a6babce';
const keyLocation = `https://${host}/${key}.txt`;

let urls = process.argv.slice(2);
if (!urls.length) {
  const xml = await (await fetch(`https://${host}/sitemap-0.xml`)).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation, urlList: urls }),
});
console.log(`IndexNow: ${r.status} ${r.statusText} (${urls.length} páginas)`);
