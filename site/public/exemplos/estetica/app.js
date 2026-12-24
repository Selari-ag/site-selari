/* ORVALHO · site de exemplo. O que a pessoa escolhe na página (procedimento, quem atende) cai na marcação,
   e a marcação vira a mensagem do WhatsApp. */
import { gotas } from './gotas.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], reais = (n) => `R$\u00a0${n}`;
const FOTO = '/exemplos/estetica/fotos/', parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SERVICOS = [
  { id: 'limpeza', nome: 'Limpeza de pele', preco: 160, min: 75, de: 'rosto', quem: ['livia', 'nina'], diz: 'Higienização, esfoliação, extração e máscara' },
  { id: 'alginato', nome: 'Máscara de alginato', preco: 120, min: 45, de: 'rosto', quem: ['livia', 'nina'], diz: 'Vai no rosto como creme e sai inteira' },
  { id: 'argila', nome: 'Máscara de argila', preco: 110, min: 45, de: 'rosto', quem: ['livia', 'nina'], diz: 'Com limpeza antes e hidratante depois' },
  { id: 'facial', nome: 'Massagem facial', preco: 130, min: 50, de: 'rosto', quem: ['livia', 'dora'], diz: 'Rosto, pescoço e couro cabeludo' },
  { id: 'sobrancelha', nome: 'Sobrancelha na linha', preco: 55, min: 30, de: 'rosto', quem: ['nina'], diz: 'Desenho combinado com você no espelho' },
  { id: 'costas', nome: 'Limpeza das costas', preco: 170, min: 60, de: 'corpo', quem: ['livia', 'dora'], diz: 'Esfoliação, extração e máscara' },
  { id: 'drenagem', nome: 'Drenagem linfática manual', preco: 140, min: 60, de: 'corpo', quem: ['dora'], diz: 'Toque leve, no corpo todo ou só nas pernas' },
  { id: 'relaxante', nome: 'Massagem relaxante', preco: 150, min: 60, de: 'corpo', quem: ['dora'], diz: 'Costas, pernas e pés, com óleo morno' },
];
/* dias: 0 é domingo */
const EQUIPE = [
  { id: 'livia', nome: 'Lívia Prado', curto: 'Lívia', cargo: 'Esteticista e cosmetóloga', diz: 'Responsável técnica. Faz a avaliação e a limpeza de pele.', dias: [1, 2, 3, 4, 5], quando: 'Segunda a sexta', alt: 'Lívia na sala de atendimento' },
  { id: 'dora', nome: 'Dora Lins', curto: 'Dora', cargo: 'Técnica em estética', diz: 'Cuida do corpo: drenagem, massagem e limpeza das costas.', dias: [2, 3, 4, 5, 6], quando: 'Terça a sábado', alt: 'Dora sorrindo, de jaleco branco' },
  { id: 'nina', nome: 'Nina Vaz', curto: 'Nina', cargo: 'Esteticista e cosmetóloga', diz: 'Rosto e sobrancelha. Gosta de ensinar a rotina de casa.', dias: [3, 4, 5, 6], quando: 'Quarta a sábado', alt: 'Nina de jaleco lilás, perto da janela' },
];
const HORAS = { 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 14] };
const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], maiu = (t) => t[0].toUpperCase() + t.slice(1);
const FERIADOS = ['1/1', '21/4', '1/5', '7/9', '12/10', '2/11', '15/11', '20/11', '25/12'], feriado = (d) => FERIADOS.includes(`${d.getDate()}/${d.getMonth() + 1}`);
const agora = new Date(), estado = { servico: 'limpeza', quem: '', dia: '', hora: '', vez: 'sim' };

