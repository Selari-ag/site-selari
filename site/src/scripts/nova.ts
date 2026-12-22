// Movimentos e simulador do visual novo (usado por todas as páginas que têm .pv)
import { contaDoSite, reais } from '../data/conta';
const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Campo do Instagram: junta o @ na mensagem pronta do WhatsApp
document.querySelectorAll<HTMLFormElement>('form.campo').forEach((f) => {
  const msg = f.querySelector<HTMLInputElement>('input[name="text"]')!;
  const insta = f.querySelector<HTMLInputElement>('.campo-insta')!;
  const base = msg.value;
  f.addEventListener('submit', () => { msg.value = base + insta.value.trim().replace(/^@+/, ''); });
});
// Mira cada facho do farol na frase amarela da mesma moldura, em qualquer largura de tela
const mirar = () => document.querySelectorAll<HTMLElement>('.facho').forEach((facho) => {
  const alvo = facho.closest('.moldura')?.querySelector('h1 em, h2 em');
  const base = facho.parentElement!.getBoundingClientRect();
  if (!alvo || !base.width) return;
  const r = alvo.getBoundingClientRect();
  const x = base.left + base.width * 0.53, y = base.top + base.height * 0.135;
  const deLado = r.left > x + 60;
  const ax = r.left + r.width * (deLado ? 0.2 : 0.5), ay = r.top + r.height / 2;
  const ate = Math.hypot(ax - x, ay - y);
  const alcance = ate + (deLado ? r.width * 0.75 : r.height * 0.8);
  facho.style.setProperty('--mira', `${Math.atan2(ay - y, ax - x) * 180 / Math.PI}deg`);
  facho.style.setProperty('--alcance', `${alcance}px`);
  facho.style.setProperty('--abre', `${(deLado ? r.height * 1.15 : r.width * 0.9) * alcance / ate}px`);
});
mirar();
document.fonts?.ready.then(mirar);
window.addEventListener('load', mirar);
window.addEventListener('resize', mirar);
// Cenas de ida e volta. Cada cena tem um relógio próprio: entra na tela, o tempo corre para a frente;
// sai (subindo ou descendo), corre para trás e tudo se desfaz pelo mesmo caminho.
if (!parado) {
  type Cena = { el: HTMLElement; anims: Animation[]; numeros: HTMLElement[]; fim: number; t: number; sentido: number; antes: number };
  const cenas = new Map<Element, Cena>();
  const andando = new Set<Cena>();
  const pinta = (c: Cena) => {
    c.anims.forEach((a) => { a.currentTime = c.t; });
    c.numeros.forEach((n) => {
      const p = Math.min(1, Math.max(0, (c.t - 450) / 1000)), casas = Number(n.dataset.casas ?? 0);
      n.textContent = (Number(n.dataset.conta) * (1 - (1 - p) ** 3)).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
    });
  };
  const quadro = (agora: number) => {
    andando.forEach((c) => {
      const passou = c.antes ? Math.min(100, agora - c.antes) : 0;
      c.antes = agora;
      c.t = Math.min(c.fim, Math.max(0, c.t + passou * (c.sentido > 0 ? 1 : -1.7))); // a saída é um pouco mais rápida
      pinta(c);
      if (c.t === (c.sentido > 0 ? c.fim : 0)) { andando.delete(c); c.antes = 0; }
    });
    if (andando.size) requestAnimationFrame(quadro);
  };
  const vai = (c: Cena, sentido: number) => {
    if (c.sentido === sentido) return;
    c.sentido = sentido;
    if (!andando.size) requestAnimationFrame(quadro);
    andando.add(c);
  };
  document.querySelectorAll<HTMLElement>('.entra, .moldura-final').forEach((el) => {
    const h2 = el.matches('.entra') ? el.querySelector('h2') : null;
    if (h2) {
      const texto = h2.textContent!.trim();
      let n = 0;
      h2.setAttribute('aria-label', texto);
      // palavra a palavra, mantendo o destaque amarelo; o espaço fixo (&nbsp;) não separa: "no ar" anda junto
      const quebra = (s: string) => s.split(/([ \n\t]+)/).map((p) => (p.trim() ? `<span class="palavra" aria-hidden="true">${[...p].map((l) => `<span class="letra" style="--n:${n++}">${l}</span>`).join('')}</span>` : p && ' ')).join('');
      [...h2.childNodes].forEach((no) => {
        const troca = no.nodeType === 1 ? (no.cloneNode(false) as HTMLElement) : document.createElement('span');
        troca.innerHTML = quebra(no.textContent!);
        no.replaceWith(troca);
      });
    }
    el.classList.add('anima');
    const anims = el.getAnimations({ subtree: true }).filter((a) => a.effect!.getTiming().iterations === 1);
    anims.forEach((a) => a.pause());
    const numeros = [...el.querySelectorAll<HTMLElement>('[data-conta]')];
    const fim = Math.max(numeros.length ? 1450 : 0, ...anims.map((a) => Number(a.effect!.getComputedTiming().endTime)));
    const c: Cena = { el, anims, numeros, fim, t: 0, sentido: -1, antes: 0 };
    pinta(c);
    cenas.set(el, c);
  });
  const olho = new IntersectionObserver((vistas) => vistas.forEach((v) => {
    const c = cenas.get(v.target)!, tela = v.rootBounds?.height ?? innerHeight;
    // conta tanto a parte visível da cena quanto o quanto ela ocupa da tela (cena mais alta que a tela também entra)
    const parte = Math.max(v.intersectionRatio, v.intersectionRect.height / tela);
    if (parte >= 0.26) { mirar(); vai(c, 1); } else if (parte < 0.15) vai(c, -1);
  }), { rootMargin: '-6% 0px -8% 0px', threshold: Array.from({ length: 26 }, (_, i) => i / 25) });
  cenas.forEach((c) => olho.observe(c.el));
  // vagalumes e ondas do fundo param quando a seção não está na tela
  const fundo = new IntersectionObserver((vs) => vs.forEach((v) => v.target.classList.toggle('dorme', !v.isIntersecting)));
  document.querySelectorAll('.ceu-ex, .radar').forEach((e) => fundo.observe(e));
}

