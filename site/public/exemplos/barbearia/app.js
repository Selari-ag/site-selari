/* TRÊS CADEIRAS · site de exemplo. Tudo que a pessoa escolhe na página (corte, número do lado, barbeiro)
   cai na marcação, e a marcação vira a mensagem do WhatsApp. */
import { Cabelo, parado } from './cabelo.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], reais = (n) => `R$\u00a0${n}`;
const FOTO = '/exemplos/barbearia/fotos/';
const SERVICOS = [
  { id: 'degrade', nome: 'Degradê', preco: 45, min: 40, diz: 'Do zero ao topo, com acabamento na navalha', lado: 1, alt: 'Homem de topete com degradê nas laterais e barba aparada' },
  { id: 'desenho', nome: 'Degradê com desenho', preco: 55, min: 50, diz: 'Risco simples ou o desenho que você trouxer', lado: 1, alt: 'Degradê visto de lado, com desenho riscado na navalha' },
  { id: 'maquina', nome: 'Na máquina', preco: 30, min: 20, diz: 'Um número só, ou dois', lado: 1, alt: 'Barbeiro passando a máquina na testa do cliente' },
  { id: 'tesoura', nome: 'Na tesoura', preco: 50, min: 45, diz: 'Para quem quer manter o comprimento', lado: 0, alt: 'Corte na tesoura com pente, visto de perto' },
  { id: 'barba', nome: 'Barba', preco: 35, min: 30, diz: 'Toalha quente, navalha e óleo', lado: 0, alt: 'Cliente deitado na cadeira fazendo a barba' },
  { id: 'combo', nome: 'Corte e barba', preco: 70, min: 70, diz: 'Os dois de uma vez, no mesmo barbeiro', lado: 1, alt: 'Barbeiro aparando a barba de um cliente ruivo na tesoura' },
];
/* dias: 0 é domingo */
const EQUIPE = [
  { id: 'davi', nome: 'Davi', diz: 'Degradê e cabelo crespo. É quem faz os desenhos.', dias: [2, 3, 4, 5, 6], quando: 'Terça a sábado', alt: 'Davi cortando um cabelo cacheado' },
  { id: 'nando', nome: 'Nando', diz: 'Tesoura, topete e cabelo comprido.', dias: [2, 3, 4, 5], quando: 'Terça a sexta', alt: 'Nando finalizando um corte com spray' },
  { id: 'teo', nome: 'Téo', diz: 'Barba na navalha e corte social.', dias: [4, 5, 6], quando: 'Quinta a sábado', alt: 'Téo, de chapéu e suspensório, cortando na tesoura' },
];
const HORAS = { 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [9, 18] };
const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const agora = new Date(), estado = { servico: 'degrade', quem: '', lado: 2, dia: '', hora: '', plano: false };

/* ---------- listas ---------- */
$('#servicos').innerHTML = SERVICOS.map((s) => `<li><button type="button" data-servico="${s.id}"><span class="foto"><img src="${FOTO + s.id}.webp" width="760" height="950" loading="lazy" alt="${s.alt}"></span><span class="leg"><span>${s.nome}</span><span>${reais(s.preco)}</span></span><small>${s.diz}. ${s.min} minutos.</small></button></li>`).join('');
$('#equipe').innerHTML = EQUIPE.map((b) => `<li><img src="${FOTO + b.id}.webp" width="760" height="950" loading="lazy" alt="${b.alt}"><p class="nome">${b.nome}</p><p>${b.diz}</p><p class="dias">${b.quando}</p><button type="button" class="liga" data-quem="${b.id}">Marcar com ${b.nome}</button></li>`).join('');
$('#caras').innerHTML = ['degrade', 'maquina', 'combo', 'barba', 'desenho', 'teo'].map((f) => `<img src="${FOTO + f}.webp" width="760" height="950" loading="lazy" alt="">`).join('');
$('#horario').innerHTML = [2, 3, 4, 5, 6, 0, 1].map((d) => `<tr${d === agora.getDay() ? ' class="hoje"' : ''}><th scope="row">${SEMANA[d][0].toUpperCase() + SEMANA[d].slice(1)}${d === agora.getDay() ? ' (hoje)' : ''}</th><td>${HORAS[d] ? `${HORAS[d][0]}h às ${HORAS[d][1]}h` : 'Fechado'}</td></tr>`).join('');
{ const d = agora.getDay(), h = agora.getHours(), f = HORAS[d]; let t;
  if (f && h >= f[0] && h < f[1]) t = `Aberto agora, até as ${f[1]}h`; else if (f && h < f[0]) t = `Abre hoje às ${f[0]}h`; else { let k = 1; while (!HORAS[(d + k) % 7]) k++; t = `Fechado agora. Abre ${k === 1 ? 'amanhã' : SEMANA[(d + k) % 7]} às 9h`; }
  $('#aberto').textContent = t; }