/* ---------- listas ---------- */
for (const de of ['rosto', 'corpo']) $(`#l-${de}`).innerHTML = SERVICOS.filter((s) => s.de === de).map((s) => `<li><button type="button" data-servico="${s.id}"><img src="${FOTO + s.id}.webp" width="860" height="1075" loading="lazy" alt=""><b>${s.nome}</b><b>${reais(s.preco)}</b><span>${s.diz}</span><span class="min">${s.min} min</span></button></li>`).join('');
$('#vitrine').innerHTML = SERVICOS.map((s, i) => `<img src="${FOTO + s.id}.webp" alt="" loading="lazy" data-de="${s.id}"${i ? '' : ' class="vista"'}>`).join('');
$('#pessoas').innerHTML = EQUIPE.map((p) => `<li class="entra"><img src="${FOTO + p.id}.webp" width="760" height="950" loading="lazy" alt="${p.alt}"><div class="texto"><p class="nome">${p.nome}</p><p class="cargo">${p.cargo}</p><p>${p.diz}</p><p class="dias">${p.quando}</p><button type="button" class="liga" data-quem="${p.id}">Marcar com ${p.curto}</button></div></li>`).join('');
$('#horario').innerHTML = [['Segunda a sexta', '9h às 19h', [1, 2, 3, 4, 5]], ['Sábado', '9h às 14h', [6]], ['Domingo e feriado', 'Fechado', [0]]].map(([a, b, d]) => `<tr${(feriado(agora) ? d[0] === 0 : d.includes(agora.getDay())) ? ' class="hoje"' : ''}><th scope="row">${a}</th><td>${b}</td></tr>`).join('');
{ const h = agora.getHours(), f = !feriado(agora) && HORAS[agora.getDay()]; let t;
  if (f && h >= f[0] && h < f[1]) t = `Aberto, até as ${f[1]}h`; else if (f && h < f[0]) t = `Abre hoje às ${f[0]}h`; else { let k = 1, d; do { d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + k); } while ((!HORAS[d.getDay()] || feriado(d)) && k++ < 9); t = `Fechado. Abre ${k === 1 ? 'amanhã' : SEMANA[d.getDay()]} às 9h`; }
  $('#aberto').textContent = t; }

/* a foto nova abre como uma gota por cima da antiga */
const troca = (fotos, i) => fotos.forEach((f, k) => { f.classList.toggle('foi', k !== i && f.classList.contains('vista')); f.classList.toggle('vista', k === i); });
/* a foto da esquerda acompanha a linha da lista; sozinha, vai passando */
{ const fotos = [...$('#vitrine').children]; let n = 0, solto = true, visto = false;
  const mostra = (i) => { if (i !== n) troca(fotos, i); n = i; };
  $$('.lista [data-servico]').forEach((b) => { const i = fotos.findIndex((f) => f.dataset.de === b.dataset.servico); for (const e of ['pointerenter', 'focus']) b.addEventListener(e, () => { solto = false; mostra(i); }); for (const e of ['pointerleave', 'blur']) b.addEventListener(e, () => { solto = true; }); });
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; }).observe($('#vitrine')); if (!parado) setInterval(() => { if (solto && visto && !document.hidden) mostra((n + 1) % fotos.length); }, 2600); }