// Simulador: refaz a conta a cada arraste
const quadroConta = document.querySelector<HTMLElement>('.conta');
if (quadroConta) {
  const campos = [...quadroConta.querySelectorAll<HTMLInputElement>('input')];
  const poe = (nome: string, texto: string) => { quadroConta.querySelector(`[data-vale="${nome}"]`)!.textContent = texto; };
  const refaz = () => {
    const [gasto, novos] = campos.map((c) => c.valueAsNumber);
    const r = contaDoSite(Number(quadroConta.dataset.preco), gasto, novos);
    campos.forEach((c) => c.parentElement!.style.setProperty('--v', String((c.valueAsNumber - +c.min) / (+c.max - +c.min))));
    const n = quadroConta.querySelector<HTMLElement>('[data-conta]')!;
    n.dataset.conta = n.textContent = String(r.clientes);
    poe('gasto', reais(gasto)); poe('novos', String(novos));
    const frase = quadroConta.querySelector<HTMLElement>('[data-vale="frase"]')!;
    frase.textContent = r.clientes === 1 ? frase.dataset.um! : frase.dataset.varios!;
    poe('mes', `${r.mes}º mês`); poe('ano', reais(r.ano));
    quadroConta.querySelectorAll<HTMLElement>('.mes').forEach((m, i) => { m.style.setProperty('--p', `${r.meses[i].paga}%`); m.style.setProperty('--m', `${r.meses[i].mais}%`); });
    campos[0].setAttribute('aria-valuetext', reais(gasto));
  };
  campos.forEach((c) => c.addEventListener('input', refaz));
  campos.forEach((c) => c.parentElement!.style.setProperty('--v', String((c.valueAsNumber - +c.min) / (+c.max - +c.min))));
}

// Para quem é o site: a palavra do topo troca de ramo. Começa em "pequenos negócios" e para quando o topo sai da tela.
const ramo = document.querySelector<HTMLElement>('.ramo[data-gira]');
if (ramo && !parado) {
  const ramos = [ramo.textContent!, 'arquitetos', 'nutricionistas', 'clínicas de estética', 'advogados', 'médicos', 'psicólogos', 'dentistas', 'salões de beleza', 'barbearias', 'personal trainers'];
  let i = 0;
  const troca = () => {
    if (!document.hidden && scrollY < innerHeight * 0.7) {
      i = (i + 1) % ramos.length;
      ramo.style.width = `${ramo.getBoundingClientRect().width}px`;
      ramo.classList.add('sai');
      setTimeout(() => {
        ramo.textContent = ramos[i];
        const antes = ramo.style.width;
        ramo.style.width = 'auto';
        const largura = ramo.getBoundingClientRect().width;
        ramo.style.width = antes;
        ramo.getBoundingClientRect(); // fixa a largura antiga para a nova chegar deslizando
        ramo.style.width = `${largura}px`;
        ramo.classList.remove('sai');
      }, 220);
    }
    setTimeout(troca, i ? 2300 : 3600);
  };
  setTimeout(troca, 3600);
  window.addEventListener('resize', () => { ramo.style.width = ''; });
}
