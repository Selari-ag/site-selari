// Noite compartilhada pelas páginas de venda (home e nichos): seções que acendem, rastro do vagalume que desce e forma o S no fim,
// vagalume do celular e botão flutuante do WhatsApp. Precisa de #noite, #rastro-svg, #voo, #s-lugar, .hero .acoes e .final na página.
(function () {
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Céu: a noite clareia até um amanhecer no fim da página (precisa do <div class="ceu" id="ceu"> logo no começo do conteúdo)
  var ceu = document.getElementById('ceu');
  if (ceu) {
    var ceuPedido = false;
    var clareia = function () {
      ceuPedido = false;
      var tot = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var t = Math.min(1, Math.max(0, window.scrollY / tot));
      document.documentElement.style.setProperty('--ceu', (Math.pow(t, 1.6) * .9).toFixed(3));
    };
    window.addEventListener('scroll', function () { if (!ceuPedido) { ceuPedido = true; requestAnimationFrame(clareia); } }, { passive: true });
    window.addEventListener('resize', clareia);
    clareia();
  }

  // No celular quem acende o horário é o vagalume; no computador, a seção ao entrar na tela
  var voo = document.getElementById('voo');
  function vooAtivo() { return !reduz && getComputedStyle(voo).display !== 'none'; }

  // Seções acendem ao entrar na tela (o conteúdo já é visível; só o horário acende)
  var secoes = document.querySelectorAll('main section');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && !vooAtivo()) e.target.classList.add('lit'); });
    }, { rootMargin: '0px 0px -35% 0px' });
    secoes.forEach(function (s) { io.observe(s); });
  } else {
    secoes.forEach(function (s) { s.classList.add('lit'); });
  }

  // Rastro do vagalume (computador): desce pela lateral com o vagalume na ponta.
  // Perto do fim faz uma curva longa até a ponta de baixo do S e, ao chegar lá, sobe desenhando o S do logo.
  var main = document.getElementById('noite');
  var svg = document.getElementById('rastro-svg');
  var lugar = document.getElementById('s-lugar');
  var NS = 'http://www.w3.org/2000/svg';
  var K = 1.5; // escala do S em relação ao logo (400x400)
  var cabX = 0, cabY = 0, cabAng = 180, introRodando = false;
  var Lmostra = null, Lpedido = false; // onde o vagalume está desenhado na lateral/curva (segue a rolagem com suavidade)
  var mA, mB, cab, lenA = 0, lenB = 0, caudaY = 0, sProg = 0, sAlvo = 0, sAnim = false;
  function el(n, at) { var e = document.createElementNS(NS, n); for (var k in at) e.setAttribute(k, at[k]); return e; }
  function desenha() {
    var h = main.offsetHeight, w = 64;
    if (!h || getComputedStyle(svg.parentNode).display === 'none') { lenA = 0; return; }
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    var sr = svg.getBoundingClientRect(), lr = lugar.getBoundingClientRect();
    // origem do S: centrado no espaço reservado, com a base do S perto da base do espaço
    var ox = lr.left - sr.left + lr.width / 2 - 179 * K;
    var oy = lr.top - sr.top + lr.height - 354 * K - 6;
    function P(x, y) { return (ox + x * K).toFixed(1) + ' ' + (oy + y * K).toFixed(1); }
    var cx = 126 * K + ox, cy = 328 * K + oy; // ponta de baixo do S, onde o rastro entra
    caudaY = cy;
    // lateral até 340px acima da ponta do S
    var fimLat = cy - 340;
    function lx(y) { return 32 + 20 * Math.sin(y / 260); }
    var d = 'M 32 40', y0 = 40;
    for (var y = 40; y <= fimLat; y += 20) { d += ' L ' + lx(y).toFixed(1) + ' ' + y; y0 = y; }
    var dLat = d; // só a lateral, para saber onde a curva começa
    // curva longa e aberta: sai descendo na direção da lateral e chega na ponta do S já na direção em que o S continua
    var x0 = lx(y0), inc = (20 / 260) * Math.cos(y0 / 260);
    var dir = [42 / 49.4, 26 / 49.4];
    d += ' C ' + (x0 + inc * 220).toFixed(1) + ' ' + (y0 + 220).toFixed(1) + ' ' +
         (cx - dir[0] * 300).toFixed(1) + ' ' + (cy - dir[1] * 300).toFixed(1) + ' ' + cx.toFixed(1) + ' ' + cy.toFixed(1);
    // o S do logo percorrido de baixo para cima
    var dS = 'M ' + P(126, 328) + ' C ' + P(168, 354) + ' ' + P(252, 346) + ' ' + P(252, 302) +
             ' C ' + P(252, 248) + ' ' + P(136, 274) + ' ' + P(122, 232) + ' C ' + P(106, 184) + ' ' + P(166, 162) + ' ' + P(220, 180);
    // o rastro só aparece abaixo do topo da página (o hero): ao abrir, o vagalume não pisca na lateral antes do fundo carregar
    var hero = main.querySelector('.hero');
    var heroFim = hero ? hero.offsetTop + hero.offsetHeight : 300;
    svg.parentNode.style.clipPath = 'inset(' + Math.round(heroFim) + 'px -3000px -400px -3000px)';
    Lmostra = null;
    svg.innerHTML = '';
    var defs = el('defs', {});
    var k1 = el('mask', { id: 'rastro-mascara', maskUnits: 'userSpaceOnUse', x: -200, y: -200, width: 4000, height: h + 400 });
    mA = el('path', { d: d, fill: 'none', stroke: '#fff', 'stroke-width': 16 });
    k1.appendChild(mA);
    var k2 = el('mask', { id: 's-mascara', maskUnits: 'userSpaceOnUse', x: -200, y: -200, width: 4000, height: h + 400 });
    mB = el('path', { d: dS, fill: 'none', stroke: '#fff', 'stroke-width': 24 });
    k2.appendChild(mB);
    defs.appendChild(k1); defs.appendChild(k2); svg.appendChild(defs);
    // Bolinhas uma a uma: na lateral são pequenas; na curva crescem aos poucos até chegar no tamanho das do S,
    // e o espaço entre elas acompanha. Nenhuma fica em cima da emenda entre a curva e o S (era onde aparecia cortada).
    var lenTudo = mA.getTotalLength();
    var medidor = el('path', { d: dLat }); defs.appendChild(medidor);
    var lenLat = medidor.getTotalLength(); defs.removeChild(medidor);
    var base = el('g', { fill: '#1E2540' }), acesa = el('g', { fill: '#FFE45C', mask: 'url(#rastro-mascara)' });
    // posições das bolinhas; as da curva são esticadas um pouco para a última cair a meio passo da emenda,
    // e a primeira do S fica a meio passo do outro lado: o espaço na emenda é igual ao do resto (antes ficava um buraco)
    var posicoes = [], pos = 11;
    while (pos < lenTudo - 13) { posicoes.push(pos); pos += 22 + 5 * suave((pos - lenLat) / Math.max(1, lenTudo - lenLat)); }
    var ultima = posicoes[posicoes.length - 1], alvoFim = lenTudo - 13.5;
    if (ultima > lenLat) posicoes = posicoes.map(function (v) { return v <= lenLat ? v : lenLat + (v - lenLat) * (alvoFim - lenLat) / (ultima - lenLat); });
    posicoes.forEach(function (pos) {
      var t = suave((pos - lenLat) / Math.max(1, lenTudo - lenLat));
      var raio = 3 + 2.5 * t, pt = mA.getPointAtLength(pos);
      if (pos <= lenLat) base.appendChild(el('circle', { cx: pt.x.toFixed(1), cy: pt.y.toFixed(1), r: (raio - .5).toFixed(2) })); // furos apagados só na lateral: a curva até o S aparece só quando o vagalume passa
      acesa.appendChild(el('circle', { cx: pt.x.toFixed(1), cy: pt.y.toFixed(1), r: raio.toFixed(2) }));
    });
    svg.appendChild(base); svg.appendChild(acesa);
    var noS = el('g', { fill: '#FFE45C', mask: 'url(#s-mascara)' }), lenS = mB.getTotalLength();
    for (var q = 13.5; q < lenS; q += 27) { var ps = mB.getPointAtLength(q); noS.appendChild(el('circle', { cx: ps.x.toFixed(1), cy: ps.y.toFixed(1), r: 5.5 })); }
    svg.appendChild(noS);
    cab = el('g', {});
    cab.appendChild(el('use', { href: '#vagalume-voo', x: -28, y: -28, width: 56, height: 56 }));
    cab.style.opacity = introRodando ? 0 : 1;
    svg.appendChild(cab);
    lenA = mA.getTotalLength(); lenB = mB.getTotalLength();
    mA.setAttribute('stroke-dasharray', lenA + ' ' + lenA);
    mB.setAttribute('stroke-dasharray', lenB + ' ' + lenB);
    atualiza();
  }
  function angulo(pth, L, len) {
    var a = pth.getPointAtLength(Math.max(0, L - 3)), b = pth.getPointAtLength(Math.min(len, L + 3));
    return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90;
  }
  function mistura(a, b, t) { return a + ((((b - a) % 360) + 540) % 360 - 180) * t; }
  function suave(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function atualiza() {
    if (!lenA) return;
    var r = main.getBoundingClientRect();
    var ancora = window.innerHeight * 0.6 - r.top; // ponto da página que está a 60% da altura da tela
    // na lateral e na curva o vagalume acompanha a rolagem pela altura
    var L = lenA;
    if (ancora < caudaY) {
      var lo = 0, hi = lenA;
      for (var i = 0; i < 22; i++) { var m = (lo + hi) / 2; if (mA.getPointAtLength(m).y < ancora) lo = m; else hi = m; }
      L = Math.max(lenA * 0.004, lo);
    }
    // enquanto o S está desenhado (ou se desfazendo), a curva fica inteira: o vagalume desce o S de volta antes de subir a curva
    if (sProg > 0) L = lenA;
    // o vagalume anda até o ponto da rolagem em vez de pular (subindo rápido ele volta pela curva, não teleporta para a lateral)
    if (Lmostra === null) Lmostra = L;
    else { Lmostra += (L - Lmostra) * 0.2; if (Math.abs(L - Lmostra) < 0.5) Lmostra = L; }
    if (Lmostra !== L && !Lpedido) { Lpedido = true; requestAnimationFrame(function () { Lpedido = false; atualiza(); }); }
    L = Lmostra;
    mA.setAttribute('stroke-dashoffset', lenA - L);
    // o S anda sozinho (cerca de 1,4s) quando o vagalume chega na ponta dele, e desfaz se a pessoa subir
    sAlvo = ancora >= caudaY && L >= lenA - 1 ? 1 : 0;
    if (sProg !== sAlvo && !sAnim) { sAnim = true; requestAnimationFrame(anima); }
    mB.setAttribute('stroke-dashoffset', lenB * (1 - suave(sProg)));
    var x, y, a, esc = 1;
    if (sProg > 0) {
      var e = suave(sProg), LB = lenB * e, pt = mB.getPointAtLength(LB);
      var fim = suave((sProg - 0.86) / 0.14);
      a = mistura(angulo(mB, LB, lenB), 55, fim);         // termina na pose do logo
      x = pt.x + 12 * K * fim; y = pt.y - 32 * K * fim;   // e no lugar do vagalume do logo
      esc = 1 + 0.45 * e;
    } else {
      var p = mA.getPointAtLength(L);
      x = p.x; y = p.y; a = angulo(mA, L, lenA);
    }
    cab.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + a.toFixed(1) + ') scale(' + esc.toFixed(3) + ')');
    cab.style.setProperty('--bate', sProg >= 1 ? '.9s' : '.14s');
    cabX = x; cabY = y; cabAng = a;
  }
  function anima() {
    var passo = 1 / 84;
    if (reduz) sProg = sAlvo;
    else sProg = sAlvo > sProg ? Math.min(sAlvo, sProg + passo) : Math.max(sAlvo, sProg - passo * 1.6);
    atualiza();
    if (sProg !== sAlvo) requestAnimationFrame(anima); else sAnim = false;
  }
  var pedido = false;
  window.addEventListener('scroll', function () {
    if (pedido) return; pedido = true;
    requestAnimationFrame(function () { pedido = false; atualiza(); });
  }, { passive: true });
  window.addEventListener('resize', desenha);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(desenha); else desenha();
  window.addEventListener('load', desenha);

  // Vagalume do celular: segue um ponto a 60% da tela, pousa ao lado do título de cada seção e deixa pontinhos que se apagam
  var horas = [].slice.call(document.querySelectorAll('main section')).map(function (s) { return s.querySelector('h1, h2'); }).filter(Boolean);
  var vx = null, vy = 0, ang = 180, ultimo = { x: 0, y: 0 }, voando = false;
  function pousos() {
    var mr = main.getBoundingClientRect();
    return horas.map(function (h) {
      var r = h.getBoundingClientRect();
      return { x: Math.max(12, r.left - mr.left - 16), y: r.top - mr.top + 18, s: h.closest('section') };
    });
  }
  function solta(x, y) {
    var b = document.createElement('span');
    b.className = 'brilho';
    b.style.left = x + 'px'; b.style.top = y + 'px';
    b.addEventListener('animationend', function () { b.remove(); });
    main.appendChild(b);
  }
  function passo() {
    if (!vooAtivo()) { voando = false; return; }
    var mr = main.getBoundingClientRect();
    var a = window.innerHeight * 0.6 - mr.top;
    var ps = pousos(), ult = ps[ps.length - 1];
    var faixa = ps[0].x;
    var t = { x: faixa + 4 * Math.sin(a / 70), y: a };
    if (a <= ps[0].y || window.scrollY < 40) t = ps[0];
    else if (a >= ult.y) t = ult;
    ps.forEach(function (p) {
      if (Math.abs(a - p.y) < 64) t = p;
      if (a > p.y + 64) p.s.classList.add('lit');
    });
    if (vx === null) { vx = t.x; vy = t.y; }
    var dx = (t.x - vx) * 0.12, dy = (t.y - vy) * 0.12;
    vx += dx; vy += dy;
    var vel = Math.sqrt(dx * dx + dy * dy);
    var pousado = t.s && Math.abs(t.x - vx) < 8 && Math.abs(t.y - vy) < 8;
    var quer = pousado ? 45 : (vel > 0.4 ? Math.atan2(dy, dx) * 180 / Math.PI + 90 : ang);
    ang += (((quer - ang) % 360 + 540) % 360 - 180) * (pousado ? 0.1 : 0.14);
    voo.style.transform = 'translate(' + vx.toFixed(1) + 'px,' + vy.toFixed(1) + 'px) rotate(' + ang.toFixed(1) + 'deg)';
    voo.style.setProperty('--bate', pousado ? '.9s' : '.14s');
    ps.forEach(function (p) {
      if (Math.abs(vx - p.x) < 6 && Math.abs(vy - p.y) < 6) p.s.classList.add('lit');
    });
    if (Math.abs(vx - ultimo.x) + Math.abs(vy - ultimo.y) > 28) { solta(vx, vy); ultimo = { x: vx, y: vy }; }
    if (vel > 0.05 || Math.abs((((quer - ang) % 360) + 540) % 360 - 180) > 1) requestAnimationFrame(passo); else voando = false;
  }
  function acorda() { if (!voando && vooAtivo()) { voando = true; requestAnimationFrame(passo); } }
  window.addEventListener('scroll', acorda, { passive: true });
  window.addEventListener('resize', acorda);
  window.addEventListener('load', acorda);
  acorda();

  // Botão flutuante de WhatsApp (celular): aparece quando o botão do topo sai da tela e some no final
  var flut = document.getElementById('zap-flutuante');
  var topoVisivel = true, finalVisivel = false;
  function atualizaFlut() { flut.classList.toggle('mostra', !topoVisivel && !finalVisivel); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { topoVisivel = es[0].isIntersecting; atualizaFlut(); }).observe(document.querySelector('.hero .acoes'));
    new IntersectionObserver(function (es) { finalVisivel = es[0].isIntersecting; atualizaFlut(); }).observe(document.querySelector('.final'));
  }
})();
