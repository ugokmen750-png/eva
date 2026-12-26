// Gezilebilir model: bina, daire maketi, içeride yürüyüş. Bütün ölçüler daire.js'ten gelir. X = x, Z = y, Y = yükseklik.
import * as THREE from 'three';
import { OrbitControls } from './three/OrbitControls.js';
import { RoundedBoxGeometry } from './three/RoundedBoxGeometry.js';
import { RoomEnvironment } from './three/RoomEnvironment.js';
import { BW, BL, KAT, KY, TY, SU, DUVAR, ODALAR, ESYA, SITE, EGIM, CATI } from './daire.js?v=87c5f2b5';

import { gercekKur } from './gercek.js?v=7674acf3';
import { FILM, FILM_GLSL, filmKur } from './film.js?v=c306351e';

const kok = document.querySelector('[data-gez]'), $ = s => kok.querySelector(s), $$ = s => [...kok.querySelectorAll(s)];
const az = matchMedia('(prefers-reduced-motion: reduce)').matches, tel = matchMedia('(pointer: coarse)').matches;
const tuval = $('.gez__tuval'), alan = $('.gez__alan'), KATIM = 2, BIZ = SITE[5];
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// AgX + az kontrast ve doygunluk: fotoğraf tonu
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', '') + '\nvec3 CustomToneMapping(vec3 color){vec3 c=pow(AgXToneMapping(color*vec3(.955,.985,1.08)),vec3(1.16));return clamp(mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.22),0.,1.);}';

