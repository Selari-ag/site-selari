/* Contador de visitas do exemplo (sem cookie, sem IP). Guarda: o código do link (?r=), se é celular,
   até onde rolou, quanto tempo ficou, quantas escolhas fez, pedidos de horário, se viu a oferta e se tocou em "Quero um assim".
   Usa o mesmo contador do exemplo de arquitetura; o prefixo "barbearia" separa um do outro. */
(() => {
  const q = new URLSearchParams(location.search);
  if (/^(localhost|127\.|\[::1\])/.test(location.hostname) || q.has('gravacao')) return;
  const URL_CONTADOR = 'https://selari-arquitetura.pages.dev/api/visita';
  const lead = (q.get('r') || '').normalize('NFD').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 20);
  const t0 = Date.now();
  const v = {
    id: t0.toString(36) + Math.random().toString(36).slice(2, 8),
    r: lead ? 'barbearia_' + lead : 'barbearia', cel: matchMedia('(max-width: 900px)').matches,
    rolou: 0, seg: 0, proj: 0, whats: 0, selari: false, oferta: false,
  };
  let ultimo = '';
  const envia = () => {
    v.seg = Math.round((Date.now() - t0) / 1000);
    const b = JSON.stringify(v);
    if (b === ultimo) return;
    ultimo = b;
    try {
      if (!navigator.sendBeacon?.(URL_CONTADOR, b)) fetch(URL_CONTADOR, { method: 'POST', mode: 'no-cors', body: b, keepalive: true }).catch(() => {});
    } catch {}
  };

  addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    v.rolou = Math.min(100, Math.max(v.rolou, h > 0 ? Math.round(scrollY / h * 100) : 100));
  }, { passive: true });

  new IntersectionObserver((es, o) => {
    if (es.some((e) => e.isIntersecting)) { v.oferta = true; o.disconnect(); envia(); }
  }, { threshold: 0.4 }).observe(document.querySelector('.oferta'));

  document.addEventListener('click', (e) => {
    if (e.target.closest('#pentes button, [data-servico], [data-quem], #ficha .opcoes label')) v.proj++;
    else if (e.target.closest('.oferta a')) { v.selari = true; envia(); }
  }, true);
  document.querySelector('#ficha').addEventListener('submit', () => { if (document.querySelector('#f-nome').value.trim()) v.whats++; }, true);

  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') envia(); });
  addEventListener('pagehide', envia);
  let n = 0;
  const relogio = setInterval(() => {
    if (++n > 40) clearInterval(relogio);
    if (document.visibilityState === 'visible') envia();
  }, 15000);
  setTimeout(envia, 1500);
})();
