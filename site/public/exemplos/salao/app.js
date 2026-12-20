/* URUCUM · site de exemplo. Tudo segue a rolagem ou um relógio só:
   - normal: requestAnimationFrame + Lenis;
   - ?gravacao=1: só anda quando o gravador chama window.__passo(ms). window.__pronto avisa quando pode começar. */
const GRAV = new URLSearchParams(location.search).has('gravacao');
const CALMO = !GRAV && matchMedia('(prefers-reduced-motion: reduce)').matches;
const { gsap, ScrollTrigger, Lenis } = window;
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];

/* ---------- comparador de tons ---------- */
const TONS = { cobre: ['Cobre', 'a cada 5 semanas', '2 h 30', 'desde R$ 260'], mel: ['Mel', 'a cada 10 semanas', '4 h', 'desde R$ 480'], cereja: ['Cereja', 'a cada 4 semanas', '2 h 30', 'desde R$ 260'], preto: ['Preto', 'a cada 6 semanas', '1 h 45', 'desde R$ 220'] };
const compara = $('#compara'), regua = $('#regua'), novo = $('#tom-novo');
let mexeu = false;
const poe = (x) => compara.style.setProperty('--x', x + '%');
regua.addEventListener('input', () => { mexeu = true; poe(regua.value); });
for (const t in TONS) new Image().src = `/exemplos/salao/fotos/tom-${t}.webp`;
$$('.paleta button').forEach((b) => b.addEventListener('click', () => {
  const [nome, retoque, tempo, valor] = TONS[b.dataset.tom];
  $$('.paleta button').forEach((x) => { x.classList.toggle('ativa', x === b); x.setAttribute('aria-pressed', x === b); });
  novo.src = `/exemplos/salao/fotos/tom-${b.dataset.tom}.webp`;
  $('#nome-tom').textContent = nome; $('#d-retoque').textContent = retoque; $('#d-tempo').textContent = tempo; $('#d-valor').textContent = valor;
  mexeu = true;
  const de = { x: +regua.value };   // a cor nova varre a foto
  gsap.to(de, { x: 22, duration: CALMO ? 0 : 0.8, ease: 'power3.out', onUpdate: () => { regua.value = de.x; poe(de.x); } });
}));

/* ---------- pedido de horário ---------- */
const aviso = $('#aviso'), nome = $('#f-nome');
$('#ficha').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!nome.value.trim()) { aviso.textContent = 'Escreva o seu nome para a gente saber quem é.'; nome.focus(); return; }
  const d = new FormData(e.target);
  aviso.textContent = `No seu site, isto abre no WhatsApp do salão: “Oi, sou ${nome.value.trim()}. Quero marcar ${d.get('serv')} ${d.get('per')}.”`;
});

