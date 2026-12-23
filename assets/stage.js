/* Bona stage: one real room, several real photos of it, and a level line that turns one into the next.
   Plain WebGL, one quad, draws only while something moves. Falls back to a plain <img>. */
(function () {
  'use strict';
  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision highp float;varying vec2 v;',
    'uniform sampler2D A,B;uniform vec2 R,M;uniform vec4 I,G;uniform vec3 S;uniform float P,L,D,F,V,X,Z,Q;',
    'float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}',
    'void main(){',
    ' vec2 px=v*R;vec2 uv=(px-I.xy)/I.zw;',
    // the level line: where a horizontal laser lands on two walls that meet at a corner
    ' float dx=uv.x-G.x;float yl=G.y+(dx<0.?-dx*G.z:dx*G.w);float s=max(.10,S.x+(dx<0.?-dx*S.y:dx*S.z));',
    ' float h=(uv.y-yl)/s;float d=abs(h);',
    // parallax: what is closer (bigger s, further from the line) moves more
    ' vec2 q=uv+M*(.2+min(s,1.2)*.5+min(d,1.4)*.35);q=(q-.5)/Z+.5;q=clamp(q,.001,.999);',
    ' vec3 a=texture2D(A,q).rgb,b=texture2D(B,q).rgb;',
    ' float fr=P*X;float m=P<=0.?0.:P>=1.?1.:smoothstep(fr+.012,fr-.012,d);',
    ' float lit=P>=1.?1.:mix(.62,1.,clamp((fr-d)/.45,0.,1.));',
    ' vec3 c=mix(a,b*lit,m);',
    ' float dp=(d-fr)*s*I.w/Q;float reach=1.-smoothstep(D-.12,D,abs(dx));',
    ' float core=exp(-dp*dp/3.2);float halo=exp(-abs(dp)/46.);float wide=exp(-abs(dp)/170.);',
    ' vec3 gold=vec3(.96,.70,.27),hi=vec3(1.,.92,.70);',
    ' float inI=step(0.,uv.x)*step(uv.x,1.);',
    ' float f=F>0.?smoothstep(I.x,I.x+F,px.x):1.;f*=f;',
    ' vec3 room=c*f*V*inI;',
    ' float lf=F>0.?smoothstep(I.x-F*.9,I.x+F*.9,px.x):1.;',
    ' room+=L*reach*lf*(core*hi+halo*gold*(.10+lum(room)*.55)+wide*gold*lum(room)*.22);',
    ' if(F>0.)room*=mix(.42,1.,smoothstep(0.,.17,v.y));',
    ' gl_FragColor=vec4(room,1.);}'
  ].join('\n');
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ease = { io: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, out: function (t) { return 1 - Math.pow(1 - t, 3); }, lin: function (t) { return t; } };

  function Stage(el, o) {
    var self = this;
    this.el = el; this.o = o; this.scenes = o.scenes; this.tex = {}; this.wait = {}; this.ratio = o.ratio || 1.1125;
    this.u = { P: 1, L: 0, D: 0, V: 1, mx: 0, my: 0 }; this.tw = []; this.seen = true; this.cur = null; this.tok = 0;
    var cv = this.cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
    var gl = null;
    try { gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
    this.gl = gl; this.ok = !!gl;
    if (gl && !this.setup()) { this.ok = false; }
    if (this.ok) {
      el.appendChild(cv); el.classList.add('has-gl');
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); self.ok = false; el.classList.remove('has-gl'); cv.remove(); self.fallback(self.cur); });
      if (window.ResizeObserver) new ResizeObserver(function () { self.size(); }).observe(el);
      if (window.IntersectionObserver) new IntersectionObserver(function (r) { self.seen = r[0].isIntersecting; if (self.seen) self.kick(); }).observe(el);
      this.size();
    }
  }
  Stage.prototype.setup = function () {
    var gl = this.gl, sh = function (t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(x)); return null; } return x; };
    var a = sh(gl.VERTEX_SHADER, VS), b = sh(gl.FRAGMENT_SHADER, FS); if (!a || !b) return false;
    var p = gl.createProgram(); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var at = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    var l = this.loc = {}; ['A', 'B', 'R', 'M', 'I', 'G', 'S', 'P', 'L', 'D', 'F', 'V', 'X', 'Z', 'Q'].forEach(function (n) { l[n] = gl.getUniformLocation(p, n); });
    gl.uniform1i(l.A, 0); gl.uniform1i(l.B, 1); return true;
  };
  Stage.prototype.size = function () {
    var r = this.el.getBoundingClientRect(), q = this.q = Math.min(window.devicePixelRatio || 1, 1.75), w = Math.round(r.width * q), h = Math.round(r.height * q);
    if (!w || !h) return;
    if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
    var side = this.o.side && r.width >= 1000, iw, ih, x;
    if (side) { iw = Math.max(h * this.ratio, w * .62); ih = iw / this.ratio; x = w - iw; this.fade = iw * .34; }
    else { iw = Math.max(w, h * this.ratio); ih = iw / this.ratio; x = (w - iw) * (this.o.fx == null ? .5 : this.o.fx); this.fade = 0; }
    this.rect = [x, (h - ih) * (this.o.fy == null ? .5 : this.o.fy), iw, ih];
    this.gl.viewport(0, 0, w, h); this.kick();
  };
  Stage.prototype.load = function (k) {
    var self = this, gl = this.gl; if (this.wait[k]) return this.wait[k];
    return (this.wait[k] = new Promise(function (res, rej) {
      var im = new Image(); im.decoding = 'async';
      im.onload = function () {
        var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); });
        self.tex[k] = t; res(t);
      };
      im.onerror = function () { delete self.wait[k]; rej(new Error('photo ' + k)); };
      /* blob first: inside a sandboxed frame (preview) a plain <img> would taint the texture */
      fetch(self.url(k)).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { im.src = URL.createObjectURL(b); }).catch(function () { im.crossOrigin = 'anonymous'; im.src = self.url(k); });
    }));
  };
  Stage.prototype.url = function (k) {
    var s = this.scenes[k], need = this.rect ? this.rect[2] : 900;
    return s.src + (s.one ? '' : '-' + (need > 1050 ? (s.big || 1600) : 900)) + '.webp';
  };
  Stage.prototype.fallback = function (k) { var im = this.el.querySelector('img'); if (im && k) { im.src = this.url(k); im.removeAttribute('srcset'); } };
  Stage.prototype.tween = function (k, to, ms, e, delay) {
    var self = this; this.tw = this.tw.filter(function (t) { return t.k !== k; });
    return new Promise(function (res) { self.tw.push({ k: k, a: null, b: to, ms: ms, e: ease[e || 'io'], t0: performance.now() + (delay || 0), res: res }); self.kick(); });
  };
  Stage.prototype.kick = function () { var self = this; if (!this.raf && this.ok) this.raf = requestAnimationFrame(function (t) { self.raf = 0; self.frame(t); }); };
  Stage.prototype.frame = function () {
    var now = performance.now(), u = this.u, done = [];
    this.tw = this.tw.filter(function (t) {
      if (now < t.t0) return true; if (t.a === null) t.a = u[t.k];
      var p = Math.min(1, (now - t.t0) / t.ms); u[t.k] = t.a + (t.b - t.a) * t.e(p); if (p >= 1) { done.push(t.res); return false; } return true;
    });
    var tx = this.tx || 0, ty = this.ty || 0; u.mx += (tx - u.mx) * .07; u.my += (ty - u.my) * .07;
    this.draw(); done.forEach(function (r) { r(); });
    if (this.tw.length || Math.abs(tx - u.mx) + Math.abs(ty - u.my) > .0004) { if (this.seen || this.tw.length) this.kick(); }
  };
  Stage.prototype.draw = function () {
    var gl = this.gl, l = this.loc, u = this.u; if (!this.a || !this.rect) return;
    var g = this.geo, r = this.rect;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.b || this.a);
    gl.uniform2f(l.R, this.cv.width, this.cv.height); gl.uniform4f(l.I, r[0], r[1], r[2], r[3]); gl.uniform2f(l.M, u.mx * -.011, u.my * -.008);
    gl.uniform4f(l.G, g[0], g[1], g[2], g[3]); gl.uniform3f(l.S, g[4], g[5], g[6]); gl.uniform1f(l.X, g[7]);
    gl.uniform1f(l.P, u.P); gl.uniform1f(l.L, u.L); gl.uniform1f(l.D, u.D); gl.uniform1f(l.V, u.V); gl.uniform1f(l.F, this.fade); gl.uniform1f(l.Z, 1.045); gl.uniform1f(l.Q, this.q);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  /* set: no motion. go: the line sweeps and the next photo is there. */
  Stage.prototype.set = function (k) {
    var self = this, tok = ++this.tok; this.cur = k; if (!this.ok) { this.fallback(k); return Promise.resolve(); }
    return this.load(k).then(function (t) { if (tok !== self.tok) return; self.tw = []; self.a = self.b = t; self.geo = self.scenes[k].geo; self.u.P = 1; self.u.L = 0; self.kick(); });
  };
  Stage.prototype.go = function (k, o) {
    var self = this, tok; o = o || {}; if (k === this.cur && !o.force) return Promise.resolve(true);
    if (!this.ok || RM.matches || !this.a) return this.set(k);
    tok = ++this.tok; this.cur = k;
    return this.load(k).then(function (t) {
      if (tok !== self.tok) return false;
      if (self.u.P > .5 && self.b) self.a = self.b;
      self.b = t; self.geo = self.scenes[k].geo; self.u.P = 0;
      self.tween('L', o.line == null ? 1 : o.line, 220, 'out'); if (self.u.D < 1) self.tween('D', 1.25, 700, 'out');
      return self.tween('P', 1, o.ms || 1500, o.ease || 'io').then(function () { if (tok !== self.tok) return false; if (!o.hold) self.tween('L', 0, 500, 'out'); return true; });
    });
  };
  /* the laser switches on: the line grows from the corner to both walls */
  Stage.prototype.laser = function (ms) { this.u.P = 0; this.u.D = 0; this.tween('L', 1, 260, 'out'); return this.tween('D', 1.25, ms || 1000, 'io'); };
  Stage.prototype.point = function (x, y) { if (RM.matches) return; this.tx = x; this.ty = y; this.kick(); };
  window.BonaStage = Stage;
})();
