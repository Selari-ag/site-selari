/* A máscara que descola na abertura e as gotas (que também escorrem no nome grande do rodapé). A cena (fundo lilás, foto e título) é desenhada num quadro; cada gota mostra esse quadro
   torto, como uma lente. Elas escorrem sozinhas, juntam quando se tocam e nascem onde a pessoa passa a mão. */
const N = 26;
const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
const FS = `precision highp float;
uniform vec2 r; uniform vec4 g[${N}]; uniform sampler2D cena;
uniform vec4 m; /* a máscara: dobra, ponta solta, raio do rolo, densidade da tela */
float sorte(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(sorte(i), sorte(i + vec2(1., 0.)), f.x), mix(sorte(i + vec2(0., 1.)), sorte(i + vec2(1.)), f.x), f.y); }
float relevo(vec2 p){ return ruido(p / 150.) * .6 + ruido(p / 52.) * .28 + ruido(p / 17.) * .12; }
/* o lado de fora: alginato molhado, com ondinhas e brilho */
vec3 frente(vec2 p, float lado){
  float a = relevo(p), dx = relevo(p + vec2(3., 0.)) - a, dy = relevo(p + vec2(0., 3.)) - a;
  vec3 n = normalize(vec3(-dx * 9. + lado, -dy * 9., 1.));
  vec3 c = vec3(.735, .665, .915) * (.80 + .24 * n.z + (a - .5) * .12);
  return c + pow(max(dot(n, normalize(vec3(-.32, -.42, .85))), 0.), 60.) * .42;
}
/* o avesso: a gaze */
vec3 avesso(vec2 p, float luz){
  vec2 q = p / 5.5; float fio = max(pow(abs(sin(q.x + ruido(p / 40.) * 2.)), 5.), pow(abs(sin(q.y + ruido(p / 46.) * 2.)), 5.));
  float a = relevo(p * 1.2 + 80.);
  return mix(vec3(.80, .745, .94), vec3(.965, .95, .985), .35 + .5 * fio) * (.9 + .16 * a) * luz;
}
vec4 folha(vec2 p, vec4 baixo){
  float k = m.w; vec2 n = normalize(vec2(.92, .39)); float s = dot(p, n), w = dot(p, vec2(-n.y, n.x));
  float R = m.z, c = m.x + (ruido(vec2(w / k / 260., 3.)) - .5) * 26. * k, ponta = m.y + (ruido(vec2(w / k / 34., 9.)) - .5) * 26. * k + (ruido(vec2(w / k / 9., 1.)) - .5) * 7. * k;
  float t = (s - c) / R;
  if (t > 1.) { float so = .5 * exp(-(s - c - R) / (R * .75)); return vec4(baixo.rgb * (1. - so) + vec3(.09, .06, .17) * so, baixo.a + (1. - baixo.a) * so); }
  if (t > 0.) {
    float an = asin(t), u = c + R * (3.14159 - an);
    if (u < ponta) return vec4(avesso(vec2(u, w) / k, .66 + .40 * sqrt(1. - t * t) + .16 * pow(max(0., cos(an - .55)), 24.)), 1.);
    return vec4(frente(vec2(c + R * an, w) / k, -t * .7) * (.55 + .45 * (1. - t)), 1.);
  }
  float u = 2. * c + 3.14159 * R - s;
  if (u < ponta) return vec4(avesso(vec2(u, w) / k, 1.05 - .09 * exp(t * 1.2)), 1.);
  float so = .42 * exp(-(u - ponta) / (R * .5));
  return vec4(frente(p / k, 0.) * (1. - so), 1.);
}
vec4 gota(){
  vec2 p = vec2(gl_FragCoord.x, r.y - gl_FragCoord.y);
  float f = 0., rr = 0.; vec2 d = vec2(0.);
  for (int i = 0; i < ${N}; i++) {
    vec4 q = g[i]; if (q.z < .5) continue;
    vec2 v = p - q.xy; float cauda = v.y < 0. ? q.w : 1.; v.y /= cauda;
    float k = q.z * q.z / (dot(v, v) + 1.); if (k < .012) continue;
    float k3 = k * k; f += k3; rr += k3 * q.z; d += k3 * 4. * vec2(v.x, v.y / cauda) / (dot(v, v) + 1.);
  }
  rr /= max(f, 1e-4); float ap = clamp(3.2 / max(rr, 8.), .05, .3); float d1 = smoothstep(1. - ap, 1. + ap, f);
  float sombra = smoothstep(.45, 1., f) * (1. - d1) * .16;
  if (f < .4) return vec4(0.);
  float alt = sqrt(clamp(1. - 1. / max(f, 1.), 0., 1.));
  vec2 dir = d / (length(d) + 1e-5);
  float borda = 1. - alt;
  vec3 n = normalize(vec3(dir * borda * 1.5, alt + .12));
  vec2 uv = (p - n.xy * min(rr, r.y / 12.) * (.45 + 1.15 * borda)) / r;
  vec3 c = texture2D(cena, clamp(uv, 0.002, .998)).rgb;
  c = mix(c, c * vec3(1.03, 1.02, 1.05) + .035, .8);
  c *= 1. - .34 * pow(borda, 3.) * (0.6 - .4 * n.y);
  c += .30 * pow(borda, 2.) * smoothstep(.1, .9, n.y);
  vec3 l = normalize(vec3(-.45, -.62, .64));
  float e = pow(max(dot(n, l), 0.), 46.); c += e * .95;
  vec3 l2 = normalize(vec3(.5, .55, .62)); c += pow(max(dot(n, l2), 0.), 22.) * .22;
  return vec4(c * d1, d1) + vec4(vec3(.12, .08, .2) * sombra, sombra);
}
void main(){ vec4 o = gota(); if (m.z > 0.) o = folha(vec2(gl_FragCoord.x, r.y - gl_FragCoord.y), o); gl_FragColor = o; }`;
export async function gotas(palco, tela, foto, parado, mascara) {
  const livre = () => palco.classList.add('livre');
  const gl = tela.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }); if (!gl) { livre(); return tela.remove(); }
  const s = (t, x) => { const h = gl.createShader(t); gl.shaderSource(h, x); gl.compileShader(h); return h; };
  const pr = gl.createProgram(); gl.attachShader(pr, s(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, s(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { livre(); return tela.remove(); }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, 'r'), uG = gl.getUniformLocation(pr, 'g'), uM = gl.getUniformLocation(pr, 'm'), dados = new Float32Array(N * 4), quadro = document.createElement('canvas'), x = quadro.getContext('2d');
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  await Promise.all([foto?.decode().catch(() => {}), document.fonts.load('100px "Hedvig Letters Serif"').catch(() => {})]);
  let W = 0, H = 0, D = 1;
  const pinta = () => {
    const b = palco.getBoundingClientRect(); W = b.width; H = b.height; D = Math.min(devicePixelRatio || 1, W < 800 ? 2 : 1.5);
    tela.width = quadro.width = Math.round(W * D); tela.height = quadro.height = Math.round(H * D); gl.viewport(0, 0, tela.width, tela.height); x.setTransform(D, 0, 0, D, 0, 0);
    x.fillStyle = getComputedStyle(palco).backgroundColor; x.fillRect(0, 0, W, H);
    if (foto) { const f = foto.getBoundingClientRect(), e = Math.max(f.width / foto.naturalWidth, f.height / foto.naturalHeight), w = foto.naturalWidth * e, h = foto.naturalHeight * e;
    x.save(); x.beginPath(); x.rect(f.left - b.left, f.top - b.top, f.width, f.height); x.clip(); x.drawImage(foto, f.left - b.left + (f.width - w) / 2, f.top - b.top + (f.height - h) * .55, w, h); x.restore(); }
    for (const l of palco.querySelectorAll('[data-lente]')) { const c = getComputedStyle(l), q = l.getBoundingClientRect(), t = parseFloat(c.fontSize); x.font = `${t}px "Hedvig Letters Serif"`; x.letterSpacing = c.letterSpacing; x.fillStyle = c.color; const m = x.measureText('Hg'), alto = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent; x.fillText(l.textContent, q.left - b.left, q.top - b.top + (q.height - alto) / 2 + m.fontBoundingBoxAscent); }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, quadro);
  };
  pinta(); new ResizeObserver(() => { const b = palco.getBoundingClientRect(); if (Math.abs(b.width - W) > 1 || Math.abs(b.height - H) > 1) { pinta(); if (parado) desenha(); } }).observe(palco);

  /* g: x, y, raio, esticada, velocidade, vida (gotinhas do rastro secam) */
  const G = [], esc = () => Math.min(1.15, Math.max(.62, Math.min(W, H * 1.5) / 1150));
  const nasce = (px, py, raio, vel = 0, seca = false) => { if (G.length >= N) { const i = G.findIndex((q) => q.seca); G.splice(i < 0 ? 0 : i, 1); } const q = { x: px, y: py, r: seca ? raio : 0, R: raio, v: vel, seca, u: Math.random() * 9, ult: py }; G.push(q); return q; };
  const desenha = () => { dados.fill(0); G.forEach((q, i) => { if (i < N) dados.set([q.x * D, q.y * D, q.r * D, 1 + Math.min(1.1, q.v / 330)], i * 4); }); gl.uniform2f(uR, tela.width, tela.height); gl.uniform4fv(uG, dados); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const cel = W < 760, E = esc();
  /* gotas que já estão pousadas quando a página abre */
  [[.09, .24, 20], [.44, .33, 46], [.31, .80, 15], [.57, .17, 28], [.93, .36, 34], [.66, .87, 24], [.47, .72, 13], [.86, .10, 12]].forEach(([a, b, c]) => nasce(a * W, b * H, c * E, 0));
  if (parado) { livre(); G.forEach((q) => { q.r = q.R; }); return desenha(); }
  let visto = false, ant = 0, prox = 4200, relogio = 0, comecou = false, puxa = null;
  /* três gotas grandes descem, uma delas por cima do título */
  const descida = (px, raio, espera) => setTimeout(() => { if (visto) nasce(px, -raio * E, raio * E, 90); }, espera);
  const chuva = () => { descida(W * (cel ? .3 : .16), 54, 100); descida(W * (cel ? .72 : .74), 62, 600); descida(W * (cel ? .52 : .35), 40, 1500); descida(W * .9, 48, 2300); };
  /* a máscara: começa cobrindo tudo e é puxada do canto de baixo até sair pelo outro lado. Se a página demorou, não cobre de novo */
  const fimS = () => W * .921 + H * .39, dobra = (t) => { const q = Math.min(1, t / 2400), a = q < .1 ? .035 * (1 - Math.cos(q / .1 * Math.PI / 2)) : .035 + .965 * Math.pow((q - .1) / .9, 1.45), R = (cel ? 46 : 74) * (.55 + .45 * Math.min(1, q * 4)); return q >= 1 ? null : [fimS() + 6 - a * (fimS() + R + 40), fimS() + 20, R]; };
  if (mascara && performance.now() < 3400) puxa = 0; else { mascara = false; livre(); }
  const pele = () => { const d = puxa === null ? null : dobra(puxa); gl.uniform4f(uM, d ? d[0] * D : 0, d ? d[1] * D : 0, d ? d[2] * D : 0, D); if (puxa !== null && !d) { puxa = null; tela.style.zIndex = ''; chuva(); } };
  new IntersectionObserver(([e]) => { const a = e.isIntersecting; if (a && !visto) { visto = true; ant = performance.now(); if (!comecou) { comecou = true; if (puxa === null) chuva(); else { tela.style.zIndex = 4; pele(); desenha(); livre(); } } requestAnimationFrame(passo); } visto = a; }).observe(palco);
  let ux = 0, uy = 0;
  palco.addEventListener('pointermove', (e) => { const b = palco.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top; if (Math.hypot(px - ux, py - uy) > 95) { ux = px; uy = py; if (!e.target.closest('a')) nasce(px, py, (12 + Math.random() * 20) * E, 0); } }, { passive: true });
  palco.addEventListener('pointerdown', (e) => { if (e.target.closest('a')) return; const b = palco.getBoundingClientRect(); nasce(e.clientX - b.left, e.clientY - b.top, 44 * E, 40); }, { passive: true });
    function passo(t) {
    if (!visto) return; const dt = Math.min(.034, Math.max(0, t - ant) / 1000); ant = t; if (puxa !== null) { puxa += dt * 1000; pele(); } else relogio += dt * 1000;
    if (relogio > prox) { prox = relogio + 1300 + Math.random() * 1300; nasce(W * (.06 + Math.random() * .88), -40, (26 + Math.random() * 30) * E, 70); }
    for (let i = G.length - 1; i >= 0; i--) {
      const q = G[i];
      if (q.seca) { q.r -= dt * 2.1 * E; if (q.r < 2) G.splice(i, 1); continue; }
      q.r += (q.R - q.r) * Math.min(1, dt * 5);
      /* pesada escorre, leve fica; a velocidade oscila, como água no vidro */
      const pesa = Math.max(0, q.R / E - 29), alvo = pesa ? (50 + pesa * 5.5) * (.55 + .45 * Math.sin(relogio / 640 + q.u * 3)) + 12 : 0; q.v += (alvo - q.v) * Math.min(1, dt * 2.2); q.y += q.v * dt; q.x += Math.sin(q.y / 74 + q.u) * q.v * dt * .1;
      if (q.v > 20 && q.y - q.ult > 58 * E) { q.ult = q.y; nasce(q.x + (Math.random() - .5) * 7, q.y - q.r * 1.9, (5 + Math.random() * 5) * E, 0, true); q.R *= .986; }
      if (q.y > H + q.R * 3) { G.splice(G.indexOf(q), 1); continue; }
      for (const o of G) if (o !== q && !o.seca && q.R >= o.R && q.v > 8 && Math.hypot(o.x - q.x, o.y - q.y) < q.r * .85) { q.R = Math.min(74 * E, Math.sqrt(q.R * q.R + o.R * o.R * .55)); o.some = true; }
    }
    for (let i = G.length - 1; i >= 0; i--) if (G[i].some) G.splice(i, 1);
    desenha(); requestAnimationFrame(passo);
  }
}