/* ---------- a sessão, minuto a minuto ---------- */
const PASSOS = [
  [0, 'Conversa', 'casa', 'Alergia, remédio em uso, gravidez e o que você já passa em casa. Se for preciso falar com o médico antes, a gente diz e troca o dia.'],
  [10, 'Higienização', 's-espuma', 'Espuma e água morna para tirar maquiagem, protetor e suor.'],
  [18, 'Esfoliação', 's-gel', 'Grão fino, com a mão leve, para soltar a pele que já ia sair.'],
  [26, 'Toalha morna', 's-toalha', 'Alguns minutos de calor e umidade. É a parte em que muita gente dorme.'],
  [36, 'Extração', 'facial', 'À mão, sem pressa. Incomoda em alguns pontos. Se doer, você avisa e a gente para.'],
  [55, 'Máscara', 'limpeza', 'Escolhida na hora, conforme a sua pele estiver.'],
  [70, 'Protetor solar', 't-creme', 'Hidratante, protetor e um papel com o que usar em casa. A pele pode sair vermelha.'],
];
{ const faixa = $('#tempo'); let passo = -1, sozinho = !parado, visto = false, t = 0;
  $('#telas').innerHTML = PASSOS.map((p) => `<img src="${FOTO + p[2]}.webp" alt="" loading="lazy">`).join(''); const telas = [...$('#telas').children];
  $('#passos').innerHTML = PASSOS.map((p, i) => `<button type="button" aria-pressed="false" data-i="${i}">${p[1]}</button>`).join(''); const bot = $$('#passos button');
  const vai = (m) => { t = m; m = Math.round(m); faixa.value = m; faixa.style.setProperty('--p', `${m / 75 * 100}%`); $('#minuto').textContent = m; const i = PASSOS.findLastIndex((p) => p[0] <= m); faixa.setAttribute('aria-valuetext', `${m} minutos: ${PASSOS[i][1]}`); if (i === passo) return; passo = i; $('#p-nome').textContent = PASSOS[i][1]; $('#p-diz').textContent = PASSOS[i][3]; troca(telas, i); bot.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
  vai(0); faixa.addEventListener('input', () => { sozinho = false; vai(+faixa.value); }); faixa.addEventListener('pointerdown', () => { sozinho = false; }); bot.forEach((b) => b.addEventListener('click', () => { sozinho = false; vai(PASSOS[b.dataset.i][0]); }));
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; }, { threshold: .35 }).observe($('.relogio'));
  setInterval(() => { if (sozinho && visto && !document.hidden) vai(t >= 75 ? 0 : t + .5); }, 130); }

