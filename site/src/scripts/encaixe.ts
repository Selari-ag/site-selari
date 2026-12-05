// Encaixe dos cards em bento preso ao scroll (usado na home e nas páginas de nicho).
// Quando o bloco de cards chega no meio da tela, a tela "trava" ali (o bloco fica parado, preso com sticky)
// e a rolagem só serve para encaixar os cards; encaixados, a página volta a descer.
// Cada card recebe --k de 0 (espalhado) a 1 (encaixado), um pouco depois do anterior.
// Se o bloco não cabe na tela (celular), não trava: os cards se encaixam enquanto a pessoa rola.
// Sem JS, ou com "reduzir movimento", --k fica 1 e os cards aparecem no lugar.
// Na página: <div class="numero-cartoes"><div class="bento">...cards com --x, --y, --g e --luz...</div></div>
export function encaixa(pista: HTMLElement | null, bento: HTMLElement | null) {
  if (!pista || !bento || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const cards = [...bento.children] as HTMLElement[];
  const limita = (v: number) => Math.min(1, Math.max(0, v));
  let visivel = false, pedido = 0, trava = false;
  const decide = () => {
    pista.classList.remove('trava');
    trava = bento.offsetHeight < window.innerHeight * 0.75;
    pista.classList.toggle('trava', trava);
  };
  const progresso = () => {
    const vh = window.innerHeight;
    if (trava) {
      // quanto já rolou dentro da pista, de 0 (o bloco acabou de travar) a 1 (vai destravar)
      const r = pista.getBoundingClientRect(), topo = parseFloat(getComputedStyle(bento).top) || 0;
      const corrida = r.height - bento.offsetHeight;
      // um pouco antes de travar os cards já vêm chegando (os primeiros 20% acontecem na entrada)
      return limita(0.2 * limita((vh - bento.getBoundingClientRect().top) / (vh - topo)) + 0.8 * limita((topo - r.top) / (corrida * 0.85)));
    }
    return limita((vh - bento.getBoundingClientRect().top) / (vh * 0.85));
  };
  const atualiza = () => {
    pedido = 0;
    const p = progresso();
    // com mais cards, cada um começa um pouco mais cedo para todos terminarem juntos no fim
    const passo = Math.min(0.12, 0.36 / Math.max(1, cards.length - 1));
    cards.forEach((c, i) => {
      const t = limita((p - i * passo) / 0.64);
      c.style.setProperty('--k', (1 - Math.pow(1 - t, 3)).toFixed(3));
    });
  };
  const pede = () => { if (visivel && !pedido) pedido = requestAnimationFrame(atualiza); };
  decide();
  bento.classList.add('rolando');
  new IntersectionObserver((es) => { visivel = es[0].isIntersecting; pede(); }, { rootMargin: '20% 0px' }).observe(pista);
  window.addEventListener('scroll', pede, { passive: true });
  window.addEventListener('resize', () => { decide(); pede(); });
  visivel = true; atualiza();
}
