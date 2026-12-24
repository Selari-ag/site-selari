/* TRÊS CADEIRAS · a tela é uma cabeça. Cada fio é uma fita desenhada na placa de vídeo;
   um mapa pequeno (celas) guarda a altura do cabelo em cada ponto, e a máquina só mexe nesse mapa. */
export const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SEG = 7, CAMPOS = 7;           // x, y, ângulo, comprimento, largura, tom, sorte
const VS = `attribute vec2 v; attribute vec2 raiz; attribute vec4 f; attribute float s;
uniform vec2 tela, cela; uniform float T, solto; uniform vec4 maq; uniform sampler2D mapa; varying vec4 cor;
void main(){
  float h = solto > .5 ? 1. : texture2D(mapa, raiz / tela).r;
  float t = v.x, a = f.x, L = f.y * h;
  float vento = sin(T * 1.1 + raiz.x * .006 + raiz.y * .004 + s * 2.) * .10 + sin(T * 2.3 + raiz.x * .013) * .04;
  float curva = (s - .5) * .34 + sin(raiz.x * .011 + raiz.y * .015) * .30 + vento * h;
  float ang = a + curva * t; vec2 d = vec2(cos(ang), sin(ang));
  vec2 p = raiz + vec2(cos(a + curva * t * .5), sin(a + curva * t * .5)) * L * t;
  if (solto < .5) { vec2 q = p - maq.xy; float r = length(q); p += q / (r + 1.) * maq.z * smoothstep(maq.w * 2.1, maq.w * .5, r) * t * min(h * 3., 1.); }
  float ponta = 1. - pow(t * h, 3.) * .85;
  p += vec2(-d.y, d.x) * v.y * f.z * ponta;
  float onda = sin(dot(p, vec2(-d.y, d.x)) * .012 + dot(raiz, vec2(.004, .007)) + (s - .5) * .9);
  float brilho = pow(max(0., onda), 5.) * smoothstep(.05, .45, t) * smoothstep(1.05, .7, t);
  vec3 base = mix(vec3(.030, .024, .024), vec3(.115, .085, .074), f.w);
  vec3 c = base * mix(.5, 1.2, smoothstep(0., .7, t * h + (1. - h) * .6)) + mix(vec3(.42, .36, .33), vec3(.62, .60, .62), s) * brilho * (.25 + f.w * .75) * smoothstep(.25, .8, h);
  cor = vec4(c, solto > .5 ? 1. : smoothstep(0., .02, h));
  gl_Position = vec4(p / tela * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`;
const FS = `precision mediump float; varying vec4 cor; void main(){ gl_FragColor = vec4(cor.rgb * cor.a, cor.a); }`;