/* ---------- marcação ---------- */
const FERIADOS = ['25/12', '1/1'];
const DIAS = []; for (let k = 0; DIAS.length < 6; k++) { const d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + k), f = HORAS[d.getDay()]; if (!f || FERIADOS.includes(`${d.getDate()}/${d.getMonth() + 1}`) || (k === 0 && agora.getHours() >= f[1] - 1)) continue; const dm = `${d.getDate()}/${d.getMonth() + 1}`; DIAS.push({ id: dm, sem: d.getDay(), k, rot: `${k === 0 ? 'Hoje' : k === 1 ? 'Amanhã' : SEMANA[d.getDay()][0].toUpperCase() + SEMANA[d.getDay()].slice(1)}, ${dm}`, msg: k === 0 ? `hoje, ${dm}` : `${SEMANA[d.getDay()]}, ${dm}` }); }
const opcoes = (nome, lista) => lista.map(([v, t, off]) => `<label><input type="radio" name="${nome}" value="${v}"${estado[nome] === v || String(estado[nome]) === String(v) ? ' checked' : ''}${off ? ' disabled' : ''}><span>${t}</span></label>`).join('');
function monta() {
  const s = SERVICOS.find((x) => x.id === estado.servico), b = EQUIPE.find((x) => x.id === estado.quem);
  if (b && estado.dia && !b.dias.includes(DIAS.find((d) => d.id === estado.dia).sem)) estado.dia = '';
  const dia = DIAS.find((d) => d.id === estado.dia), hs = [], f = HORAS[(dia || { sem: 2 }).sem];
  for (let h = f[0]; h < f[1]; h++) hs.push([`${h}h`, `${h}h`, dia && dia.k === 0 && h <= agora.getHours()]);
  if (estado.hora && !hs.some((h) => h[0] === estado.hora && !h[2])) estado.hora = '';
  const foco = document.activeElement?.name && [document.activeElement.name, document.activeElement.value];
  $('#o-servico').innerHTML = opcoes('servico', SERVICOS.map((x) => [x.id, `${x.nome}, ${reais(x.preco)}`]));
  $('#o-quem').innerHTML = opcoes('quem', [['', 'Tanto faz'], ...EQUIPE.map((x) => [x.id, x.nome])]);
  $('#c-lado').hidden = !s.lado; $('#o-lado').innerHTML = opcoes('lado', [0, 1, 2, 3, 4].map((n) => [n, n]));
  $('#o-dia').innerHTML = opcoes('dia', DIAS.map((d) => [d.id, d.rot, b && !b.dias.includes(d.sem)]));
  $('#o-hora').innerHTML = opcoes('hora', hs);
  if (foco) document.querySelector(`#ficha input[name="${foco[0]}"][value="${foco[1]}"]`)?.focus({ preventScroll: true });
  const nome = $('#f-nome').value.trim();
  $('#balao').textContent = estado.plano ? `Oi${nome ? `, sou ${nome}` : ''}! Quero saber do plano do mês. Como funciona?`
    : `Oi${nome ? `, sou ${nome}` : ''}! Quero marcar:\n${s.nome}${s.lado ? `, número ${estado.lado} do lado` : ''}\n${b ? `Com ${b.nome}` : 'Com quem estiver livre'}\n${dia ? dia.msg[0].toUpperCase() + dia.msg.slice(1) : 'Dia a combinar'}${estado.hora ? `, às ${estado.hora}` : ''}`;
  $('#total').textContent = estado.plano ? 'Plano do mês, a partir de R$\u00a080' : `${reais(s.preco)}, ${s.min} minutos`;
  $('#resposta').hidden = true; $('#aviso').textContent = '';
}
const desce = () => $('#marcar').scrollIntoView();
$('#ficha').addEventListener('change', (e) => { const n = e.target.name; if (!n) return; estado.plano = false; if (n === 'lado') escolhe(+e.target.value); else { estado[n] = e.target.value; monta(); } });
$('#f-nome').addEventListener('input', monta);
$$('[data-servico]').forEach((b) => b.addEventListener('click', () => { estado.servico = b.dataset.servico; estado.plano = false; monta(); desce(); }));
$$('[data-quem]').forEach((b) => b.addEventListener('click', () => { estado.quem = b.dataset.quem; estado.plano = false; monta(); desce(); }));
$('#quero-plano').addEventListener('click', () => { estado.plano = true; monta(); $('.conversa').scrollIntoView({ block: 'center' }); });
$('#ficha').addEventListener('submit', (e) => {
  e.preventDefault(); const falta = !estado.plano && (!estado.dia ? ['o dia', '#o-dia input:not(:disabled)'] : !estado.hora ? ['a hora', '#o-hora input:not(:disabled)'] : null) || (!$('#f-nome').value.trim() && ['o seu nome', '#f-nome']);
  if (falta) { $('#aviso').textContent = `Falta ${falta[0]}.`; const el = $(falta[1]); el.focus({ preventScroll: true }); el.closest('fieldset, .campo').scrollIntoView({ block: 'center' }); return; }
  $('#resposta').textContent = estado.plano ? 'Opa! Já te explico.' : 'Opa! Deixa eu ver a agenda e já confirmo.'; $('#resposta').hidden = false;
  $('#aviso').textContent = 'Isto é um exemplo. No seu site, o botão abre o WhatsApp da barbearia com essa mensagem pronta.';
});
$('#rota').addEventListener('click', () => { $('#aviso-rota').textContent = 'Isto é um exemplo. No seu site, o botão abre o mapa no celular do cliente.'; });