/* ---------- movimento ---------- */
const intro = gsap.timeline({ paused: true });
const mm = gsap.matchMedia();
if (!CALMO) {
  intro.from('.parede', { scale: 1.12, duration: 2, ease: 'power3.out' }, 0)
    .from('.nome i', { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.07 }, 0.15)
    .from('.modelo', { yPercent: 7, opacity: 0, duration: 1.3, ease: 'power3.out' }, 0.25)
    .from('.abertura-txt > *', { y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1 }, 1);

  const rola = (trigger, start, end) => ({ trigger, start, end, scrub: true });
  // a modelo chega perto enquanto o nome sobe por trás dela
  gsap.timeline({ scrollTrigger: rola('.abertura', 'top top', 'bottom bottom') })
    .fromTo('.modelo', { scale: 1 }, { scale: 1.16, ease: 'none' }, 0).fromTo('.nome', { y: 0 }, { y: () => -innerHeight * 0.1, ease: 'none' }, 0);

  // a frase acende palavra por palavra
  const frase = $('#frase');
  const corta = (no) => [...no.childNodes].forEach((n) => {
    if (n.nodeType === 1) return corta(n);
    const f = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach((p) => { if (!p.trim()) f.append(p); else { const s = document.createElement('span'); s.className = 'p'; s.textContent = p; f.append(s); } });
    n.replaceWith(f);
  });
  corta(frase);
  gsap.fromTo('#frase .p', { opacity: 0.14 }, { opacity: 1, stagger: 0.12, ease: 'none', scrollTrigger: rola(frase, 'top 82%', 'bottom 48%') });

  // o comparador se arrasta sozinho uma vez, até alguém mexer
  const guia = { x: 88 };
  gsap.to(guia, { x: 34, ease: 'none', scrollTrigger: rola('.compara', 'top 75%', 'top 5%'), onUpdate: () => { if (!mexeu) { regua.value = guia.x; poe(guia.x); } } });

    gsap.from('.assina', { yPercent: 45, ease: 'none', scrollTrigger: rola('.rodape', 'top bottom', 'bottom bottom') });

  mm.add('(min-width: 821px)', () => {
    // cada serviço abre a sua foto por cima da anterior
    const fotos = $$('.vitrine img');
    $$('.grupo').forEach((g, i) => { if (i) gsap.fromTo(fotos[i], { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.15 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, ease: 'none', scrollTrigger: rola(g, 'top 85%', 'top 20%') }); });
    gsap.fromTo('.cachos img', { y: 0 }, { y: () => -innerHeight * 0.11, ease: 'none', scrollTrigger: rola('.cachos', 'top bottom', 'bottom top') });
    // trabalhos: a página desce, as fotos andam de lado
    const anda = () => $('#trilho').scrollWidth - innerWidth;
    gsap.to('#trilho', { x: () => -anda(), ease: 'none', scrollTrigger: { trigger: '.trabalhos', start: 'top top', end: () => '+=' + anda(), pin: true, scrub: true, invalidateOnRefresh: true } });
  });
}

/* ---------- cabeçalho: some ao descer, volta ao subir ---------- */
const topo = $('#topo'), folha = $('.folha');
let yAntes = 0;
function cabecalho() {
  const y = scrollY, passou = folha.getBoundingClientRect().top < innerHeight - 1;
  if (passou !== topo.classList.contains('passou')) topo.classList.toggle('passou', passou);
  if (y < 80) topo.classList.remove('sumido');
  else if (Math.abs(y - yAntes) > 4) topo.classList.toggle('sumido', y > yAntes);
  yAntes = y;
}

/* ---------- relógio ---------- */
let t = 0, vale = false, tFicha = null;
function avanca(ms) {
  if (vale) { t += ms / 1000; intro.time(Math.min(t, intro.duration())); }
  cabecalho();
  if (GRAV) preenche();
}
function preenche() {   // na gravação, o pedido se preenche sozinho
  const perto = $('#agendar').getBoundingClientRect().top < innerHeight * 0.15;
  if (!perto) { if (tFicha !== null) { tFicha = null; nome.value = ''; aviso.textContent = ''; } return; }
  tFicha ??= t; const d = t - tFicha;
  if (d > 0.4) $('[value="cor"]').checked = true;
  if (d > 0.9) $('[value="no sábado"]').checked = true;
  nome.value = 'Marina'.slice(0, Math.max(0, Math.floor((d - 1.3) / 0.08)));
  if (d > 2.3 && !aviso.textContent) $('#ficha').requestSubmit();
}
if (GRAV) {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const doGravador = window.__passo;
  window.__passo = (ms) => { if (doGravador) doGravador(ms); ScrollTrigger.update(); avanca(ms); };
} else {
  const lenis = CALMO ? null : new Lenis({ autoRaf: false, lerp: 0.1, anchors: true });
  if (lenis) lenis.on('scroll', ScrollTrigger.update);
  let antes = performance.now();
  requestAnimationFrame(function laco(agora) { const ms = Math.min(500, Math.max(0, agora - antes)); antes = agora; if (lenis) lenis.raf(agora); avanca(ms); requestAnimationFrame(laco); });
}
intro.time(0);
const espera = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
window.__pronto = espera(Promise.all([document.fonts.load('400 100px "Bodoni Moda"', 'Urucum'), $('.modelo').decode(), $('.parede').decode()]).catch(() => {}), 3000).then(() => { vale = true; ScrollTrigger.refresh(); return true; });