/* o escuro da raiz, por baixo dos fios, mais forte quanto maior o cabelo */
const VB = `attribute vec2 v; varying vec2 q; void main(){ q = vec2(v.x, v.y + .5); gl_Position = vec4(q * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
const FB = `precision mediump float; varying vec2 q; uniform sampler2D mapa; uniform vec2 tam; void main(){ float h = 0., m = 1.; for (int i = 0; i < 5; i++) for (int j = 0; j < 5; j++) { float x = texture2D(mapa, q + (vec2(i, j) - 2.) * 5. / tam).r; h += x / 25.; m = min(m, x); } h = mix(h, m, .55); float a = (1. - exp(-h * 9.)) * smoothstep(.0, .035, h); gl_FragColor = vec4(vec3(.040, .031, .030) * a, a); }`;
const monta = (gl, vs, fs) => { const pr = gl.createProgram(); for (const [t, c] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, c); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); } ['v', 'raiz', 'f', 's'].forEach((n, i) => gl.bindAttribLocation(pr, i, n)); gl.linkProgram(pr); return pr; };

export class Cabelo {
  constructor(caixa, { campo, comp, inicial = 1, raio = .42, escala = .8 }) {
    Object.assign(this, { caixa, campo, comp, inicial, k: raio, escala });
    this.cv = caixa.querySelector('canvas'); this.img = caixa.querySelector('.maquina');
    const gl = this.gl = this.cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) { this.cv.remove(); this.img.remove(); this.morto = true; return; }
    this.ex = gl.getExtension('ANGLE_instanced_arrays');
    const pr = this.pr = monta(gl, VS, FS); this.prB = monta(gl, VB, FB); this.uTam = gl.getUniformLocation(this.prB, 'tam'); gl.useProgram(pr);
    this.u = {}; for (const n of ['tela', 'T', 'solto', 'maq', 'mapa']) this.u[n] = gl.getUniformLocation(pr, n);
    const fita = []; for (let i = 0; i <= SEG; i++) fita.push(i / SEG, -.5, i / SEG, .5);
    this.bFita = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bFita); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(fita), gl.STATIC_DRAW);
    this.bFios = gl.createBuffer(); this.bCai = gl.createBuffer(); this.tex = gl.createTexture();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.cai = []; this.m = { x: -400, y: 200, vx: 0, vy: 0, g: 0, on: 0 }; this.alvo = null; this.fila = [];
    this.mede(); new ResizeObserver(() => this.mede()).observe(caixa);
    this.vis = false; new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !this.vis) { this.vis = true; this.t0 = performance.now(); requestAnimationFrame((t) => this.passo(t)); } this.vis = v; }).observe(caixa);
  }
  mede(forca) {
    const w = this.caixa.clientWidth, h = this.caixa.clientHeight; if (!w || (!forca && w === this.W && Math.abs(h - this.H) < 90)) return;
    const gl = this.gl, dpr = Math.min(devicePixelRatio || 1, this.teto || 2), antes = this.cel && { c: this.cel, a: this.alt, nx: this.nx, ny: this.ny };
    this.W = w; this.H = h; this.cv.width = w * dpr; this.cv.height = h * dpr; gl.viewport(0, 0, w * dpr, h * dpr);
    this.mw = this.escala * Math.max(96, Math.min(168, w * .24)); this.mh = this.mw * this.img.naturalHeight / this.img.naturalWidth || this.mw * 2.8; this.caixa.style.setProperty('--mw', this.mw + 'px');
    this.R = this.mw * this.k;
    const passo = w < 700 ? 5.1 : 5.9, fios = [], L = this.comp * (w < 700 ? .74 : 1);
    for (let y = -L * .7; y < h + 30; y += passo) for (let x = -50; x < w + 50; x += passo) {
      const px = x + (Math.random() - .5) * passo * 1.7, py = y + (Math.random() - .5) * passo * 1.7, c = this.campo(px, py, w, h);
      const mecha = Math.sin(px * .021 + py * .008) * Math.sin(py * .017 - px * .011);
      fios.push([px, py, c.a + mecha * .22 + (Math.random() - .5) * .13, L * (.72 + Math.random() * .42), 1.1 + Math.random() * 1.25, Math.min(1, Math.max(0, .4 + mecha * .55 + (Math.random() - .5) * .5)), Math.random(), c.o]);
    }
    fios.sort((a, b) => b[7] - a[7]);
    this.n = fios.length; const d = new Float32Array(this.n * CAMPOS); fios.forEach((f, i) => { for (let j = 0; j < CAMPOS; j++) d[i * CAMPOS + j] = f[j]; });
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bFios); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    this.cs = 7; this.nx = Math.ceil(w / this.cs); this.ny = Math.ceil(h / this.cs); const N = this.nx * this.ny;
    this.cel = new Float32Array(N).fill(this.inicial); this.alt = new Float32Array(N).fill(this.inicial); this.px8 = new Uint8Array(N);
    if (antes) for (let j = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++) { const k = Math.min(antes.ny - 1, j * antes.ny / this.ny | 0) * antes.nx + Math.min(antes.nx - 1, i * antes.nx / this.nx | 0); this.cel[j * this.nx + i] = antes.c[k]; this.alt[j * this.nx + i] = antes.a[k]; }
    this.sobe();
  }
  sobe() {
    const gl = this.gl; for (let i = 0; i < this.cel.length; i++) this.px8[i] = this.cel[i] * 255;
    gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, this.nx, this.ny, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, this.px8);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }
  /* corta tudo entre dois pontos, deixando a altura h; o que sai vira mecha caindo */
  corta(x0, y0, x1, y1, h) {
    const { cs, nx, ny, R } = this, dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1;
    const i0 = Math.max(0, (Math.min(x0, x1) - R) / cs | 0), i1 = Math.min(nx - 1, (Math.max(x0, x1) + R) / cs | 0), j0 = Math.max(0, (Math.min(y0, y1) - R) / cs | 0), j1 = Math.min(ny - 1, (Math.max(y0, y1) + R) / cs | 0);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + .5) * cs, y = (j + .5) * cs, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / q)), ex = x - x0 - dx * t, ey = (y - y0 - dy * t) * 1.5;
      if (ex * ex + ey * ey > R * R) continue;
      const k = j * nx + i, c = this.cel[k]; if (c <= h + .004) continue;
      this.alt[k] = this.cel[k] = h;
      if (c - h > .12 && this.cai.length < 1300 && Math.random() < .5) { const f = this.campo(x, y, this.W, this.H).a, n = 1 + Math.random() * 3 | 0; for (let z = 0; z < n; z++) this.cai.push({ x: x + Math.random() * 9, y: y + Math.random() * 9, a: f + Math.random() * .7 - .35, l: this.comp * (c - h) * (.45 + Math.random() * .55), w: 1.6 + Math.random() * 1.4, t: Math.random() * .8, s: Math.random(), vx: this.m.vx * .12 + (Math.random() - .5) * 90, vy: this.m.vy * .1 - 40 - Math.random() * 90, r: (Math.random() - .5) * 5 }); }
    }
  }
  vai(x, y) { this.alvo = { x, y }; }
  roteiro(pts, h = 0, vel = 1500) { this.fila = pts.map(([x, y, c = 1]) => ({ x, y, c })); this.fh = h; this.fv = vel; return new Promise((ok) => { this.fim = ok; }); }
  passo(agora) {
    if (!this.vis) return; const dt = Math.min(.034, (agora - this.t0) / 1000); this.t0 = agora; /* aparelho lento: baixa a nitidez em vez de travar */
    if (!this.pronto) { this.q = (this.q || 0) + 1; if (this.q > 12) this.soma = (this.soma || 0) + dt; if (this.q === 52) { if (this.soma / 40 > .025 && (this.teto || 2) > 1) { this.teto = (this.teto || 2) > 1.5 ? 1.4 : 1; this.q = 0; this.soma = 0; this.mede(true); } else this.pronto = true; } }
    const m = this.m, ox = m.x, oy = m.y; let h = 0, corta = true;
    if (this.fila.length) {
      let falta = this.fv * dt; h = this.fh;
      while (falta > 0 && this.fila.length) { const p = this.fila[0], d = Math.hypot(p.x - m.x, p.y - m.y); const ax = m.x, ay = m.y; if (d <= falta) { m.x = p.x; m.y = p.y; falta -= d; this.fila.shift(); } else { m.x += (p.x - m.x) / d * falta; m.y += (p.y - m.y) / d * falta; falta = 0; } if (p.c) this.corta(ax, ay, m.x, m.y, h); }
      corta = false; if (!this.fila.length && this.fim) { const f = this.fim; this.fim = null; f(); }
    } else if (this.alvo) { const e = 1 - Math.exp(-dt * 22); m.x += (this.alvo.x - m.x) * e; m.y += (this.alvo.y - m.y) * e; } else corta = false;
    m.vx = m.vx * .7 + (m.x - ox) / Math.max(dt, .008) * .3; m.vy = m.vy * .7 + (m.y - oy) / Math.max(dt, .008) * .3;
    if (corta) this.corta(ox, oy, m.x, m.y, 0);
    m.g += (Math.max(-.6, Math.min(.6, m.vx / 1500)) - m.g) * Math.min(1, dt * 9);
    let mexe = false; const e = 1 - Math.exp(-dt * 7); for (let i = 0; i < this.cel.length; i++) { const d = this.alt[i] - this.cel[i]; if (d > .002) { this.cel[i] += d * e; mexe = true; } }
    this.sobe();
    const j = Math.hypot(m.vx, m.vy) > 30 ? 1.1 : .35, jx = (Math.random() - .5) * j, jy = (Math.random() - .5) * j;
    this.img.style.transform = `translate(${m.x - this.mw * .47 + jx}px, ${m.y - this.mw * .1 + jy}px) rotate(${m.g}rad)`; this.img.style.transformOrigin = '47% 6%';
    const vivos = []; for (const p of this.cai) { p.vy += 1500 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.r * dt; if (p.y < this.H + 90) vivos.push(p); } this.cai = vivos;
    this.desenha(agora / 1000); requestAnimationFrame((t) => this.passo(t));
  }
  liga(b, inst) {
    const gl = this.gl, x = this.ex; gl.bindBuffer(gl.ARRAY_BUFFER, this.bFita); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); x.vertexAttribDivisorANGLE(0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, b); [[1, 2, 0], [2, 4, 2], [3, 1, 6]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, CAMPOS * 4, o * 4); x.vertexAttribDivisorANGLE(l, 1); });
    x.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, inst);
  }
  desenha(T) {
    const gl = this.gl, u = this.u; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.prB); gl.uniform2f(this.uTam, this.W, this.H); gl.bindBuffer(gl.ARRAY_BUFFER, this.bFita); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); this.ex.vertexAttribDivisorANGLE(0, 0); for (const l of [1, 2, 3]) gl.disableVertexAttribArray(l); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2);
    gl.useProgram(this.pr); this.cv.style.background = 'none'; gl.uniform2f(u.tela, this.W, this.H); gl.uniform1f(u.T, parado ? 0 : T % 1000); gl.uniform1i(u.mapa, 0);
    gl.uniform4f(u.maq, this.m.x, this.m.y, this.mw * .34, this.R); gl.uniform1f(u.solto, 0); this.liga(this.bFios, this.n);
    if (this.cai.length) { const d = new Float32Array(this.cai.length * CAMPOS); this.cai.forEach((p, i) => d.set([p.x, p.y, p.a, p.l, p.w, p.t, p.s], i * CAMPOS)); gl.bindBuffer(gl.ARRAY_BUFFER, this.bCai); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.uniform1f(u.solto, 1); this.liga(this.bCai, this.cai.length); }
  }
}
