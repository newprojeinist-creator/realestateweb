// Stylised gold-particle Istanbul skyline for the hero. Plain WebGL, no library.
// It is an artistic impression of the city, not a depiction of any project.
export function startHero3D(canvas, opts = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const small = opts.small;
  const Q = small ? 0.45 : 1; // density
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const B = [], W = [], D = []; // buildings, water, dust: x,y,z, fx,fy,fz, kind, r
  const push = (arr, x, y, z, k) => { const r = rnd(); const a = rnd() * 6.283, b = rnd() * 40 + 20; arr.push(x, y, z, x + Math.cos(a) * b, y + rnd() * 40 - 5, z + Math.sin(a) * b * .6, k, r); };
  const n = v => Math.max(4, Math.round(v * Q));
  // shapes
  const box = (cx, cz, w, d, h, y0 = 0, N = 400) => { for (let i = 0; i < n(N); i++) { const f = rnd(); let x, z; const y = y0 + rnd() * h; if (f < .25) { x = cx - w / 2; z = cz + (rnd() - .5) * d; } else if (f < .5) { x = cx + w / 2; z = cz + (rnd() - .5) * d; } else if (f < .75) { z = cz + d / 2; x = cx + (rnd() - .5) * w; } else { z = cz - d / 2; x = cx + (rnd() - .5) * w; } push(B, x, Math.round(y * 1.4) / 1.4, z, 0); } for (let i = 0; i < n(N * .12); i++) push(B, cx + (rnd() - .5) * w, y0 + h, cz + (rnd() - .5) * d, 0); };
  const dome = (cx, cy, cz, r, N, sx = 1) => { for (let i = 0; i < n(N); i++) { const u = rnd(), v = rnd(); const th = u * 6.283, ph = Math.acos(1 - v); push(B, cx + Math.sin(ph) * Math.cos(th) * r * sx, cy + Math.cos(ph) * r * .92, cz + Math.sin(ph) * Math.sin(th) * r, 0); } for (let i = 0; i < n(r * 18); i++) { const th = rnd() * 6.283; push(B, cx + Math.cos(th) * r * sx, cy, cz + Math.sin(th) * r, 0); } };
  const cyl = (cx, cz, r, h, y0, N) => { for (let i = 0; i < n(N); i++) { const th = rnd() * 6.283; push(B, cx + Math.cos(th) * r, y0 + rnd() * h, cz + Math.sin(th) * r, 0); } };
  const cone = (cx, cz, r, h, y0, N) => { for (let i = 0; i < n(N); i++) { const t = Math.sqrt(rnd()), th = rnd() * 6.283; push(B, cx + Math.cos(th) * r * t, y0 + h * (1 - t), cz + Math.sin(th) * r * t, 0); } };
  const minaret = (cx, cz, h, y0 = 0) => { cyl(cx, cz, .42, h, y0, 90); cyl(cx, cz, .75, .25, y0 + h * .62, 26); cyl(cx, cz, .7, .25, y0 + h * .82, 22); cone(cx, cz, .5, 3.2, y0 + h, 40); };
  // modern towers (left) and city blocks
  [[-52, -30, 4, 4, 30], [-46, -26, 3.5, 3.5, 36], [-40, -32, 4.5, 4, 26], [-58, -24, 3.2, 3.2, 20], [-35, -24, 3, 3, 18], [44, -40, 3.5, 3.5, 24], [50, -36, 3, 3, 30]].forEach(([x, z, w, d, h]) => box(x, z, w, d, h, 0, h * 26));
  for (let i = 0; i < 26; i++) { const x = -70 + rnd() * 140, z = -34 - rnd() * 14; if (Math.abs(x) < 30) continue; box(x, z, 2 + rnd() * 3, 2 + rnd() * 3, 3 + rnd() * 7, 0, 60); }
  // Galata-like tower on a hill
  for (let i = 0; i < n(500); i++) { const x = -30 + rnd() * 16, z = -14 - rnd() * 6; push(B, x, Math.max(0, 3 - Math.abs(x + 22) * .35) * rnd(), z, 0); }
  cyl(-22, -16, 1.7, 11, 2.5, 520); cyl(-22, -16, 2.05, .3, 12.4, 60); cone(-22, -16, 2.1, 5, 13, 260);
  // great mosque (centre): base, main dome, semi domes, minarets
  box(-2, -20, 16, 13, 5.5, 0, 600); dome(-2, 5.5, -20, 6.2, 1500); dome(-8.2, 5, -20, 4, 520, .8); dome(4.2, 5, -20, 4, 520, .8);
  [[-11, -27], [7, -27], [-11, -13], [7, -13]].forEach(([x, z]) => minaret(x, z, 17));
  // second mosque (right) with six minarets
  box(20, -24, 14, 12, 5, 0, 520); dome(20, 5, -24, 5.4, 1200); [[15.5, -20], [24.5, -20], [15.5, -28], [24.5, -28]].forEach(([x, z]) => dome(x, 5, z, 2.3, 220));
  [[11, -32], [29, -32], [11, -16], [29, -16], [8, -24], [32, -24]].forEach(([x, z]) => minaret(x, z, 18.5));
  // suspension bridge far right
  const bz = -52; cyl(46, bz, .5, 18, 0, 160); cyl(66, bz, .5, 18, 0, 160);
  for (let i = 0; i < n(900); i++) { const x = 34 + rnd() * 46; const t = (x - 56) / 10; const y = x < 46 || x > 66 ? 4 + (18 - 4) * Math.max(0, 1 - Math.abs(x < 46 ? (x - 46) / 12 : (x - 66) / 12)) : 4 + 14 * (t * t * .9 + .1) * 1; push(B, x, rnd() < .5 ? y : 4, bz, 0); }
  // hills behind
  for (let i = 0; i < n(2600); i++) { const x = -90 + rnd() * 180, z = -60 - rnd() * 18; const hh = 4 + Math.sin(x * .06) * 3 + Math.sin(x * .17 + 1) * 1.5; push(B, x, rnd() * hh * .9, z, 0); }
  // water and dust
  const wx = small ? 1.6 : 1.05;
  for (let x = -90; x <= 90; x += wx) for (let z = -48; z <= 26; z += wx * .9) W.push(x + (rnd() - .5) * .6, 0, z + (rnd() - .5) * .6, 0, 0, 0, 2, rnd());
  for (let i = 0; i < n(1200); i++) D.push(-80 + rnd() * 160, rnd() * 30, -60 + rnd() * 80, 0, 0, 0, 1, rnd());
  const all = new Float32Array(B.length + W.length + D.length); all.set(B, 0); all.set(W, B.length); all.set(D, B.length + W.length);
  const nB = B.length / 8, nW = W.length / 8, nD = D.length / 8;

  const vs = `attribute vec3 aPos;attribute vec3 aFrom;attribute vec2 aK;uniform mat4 uPV;uniform float uT,uIntro,uScroll,uDpr,uRefl;varying float vA;varying vec3 vCol;
void main(){vec3 p=aPos;float k=aK.x,r=aK.y;
if(k>1.5){float w=sin(p.x*.16+uT*1.1)*.32+sin(p.z*.27-uT*.9+p.x*.05)*.22;p.y+=w;
 vA=(.15+.85*smoothstep(-48.,20.,p.z))*.55*(.45+.55*sin(uT*2.3+r*50.))*uIntro;vCol=mix(vec3(.5,.37,.15),vec3(1.,.86,.52),r*r);}
else if(k>.5){p.y=mod(p.y+uT*.5,30.);p.x+=sin(uT*.3+r*10.)*2.;vA=.5*r*uIntro;vCol=vec3(1.,.9,.62);}
else{float e=clamp(uIntro*1.5-r*.5,0.,1.);e=e*e*(3.-2.*e);p=mix(aFrom,p,e);p+=(aFrom-aPos)*uScroll*.45*r;
 vA=(.6+.4*sin(uT*1.6+r*70.))*(.35+.65*e);vCol=mix(vec3(.78,.55,.18),vec3(1.,.9,.62),clamp(p.y/22.,0.,1.)*.6+r*.4);
 if(uRefl>.5){p.y=-p.y*.85;p.x+=sin(p.y*1.3+uT*2.)*.35;vA*=.22;}}
vec4 c=uPV*vec4(p,1.);gl_Position=c;gl_PointSize=clamp((k>.5&&k<1.5?3.2:(k>1.5?2.6:2.9))*uDpr*(88./c.w),1.2,14.);}`;
  const fs = `precision mediump float;varying float vA;varying vec3 vCol;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,d)*vA;a=min(a*1.9,1.);gl_FragColor=vec4(vCol*a,a);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, all, gl.STATIC_DRAW);
  const at = (name, size, off) => { const l = gl.getAttribLocation(pr, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 32, off * 4); };
  at('aPos', 3, 0); at('aFrom', 3, 3); at('aK', 2, 6);
  const U = {}; ['uPV', 'uT', 'uIntro', 'uScroll', 'uDpr', 'uRefl'].forEach(u => U[u] = gl.getUniformLocation(pr, u));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);

  const persp = (f, a, nr, fr) => { const t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, 2 * fr * nr / (nr - fr), 0]; };
  const look = (e, c) => { let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; let l = Math.hypot(...z); z = z.map(v => v / l); let x = [z[2], 0, -z[0]]; l = Math.hypot(...x); x = x.map(v => v / l); const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]; return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1]; };
  const mul = (a, b) => { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };

  const dpr = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.6);
  let W0 = 0, H0 = 0;
  const resize = () => { const r = canvas.getBoundingClientRect(); W0 = r.width; H0 = r.height; canvas.width = Math.round(W0 * dpr); canvas.height = Math.round(H0 * dpr); gl.viewport(0, 0, canvas.width, canvas.height); };
  resize(); addEventListener('resize', resize);
  const m = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!small) addEventListener('pointermove', e => { m.tx = e.clientX / innerWidth * 2 - 1; m.ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  let visible = true, t0 = performance.now(), intro = 0, raf = 0, scroll = 0;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(frame); });
  function frame(now) {
    raf = 0; if (!visible || document.hidden) return;
    const t = (now - t0) / 1000; intro = Math.min(1, t / 3.2);
    m.x += (m.tx - m.x) * .04; m.y += (m.ty - m.y) * .04;
    scroll = Math.min(1, Math.max(0, scrollY / (H0 || innerHeight)));
    const a = W0 / Math.max(1, H0), far = a < 1 ? 1.75 : 1;
    const eye = [Math.sin(t * .07) * 6 + m.x * 7, 5.5 + m.y * -2.5 + scroll * 10, (46 + Math.cos(t * .05) * 3) * far - scroll * 14];
    const pv = mul(persp(.82, a, .5, 400), look(eye, [m.x * 2, 13 + scroll * 4, -20]));
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(U.uPV, false, pv); gl.uniform1f(U.uT, t); gl.uniform1f(U.uIntro, 1 - Math.pow(1 - intro, 3)); gl.uniform1f(U.uScroll, scroll); gl.uniform1f(U.uDpr, dpr);
    gl.uniform1f(U.uRefl, 1); gl.drawArrays(gl.POINTS, 0, nB);
    gl.uniform1f(U.uRefl, 0); gl.drawArrays(gl.POINTS, 0, nB + nW + nD);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return { points: nB + nW + nD };
}
