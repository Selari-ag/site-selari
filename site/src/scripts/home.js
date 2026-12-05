(function () {
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Ramos do topo. A palavra da esquerda troca rápido e sozinha.
  // O cartão da direita conta a história de um ramo por vez: alguém pesquisa, o vagalume acha o site da cliente
  // (endereço próprio e atalhos para as páginas, o que só site tem) e chega uma mensagem citando o site.
  // As abas embaixo deixam a pessoa escolher o ramo. Nomes, endereços e mensagens são de exemplo.

  var palavra = document.getElementById('nicho-palavra');
  var termo = document.getElementById('busca-termo');
  var titulo = document.getElementById('busca-titulo');
  var abas = document.getElementById('abas');
  var rs = document.getElementById('rs');
  var i = -1, giro = null, ic = 0, escolhido = false;
  nichos.forEach(function (n, k) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = n.aba;
    b.setAttribute('aria-selected', k === 0 ? 'true' : 'false');
    b.addEventListener('click', function () { clearInterval(giro); giro = null; escolhido = true; mostra(k); roda(k); document.dispatchEvent(new CustomEvent('selari:nicho', { detail: nichos[k] })); });
    abas.appendChild(b);
  });
  function mostra(k) {
    i = k;
    var n = nichos[k];
    palavra.classList.add('sai');
    setTimeout(function () {
      palavra.textContent = n.p; if (termo) termo.textContent = n.q; if (titulo) titulo.textContent = n.rival;
      palavra.classList.remove('sai');
    }, reduz ? 0 : 180);
  }

  rs.innerHTML = '<div class="rs-barra"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><span><span class="rs-q"></span><i class="rs-cursor"></i></span></div>' +
    '<div class="rs-lista">' +
      '<div class="rs-res rs-dela"><div class="rs-fonte"><i class="rs-ini"></i><div><b class="rs-marca"></b><small class="rs-url"></small></div></div><div class="rs-titulo rs-tit"></div><div class="rs-texto rs-txt"></div><div class="rs-atalhos"></div></div>' +
      '<div class="rs-res outro rs-ig"><div class="rs-fonte"><i>@</i><div><b>Instagram</b><small></small></div></div><div class="rs-titulo"></div></div>' +
      '<div class="rs-res outro rs-lt"><div class="rs-fonte"><i>L</i><div><b>Linktree</b><small></small></div></div><div class="rs-titulo"></div></div>' +
    '</div>' +
    '<svg class="rs-voo" viewBox="-70 -34 140 140" aria-hidden="true"><use href="#vagalume-claro"/></svg>' +
    '<div class="rs-msg"><header><i></i><div><b class="rs-de"></b><small>online</small></div><span>WhatsApp · agora</span></header><p><span class="rs-m"></span> <small>19:02 ✓✓</small></p></div>';
  function q(sel) { return rs.querySelector(sel); }
  var rsQ = q('.rs-q'), rsLista = q('.rs-lista'), rsDela = q('.rs-dela'), rsVoo = q('.rs-voo'), rsMsg = q('.rs-msg');
  var outros = [q('.rs-ig'), q('.rs-lt')];
  var passos = [], voando = null;
  function depois(ms, fn) { passos.push(setTimeout(fn, ms)); }
  function limpa() {
    passos.forEach(clearTimeout); passos = []; voando = null;
    [].forEach.call(rs.querySelectorAll('.rs-rastro'), function (e) { e.remove(); });
  }
  function rel(el) { var r = el.getBoundingClientRect(), t = rs.getBoundingClientRect(); return { x: r.left - t.left, y: r.top - t.top, w: r.width, h: r.height }; }
  function poe(x, y, ang) { rsVoo.style.transform = 'translate(' + (x - 26).toFixed(1) + 'px,' + (y - 26).toFixed(1) + 'px) rotate(' + ang.toFixed(0) + 'deg)'; }
  function voa(de, para, dur, fim) {
    var t0 = null, ult = -1, eu = {}; voando = eu;
    rsVoo.style.opacity = 1; rsVoo.style.setProperty('--bate', '.14s');
    function quadro(agora) {
      if (voando !== eu) return;
      if (t0 === null) t0 = agora;
      var t = Math.min(1, (agora - t0) / dur), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      var cx = (de.x + para.x) / 2 + 70, cy = (de.y + para.y) / 2 - 10;
      var x = (1 - e) * (1 - e) * de.x + 2 * (1 - e) * e * cx + e * e * para.x;
      var y = (1 - e) * (1 - e) * de.y + 2 * (1 - e) * e * cy + e * e * para.y;
      poe(x, y, 150 - 120 * e);
      var marca = Math.floor(t * 8);
      if (marca !== ult && t < .95) {
        ult = marca;
        var p = document.createElement('i'); p.className = 'rs-rastro'; p.style.left = x + 'px'; p.style.top = (y + 6) + 'px';
        p.addEventListener('animationend', function () { p.remove(); }); rs.appendChild(p);
      }
      if (t < 1) requestAnimationFrame(quadro); else { rsVoo.style.setProperty('--bate', '.9s'); if (fim) fim(); }
    }
    requestAnimationFrame(quadro);
  }
  function preenche(n) {
    rs.style.setProperty('--a', n.a);
    q('.rs-ini').textContent = n.ini;
    q('.rs-marca').textContent = n.marca;
    q('.rs-url').textContent = n.site + ' › ' + n.cam;
    q('.rs-tit').textContent = n.tit;
    q('.rs-txt').textContent = n.txt;
    q('.rs-atalhos').innerHTML = n.lk.map(function (l) { return '<div><b>' + l[0] + '</b><span>' + l[1] + '</span></div>'; }).join('');
    outros[0].querySelector('small').textContent = 'instagram.com › ' + n.ig[0];
    outros[0].querySelector('.rs-titulo').textContent = n.ig[1];
    outros[1].querySelector('small').textContent = 'linktr.ee › ' + n.lt[0];
    outros[1].querySelector('.rs-titulo').textContent = n.lt[1];
    q('.rs-de').textContent = n.de;
    q('.rs-m').textContent = n.msg;
    rs.setAttribute('aria-label', 'Exemplo: alguém pesquisa "' + n.q + '", acha o site ' + n.site + ' e manda mensagem no WhatsApp dizendo que viu no site');
  }
  function final() {
    rsLista.classList.add('mostra'); rsDela.classList.add('dela');
    outros.forEach(function (o) { o.classList.add('apagado'); });
    var d = rel(rsDela); rsVoo.style.opacity = 1; rsVoo.style.setProperty('--bate', '.9s'); poe(d.x + d.w - 26, d.y + 8, 30);
    rsMsg.classList.add('mostra');
  }
  function roda(k) {
    limpa(); ic = k;
    [].forEach.call(abas.children, function (b, j) { b.setAttribute('aria-selected', j === k ? 'true' : 'false'); });
    var n = nichos[k];
    preenche(n);
    rsLista.classList.remove('mostra'); rsDela.classList.remove('dela'); rsMsg.classList.remove('mostra');
    outros.forEach(function (o) { o.classList.remove('apagado'); });
    rsVoo.style.opacity = 0;
    if (reduz) { rsQ.textContent = n.q; final(); return; }
    rsQ.textContent = '';
    for (var c = 1; c <= n.q.length; c++) (function (c) { depois(300 + c * 50, function () { rsQ.textContent = n.q.slice(0, c); }); })(c);
    var fimDigita = 300 + n.q.length * 50;
    depois(fimDigita + 300, function () { rsLista.classList.add('mostra'); });
    depois(fimDigita + 900, function () {
      var d = rel(rsDela), b = rel(q('.rs-barra'));
      voa({ x: b.x + 34, y: b.y + b.h / 2 }, { x: d.x + d.w - 26, y: d.y + 8 }, 1200, function () {
        rsDela.classList.add('dela');
        outros.forEach(function (o) { o.classList.add('apagado'); });
        depois(700, function () { rsMsg.classList.add('mostra'); });
        depois(5200, function () { roda(escolhido ? ic : (ic + 1) % nichos.length); });
      });
    });
  }
  roda(0);
  if (!reduz) giro = setInterval(function () { mostra((i + 1) % nichos.length); }, 1800);
  window.addEventListener('resize', function () { if (rsDela.classList.contains('dela')) { var d = rel(rsDela); poe(d.x + d.w - 26, d.y + 8, 30); } });

  // Comparação: aberta no computador, recolhida no celular (encurta a página)
  if (window.matchMedia('(min-width: 861px)').matches) document.getElementById('comparar').open = true;

  // Calculadora
  var campo = document.getElementById('valor-consulta');
  var n = document.getElementById('calc-n');
  var frase = document.getElementById('calc-frase');
  var calcZap = document.getElementById('calc-zap');
  function calcula() {
    var v = parseFloat(String(campo.value).replace(',', '.'));
    if (!v || v <= 0) {
      n.textContent = '?'; frase.textContent = 'Digite o valor de um atendimento.';
      calcZap.href = zapBase + encodeURIComponent('Oi, vi o site da Selari e quero o meu. Meu Instagram é @');
      return;
    }
    var q = Math.ceil(129 / v); // mensalidade do Presença
    n.textContent = q;
    frase.textContent = q === 1 ? 'atendimento por mês paga a mensalidade do seu site.' : 'atendimentos por mês pagam a mensalidade do seu site.';
    // Botão no momento de maior vontade: repete o número da pessoa
    calcZap.href = zapBase + encodeURIComponent('Oi, vi no site da Selari que ' + q + (q === 1 ? ' atendimento por mês paga' : ' atendimentos por mês pagam') + ' a mensalidade do site. Quero o meu. Meu Instagram é @');
  }
  campo.addEventListener('input', function () { calcula(); [].forEach.call(document.querySelectorAll('.atalhos button'), function (b) { b.classList.remove('ativo'); }); });
  [].forEach.call(document.querySelectorAll('.atalhos button'), function (b) {
    b.addEventListener('click', function () {
      campo.value = b.getAttribute('data-v'); calcula();
      [].forEach.call(document.querySelectorAll('.atalhos button'), function (o) { o.classList.toggle('ativo', o === b); });
    });
  });
  calcula();
})();