function basla() {
  const r = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, tel ? 1.6 : 1.8)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  r.toneMapping = THREE.NeutralToneMapping; r.localClippingEnabled = true;
  const sahne = new THREE.Scene(), kam = new THREE.PerspectiveCamera(45, 1, .05, 700); kam.rotation.order = 'YXZ';
  const pm = new THREE.PMREMGenerator(r); sahne.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  const gunes = new THREE.DirectionalLight('#fff3df', 3.2); gunes.castShadow = true; gunes.shadow.mapSize.set(tel ? 1536 : 2048, tel ? 1536 : 2048); gunes.shadow.bias = -.0006; gunes.shadow.normalBias = .03; sahne.add(gunes, gunes.target);
  const gok = new THREE.HemisphereLight('#eef5fb', '#d9cfc0', .5); sahne.add(gok);

  /* dokular */
  const zar = (() => { let t = 7; return () => (t = (t * 16807) % 2147483647) / 2147483647; })();
  function doku(en, boy, ciz, px = 512) { const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * boy / en); ciz(c.getContext('2d'), c.width, c.height); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / en, 1 / boy); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
  const lekeler = (g, w, h, renk, n, rr, a) => { for (let i = 0; i < n; i++) { const x = zar() * w, y = zar() * h, q = rr * (.4 + zar()); for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const f = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q); f.addColorStop(0, renk + 'ff'); f.addColorStop(1, renk + '00'); g.globalAlpha = a; g.fillStyle = f; g.fillRect(x + dx - q, y + dy - q, 2 * q, 2 * q); } } g.globalAlpha = 1; };
  const derz = (g, w, h, nx, ny, renk, k = 2) => { g.fillStyle = renk; for (let i = 0; i < nx; i++) g.fillRect(i * w / nx, 0, k, h); for (let i = 0; i < ny; i++) g.fillRect(0, i * h / ny, w, k); };
  const seramik = doku(1.2, 1.2, (g, w, h) => { g.fillStyle = '#E4DDCF'; g.fillRect(0, 0, w, h); lekeler(g, w, h, '#ffffff', 14, w * .3, .25); lekeler(g, w, h, '#CFC4B0', 10, w * .25, .18); derz(g, w, h, 1, 2, '#C6BCAA'); });
  const mermer = doku(1.2, 1.2, (g, w, h) => { g.fillStyle = '#C9CCCE'; g.fillRect(0, 0, w, h); lekeler(g, w, h, '#9AA1A6', 26, w * .22, .24); lekeler(g, w, h, '#E6E8E9', 26, w * .2, .3); g.strokeStyle = '#7E868C'; for (let i = 0; i < 9; i++) { g.globalAlpha = .06; g.lineWidth = 1 + zar() * 2; g.beginPath(); let x = zar() * w, y = zar() * h; g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (zar() - .3) * w * .16; y += (zar() - .4) * h * .16; g.lineTo(x, y); } g.stroke(); } g.globalAlpha = 1; derz(g, w, h, 1, 2, '#969DA2'); });
  const ahsap = (a, b, en, boy, tahta) => doku(en, boy, (g, w, h) => { const n = tahta || 1; for (let i = 0; i < n; i++) { g.fillStyle = a; g.fillRect(0, i * h / n, w, h / n + 1); g.globalAlpha = zar() * .22; g.fillStyle = b; g.fillRect(0, i * h / n, w, h / n + 1); for (let j = 0; j < 46 / Math.sqrt(n); j++) { g.globalAlpha = .06 + zar() * .13; g.fillRect(0, (i + zar()) * h / n, w, 1 + zar() * 2); } g.globalAlpha = 1; } if (tahta) { g.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < n; i++) { g.fillRect(0, i * h / n, w, 2); g.fillRect(((i * .37) % 1) * w, i * h / n, 2, h / n); } } });
  const mese = ahsap('#C99A62', '#8E5F31', 1.2, .6), balkonZ = ahsap('#7A6A60', '#40342E', 1.5, 1, 6), kumas = doku(.12, .12, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = zar() > .5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.5)'; g.fillRect(zar() * w, zar() * h, 5, 2); } }, 128);
  const kiremit = doku(1.6, 1.6, (g, w, h) => { g.fillStyle = '#B35C42'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) { g.fillStyle = `rgba(${zar() > .5 ? '255,190,150' : '90,25,10'},${zar() * .16})`; g.fillRect(j * w / 6, i * h / 5, w / 6, h / 5); } g.fillStyle = 'rgba(80,22,8,.5)'; for (let i = 0; i < 5; i++) g.fillRect(0, i * h / 5, w, 5); g.fillStyle = 'rgba(80,22,8,.16)'; for (let j = 0; j < 6; j++) g.fillRect(j * w / 6, 0, 4, h); }, 256);
  const cim = doku(4, 4, (g, w, h) => { g.fillStyle = '#5E8140'; g.fillRect(0, 0, w, h); lekeler(g, w, h, '#3F6129', 40, 40, .4); lekeler(g, w, h, '#86A65A', 40, 30, .35); }, 256);
  const parke = doku(2, 2, (g, w, h) => { g.fillStyle = '#A9AFB4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 100; i++) { g.fillStyle = `rgba(${zar() > .5 ? '255,255,255' : '50,60,70'},${zar() * .12})`; g.fillRect((i % 10) * w / 10, Math.floor(i / 10) * h / 10, w / 10 - 1, h / 10 - 1); } }, 256);
  const golgeD = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), f = g.createLinearGradient(0, 64, 0, 0); f.addColorStop(0, 'rgba(38,30,22,.34)'); f.addColorStop(.35, 'rgba(38,30,22,.12)'); f.addColorStop(1, 'rgba(38,30,22,0)'); g.fillStyle = f; g.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); })();
  const lekeD = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.filter = 'blur(9px)'; g.fillStyle = 'rgba(28,22,16,.55)'; g.fillRect(20, 20, 88, 88); return new THREE.CanvasTexture(c); })();

  /* malzemeler */
  const S = (color, roughness = .8, ek = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...ek });
  const M = {
    duvar: S('#EFECE6', .95), cepheB: S('#E9ECEE', .9), cepheG: S('#A3ABB1', .9), cepheK: S('#4A525B', .9), panel: S('#9A5630', .7), mermer: S('#fff', .3, { map: mermer }), pvc: S('#F7F7F5', .35), kapi: S('#E9E1D0', .5), supur: S('#D9CBAF', .5),
    cam: S('#CFE2EA', .05, { transparent: true, opacity: .16, depthWrite: false }), kap: new THREE.MeshBasicMaterial({ color: '#23303B' }),
    seramik: S('#fff', .22, { map: seramik }), zmermer: S('#E4E6E8', .3, { map: mermer }), ahsapZ: S('#fff', .6, { map: balkonZ }), tavan: S('#FAF9F6', 1), isik: new THREE.MeshBasicMaterial({ color: '#FFF1D2' }),
    mese: S('#fff', .55, { map: mese }), krem: S('#E8E1D1', .45), tezgah: S('#EFEDE8', .25), beyaz: S('#FBFBFA', .18), krom: S('#C9CED2', .2, { metalness: .9 }), buz: S('#D5D9DC', .32, { metalness: .25 }), siyah: S('#1B1E22', .35), ekran: S('#0D1014', .12), kumas: S('#8FA2AE', .95, { map: kumas }), kumas2: S('#D8CDBB', .95, { map: kumas }), carsaf: S('#F4F1EB', .95, { map: kumas }), ortu: S('#4E7280', .95, { map: kumas }), hali: S('#D9D0C0', 1, { map: kumas }), yastik: S('#E07A3A', .95, { map: kumas }), yesil: S('#4F7A44', .9), saksi: S('#CFC7BA', .8), aynaM: S('#DDE6EA', .04, { metalness: 1 }), perde: S('#F1ECE2', 1, { side: THREE.DoubleSide, transparent: true, opacity: .82 }),
    korkuluk: S('#3A4046', .5, { metalness: .4 }), koyucam: S('#26323B', .08, { metalness: .35 }), cati: S('#fff', .85, { map: kiremit }), sacak: S('#5A636B', .8), camcati: S('#9FB6BF', .15, { metalness: .4 }), parke: S('#fff', .95, { map: parke }), asfalt: S('#A9A79F', 1), yol: S('#85898D', 1), mah: S('#D3CEC4', 1), mahC: S('#A8705C', 1), kaldirim: S('#D8D2C4', 1), cim: S('#fff', 1, { map: cim }), calı: S('#41662F', 1), agac: S('#4C7336', 1, { flatShading: true }), agac2: S('#5A2F3A', 1, { flatShading: true }), govde: S('#5A4636', 1), saha: S('#3F93BE', .8), sahacizgi: S('#F4F8FA', .8), kaucuk: S('#4B4A4C', 1), sari: S('#F2B320', .6), mor: S('#6C4FA3', .6), arac1: S('#E9EBEC', .3), arac2: S('#5C6A78', .3), arac3: S('#24282D', .3),
    ao: new THREE.MeshBasicMaterial({ map: golgeD, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), leke: new THREE.MeshBasicMaterial({ map: lekeD, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  };
  const pencereK = { value: 0 }; M.koyucam.onBeforeCompile = s => { s.uniforms.uK = pencereK; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;').replace('#include <project_vertex>', '#include <project_vertex>\nvD=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;uniform float uK;').replace('#include <emissivemap_fragment>', 'vec3 hc=floor(vec3(vD.x/3.3,vD.y/2.95+.02,vD.z/3.3));float hr=fract(sin(dot(hc,vec3(12.99,78.23,37.72)))*43758.5);totalEmissiveRadiance+=step(.6,hr)*uK*vec3(1.,.66,.34)*(.25+.5*fract(hr*17.));'); };
  const KESIK = ['duvar', 'cepheB', 'cepheG', 'cepheK', 'mermer', 'pvc', 'kapi', 'cam', 'krom', 'korkuluk'].reduce((o, k) => (o[k] = M[k].clone(), o), {}), kesit = new THREE.Plane(V3(0, -1, 0), 1.6);

  /* kutu birleştirici: malzeme başına tek geometri */
  class Yapi {
    constructor(don = (x, z) => [x, z], ust = 0) { this.d = {}; this.don = don; this.ust = ust; }
    k(m) { return this.d[m] || (this.d[m] = { p: [], n: [], u: [] }); }
    dort(m, a, b, c, d, n, uv) { const o = this.k(m); for (const [q, i] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]]) { o.p.push(...q); o.n.push(...n); o.u.push(...uv[i]); } }
    kutu(m, x0, y0, z0, x1, y1, z1, atla = '') { // m: ad ya da yüz → ad (l r f b t a)
      const [p, q] = this.don(x0, z0), [s, t] = this.don(x1, z1); x0 = Math.min(p, s); x1 = Math.max(p, s); z0 = Math.min(q, t); z1 = Math.max(q, t); y0 += this.ust; y1 += this.ust;
      const f = typeof m === 'function' ? m : () => m, X = [x0, x1], Z = [z0, z1];
      const yuz = (ad, a, b, c, d, n, uv) => { if (atla.includes(ad)) return; const mm = f(ad, X, Z); if (mm) this.dort(mm, a, b, c, d, n, uv); };
      yuz('l', [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], [[z0, y0], [z1, y0], [z1, y1], [z0, y1]]);
      yuz('r', [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], [[z1, y0], [z0, y0], [z0, y1], [z1, y1]]);
      yuz('f', [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], [[x1, y0], [x0, y0], [x0, y1], [x1, y1]]);
      yuz('b', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
      yuz('t', [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]);
      yuz('a', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
    }
    geo(m, g, x, y, z) { [x, z] = this.don(x, z); g = g.index ? g.toNonIndexed() : g; const o = this.k(m), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { o.p.push(p.getX(i) + x, p.getY(i) + y + this.ust, p.getZ(i) + z); o.n.push(n.getX(i), n.getY(i), n.getZ(i)); o.u.push(u.getX(i), u.getY(i)); } }
    yum(m, x0, y0, z0, x1, y1, z1, rr = .05) { const [p, q] = this.don(x0, z0), [s, t] = this.don(x1, z1), w = Math.abs(s - p), h = y1 - y0, d = Math.abs(t - q); const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2]; this.geo(m, new RoundedBoxGeometry(w, h, d, 3, Math.min(rr, w / 2.05, h / 2.05, d / 2.05)), cx, (y0 + y1) / 2, cz); }
    sil(m, x, z, y0, y1, a, b = a, n = 20) { this.geo(m, new THREE.CylinderGeometry(b, a, y1 - y0, n), x, (y0 + y1) / 2, z); }
    kure(m, x, y, z, rx, ry = rx, rz = rx, n = 1) { const g = n ? new THREE.IcosahedronGeometry(1, n) : new THREE.SphereGeometry(1, 20, 14); g.scale(rx, ry, rz); this.geo(m, g, x, y, z); }
    yap(mat = M, golge = true) { const G = new THREE.Group(); for (const [m, o] of Object.entries(this.d)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); const e = new THREE.Mesh(g, mat[m] || M[m]), saydam = e.material.transparent; e.castShadow = golge && !saydam && !['kap', 'isik'].includes(m); e.receiveShadow = !saydam; if (saydam) e.renderOrder = m === 'cam' ? 3 : 1; G.add(e); } return G; }
  }
  const icinde = (x, y, pay = 0) => ODALAR.find(o => o.r.some(q => x > q[0] - pay && x < q[2] + pay && y > q[1] - pay && y < q[3] + pay));
  const yatay = d => d[2] - d[0] > d[3] - d[1];
  const pencere = a => a[0] !== 'kapi';

  /* daire kabuğu */
  const kabuk = new Yapi(), kapB = new Yapi(), tavan = new Yapi(), sabit = new Yapi(), esya = new Yapi(), zemin = new Yapi();
  const yuzM = (dogu) => (ad, X, Z) => { if (ad === 't' || ad === 'a') return 'duvar'; const cx = (X[0] + X[1]) / 2, cz = (Z[0] + Z[1]) / 2, p = ad === 'l' ? [X[0] - .03, cz] : ad === 'r' ? [X[1] + .03, cz] : ad === 'f' ? [cx, Z[0] - .03] : [cx, Z[1] + .03], o = icinde(...p); return o ? (o.z === 'gri' ? 'mermer' : 'duvar') : dogu ? (cx > 1.5 && cx < 1.9 ? 'cepheG' : 'cepheB') : 'duvar'; };
  for (const d of DUVAR) {
    const h = yatay(d), [x0, y0, x1, y1, tur, ac] = d, a = h ? x0 : y0, b = h ? x1 : y1, f = yuzM(tur === 'd');
    const kes = new Set([a, b]); ac.forEach(([, p, e]) => { kes.add(p); kes.add(p + e); }); ODALAR.forEach(o => o.r.forEach(q => (h ? [q[0], q[2]] : [q[1], q[3]]).forEach(v => { if (v > a + .02 && v < b - .02) kes.add(v); })));
    const L = [...kes].sort((p, q) => p - q), kt = (p, q, z0, z1) => h ? kabuk.kutu(f, p, z0, y0, q, z1, y1) : kabuk.kutu(f, x0, z0, p, x1, z1, q);
    for (let i = 1; i < L.length; i++) {
      const p = L[i - 1], q = L[i]; if (q - p < .004) continue; const m = (p + q) / 2, ak = ac.find(k => m > k[1] && m < k[1] + k[2]);
      if (ak) { if (ak[3] > 0) kt(p, q, 0, ak[3]); kt(p, q, ak[4], TY + .02); } else kt(p, q, 0, TY + .02);
      if (!ak) h ? kapB.kutu('kap', p, 1.58, y0, q, 1.597, y1, 'lrfba') : kapB.kutu('kap', x0, 1.58, p, x1, 1.597, q, 'lrfba');
      for (const s of [-1, 1]) { // süpürgelik ve köşe gölgesi
        const yz = s < 0 ? (h ? y0 : x0) : (h ? y1 : x1), o = h ? icinde(m, yz + s * .06) : icinde(yz + s * .06, m); if (!o) continue;
        if ((!ak || ak[3] > .2) && o.z === 'seramik') h ? kabuk.kutu('supur', p, 0, yz, q, .08, yz + s * .012) : kabuk.kutu('supur', yz, 0, p, yz + s * .012, .08, q);
        if (!ak || ak[3] > .2) { const g = .42, n = [0, 1, 0], uv = [[0, 0], [1, 0], [1, 1], [0, 1]], k = (u, w, y) => h ? [u, y, w] : [w, y, u];
          const A = k(p, yz, .004), B = k(q, yz, .004), C = k(q, yz + s * g, .004), D = k(p, yz + s * g, .004); (h ? s > 0 : s < 0) ? zemin.dort('ao', D, C, B, A, n, [uv[3], uv[2], uv[1], uv[0]]) : zemin.dort('ao', A, B, C, D, n, uv); }
        if (o.id !== 'balkon' && o.z !== 'gri') { h ? tavan.kutu('tavan', p, TY - .07, yz, q, TY, yz + s * .07) : tavan.kutu('tavan', yz, TY - .07, p, yz + s * .07, TY, q); }
      }
    }
    for (const [t, p, e, al, us, , yon] of ac) {
      const q = p + e, m0 = (h ? y0 + y1 : x0 + x1) / 2, kb = (mt, u0, z0, u1, z1, w0, w1) => h ? kabuk.kutu(mt, u0, z0, w0, u1, z1, w1) : kabuk.kutu(mt, w0, z0, u0, w1, z1, u1);
      if (t === 'kapi') {
        const w0 = (h ? y0 : x0) - .015, w1 = (h ? y1 : x1) + .015; kb('kapi', p, 0, p + .04, us, w0, w1); kb('kapi', q - .04, 0, q, us, w0, w1); kb('kapi', p, us - .04, q, us, w0, w1);
        for (const [w2, w3] of [[w0 - .01, w0], [w1, w1 + .01]]) { kb('kapi', p - .06, 0, p + .01, us + .06, w2, w3); kb('kapi', q - .01, 0, q + .06, us + .06, w2, w3); kb('kapi', p - .06, us - .01, q + .06, us + .06, w2, w3); }
        const [mt, s] = yon, et = d[5] && ac.find(k => k[1] === p)[5], u = mt ? q - .045 : p + .045;
        if (et === 'K1') { kb('panelK', p + .04, .01, q - .04, us - .04, m0 - .03, m0 + .03); kb('krom', p + .1, 1.0, p + .22, 1.03, m0 - .09, m0 - .03); }
        else { const w = s < 0 ? w0 : w1, l = s * (e - .08); kb('kapi', u - .02, .01, u + .02, us - .045, w, w + l); const ic = mt ? -1 : 1; for (const [z2, z3] of [[.18, .95], [1.1, 1.95]]) kb('kapi', u - .026, z2, u + .026, z3, w + l * .16, w + l * .84); for (const k of [-1, 1]) kb('krom', u + k * .02, 1.0, u + k * .06, 1.025, w + l * .82, w + l * .95); }
      } else {
        const k = .06, w0 = m0 - .035, w1 = m0 + .035; kb('pvc', p, al, p + k, us, w0, w1); kb('pvc', q - k, al, q, us, w0, w1); kb('pvc', p, us - k, q, us, w0, w1); kb('pvc', p, al, q, al + (t === 'camkapi' ? .1 : k), w0, w1);
        if (t !== 'camkapi') { kb('pvc', (p + q) / 2 - .045, al, (p + q) / 2 + .045, us, w0, w1); } else kb('pvc', p, .85, q, .95, w0, w1);
        if (t !== 'camkapi') kb('cam', p + k, al + k, q - k, us - k, m0 - .004, m0 + .004); else kb('cam', p + k, .95, q - k, us - k, m0 - .004, m0 + .004), kb('pvc', p + k, .1, q - k, .85, m0 - .012, m0 + .012);
        const ds = h ? (icinde((p + q) / 2, y0 - .1) ? 1 : -1) : -1, oy = icinde(h ? (p + q) / 2 : x1 + .1, h ? y1 + .1 : (p + q) / 2) ? 1 : -1, yi = h ? (oy > 0 ? y1 : y0) : (oy > 0 ? x1 : x0);
        if (t === 'fransiz') for (const z of [.3, .5, .7, .9, 1.02]) kb('korkuluk', p, z, q, z + .025, (h ? y0 : x0) - .03, (h ? y0 : x0));
        if (t === 'pencere') { kb('beyazD', p - .04, al - .03, q + .04, al, m0 + .035 * oy, yi + .03 * oy);
          const bal = h && y0 === 3.3; if (!bal && !(p === 5.15)) { const R0 = p + e * .16, R1 = q - e * .16; kb('pvc', R0, .2, R1, .74, yi + .05 * oy, yi + .11 * oy); for (let u = R0 + .03; u < R1 - .02; u += .06) kb('pvc', u, .22, u + .035, .72, yi + .11 * oy, yi + .122 * oy); } }
      }
    }
  }
  M.panelK = S('#C08A62', .5, { map: mese }); M.beyazD = M.tezgah;
  // döşeme ve tavan
  for (const o of ODALAR) for (const q of o.r) { const z = { seramik: 'seramik', gri: 'zmermer', ahsap: 'ahsapZ' }[o.z]; zemin.kutu(z, q[0] - .13, -.12, q[1] - .13, q[2] + .13, 0 - (o.id === 'balkon' ? .02 : o.z === 'gri' ? .002 : 0), q[3] + .13); }
  tavan.kutu('tavan', 0, TY, 0, 9.65, TY + .2, 17.4);
  { const [a, b, c, d] = ODALAR[1].r[0], g = .55, y = TY - .14; tavan.kutu('tavan', a, y, b, a + g, TY, d); tavan.kutu('tavan', c - g, y, b, c, TY, d); tavan.kutu('tavan', a + g, y, b, c - g, TY, b + g); tavan.kutu('tavan', a + g, y, d - g, c - g, TY, d);
    const i = .012; for (const q of [[a + g, b + g, a + g + i, d - g], [c - g - i, b + g, c - g, d - g], [a + g, b + g, c - g, b + g + i], [a + g, d - g - i, c - g, d - g]]) tavan.kutu('isik', q[0], TY - .05, q[1], q[2], TY - .015, q[3]);
    for (let u = a + .9; u < c - .5; u += 1.1) for (const w of [b + .27, d - .27]) tavan.sil('isik', u, w, y - .004, y + .01, .04); }
  for (let z = 5.7; z < 17; z += 1.5) tavan.sil('isik', 6.24, z, TY - .006, TY + .01, .045);
  for (const [x, z] of [[8.1, 6.3], [7.7, 8.5], [9, 8.5], [8.1, 10.4]]) tavan.sil('isik', x, z, TY - .02, TY + .01, .14);
  for (const [x, z] of [[2.5, 5.2], [2.8, 8.4], [3.6, 11.9], [2.5, 15.6]]) { tavan.geo('isik', new THREE.TorusGeometry(.24, .018, 8, 40).rotateX(Math.PI / 2), x, TY - .16, z); tavan.sil('krom', x, z, TY - .16, TY, .008); tavan.sil('krom', x, z, TY - .02, TY, .07); }
  // balkon parapeti (örnek dairedeki gibi: alçak duvar + korkuluk)
  for (const q of [[-.02, -.02, 4.2, .12], [-.02, .12, .12, 3.3]]) { kabuk.kutu('cepheB', q[0], -.3, q[1], q[2], .55, q[3]); kabuk.kutu('beyazD', q[0] - .02, .55, q[1] - .02, q[2], .58, q[3] + .02); }
  for (const y of [.72, .86, 1.0]) { kabuk.kutu('korkuluk', .03, y, .04, 4.2, y + .025, .065); kabuk.kutu('korkuluk', .03, y, .04, .055, y + .025, 3.3); }
  for (let u = .04; u < 4.2; u += 1.03) kabuk.kutu('korkuluk', u, .58, .03, u + .035, 1.03, .065); for (let u = 1.1; u < 3.3; u += 1.05) kabuk.kutu('korkuluk', .025, .58, u, .06, 1.03, u + .035);

  /* eşya: w genişlik, d derinlik, sırt z=0 */
  const dolapOn = (Y, m, w, d, y0, y1, n) => { for (let i = 0; i < n; i++) { Y.kutu(m, w * i / n + .003, y0 + .003, d, w * (i + 1) / n - .003, y1 - .003, d + .018); const s = i % 2 ? w * i / n + .05 : w * (i + 1) / n - .05; Y.kutu('krom', s - .006, (y0 + y1) / 2 - .09, d + .018, s + .006, (y0 + y1) / 2 + .09, d + .034); } };
  const cicek = (Y, x, z, y, k = 1) => { Y.sil('saksi', x, z, y, y + .22 * k, .09 * k, .12 * k); for (let i = 0; i < 9; i++) { const a = i * 2.4; Y.kure('yesil', x + Math.cos(a) * .12 * k, y + (.42 + (i % 4) * .13) * k, z + Math.sin(a) * .12 * k, .1 * k, .17 * k, .1 * k); } };
  const E3 = {
    kanepe: (Y, w, d) => { Y.yum('kumas', 0, .08, 0, w, .42, d, .06); Y.yum('kumas', 0, .3, 0, w, .82, .24, .09); Y.yum('kumas', 0, .2, 0, .2, .62, d, .08); Y.yum('kumas', w - .2, .2, 0, w, .62, d, .08); const g = (w - .4) / 3; for (let i = 0; i < 3; i++) { Y.yum('kumas', .2 + g * i + .008, .36, .2, .2 + g * (i + 1) - .008, .52, d + .02, .06); Y.yum('kumas', .2 + g * i + .02, .5, .16, .2 + g * (i + 1) - .02, .86, .36, .08); } Y.yum('yastik', .3, .52, .34, .72, .88, .5, .08); Y.yum('carsaf', w - .75, .52, .34, w - .32, .86, .5, .08); },
    koltuk: (Y, w, d) => { Y.yum('kumas2', 0, .1, 0, w, .42, d, .06); Y.yum('kumas2', 0, .3, 0, w, .88, .2, .08); Y.yum('kumas2', 0, .2, 0, .15, .62, d, .06); Y.yum('kumas2', w - .15, .2, 0, w, .62, d, .06); Y.yum('kumas2', .15, .38, .18, w - .15, .54, d, .06); },
    sehpa: (Y, w, d) => { Y.yum('mese', 0, .36, 0, w, .4, d, .015); for (const [a, b] of [[.05, .05], [w - .09, .05], [.05, d - .09], [w - .09, d - .09]]) Y.kutu('siyah', a, 0, b, a + .04, .36, b + .04); Y.kutu('carsaf', .15, .4, .3, .4, .43, .6); Y.sil('saksi', w * .65, d * .7, .4, .5, .05, .06); },
    tv: (Y, w, d) => { Y.kutu('mese', 0, .18, 0, w, .5, d); dolapOn(Y, 'krem', w, d, .18, .5, 3); Y.kutu('ekran', w / 2 - .72, .72, .02, w / 2 + .72, 1.54, .06); cicek(Y, w - .16, d / 2, .5, .7); },
    hali: (Y, w, d) => Y.kutu('hali', 0, 0, 0, w, .012, d),
    masa: (Y, w, d) => { Y.yum('mese', 0, .71, 0, w, .75, d, .015); for (const [a, b] of [[.06, .06], [w - .11, .06], [.06, d - .11], [w - .11, d - .11]]) Y.kutu('siyah', a, 0, b, a + .05, .71, b + .05); for (const [a, b, s] of [[.12, -.36, 0], [w - .52, -.36, 0], [.12, d - .02, 1], [w - .52, d - .02, 1]]) { Y.yum('kumas2', a, .43, b, a + .4, .48, b + .38, .02); Y.yum('kumas2', a, .5, s ? b + .34 : b, a + .4, .84, s ? b + .38 : b + .04, .018); for (const [e, f] of [[.02, .02], [.35, .02], [.02, .33], [.35, .33]]) Y.kutu('siyah', a + e, 0, b + f, a + e + .03, .44, b + f + .03); } Y.sil('saksi', w / 2, d / 2, .75, .82, .13, .16); Y.kure('yastik', w / 2 - .04, .85, d / 2, .045); Y.kure('yesil', w / 2 + .05, .85, d / 2 + .02, .045); },
    bmasa: (Y, w, d) => { Y.sil('siyah', w / 2, d / 2, .7, .73, .35, .35, 32); Y.sil('siyah', w / 2, d / 2, 0, .7, .025); Y.sil('siyah', w / 2, d / 2, 0, .02, .2); for (const a of [-.4, w]) { Y.yum('mese', a, .42, .16, a + .4, .45, .56, .01); const s = a < 0 ? a : a + .37; Y.yum('mese', s, .5, .16, s + .03, .82, .56, .01); for (const [e, f] of [[.02, .18], [.35, .18], [.02, .51], [.35, .51]]) Y.kutu('siyah', a + e, 0, f, a + e + .025, .42, f + .025); } },
    tezgah: (Y, w, d) => { Y.kutu('siyah', 0, 0, 0, w, .1, d - .06); Y.kutu('mese', 0, .1, 0, w, .86, d - .03); dolapOn(Y, 'mese', w, d - .03, .1, .86, 5); Y.kutu('tezgah', 0, .86, 0, w, .9, d + .02); Y.kutu('ekran', w - .95, .9, .1, w - .35, .908, .5); for (const [a, b] of [[.8, .2], [.5, .2], [.8, .4], [.5, .4]]) Y.sil('korkuluk', w - a, b, .908, .911, .07, .07, 24); Y.kutu('tezgah', 0, .9, 0, w, 1.45, .012); },
    tezgah2: (Y, w, d) => { Y.kutu('siyah', 0, 0, 0, w, .1, d - .06); Y.kutu('mese', 0, .1, 0, w, .86, d - .03); dolapOn(Y, 'mese', w, d - .03, .1, .86, 4); Y.kutu('tezgah', 0, .86, 0, w, .9, d + .02); for (const [a, b] of [[.45, .95], [1, 1.4]]) { Y.kutu('krom', a, .9, .1, b, .904, .5); Y.kutu('korkuluk', a + .02, .904, .12, b - .02, .906, .48); } Y.sil('krom', .97, .08, .9, 1.18, .014); Y.kutu('krom', .957, 1.17, .07, .983, 1.195, .28); Y.kutu('tezgah', 0, .9, 0, w, 1.45, .012); },
    buzdolabi: (Y, w, d) => { Y.kutu('mese', 0, 0, 0, .03, 2.3, d); Y.kutu('mese', w - .03, 0, 0, w, 2.3, d); Y.kutu('mese', 0, 1.93, 0, w, 2.3, d); Y.yum('buz', .045, .03, .03, w - .045, 1.2, d + .02, .015); Y.yum('buz', .045, 1.21, .03, w - .045, 1.88, d + .02, .015); Y.kutu('siyah', .07, .6, d + .02, .085, 1.12, d + .045); Y.kutu('siyah', .07, 1.28, d + .02, .085, 1.6, d + .045); },
    kombi: (Y, w, d) => { Y.yum('beyaz', 0, 1.25, 0, w, 1.95, d, .03); Y.kutu('siyah', w / 2 - .06, 1.32, d, w / 2 + .06, 1.36, d + .002); for (const a of [.1, .2, .3]) Y.sil('krom', a, .1, .02, 1.25, .01); },
    yatak: (Y, w, d) => { Y.yum('kumas2', -.05, 0, 0, w + .05, 1.1, .08, .03); Y.yum('kumas2', 0, .1, .05, w, .34, d, .03); Y.yum('carsaf', .02, .32, .08, w - .02, .56, d - .02, .07); Y.yum('ortu', -.03, .3, .75, w + .03, .6, d + .03, .05); Y.yum('carsaf', -.032, .45, .62, w + .032, .605, .86, .05); for (const a of [.1, w / 2 + .05]) Y.yum('carsaf', a, .54, .14, a + w / 2 - .15, .7, .55, .07); Y.yum('yastik', w / 2 - .22, .58, .5, w / 2 + .22, .84, .64, .06); },
    tekyatak: (Y, w, d) => { Y.yum('mese', 0, 0, 0, w, .85, .05, .015); Y.yum('mese', 0, .1, 0, w, .32, d, .015); Y.yum('carsaf', .03, .3, .06, w - .03, .5, d - .02, .06); Y.yum('ortu', 0, .3, .7, w, .53, d, .05); Y.yum('carsaf', .14, .48, .12, w - .14, .62, .52, .06); },
    komodin: (Y, w, d) => { Y.yum('mese', 0, .08, 0, w, .48, d, .01); Y.kutu('krom', w / 2 - .06, .3, d, w / 2 + .06, .312, d + .015); Y.sil('saksi', w / 2, d / 2, .48, .5, .07); Y.sil('krom', w / 2, d / 2, .5, .68, .01); Y.sil('isik', w / 2, d / 2, .66, .84, .1, .075, 24); },
    dolap: (Y, w, d) => { Y.kutu('krem', 0, 0, 0, w, 2.1, d - .02); dolapOn(Y, 'krem', w, d - .02, .06, 2.1, Math.round(w / .48)); },
    gomme: (Y, w, d) => { Y.kutu('mese', 0, 0, 0, w, 2.42, d - .02); dolapOn(Y, 'krem', w - .001, d - .02, .06, 2.38, 4); Y.kutu('mese', 0, 2.38, 0, w, 2.46, d + .01); },
    masa1: (Y, w, d) => { Y.yum('mese', 0, .71, 0, w, .74, d, .01); for (const a of [.03, w - .07]) { Y.kutu('siyah', a, 0, .04, a + .04, .71, .08); Y.kutu('siyah', a, 0, d - .08, a + .04, .71, d - .04); } Y.kutu('ekran', w / 2 - .28, .86, .1, w / 2 + .28, 1.2, .125); Y.kutu('siyah', w / 2 - .02, .74, .1, w / 2 + .02, .9, .12); Y.kutu('siyah', w / 2 - .12, .74, .06, w / 2 + .12, .75, .2); Y.kutu('beyaz', w / 2 - .2, .74, .32, w / 2 + .2, .755, .45); Y.yum('kumas', w / 2 - .22, .44, d + .02, w / 2 + .22, .5, d + .44, .025); Y.yum('kumas', w / 2 - .2, .55, d + .42, w / 2 + .2, .95, d + .46, .02); Y.sil('krom', w / 2, d + .23, .08, .44, .025); Y.sil('siyah', w / 2, d + .23, .02, .06, .24); },
    dus: (Y, w, d) => { Y.yum('beyaz', 0, 0, 0, w, .1, d, .03); Y.kutu('cam', 0, .1, d - .01, w, 1.95, d); Y.kutu('cam', w - .01, .1, 0, w, 1.95, d); for (const q of [[w - .025, d - .025, w, d], [0, d - .02, .02, d], [w - .02, 0, w, .02]]) Y.kutu('krom', q[0], .1, q[1], q[2], 1.97, q[3]); Y.kutu('krom', 0, 1.95, d - .02, w, 1.98, d); Y.kutu('krom', w - .02, 1.95, 0, w, 1.98, d); Y.sil('krom', w / 2, .06, .95, 2.05, .012); Y.sil('krom', w / 2, .2, 2.03, 2.05, .1); Y.kutu('krom', w / 2 - .012, 2.03, .05, w / 2 + .012, 2.05, .2); Y.kutu('krom', w / 2 - .14, 1.0, .02, w / 2 + .14, 1.05, .08); },
    klozet: (Y, w, d) => { Y.yum('beyaz', .02, .16, .02, w - .02, .4, d - .1, .1); Y.kure('beyaz', w / 2, .33, d * .6, w / 2, .1, d * .4, 0); Y.kure('beyaz', w / 2, .41, d * .58, w / 2 + .005, .022, d * .41, 0); Y.kutu('krom', w / 2 - .12, .95, 0, w / 2 + .12, 1.11, .012); },
    lavabo: (Y, w, d) => { Y.kutu('mese', .02, .3, 0, w - .02, .8, d - .03); dolapOn(Y, 'mese', w - .02, d - .03, .3, .8, 2); Y.yum('beyaz', 0, .8, 0, w, .87, d, .02); Y.kure('tezgah', w / 2, .872, d * .55, w * .3, .006, d * .3, 0); Y.sil('krom', w / 2, .08, .87, 1.02, .016); Y.kutu('krom', w / 2 - .012, 1.0, .07, w / 2 + .012, 1.02, .2); Y.kutu('mese', .04, 1.2, 0, w - .04, 1.9, .03); Y.kutu('aynaM', .06, 1.22, .03, w - .06, 1.88, .034); Y.kutu('isik', w * .25, 1.94, 0, w * .75, 1.97, .05); },
    hela: (Y, w, d) => { Y.yum('beyaz', 0, 0, 0, w, .025, d, .01); Y.kure('ekran', w / 2, .022, d * .5, w * .17, .008, d * .32, 0); Y.sil('krom', w - .06, .02, .3, .42, .02); },
    raf: (Y, w, d) => { for (const y of [.4, .85, 1.3, 1.75, 2.2]) { Y.kutu('krem', 0, y, 0, w, y + .025, d); for (let i = 0; i < 5; i++) Y[i % 2 ? 'yum' : 'kutu'](['kumas2', 'mese', 'carsaf', 'saksi'][(i + Math.round(y * 4)) % 4], .06 + i * .29, y + .025, .06, .26 + i * .29, y + .16 + ((i * 7) % 3) * .06, d - .05); } },
  };
  const yonF = ([, a, b, c, d, y]) => ({ K: (x, z) => [a + x, b + z], G: (x, z) => [c - x, d - z], B: (x, z) => [a + z, d - x], D: (x, z) => [c - z, b + x] }[y]);
  const ince = ['hali', 'dus', 'raf', 'kombi', 'gomme', 'hela'];
  for (const e of ESYA) { const Y = e[7] ? sabit : esya; Y.don = yonF(e); const w = e[3] - e[1], d = e[4] - e[2], dik = 'BD'.includes(e[5]); E3[e[0]](Y, dik ? d : w, dik ? w : d);
    if (!ince.includes(e[0])) { const p = .16, q = [e[1] - p, e[2] - p, e[3] + p, e[4] + p]; Y.don = (x, z) => [x, z]; Y.dort('leke', [q[0], .014, q[3]], [q[2], .014, q[3]], [q[2], .014, q[1]], [q[0], .014, q[1]], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]); } }
  esya.don = sabit.don = (x, z) => [x, z];
  // üst dolaplar yalnız içeriden görünür
  { const Y = tavan; Y.don = yonF(ESYA.find(e => e[0] === 'tezgah2')); Y.kutu('krem', 0, 1.45, 0, 2.05, 2.3, .33); dolapOn(Y, 'krem', 2.05, .33, 1.45, 2.3, 4); Y.don = (x, z) => [x, z]; }
  // perde ve küçük süs
  const perde = (x, z, en, boy, dik) => { const g = new THREE.PlaneGeometry(en, boy, 48, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 42) * .025); g.computeVertexNormals(); if (dik) g.rotateY(Math.PI / 2); esya.geo('perde', g, x, 2.5 - boy / 2, z); };
  perde(5.65, .36, .8, 2.42); perde(8.3, .36, .8, 2.42); perde(.4, 7.45, .5, 2.42, 1); perde(.4, 9.4, .5, 2.42, 1);
  esya.kutu('siyah', 5.1, 2.49, .33, 8.8, 2.51, .36); esya.kutu('siyah', .385, 2.49, 7.1, .41, 2.51, 9.7);
  cicek(esya, 4.75, .6, 0, 1.6); cicek(esya, .5, 2.9, 0, 1.3);
  esya.kutu('mese', 9.52, 1.25, 1.65, 9.55, 1.95, 2.65); esya.kutu('carsaf', 9.515, 1.29, 1.69, 9.52, 1.91, 2.61); esya.kure('ortu', 9.515, 1.55, 2.0, .003, .16, .16, 0); esya.kure('yastik', 9.514, 1.68, 2.3, .003, .1, .1, 0);
  esya.kutu('mese', 5.54, 1.35, 9.95, 5.56, 1.9, 10.35); esya.kutu('ortu', 5.56, 1.38, 9.98, 5.563, 1.87, 10.32);

  const daire = new THREE.Group(), gKabuk = kabuk.yap(KESIK), gTavan = tavan.yap(), gKap = kapB.yap(M, false), gEsya = esya.yap(), gSabit = sabit.yap(), gZemin = zemin.yap();
  daire.add(gKabuk, gTavan, gKap, gEsya, gSabit, gZemin);

  /* blok */
  function blok(atla) {
    const Y = new Yapi(), Q = [[0, 0], [1, 0], [0, 1], [1, 1]], ic = d => d[0] === 1.62 || d[1] === 9.83 || d[1] === 13.77;
    for (let k = 0; k < KAT; k++) for (const [fx, fy] of Q) {
      if (atla && k === KATIM && !fx && !fy) continue;
      Y.ust = SU + k * KY; Y.don = (x, z) => [fx ? BW - x : x, fy ? BL - z : z];
      for (const d of DUVAR) {
        if (d[4] !== 'd') continue; const h = yatay(d), [x0, y0, x1, y1, , ac] = d, m = k === 0 ? 'cepheK' : ic(d) ? 'cepheG' : 'cepheB', a = h ? x0 : y0, b = h ? x1 : y1; let u = a;
        const kt = (mm, p, q, z0, z1, i0 = 0, i1 = 0) => h ? Y.kutu(mm, p, z0, y0 + i0, q, z1, y1 - i1) : Y.kutu(mm, x0 + i0, z0, p, x1 - i1, z1, q);
        for (const [t, p, e, al, us] of [...ac].sort((p, q) => p[1] - q[1])) { if (p > u) kt(m, u, p, 0, KY); if (al > 0) kt(m, p, p + e, 0, al); kt(m, p, p + e, us, KY); kt('koyucam', p, p + e, al, us, .13, .09); for (const v of [p, p + e / 2 - .03, p + e - .06]) kt('pvc', v, v + .06, al, us, .1, .1); kt('pvc', p, p + e, al, al + .06, .1, .1); kt('pvc', p, p + e, us - .06, us, .1, .1); if (t === 'fransiz') for (const z of [.3, .5, .7, .9]) kt('korkuluk', p, p + e, z, z + .03, -.03, .26); u = p + e; }
        if (b > u) kt(m, u, b, 0, KY);
      }
      if (k) { Y.kutu('panel', -.02, .9, 9.28, 0, 2.3, 9.98); Y.kutu('panel', -.02, .9, 16.55, 0, 2.3, 17.4); Y.kutu('panel', 8.0, .08, -.02, 9.65, 2.3, 0); }
      // camlı köşe balkonu
      for (const q of [[-.06, -.06, 4.2, .1], [-.06, .1, .1, 3.3]]) { Y.kutu('cepheB', q[0], -.12, q[1], q[2], .55, q[3]); Y.kutu('koyucam', q[0] + .08, .6, q[1] + .08, q[2], 2.55, q[3] - .03); Y.kutu('sacak', q[0] + .02, 2.55, q[1] + .02, q[2], KY - .12, q[3]); }
      Y.kutu('sacak', 0, KY - .15, 0, 4.2, KY, 3.4); Y.kutu('sacak', 0, -.12, 0, 4.2, 0, 3.4); for (let i = 1; i < 4; i++) { Y.kutu('korkuluk', 4.2 * i / 4, .6, .0, 4.2 * i / 4 + .03, 2.55, .03); Y.kutu('korkuluk', 0, .6, 3.3 * i / 4, .03, 2.55, 3.3 * i / 4 + .03); }
    }
    Y.don = (x, z) => [x, z]; Y.ust = 0;
    for (const q of [[0, 0, BW, 10.08], [1.62, 10.08, BW - 1.62, 13.77], [0, 13.77, BW, 21.03], [1.62, 21.03, BW - 1.62, 24.72], [0, 24.72, BW, BL]]) Y.kutu('cepheK', q[0], 0, q[1], q[2], SU, q[3]);
    const Z0 = SU + KAT * KY, kirma = (x0, y0, x1, y1, z, e = EGIM) => { const w = x1 - x0, l = y1 - y0, m = Math.min(w, l) / 2, ux = w > l ? [[x0 + m, y0 + m], [x1 - m, y0 + m]] : [[x0 + m, y0 + m], [x0 + m, y1 - m]], T = ux.map(([a, b]) => [a, z + m * e, b]), c = [[x0, z, y0], [x1, z, y0], [x1, z, y1], [x0, z, y1]], g = Math.hypot(1, e);
      const yz = (P, n) => { const N = V3(...n).normalize().toArray(), uv = P.map(p => n[0] ? [p[2], (Math.abs(p[0] - (n[0] < 0 ? x0 : x1))) * g] : [p[0], Math.abs(p[2] - (n[2] < 0 ? y0 : y1)) * g]); Y.dort('cati', P[0], P[1], P[2], P[3], N, uv); };
      if (w > l) { yz([c[1], c[0], T[0], T[1]], [0, 1, -e]); yz([c[3], c[2], T[1], T[0]], [0, 1, e]); yz([c[0], c[3], T[0], T[0]], [-e, 1, 0]); yz([c[2], c[1], T[1], T[1]], [e, 1, 0]); }
      else { yz([c[0], c[3], T[1], T[0]], [-e, 1, 0]); yz([c[2], c[1], T[0], T[1]], [e, 1, 0]); yz([c[1], c[0], T[0], T[0]], [0, 1, -e]); yz([c[3], c[2], T[1], T[1]], [0, 1, e]); } };
    for (const q of CATI) { kirma(...q, Z0 + .02); Y.kutu('sacak', q[0], Z0 - .22, q[1], q[2], Z0 + .02, q[3]); }
    Y.kutu('camcati', 8.0, Z0 + 1.6, 13.6, 11.3, Z0 + 3.0, 21.2); for (let i = 0; i <= 7; i++) Y.kutu('sacak', 7.96, Z0 + 1.6, 13.55 + i * 1.09, 11.34, Z0 + 3.03, 13.62 + i * 1.09);
    Y.kutu('cepheG', 7.3, Z0 + 1, 21.2, 12.0, Z0 + 3.0, 25.4); kirma(6.9, 21.0, 12.4, 25.8, Z0 + 3.0); Y.kutu('sacak', 6.9, Z0 + 2.85, 21.0, 12.4, Z0 + 3.01, 25.8);
    for (const [x, z] of [[5, 12.6], [14.3, 12.6], [5, 24], [14.3, 24], [9.6, 6], [9.6, 29.5]]) { Y.kutu('cepheG', x - .3, Z0 + 1, z - .3, x + .3, Z0 + 3.1, z + .3); Y.kutu('sacak', x - .38, Z0 + 3.1, z - .38, x + .38, Z0 + 3.2, z + .38); }
    for (const z of [8.4, 27]) Y.kutu('siyah', 8.6, Z0 + 1.6, z - .5, 10.7, Z0 + 3.2, z + .5);
    return Y.yap();
  }
  const site = new THREE.Group(), blokA = blok(false), blokF = blok(true), kopya = g => { const k = new THREE.Group(); g.children.forEach(c => { const m = new THREE.Mesh(c.geometry, c.material); m.castShadow = c.castShadow; m.receiveShadow = c.receiveShadow; k.add(m); }); return k; };
  const bloklar = SITE.map((s, i) => { const g = i ? kopya(blokA) : blokA; g.position.set(s.x, 0, s.y); if (s.a || s.en) { g.rotation.y = Math.PI / 2; g.position.z += s.en ? s.boy : BW; if (s.en) g.scale.set(s.boy / BW, 1, s.en / BL); } site.add(g); return g; });
  blokF.position.set(BIZ.x, 0, BIZ.y); site.add(blokF);
  { const Y = new Yapi(), K = (m, a, b, c, d, h = 0, t = .02) => Y.kutu(m, a, h - t, b, c, h, d);
    K('asfalt', -480, -480, 480, 480, -.12); K('yol', -53, -53, 64, 51, -.06, .04); K('kaldirim', -43.5, -44, 55, 41.5, -.02, .1); for (const [a, b, c, d] of [[-300, -53, -53, -43], [64, 38, 300, 48], [-53, 51, -43, 300], [54, -300, 64, -53]]) K('yol', a, b, c, d, -.06, .04); K('parke', -41, -41.5, 52.5, 39, 0);
    const [sx, sz, ex, ez] = [-8.3, 5.1, 6.7, 12.6]; K('kaldirim', sx - 1.6, sz - 3, 18.5, ez + 1, .03); K('saha', sx, sz, ex, ez, .06); K('kaucuk', 8.5, 5, 16, 12.6, .06);
    const cz = (a, b, c, d) => K('sahacizgi', a, b, c, d, .07, .005), t = .07; cz(sx + .4, sz + .4, ex - .4, sz + .4 + t); cz(sx + .4, ez - .4 - t, ex - .4, ez - .4); cz(sx + .4, sz + .4, sx + .4 + t, ez - .4); cz(ex - .4 - t, sz + .4, ex - .4, ez - .4); cz((sx + ex) / 2 - t / 2, sz + .4, (sx + ex) / 2 + t / 2, ez - .4); for (const [a, s] of [[sx + .4, 1], [ex - .4, -1]]) { cz(Math.min(a, a + s * 3.6), 7.6, Math.max(a, a + s * 3.6), 7.6 + t); cz(Math.min(a, a + s * 3.6), 10.1, Math.max(a, a + s * 3.6), 10.1 + t); cz(a + s * 3.6 - t / 2, 7.6, a + s * 3.6 + t / 2, 10.1 + t); }
    Y.geo('sahacizgi', new THREE.RingGeometry(1.13, 1.2, 40).rotateX(-Math.PI / 2), (sx + ex) / 2, .072, (sz + ez) / 2);
    for (const [x, s] of [[sx + .2, 1], [ex - .2, -1]]) { Y.sil('korkuluk', x, 8.85, 0, 3.4, .06); Y.kutu('beyaz', x + s * .5 - .03, 2.8, 7.95, x + s * .5 + .03, 3.9, 9.75); Y.kutu('korkuluk', Math.min(x, x + s * .5), 3.2, 8.8, Math.max(x, x + s * .5), 3.28, 8.9); Y.geo('yastik', new THREE.TorusGeometry(.23, .02, 6, 20).rotateX(Math.PI / 2), x + s * .78, 3.05, 8.85); }
    for (let x = sx; x <= ex + .1; x += 1.5) { Y.sil('korkuluk', x, sz - .1, 0, 3, .03, .03, 6); } for (const y of [1, 2, 3]) Y.kutu('korkuluk', sx, y - .02, sz - .12, ex, y + .02, sz - .08);
    Y.kutu('mor', 10.2, 0, 8.2, 11, 1.3, 9); Y.kutu('sari', 10.2, 1.3, 9, 11.6, 1.4, 10.4); for (const [a, b] of [[10.25, 9.05], [11.5, 9.05], [10.25, 10.3], [11.5, 10.3]]) Y.sil('sari', a, b, 0, 2.6, .06); Y.geo('mor', new THREE.ConeGeometry(1.2, .8, 4).rotateY(Math.PI / 4), 10.9, 3, 9.7); { const g = new THREE.BoxGeometry(2.6, .06, .7); g.rotateZ(-.52); Y.geo('sari', g, 12.6, .75, 9.7); } for (const x of [13.2, 15.4]) Y.sil('mor', x, 6.6, 0, 2.3, .05); Y.kutu('mor', 13.2, 2.25, 6.55, 15.4, 2.35, 6.65); for (const x of [13.8, 14.8]) { Y.kutu('siyah', x - .2, .5, 6.5, x + .2, .54, 6.7); Y.kutu('krom', x - .2, .5, 6.59, x - .19, 2.25, 6.6); Y.kutu('krom', x + .19, .5, 6.59, x + .2, 2.25, 6.6); }
    const agac = (x, z, k = 1, m = 'agac') => { Y.sil('govde', x, z, 0, 1.4 * k, .08 * k); for (let i = 0; i < 5; i++) Y.kure(m, x + (zar() - .5) * 1.3 * k, (1.9 + zar() * 1.3) * k, z + (zar() - .5) * 1.3 * k, (.6 + zar() * .45) * k); };
    const tarh = (a, b, c, d) => { Y.kutu('kaldirim', a, 0, b, c, .3, d); Y.kutu('calı', a + .15, .3, b + .15, c - .15, .55, d - .15); };
    tarh(-10, 2.0, 18, 3.3); tarh(-10.4, -5.4, 10.8, -3.6); [-8, -4.5, -1, 3, 7.5, 11.5, 15.5].forEach((x, i) => agac(x, 2.6, .95, i % 3 === 1 ? 'agac2' : 'agac')); [-7, -4, .5, 5, 9].forEach((x, i) => agac(x, -4.5, .8, i % 2 ? 'agac2' : 'agac')); [[19.2, 5], [19.4, 8.5], [-10.3, 6], [-10.2, 10]].forEach(p => agac(...p, .9));
    Y.kutu('cepheG', 4.6, 0, -11.4, 10.8, 2.5, -6.6); Y.kutu('sacak', 4.4, 2.5, -11.6, 11, 2.7, -6.4);
    K('cim', 40.4, -38, 47, -4.5, .06, .2); K('cim', -41, -28, -38.6, -8, .06, .2); K('cim', -41, 10, -39.3, 30, .06, .2); K('cim', 51.1, 8, 52.5, 34, .06, .2);
    const kamelya = (x, z, k = 1.5) => { K('kaldirim', x - k - .5, z - k - .5, x + k + .5, z + k + .5, .1, .15); for (const a of [-k, k]) for (const b of [-k, k]) Y.sil('siyah', x + a * .9, z + b * .9, 0, 2.4, .06); Y.geo('sacak', new THREE.ConeGeometry(k * 1.75, 1, 4).rotateY(Math.PI / 4), x, 2.85, z); Y.kutu('mese', x - .5, .72, z - .3, x + .5, .78, z + .3); Y.sil('siyah', x, z, 0, .72, .05); };
    [[43.6, -23.4], [43.8, -15.6], [-14.8, -37], [-14.6, 32.6], [24.6, 32.8], [16, -35.8]].forEach(p => kamelya(...p)); [[42, -35], [45.5, -30], [45.4, -8], [42, -10]].forEach(p => agac(...p, 1.1));
    const cit = (a, b, c, d) => { Y.kutu('kaldirim', a, 0, b, c, .5, d); Y.kutu('calı', a + .05, .5, b + .05, c - .05, 1.4, d - .05); };
    cit(-41.2, -41.8, -40.6, 39.2); cit(52, -41.8, 52.6, 39.2); cit(-41, 38.6, -20, 39.2); cit(-12, 38.6, 52.4, 39.2); cit(-41, -41.8, 52.4, -41.2);
    const arac = (x, z, dn, m) => { const e = dn ? [1.8, 4.4] : [4.4, 1.8]; Y.yum(m, x - e[0] / 2, .28, z - e[1] / 2, x + e[0] / 2, .85, z + e[1] / 2, .18); const u = dn ? [.8, 1.15] : [1.15, .8]; Y.yum('koyucam', x - u[0], .75, z - u[1], x + u[0], 1.4, z + u[1], .2); Y.yum(m, x - u[0] * .9, 1.3, z - u[1] * .85, x + u[0] * .9, 1.45, z + u[1] * .85, .06); for (const a of [-1, 1]) for (const b of [-1, 1]) Y.kure('siyah', x + (dn ? a * .82 : a * 1.4), .3, z + (dn ? b * 1.4 : b * .82), dn ? .12 : .32, .32, dn ? .32 : .12, 0); };
    const rk = ['arac1', 'arac2', 'arac3', 'arac1']; [-34, -26, -8, 4, 11, 26, 39].forEach((x, i) => arac(x, 45.5, 0, rk[i % 4])); [-30, -19, -3, 14, 31].forEach((z, i) => arac(-46.5, z, 1, rk[(i + 1) % 4])); [-28, -12, -6, 8, 22].forEach((z, i) => arac(58, z, 1, rk[(i + 2) % 4])); [-22, -9, 8, 19, 33].forEach((x, i) => arac(x, -47, 0, rk[i % 4]));
    // çevre mahalle: yalın kütleler
    for (let i = 0; i < 70; i++) { const a = i * 2.39996, q = 78 + Math.sqrt(i) * 17, x = Math.cos(a) * q, z = Math.sin(a) * q, w = 4 + zar() * 3, l = 4 + zar() * 4, h = 3 + zar() * 7; Y.kutu('mah', x - w, 0, z - l, x + w, h, z + l); Y.geo('mahC', new THREE.ConeGeometry(1.5, 1, 4, 1, true).rotateY(Math.PI / 4).scale(w, 2.2, l), x, h + 1.1, z); agac(x + w + 3, z + 4, 1.5); if (i % 2) agac(x - w - 3, z - 3, 1.8); }
    site.add(Y.yap()); }
  const gokM = new THREE.Mesh(new THREE.SphereGeometry(500, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: 'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', uniforms: { k: { value: 0 }, p: { value: 0 } }, fragmentShader: 'varying float y;uniform float k,p;void main(){float t=pow(clamp(y,0.,1.),.55);vec3 g=mix(mix(vec3(.651,.745,.815),vec3(.17,.39,.66),t),mix(vec3(.93,.96,1.),vec3(.42,.63,.90),t),p);gl_FragColor=vec4(mix(g,mix(vec3(.16,.13,.17),vec3(.010,.017,.045),t),k),1.);\n#include <colorspace_fragment>\n}' }));
  sahne.add(daire, site, gokM);
  // film karesindeki dışarısı: pencereden görünen her şey
  const disM = new THREE.Mesh(new THREE.SphereGeometry(45, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms: FILM, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'varying vec3 w;uniform float fAk,fDv;uniform sampler2D fGd,fLd;' + FILM_GLSL + 'void main(){vec3 k=mix(vec3(1.),vec3(.010,.014,.024),fAk);vec4 f=fFilm(w,1.,k,vec3(fAk));if(f.a<.99){if(fDv>.5){vec2 u=fUv(normalize(w-vec3(5.,1.6,9.)));f.rgb=mix(fAl(fGd,u)*k+fAl(fLd,u)*fAk,f.rgb,f.a);}else if(f.a<.5)discard;}gl_FragColor=vec4(f.rgb*mix(vec3(1.10,1.,.88),vec3(1.),fAk),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); disM.position.set(5, 1.6, 9); disM.renderOrder = -1; disM.visible = false; site.traverse(m => { m.renderOrder = -2; }); gokM.renderOrder = -3; sahne.add(disM);

  /* yürünebilir alan */
  const AD = .1, NX = Math.ceil(9.65 / AD), NZ = Math.ceil(17.4 / AD), YA = .21; let acikK = new Uint8Array(NX * NZ), esyali = true;
  function izgara() {
    const kapali = []; for (const d of DUVAR) { const h = yatay(d), kp = d[5].filter(a => ['kapi', 'camkapi'].includes(a[0]) && a[5] !== 'K1').sort((a, b) => a[1] - b[1]); let u = h ? d[0] : d[1]; const b = h ? d[2] : d[3], ek = (p, q) => kapali.push(h ? [p, d[1], q, d[3]] : [d[0], p, d[2], q]); for (const a of kp) { ek(u, a[1]); u = a[1] + a[2]; } ek(u, b); }
    for (const e of ESYA) if (e[0] !== 'hali' && e[0] !== 'hela' && (e[7] || esyali)) kapali.push(e[0] === 'masa' ? [e[1], e[2] - .3, e[3], e[4] + .3] : e[0] === 'bmasa' ? [e[1] - .35, e[2], e[3] + .35, e[4]] : e.slice(1, 5));
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = (i + .5) * AD, z = (j + .5) * AD, o = icinde(x, z, .13); acikK[j * NX + i] = o && !(o.id === 'balkon' && (x < .4 || z < .4)) && !kapali.some(k => x > k[0] - YA && x < k[2] + YA && z > k[1] - YA && z < k[3] + YA) ? 1 : 0; }
  }
  izgara();
  const hucre = (x, z) => [Math.floor(x / AD), Math.floor(z / AD)], ok = (i, j) => i >= 0 && j >= 0 && i < NX && j < NZ && acikK[j * NX + i] === 1, okP = (x, z) => ok(...hucre(x, z));
  const yakin = (x, z) => { let e = null, em = 1e9; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (ok(i, j)) { const m = ((i + .5) * AD - x) ** 2 + ((j + .5) * AD - z) ** 2; if (m < em) { em = m; e = [i, j]; } } return e; };
  const gorur = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .05); for (let i = 0; i <= n; i++) if (!okP(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  function yolBul(x0, z0, x1, z1) {
    const a = yakin(x0, z0), b = yakin(x1, z1), N = NX * NZ, g = new Float32Array(N).fill(1e9), on = new Int32Array(N).fill(-1), bas = a[1] * NX + a[0], son = b[1] * NX + b[0], ac = new Set([bas]); g[bas] = 0; const f = k => g[k] + Math.hypot(k % NX - b[0], Math.floor(k / NX) - b[1]);
    while (ac.size) { let k = -1, fm = 1e9; for (const q of ac) { const v = f(q); if (v < fm) { fm = v; k = q; } } if (k === son) break; ac.delete(k); const i = k % NX, j = (k - i) / NX; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj || !ok(i + di, j + dj) || (di && dj && !(ok(i + di, j) && ok(i, j + dj)))) continue; const q = (j + dj) * NX + i + di, v = g[k] + Math.hypot(di, dj); if (v < g[q] - 1e-4) { g[q] = v; on[q] = k; ac.add(q); } } }
    if (son !== bas && on[son] < 0) return null; const L = []; for (let k = son; k >= 0; k = on[k]) L.unshift([(k % NX + .5) * AD, (Math.floor(k / NX) + .5) * AD]);
    const s = [L[0]]; for (let i = 0; i < L.length - 1;) { let j = L.length - 1; while (j > i + 1 && !gorur(L[i], L[j])) j--; s.push(L[j]); i = j; } return s;
  }

  /* durum */
  const don = new OrbitControls(kam, tuval); don.enableDamping = !az; don.enablePan = false; don.enableZoom = false; don.addEventListener('change', () => { kirli = true; });
  let mod = '', kirli = true, gor = true, tam = false, tur = null, yol = null, bakis = null, sapma = 0, egim = 0, sonOda = '', el = false; const poz = [6.24, 12.5], tus = {};
  let G = null, F = null, aksam = 0, aksamH = 0, poz2 = 1, oyun = false, adimS = 0; const hiz = [0, 0], cub = [0, 0]; const goz = 1.6, aci = v => Math.atan2(Math.sin(v), Math.cos(v)), don2 = (h, dt, hiz) => { const f = aci(h - sapma); sapma += Math.sign(f) * Math.min(Math.abs(f), hiz * dt * Math.min(1, .25 + Math.abs(f))); return Math.abs(f) < .01; };
  const yon = (dx, dz) => Math.atan2(-dx, -dz);
  function olcu() { const w = alan.clientWidth, h = alan.clientHeight; if (!w || !h) return; r.setSize(w, h, false); kam.aspect = w / h; kam.fov = mod === 'ic' ? (kam.aspect < 1 ? 78 : 64) : kam.aspect < 1 ? 56 : 40; kam.updateProjectionMatrix(); kirli = true; }
  function kadraj(y, hedef, b, uz) { const o = kam.aspect < 1 ? (mod === 'bina' ? 1.5 : 1.35) : 1; don.target.copy(hedef); kam.position.copy(hedef).add(V3(...y).normalize().multiplyScalar(uz * o)); don.minDistance = uz * .35; don.maxDistance = uz * o * 1.5; don.minPolarAngle = b[0]; don.maxPolarAngle = b[1]; don.update(); }
  function gorunum() { const ic = mod === 'ic', az2 = !G; gKabuk.visible = gZemin.visible = gSabit.visible = az2; gEsya.visible = az2 && esyali; gTavan.visible = az2 && ic; if (G) { G.kok.visible = mod !== 'bina'; G.kesik(!ic); } if (F) { F.ac(ic && esyali); disM.visible = ic; } }
  function isikAyar() {
    const ic = mod === 'ic', da = mod === 'daire', k = da ? 0 : aksam; r.toneMapping = G && mod !== 'bina' ? THREE.CustomToneMapping : THREE.NeutralToneMapping;
    gunes.intensity = (da ? 2.2 : 3) * (1 - .975 * k); gunes.color.set(k > .5 ? '#9db4e0' : '#fff3df'); sahne.environmentIntensity = (ic ? .5 : da ? .5 : .45) * (1 - .93 * k); gok.intensity = (ic ? 1.55 : 1) * (1 - .95 * k); gokM.material.uniforms.k.value = pencereK.value = FILM.fAk.value = k; gokM.material.uniforms.p.value = ic && G ? 1 : 0;
    if (sahne.fog) sahne.fog.color.set('#D3E0E9').lerp(new THREE.Color('#2b2733'), k); if (!G || mod === 'bina') r.toneMappingExposure = ic ? 1 : .95; else if (da) r.toneMappingExposure = 2.3; kirli = true;
  }
  function modSec(m) {
    turBitir(); yol = bakis = null; mod = m; kok.dataset.mod = m; olcu();
    const ic = m === 'ic', da = m === 'daire'; daire.visible = m !== 'bina'; site.visible = !da; gokM.visible = !da; gKap.visible = da; gorunum(); bloklar[5].visible = m === 'bina'; blokF.visible = ic;
    sahne.background = da ? new THREE.Color('#DCE5EC') : null; sahne.fog = da ? null : new THREE.Fog('#D3E0E9', 110, 330); for (const k in KESIK) { KESIK[k].clippingPlanes = da ? [kesit] : null; }
    if (ic) site.position.set(-BIZ.x, -(SU + KATIM * KY), -BIZ.y); else site.position.set(0, 0, 0);
    const c = m === 'bina' ? [6, 0, -2] : [4.8, 0, 8.7], s = m === 'bina' ? 66 : 11, g = gunes.shadow.camera; gunes.target.position.set(...c); gunes.position.set(c[0] - 60, m === 'bina' ? 78 : ic ? 62 : 95, c[2] + 34); g.left = g.bottom = -s; g.right = g.top = s; g.near = 1; g.far = 230; g.updateProjectionMatrix(); r.shadowMap.needsUpdate = true;
    isikAyar();
    don.enabled = !ic; don.autoRotate = false; tuval.style.touchAction = tam ? 'none' : 'pan-y';
    if (m === 'bina') { kadraj([-.62, .62, 1], V3(6, 0, 0), [.35, 1.42], 122); don.autoRotate = !az; don.autoRotateSpeed = .5; }
    if (da) kam.aspect < 1 ? kadraj([-.42, 1.35, .62], V3(4.8, 0, 8.6), [.05, 1.15], 23) : kadraj([-1, 1.5, .18], V3(4.2, 0, 9), [.05, 1.15], 20);
    if (ic) { sapma = yon(0, -1); egim = -.05; poz[0] = 6.24; poz[1] = 12.6; poz2 = 0; }
    $$('[data-mod]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mod === m)); sonOda = ''; kirli = true;
  }
  const perdeEl = $('.gez__perde'); let ilk = true;
  function gecis(m, son) { if (m === mod) { son && son(); return; } const f = () => { modSec(m); son && son(); perdeEl.classList.remove('on'); }; if (az || ilk) { ilk = false; f(); } else { perdeEl.classList.add('on'); setTimeout(f, 320); } }
  function git(id, son) { const o = ODALAR.find(q => q.id === id); if (mod !== 'ic') { gecis('ic', () => { [poz[0], poz[1]] = o.goz; const h = yakin(...poz); poz[0] = (h[0] + .5) * AD; poz[1] = (h[1] + .5) * AD; sapma = yon(o.bak[0] - poz[0], o.bak[1] - poz[1]); egim = -.06; kirli = true; son && son(); }); return; } yuru(o.goz[0], o.goz[1], () => { const h = yon(o.bak[0] - poz[0], o.bak[1] - poz[1]); if (az) { sapma = h; kirli = true; son && son(); } else bakis = [h, son]; }); }
  function yuru(x, z, son) { bakis = null; const L = yolBul(poz[0], poz[1], x, z); if (!L) return; if (az) { [poz[0], poz[1]] = L[L.length - 1]; yol = null; kirli = true; son && son(); return; } yol = { L, i: 1, son, h: 0 }; if (L.length < 2) { yol = null; son && son(); } }
  function turBitir() { if (tur) { clearTimeout(tur.z); tur = null; } const b = $('[data-tur]'); b.textContent = 'Otomatik tur'; b.setAttribute('aria-pressed', 'false'); }
  const TUR = ['antre', 'salon', 'mutfak', 'balkon', 'yatak', 'oda2', 'oda1', 'wc', 'banyo'];
  function turBasla() { tur = { i: 0 }; const b = $('[data-tur]'); b.textContent = 'Turu durdur'; b.setAttribute('aria-pressed', 'true'); const t = tur, adim = () => { if (tur !== t) return; if (t.i >= TUR.length) { turBitir(); return; } git(TUR[t.i++], () => { t.z = setTimeout(adim, az ? 3500 : 1300); }); }; mod === 'ic' ? adim() : gecis('ic', () => { tur = t; b.textContent = 'Turu durdur'; b.setAttribute('aria-pressed', 'true'); adim(); }); }
  const kes = () => { turBitir(); yol = bakis = null; };

  /* küçük harita */
  const hr = $('.gez__harita'), hg = hr.getContext('2d'), HO = 2 * 9, hz = (() => { hr.width = 9.65 * HO + 16; hr.height = 17.4 * HO + 16; const c = document.createElement('canvas'); c.width = hr.width; c.height = hr.height; const g = c.getContext('2d'); g.translate(8, 8); g.scale(HO, HO); g.fillStyle = '#fff'; ODALAR.forEach(o => o.r.forEach(q => g.fillRect(q[0], q[1], q[2] - q[0], q[3] - q[1]))); g.fillStyle = '#23303B'; for (const d of DUVAR) { g.fillRect(d[0], d[1], d[2] - d[0], d[3] - d[1]); } for (const d of DUVAR) for (const a of d[5]) { g.fillStyle = a[0] === 'kapi' || a[0] === 'camkapi' ? '#fff' : '#9FB9C6'; yatay(d) ? g.fillRect(a[1], d[1], a[2], d[3] - d[1]) : g.fillRect(d[0], a[1], d[2] - d[0], a[2]); } g.strokeStyle = '#23303B'; g.lineWidth = .08; g.strokeRect(.04, .04, 4.16, 3.26); return c; })();
  function haritaCiz() { hg.clearRect(0, 0, hr.width, hr.height); hg.drawImage(hz, 0, 0); hg.save(); hg.translate(8 + poz[0] * HO, 8 + poz[1] * HO); hg.rotate(-sapma); hg.fillStyle = 'rgba(242,106,27,.28)'; hg.beginPath(); hg.moveTo(0, 0); hg.arc(0, 0, 38, -Math.PI / 2 - .55, -Math.PI / 2 + .55); hg.fill(); hg.fillStyle = '#F26A1B'; hg.beginPath(); hg.arc(0, 0, 8, 0, 7); hg.fill(); hg.lineWidth = 3; hg.strokeStyle = '#fff'; hg.stroke(); hg.restore(); }
  hr.addEventListener('click', e => { const b = hr.getBoundingClientRect(); kes(); yuru(((e.clientX - b.left) / b.width * hr.width - 8) / HO, ((e.clientY - b.top) / b.height * hr.height - 8) / HO); });

  /* etiketler */
  const etk = $('.gez__etiket'), etiket = [...ODALAR.filter(o => o.goz && o.id !== 'wc').map(o => ({ m: 'daire', p: V3(o.yaz[0], .3, o.yaz[1]), t: `<b>${o.kisa}</b>${o.m2 ? '<i> ' + o.m2 + ' m²</i>' : ''}`, f: () => git(o.id) })), { m: 'bina', p: V3(BIZ.x + 1, SU + KATIM * KY + 1.5, BIZ.y + 4), t: '<b>Bu daireye girin</b>', f: () => git('salon') }].map(e => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = e.t; b.addEventListener('click', e.f); etk.appendChild(b); return { ...e, b }; });
  const gc = V3(0, 0, 0);
  function etiketYaz() { const w = alan.clientWidth, h = alan.clientHeight; for (const e of etiket) { const g = e.m === mod; if (g) { gc.copy(e.p).project(kam); e.b.style.transform = `translate(${((gc.x + 1) / 2 * w).toFixed(1)}px,${((1 - gc.y) / 2 * h).toFixed(1)}px) translate(-50%,-50%)`; } e.b.hidden = !g || gc.z > 1; } }

  /* girdi */
  let bas = null, kos = false; const isin = new THREE.Raycaster(), yer = new THREE.Plane(V3(0, 1, 0), 0);
  const halka = new THREE.Mesh(new THREE.RingGeometry(.13, .18, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#F26A1B', transparent: true, opacity: .9, depthWrite: false })); halka.visible = false; halka.position.y = .02; sahne.add(halka);
  const yerNokta = e => { const b = tuval.getBoundingClientRect(); isin.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), kam); const h = isin.intersectObjects([gKabuk, gZemin, gSabit, ...(esyali ? [gEsya] : [])], true).find(q => q.object.material !== M.ao && q.object.material !== M.leke && !q.object.material.transparent); if (!h) return null; const n = h.face.normal; return n.y > .5 && h.point.y < .1 ? h.point : h.point.addScaledVector(n, .35); };
  tuval.addEventListener('pointerdown', e => { don.autoRotate = false; if (kilitli()) { bas = null; return; } if (mod !== 'ic') { bas = { x: e.clientX, y: e.clientY, t: 1 }; return; } bas = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, id: e.pointerId }; tuval.setPointerCapture(e.pointerId); });
  tuval.addEventListener('pointermove', e => { if (mod !== 'ic') return; if (bas && bas.id === e.pointerId) { if (!bas.k && Math.hypot(e.clientX - bas.sx, e.clientY - bas.sy) > 6) { bas.k = 1; if (tur) turBitir(); bakis = null; el = true; } if (bas.k) { const h = tel ? .0062 : .0042; sapma += (e.clientX - bas.x) * h; egim = Math.max(-1.1, Math.min(1, egim + (e.clientY - bas.y) * h)); kirli = true; } bas.x = e.clientX; bas.y = e.clientY; } else if (!tel && !kilitli() && e.pointerType === 'mouse') { const p = yerNokta(e); halka.visible = !!p && okP(p.x, p.z); if (p) halka.position.set(p.x, .02, p.z); kirli = true; } });
  tuval.addEventListener('pointerup', e => { if (mod === 'ic' && bas && !bas.k) { const p = yerNokta(e); if (p) { kes(); el = false; yuru(p.x, p.z); } } bas = null; el = false; }); tuval.addEventListener('pointercancel', () => { bas = null; el = false; }); tuval.addEventListener('pointerleave', () => { halka.visible = false; kirli = true; });
  const TU = { KeyW: 'i', ArrowUp: 'i', KeyS: 'g', ArrowDown: 'g', KeyA: 'l', KeyD: 'r', ArrowLeft: 'dl', ArrowRight: 'dr' };
  tuval.addEventListener('keydown', e => { if (mod === 'ic' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { if (e.code === 'KeyE') { lamCevir(); return; } if (e.code === 'KeyG') { akCevir(); return; } } kos = e.shiftKey; const t = TU[e.code]; if (!t || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (mod === 'ic') { if (!tus[t]) kes(); tus[t] = 1; } else { const s = { dl: -.12, dr: .12, l: -.12, r: .12 }[t]; if (s) { don.autoRotate = false; kam.position.sub(don.target).applyAxisAngle(V3(0, 1, 0), s).add(don.target); don.update(); } else zoom(t === 'i' ? .88 : 1.14); } });
  tuval.addEventListener('keyup', e => { kos = e.shiftKey; delete tus[TU[e.code]]; }); tuval.addEventListener('blur', () => { for (const k in tus) delete tus[k]; });
  const zoom = k => { const v = kam.position.clone().sub(don.target), u = Math.max(don.minDistance, Math.min(don.maxDistance, v.length() * k)); kam.position.copy(don.target).add(v.setLength(u)); don.update(); kirli = true; };
  $$('[data-zoom]').forEach(b => b.addEventListener('click', () => { don.autoRotate = false; zoom(b.dataset.zoom === '+' ? .8 : 1.25); }));
  $$('[data-mod]').forEach(b => b.addEventListener('click', () => gecis(b.dataset.mod)));
  $$('[data-git]').forEach(b => b.addEventListener('click', () => { kes(); git(b.dataset.git); }));
  $('[data-tur]').addEventListener('click', () => { if (tur) kes(); else { kes(); turBasla(); } });
  $('[data-esya]').addEventListener('click', e => { esyali = !esyali; if (G) G.esya(esyali).then(() => { kirli = true; }); gorunum(); e.currentTarget.textContent = esyali ? 'Eşyaları kaldır' : 'Eşyaları koy'; izgara(); if (!okP(...poz)) { const h = yakin(...poz); poz[0] = (h[0] + .5) * AD; poz[1] = (h[1] + .5) * AD; } r.shadowMap.needsUpdate = true; kirli = true; });
  const lamB = $('[data-lamba]'), akB = $('[data-aksam]'), lamYaz = () => { if (G && sonOda) { const v = G.ODA[sonOda].hedef; lamB.textContent = v ? 'Lambayı söndür' : 'Lambayı yak'; lamB.setAttribute('aria-pressed', !!v); lamB.hidden = sonOda === 'balkon'; } };
  const lamCevir = () => { if (!G || !sonOda) return; G.lamba(sonOda, G.ODA[sonOda].hedef ? 0 : 1); lamYaz(); kirli = true; }, akCevir = () => { if (!G) return; aksamH = aksamH ? 0 : 1; for (const k in G.ODA) G.lamba(k, aksamH || G.LOS.includes(k) ? 1 : 0); akB.textContent = aksamH ? 'Gündüz olsun' : 'Akşam olsun'; akB.setAttribute('aria-pressed', !!aksamH); lamYaz(); kirli = true; };
  lamB.addEventListener('click', lamCevir); akB.addEventListener('click', akCevir);
  const oyB = $('[data-oyun]'), kilitli = () => document.pointerLockElement === tuval; function oyunYap(v) { if (oyun === v) return; oyun = v; kok.classList.toggle('oyun', v); oyB.textContent = v ? 'Geri dön' : 'Evde dolaş'; oyB.setAttribute('aria-pressed', v); kes(); if (v) { if (mod !== 'ic') gecis('ic'); if (!tam) tamYap(true); tuval.focus(); if (!tel) { try { tuval.requestPointerLock()?.catch?.(() => {}); } catch {} } } else { if (kilitli()) document.exitPointerLock(); if (tam) tamYap(false); } }
  oyB.addEventListener('click', () => oyunYap(!oyun)); document.addEventListener('pointerlockchange', () => { kok.classList.toggle('kilitli', kilitli()); halka.visible = false; if (!kilitli() && oyun) oyunYap(false); });
  document.addEventListener('mousemove', e => { if (!kilitli()) return; sapma -= Math.max(-120, Math.min(120, e.movementX)) * .0021; egim = Math.max(-1.35, Math.min(1.35, egim - Math.max(-120, Math.min(120, e.movementY)) * .0021)); kirli = true; });
  { const c = $('.gez__cubuk'), t = c.firstElementChild; let id = null; const yap = e => { const b = c.getBoundingClientRect(), R = b.width / 2; let x = (e.clientX - b.left - R) / (R * .72), y = (e.clientY - b.top - R) / (R * .72); const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } cub[0] = x; cub[1] = y; t.style.transform = `translate(${x * R * .6}px,${y * R * .6}px)`; kirli = true; };
    c.addEventListener('pointerdown', e => { id = e.pointerId; c.setPointerCapture(id); kes(); yap(e); e.preventDefault(); }); c.addEventListener('pointermove', e => { if (e.pointerId === id) yap(e); }); const bit = () => { id = null; cub[0] = cub[1] = 0; t.style.transform = ''; }; c.addEventListener('pointerup', bit); c.addEventListener('pointercancel', bit); }
  const tamB = $('[data-tam]'), tamYap = v => { tam = v; kok.classList.toggle('tam', v); document.documentElement.classList.toggle('kilit', v); tamB.textContent = v ? 'Küçült' : 'Tam ekran'; tamB.setAttribute('aria-pressed', v); don.enableZoom = v; tuval.style.touchAction = v ? 'none' : 'pan-y'; olcu(); }; tamB.addEventListener('click', () => tamYap(!tam)); addEventListener('keydown', e => { if (e.key === 'Escape' && tam) { if (oyun) oyunYap(false); else tamYap(false); tamB.focus(); } });

  /* döngü */
  const odaEl = $('.gez__oda'); let son = performance.now(); const dene = (dx, dz) => { if (okP(poz[0] + dx, poz[1])) poz[0] += dx; if (okP(poz[0], poz[1] + dz)) poz[1] += dz; };
  function kare(t) {
    requestAnimationFrame(kare); const dt = Math.min(.05, (t - son) / 1000); son = t; if (!gor || document.hidden) return;
    if (mod === 'ic') {
      if (tus.dl) { sapma += 1.7 * dt; kirli = true; } if (tus.dr) { sapma -= 1.7 * dt; kirli = true; }
      { let f = (tus.i ? 1 : 0) - (tus.g ? 1 : 0) - cub[1], y = (tus.r ? 1 : 0) - (tus.l ? 1 : 0) + cub[0]; const m = Math.max(1, Math.hypot(f, y)), v = (kos ? 3.1 : 1.8) / m, q = Math.min(1, dt * 11); hiz[0] += (f * v - hiz[0]) * q; hiz[1] += (y * v - hiz[1]) * q; const h = Math.hypot(...hiz);
        if (h > .02) { const s = Math.sin(sapma), c = Math.cos(sapma), x0 = poz[0], z0 = poz[1]; dene((-s * hiz[0] + c * hiz[1]) * dt, (-c * hiz[0] - s * hiz[1]) * dt); adimS += Math.hypot(poz[0] - x0, poz[1] - z0); kirli = true; } else hiz[0] = hiz[1] = 0; }
      if (yol) { const h = yol.L[yol.i], dx = h[0] - poz[0], dz = h[1] - poz[1], m = Math.hypot(dx, dz), fark = Math.abs(aci(yon(dx, dz) - sapma)); if (!el) { don2(yon(dx, dz), dt, 3.4); egim += (-.07 - egim) * Math.min(1, dt * 2); } yol.h += ((el || fark < .9 ? 1.7 : .35) - yol.h) * Math.min(1, dt * 5); const v = yol.h * dt; adimS += v; if (m <= v + .01) { poz[0] = h[0]; poz[1] = h[1]; if (++yol.i >= yol.L.length) { const s = yol.son; yol = null; s && s(); } } else { poz[0] += dx / m * v; poz[1] += dz / m * v; } kirli = true; }
      else if (bakis) { if (don2(bakis[0], dt, 2.4)) { const s = bakis[1]; bakis = null; s && s(); } kirli = true; }
      if (G) { if (aksam !== aksamH) { aksam = az ? aksamH : aksam + Math.sign(aksamH - aksam) * Math.min(Math.abs(aksamH - aksam), dt * 1.1); isikAyar(); G.gunduz(aksam); } const O = G.oda(sonOda || 'antre'); if (G.adim(dt, sonOda)) kirli = true; if (F && F.adim(dt, poz)) kirli = true; const fp = O.poz - poz2; if (!poz2) poz2 = O.poz; else if (Math.abs(fp) > .01) { poz2 += fp * Math.min(1, dt * 2.6); kirli = true; } r.toneMappingExposure = poz2; }
      kam.position.set(poz[0], goz + (az ? 0 : Math.sin(adimS * 2 * Math.PI / .78) * .011), poz[1]); kam.rotation.set(egim, sapma, 0);
    } else don.update();
    if (!kirli) return; kirli = false; if (G || mod !== 'ic' || kok.classList.contains('gercek-yok')) r.render(sahne, kam); etiketYaz();
    if (mod === 'ic') { haritaCiz(); const o = icinde(poz[0], poz[1], .13) || ODALAR[0]; if (o.id !== sonOda) { sonOda = o.id; odaEl.textContent = o.kisa + (o.m2 ? ', ' + o.m2 + ' m²' : ''); $$('[data-git]').forEach(b => b.setAttribute('aria-pressed', b.dataset.git === o.id)); lamYaz(); } }
  }
  new ResizeObserver(olcu).observe(alan); new IntersectionObserver(e => { gor = e[0].isIntersecting; kirli = true; }).observe(alan);
  const hs = location.hash.slice(1), oda = ODALAR.find(o => o.id === hs && o.goz);
  if (oda) git(oda.id); else if (hs === 'bina' || hs === 'daire') gecis(hs); else git('salon');
  if (location.hostname === 'localhost') window.GZ = { okP, gorur, get F() { return F; }, FILM, bak(x, z, bx, bz, e = -.1) { kes(); poz[0] = x; poz[1] = z; sapma = yon(bx - x, bz - z); egim = e; kirli = true; }, r, get G() { return G; }, ton(t) { r.toneMapping = t; kirli = true; }, poz };
  kok.classList.add('hazir'); requestAnimationFrame(kare);
  /* gerçekçi model arkada iner, hazır olunca yerine geçer */
  const cb = $('.gez__inen'), iz = a => { if (location.hostname === 'localhost') (window.IZ ??= []).push(a + ' ' + performance.now().toFixed(0)); }; gercekKur({ r, sahne, odalar: ODALAR, tel, V: '74299dac', ilerle: v => { cb.textContent = 'Ev hazırlanıyor, %' + Math.round(v * 100); } }).then(async g => {
    g.kok.visible = false; daire.add(g.kok); if (!esyali) await g.esya(false); const eski = [mod, gKabuk.visible]; g.kok.updateMatrixWorld(true); [gKabuk, gZemin, gSabit, gEsya, gTavan].forEach(q => { q.visible = false; }); g.kok.visible = true; if (mod === 'ic') { gokM.material.uniforms.p.value = 1; r.toneMapping = THREE.CustomToneMapping; }
    iz('indi'); { const v = [site.visible, daire.visible]; site.visible = daire.visible = true; try { await g.derle(sahne, kam); } catch {} [site.visible, daire.visible] = v; } iz('derlendi');
    if (mod !== 'ic') { site.visible = true; daire.visible = true; const sp = site.position.clone(); site.position.set(-BIZ.x, -(SU + KATIM * KY), -BIZ.y); site.updateMatrixWorld(true); g.hepsi(); site.position.copy(sp); } else g.hepsi(); iz('olculdu');
    try { const D = await (await fetch('film/durak.json?v=74299dac')).json(); F = filmKur({ r, sahne, kok: g.kok, gizle: () => [...g.camlar, ...g.aynalar.map(a => a.R).filter(R => R.visible)], D, ek: tel || Math.min(screen.width, screen.height) < 700 ? '_k' : '', V: '74299dac', gorur, degisti: () => { kirli = true; } }); await F.hazir(poz); iz('film'); } catch (e) { console.warn('Film kareleri yok', e); F = null; }
    try { await r.compileAsync(sahne, kam); } catch {} const f = () => { G = g; const m = mod, p = [...poz], a = sapma, e = egim, y = yol, b = bakis, t = tur; daire.visible = m !== 'bina'; site.visible = m !== 'daire'; gorunum(); isikAyar(); poz2 = 0; lamYaz(); kok.classList.add('gercek'); perdeEl.classList.remove('on'); kirli = true; }; if (az || mod !== 'ic') f(); else { perdeEl.classList.add('on'); setTimeout(f, 320); }
  }).catch(e => { console.warn('Gerçekçi model açılamadı', e); gorunum(); if (mod) isikAyar(); kok.classList.add('gercek-yok'); });
}
try { basla(); } catch (e) { console.warn('3B açılamadı', e); kok.classList.add('olmadi'); }