/* ---------- topo e menu ---------- */
const topoSite = $('#topo'), bMenu = $('.abre-menu'), menu = (a) => { topoSite.classList.toggle('menu', a); bMenu.setAttribute('aria-expanded', a); bMenu.setAttribute('aria-label', a ? 'Fechar o menu' : 'Abrir o menu'); };
bMenu.addEventListener('click', () => menu(!topoSite.classList.contains('menu'))); $('#menu').addEventListener('click', () => menu(false)); addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });
new IntersectionObserver(([e]) => topoSite.classList.toggle('cheio', !e.isIntersecting), { rootMargin: '-61px 0px 0px' }).observe($('#abre'));

/* ---------- índice: a palavra puxa a foto; sozinho, vai passando ---------- */
{ const links = $$('#indice a'), pilha = $('#pilha'); let n = -1, solto = true, visto = false;
  pilha.innerHTML = links.map((a) => `<img src="${FOTO + a.dataset.foto}.webp" alt="" loading="lazy">`).join(''); const fotos = [...pilha.children];
  const mostra = (i) => { if (i === n) return; fotos.forEach((f, k) => { f.classList.toggle('sob', k === n); f.classList.remove('vista'); }); void pilha.offsetWidth; fotos[i].classList.remove('sob'); fotos[i].classList.add('vista'); links.forEach((l, k) => l.classList.toggle('ativo', k === i)); n = i; };
  mostra(0); links.forEach((l, i) => { l.addEventListener('pointerenter', () => { solto = false; mostra(i); }); l.addEventListener('focus', () => { solto = false; mostra(i); }); l.addEventListener('pointerleave', () => { solto = true; }); l.addEventListener('blur', () => { solto = true; }); });
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; }).observe(pilha); if (!parado) setInterval(() => { if (solto && visto && !document.hidden) mostra((n + 1) % links.length); }, 2200); }