/* ---------- marcação ---------- */
const DIAS = []; for (let k = 0; DIAS.length < 7; k++) { const d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + k), f = HORAS[d.getDay()]; if (!f || feriado(d) || (k === 0 && agora.getHours() >= f[1] - 2)) continue; const dm = `${d.getDate()}/${d.getMonth() + 1}`; DIAS.push({ id: dm, sem: d.getDay(), k, rot: `${k === 0 ? 'Hoje' : k === 1 ? 'Amanhã' : maiu(SEMANA[d.getDay()])}, ${dm}`, msg: k === 0 ? `Hoje, ${dm}` : `${maiu(SEMANA[d.getDay()])}, ${dm}` }); }
const opcoes = (nome, lista) => lista.map(([v, t, off]) => `<label><input type="radio" name="${nome}" value="${v}"${estado[nome] === v ? ' checked' : ''}${off ? ' disabled' : ''}><span>${t}</span></label>`).join('');
function monta() {
  const s = SERVICOS.find((x) => x.id === estado.servico); if (estado.quem && !s.quem.includes(estado.quem)) estado.quem = '';
  const p = EQUIPE.find((x) => x.id === estado.quem), atende = (sem) => (p ? [p] : EQUIPE.filter((x) => s.quem.includes(x.id))).some((x) => x.dias.includes(sem));
  if (estado.dia && !atende(DIAS.find((d) => d.id === estado.dia).sem)) estado.dia = '';
  const dia = DIAS.find((d) => d.id === estado.dia), f = HORAS[(dia || { sem: 1 }).sem], hs = [];
  for (let h = f[0]; h + s.min / 60 <= f[1]; h++) hs.push([`${h}h`, `${h}h`, dia && dia.k === 0 && h <= agora.getHours()]);
  if (estado.hora && !hs.some((h) => h[0] === estado.hora && !h[2])) estado.hora = '';
  const foco = document.activeElement?.name && [document.activeElement.name, document.activeElement.value];
  $('#o-servico').innerHTML = opcoes('servico', SERVICOS.map((x) => [x.id, `${x.nome}, ${reais(x.preco)}`]));
  $('#o-quem').innerHTML = opcoes('quem', [['', 'Tanto faz'], ...EQUIPE.map((x) => [x.id, x.curto, !s.quem.includes(x.id)])]);
  $('#o-dia').innerHTML = opcoes('dia', DIAS.map((d) => [d.id, d.rot, !atende(d.sem)]));
  $('#o-hora').innerHTML = opcoes('hora', hs); $('#o-vez').innerHTML = opcoes('vez', [['sim', 'Sim'], ['nao', 'Não']]);
  if (foco) document.querySelector(`#ficha input[name="${foco[0]}"][value="${foco[1]}"]`)?.focus({ preventScroll: true });
  const nome = $('#f-nome').value.trim();
  $('#balao').textContent = `Oi${nome ? `, sou ${nome}` : ''}! Quero marcar:\n${s.nome}\n${p ? `Com ${p.curto}` : 'Com quem estiver livre'}\n${dia ? dia.msg : 'Dia a combinar'}${estado.hora ? `, às ${estado.hora}` : ''}\n${estado.vez === 'sim' ? 'É a minha primeira vez' : 'Já sou cliente'}`;
  if (!parado) $('#balao').animate([{ transform: 'scale(.95) translateY(5px)' }, { transform: 'scale(1.025)', offset: .55 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
  $('#total').textContent = `${reais(s.preco)}, ${s.min} minutos`; $('#resposta').hidden = true; $('#aviso').textContent = '';
}
const desce = () => $('#marcar').scrollIntoView();
$('#ficha').addEventListener('change', (e) => { if (!e.target.name) return; estado[e.target.name] = e.target.value; monta(); });
$('#f-nome').addEventListener('input', monta);
$$('[data-servico]').forEach((b) => b.addEventListener('click', () => { estado.servico = b.dataset.servico; monta(); desce(); }));
$$('[data-quem]').forEach((b) => b.addEventListener('click', () => { const s = SERVICOS.find((x) => x.id === estado.servico); estado.quem = b.dataset.quem; if (!s.quem.includes(estado.quem)) estado.servico = SERVICOS.find((x) => x.quem.includes(estado.quem)).id; monta(); desce(); }));
$('#ficha').addEventListener('submit', (e) => {
  e.preventDefault(); const falta = !estado.dia ? ['o dia', '#o-dia input:not(:disabled)'] : !estado.hora ? ['a hora', '#o-hora input:not(:disabled)'] : !$('#f-nome').value.trim() ? ['o seu nome', '#f-nome'] : null;
  if (falta) { $('#aviso').textContent = `Falta ${falta[0]}.`; const el = $(falta[1]); el.focus({ preventScroll: true }); el.closest('fieldset, .campo').scrollIntoView({ block: 'center' }); return; }
  $('#resposta').textContent = 'Oi! Vou olhar a agenda e já confirmo. Tem alguma alergia ou usa remédio na pele?'; $('#resposta').hidden = false;
  $('#aviso').textContent = 'Isto é um exemplo. No seu site, o botão abre o WhatsApp da clínica com essa mensagem pronta.';
});
$('#rota').addEventListener('click', () => { $('#aviso-rota').textContent = 'Isto é um exemplo. No seu site, o botão abre o mapa no celular da cliente.'; });

/* ---------- topo, menu, entradas ---------- */
const topoSite = $('#topo'), bMenu = $('.abre-menu'), menu = (a) => { topoSite.classList.toggle('menu', a); bMenu.setAttribute('aria-expanded', a); bMenu.setAttribute('aria-label', a ? 'Fechar o menu' : 'Abrir o menu'); };
bMenu.addEventListener('click', () => menu(!topoSite.classList.contains('menu'))); $('#menu').addEventListener('click', () => menu(false)); addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });
new IntersectionObserver(([e]) => topoSite.classList.toggle('cheio', !e.isIntersecting), { rootMargin: '-69px 0px 0px' }).observe(matchMedia('(max-width: 760px)').matches ? $('.abre picture') : $('#abre'));
{ const ob = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('veio'); ob.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('main h2, .toque li, .lista li, .franco p, dl div').forEach((x) => { x.classList.add('entra'); if (x.matches('li, dl div')) x.style.setProperty('--d', `${[...x.parentNode.children].indexOf(x) * 75}ms`); }); $$('#pessoas li').forEach((x, i) => x.style.setProperty('--d', `${i * 130}ms`)); $$('.entra').forEach((x) => ob.observe(x)); }
monta();
gotas($('#abre'), $('#gotas'), $('#fundo'), parado, scrollY < 80);
gotas($('#rodape'), $('#gotas-fim'), null, parado);