/* ---------- fita de cortes, fotos que se descobrem, caras do rodapé ---------- */
$$('[data-anda]').forEach((b) => b.addEventListener('click', () => { const f = $('#servicos'); f.scrollBy({ left: b.dataset.anda * f.firstElementChild.offsetWidth, behavior: parado ? 'auto' : 'smooth' }); }));
$$('.revela').forEach((x) => new IntersectionObserver(([e], ob) => { if (e.boundingClientRect.top < innerHeight * .85) { x.classList.add('veio'); ob.disconnect(); } }, { threshold: [0, .1, .2, .3] }).observe(x.parentElement));
if (!parado) { const c = [...$('#caras').children]; let i = 0; setInterval(() => { if (document.hidden) return; c.forEach((x, k) => x.classList.toggle('cor', k === i)); i = (i + 1) % c.length; }, 700); }

await Promise.all($$('.maquina').map((i) => i.decode().catch(() => {})));

/* ---------- abertura: a máquina sobe e desce até limpar a foto ---------- */
const abre = $('#abre');
const topo = new Cabelo(abre, { comp: 168, raio: .46, escala: 1.4, campo: (x, y, w, h) => { const cx = w * .62, cy = h * .1, a = Math.atan2(y - cy, x - cx), r = Math.hypot(x - cx, y - cy); return { a: a + .95 * Math.exp(-r / 300) + .25, o: r }; } });
if (!topo.morto) {
  if (/^(localhost|127)/.test(location.hostname)) window.__topo = topo;
  const limpa = () => { topo.vis = false; topo.cv.remove(); topo.img.remove(); };
  if (parado || scrollY > innerHeight * .5) limpa();
  else {
    const n = Math.max(3, Math.ceil(topo.W / (topo.R * 1.5))), s = topo.W / n, pts = [[s * .5, topo.H + topo.mw, 0]]; let total = 0;
    for (let i = 0; i < n; i++) { const x = s * (i + .5), a = topo.H + 30, b = -30; pts.push(...(i % 2 ? [[x, b], [x, a]] : [[x, a], [x, b]])); total += topo.H + 60 + s; }
    pts.push([topo.W + topo.mw * 3, topo.H * .5, 0]); topo.m.x = pts[0][0]; topo.m.y = pts[0][1];
    setTimeout(() => topo.roteiro(pts, 0, total / 2.7).then(() => setTimeout(limpa, 1300)), 450);
  }
}

/* ---------- número da máquina ---------- */
const PENTES = [[.0, 'Número 0, sem pente. Na pele.'], [.075, 'Número 1, 3 mm. Bem baixo, a pele ainda aparece.'], [.14, 'Número 2, 6 mm. Baixo, com a pele escondida.'], [.23, 'Número 3, 10 mm. Dá para pentear.'], [.34, 'Número 4, 13 mm. Só tira o volume.']];
$('#pentes').innerHTML = PENTES.map((_, i) => `<button type="button" aria-pressed="false" aria-label="Número ${i}"><b aria-hidden="true">${i}</b></button>`).join('');
const lado = new Cabelo($('.amostra'), { comp: 168, inicial: .9, raio: .46, campo: (x, y, w) => ({ a: 1.02 + Math.sin(x * .004 + 1) * .22 + Math.sin(y * .006) * .1, o: y * 1 + x * .35 }) });
const botoes = [...document.querySelectorAll('#pentes button')];
function escolhe(i) {
  botoes.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('#diz').textContent = PENTES[i][1]; estado.lado = i; monta(); if (lado.morto) return; const h = PENTES[i][0];
  if (parado) { lado.cel.fill(h); lado.alt.fill(h); return; }
  /* quem é mais curto cresce até o número; o resto a máquina tira */
  for (let k = 0; k < lado.alt.length; k++) if (lado.alt[k] < h) lado.alt[k] = h;
  const s = lado.R * 1.15, n = Math.max(2, Math.ceil(lado.H / s)), pts = [[-lado.mw, s * .4, 0]]; for (let j = 0; j < n; j++) { const y = s * (j + .45); pts.push(...(j % 2 ? [[lado.W + 60, y], [-60, y]] : [[-60, y], [lado.W + 60, y]])); } pts.push([lado.W * .5, lado.H + 420, 0]);
  lado.roteiro(pts, h, lado.W * 3 + 1100);
}
botoes.forEach((b, i) => b.addEventListener('click', () => escolhe(i)));
new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); escolhe(2); } }, { threshold: .45 }).observe($('.amostra'));
monta();
