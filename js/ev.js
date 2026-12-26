// Evin içi: her durakta ışın izlemeyle çekilmiş 360° fotoğraf, hafif bir gövdeye yansıtılır. Işık hesabı yoktur, tek gölgelendirici vardır.
// Takılmama kuralı: ekran kartına bir karede en çok birkaç küçük karo gider, resim çözme işi ana akışın dışında yapılır.
// Dosya uzantıları bilerek .webp: indirme yöneticileri (IDM) .bin/.dat isteğini kapıp sayfaya boş yanıt bırakıyor.
import * as THREE from 'three';

async function indir(u, ilerle) {
  const c = await fetch(u); if (!c.ok) throw new Error(u + ' ' + c.status); if (!c.body || !ilerle) return c.arrayBuffer();
  const o = c.body.getReader(), p = []; let n = 0; for (;;) { const { done, value } = await o.read(); if (done) break; p.push(value); n += value.length; ilerle(value.length); }
  const b = new Uint8Array(n); let k = 0; for (const q of p) { b.set(q, k); k += q.length; } return b.buffer;
}
async function ac(buf) { const b = new Uint8Array(buf, 0, 2); return b[0] !== 31 || b[1] !== 139 ? buf : new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }

function coz(buf) { // ev.webp → duvar (k), üst dolap ve tavan (t), eşya (e)
  const hn = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hn))), B = new Uint8Array(buf, 4 + hn); let k = 0;
  const al = (nv, nk, ad) => { const N = nv * nk, o = new Uint16Array(nv * ad); for (let c = 0; c < nk; c++) { let s = 0; for (let i = 0; i < nv; i++) { const j = k + c * nv + i; s = (s + (B[j] | B[N + j] << 8)) & 65535; o[i * ad + c] = s; } } k += 2 * N; return o; };
  return h.p.map(([g, nv, ni]) => {
    const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let y = 0; for (let i = 0; i < ni; i++) { const v = y - (B[k + i] | B[k + ni + i] << 8 | B[k + 2 * ni + i] << 16); I[i] = v; if (v === y) y++; } k += 3 * ni;
    const P = al(nv, 3, 4), U = al(nv, 2, 2), G = new THREE.BufferGeometry(); G.setIndex(new THREE.BufferAttribute(I, 1)); G.setAttribute('position', new THREE.BufferAttribute(P, 4, true)); G.setAttribute('uv', new THREE.BufferAttribute(U, 2, true));
    G.boundingSphere = new THREE.Sphere(new THREE.Vector3(.5, .5, .5), 1); return { g, G, mn: h.mn, gen: h.gen };
  });
}

const U = { aG: { value: null }, aL: { value: null }, aD: { value: null }, bG: { value: null }, bL: { value: null }, bD: { value: null }, sG: { value: null }, sL: { value: null }, tG: { value: null }, tL: { value: null }, aP: { value: new THREE.Vector3() }, bP: { value: new THREE.Vector3() }, w: { value: new THREE.Vector2() }, kg: { value: new THREE.Color(1, 1, 1) }, kl: { value: 0 } };
const BAS = `precision highp float;uniform samplerCube aG,aL,aD,bG,bL,bD,sG,sL;uniform sampler2D tG,tL;uniform vec3 aP,bP,kg;uniform vec2 w;uniform float kl;varying vec3 y;
vec3 coz(vec3 t){return .006*(exp2(10.*t)-1.);}
vec3 kup(samplerCube g,samplerCube l,vec3 v){vec3 c=vec3(0.);if(kg.g>0.)c+=coz(textureLod(g,v,0.).rgb)*kg;if(kl>0.)c+=coz(textureLod(l,v,0.).rgb)*kl;return c;}`;
const VS = 'varying vec3 y;varying vec2 vU;void main(){vU=uv;y=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(y,1.);}';
const SON = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
const FS_EV = BAS + `varying vec2 vU;
float gor(samplerCube s,vec3 v,vec3 p){ // bu yüzey o fotoğrafta görünüyor mu; göz tam duraktaysa hepsi görünür
  float yk=smoothstep(.02,.14,distance(cameraPosition,p));if(yk<=0.)return 1.;
  vec2 q=textureLod(s,v,0.).rg;float r=length(v),m=.25*exp(q.r*4.39928);
  return mix(1.,smoothstep(.3,.9,q.g)*(1.-smoothstep(.014+.011*r,.028+.021*r,r-m))*(1.-smoothstep(.12+.05*r,.2+.09*r,m-r)),yk);}
float aci(vec3 v){vec3 d=normalize(v);return length(cross(dFdx(d),dFdy(d)));} // bir ekran noktasının o duraktan kapladığı açı
void main(){vec3 va=y-aP,vb=y-bP;float e=max(aci(y-cameraPosition),1e-12),qa=smoothstep(.04,.16,aci(va)/e),qb=smoothstep(.04,.16,aci(vb)/e);
  float a=w.x>0.?w.x*gor(aD,va,aP):0.,b=w.y>0.?w.y*gor(bD,vb,bP):0.,s=a+b,k=0.;vec3 c=vec3(0.);
  if(s>0.){a*=max(qa,.001);b*=max(qb,.001);if(a>0.)c+=a*kup(aG,aL,va);if(b>0.)c+=b*kup(bG,bL,vb);c/=a+b;k=smoothstep(0.,.011,s)*(a*qa+b*qb)/(a+b);}
  if(k<.995){vec3 t=vec3(0.);if(kg.g>0.)t+=coz(textureLod(tG,vU,0.).rgb)*kg;if(kl>0.)t+=coz(textureLod(tL,vU,0.).rgb)*kl;c=mix(t,c,k);}
  gl_FragColor=vec4(c,1.);` + SON;
const FS_MAKET = BAS + 'varying vec2 vU;void main(){if(y.y>1.6)discard;vec3 t=vec3(0.);if(kg.g>0.)t+=coz(texture2D(tG,vU).rgb)*kg;if(kl>0.)t+=coz(texture2D(tL,vU).rgb)*kl;gl_FragColor=vec4(t,1.);' + SON;
const FS_DIS = BAS + `float gor(samplerCube s,vec3 v,vec3 p){float yk=smoothstep(.02,.14,distance(cameraPosition,p));if(yk<=0.)return 1.;vec2 q=textureLod(s,v,0.).rg;return mix(1.,smoothstep(.3,.9,q.g)*step(.985,q.r),yk);}
void main(){vec3 va=y-aP,vb=y-bP;float a=w.x>0.?w.x*gor(aD,va,aP):0.,b=w.y>0.?w.y*gor(bD,vb,bP):0.,s=a+b,k=smoothstep(0.,.011,s);vec3 c=vec3(0.);
  if(a>0.)c+=a*kup(aG,aL,va);if(b>0.)c+=b*kup(bG,bL,vb);c/=max(s,1e-6);if(k<.995)c=mix(kup(sG,sL,y-vec3(2.6,1.6,2.1)),c,k);gl_FragColor=vec4(c,1.);` + SON;

export async function evKur({ r, tel, V, gorur, ilerle, degisti }) {
  const gl = r.getContext(), kucuk = tel || Math.min(screen.width, screen.height) < 700 || (navigator.deviceMemory || 8) < 8 || gl.getParameter(gl.MAX_CUBE_MAP_TEXTURE_SIZE) < 2048, ek = kucuk ? '_k' : '', v = '?v=' + V;
  let inen = 0, top = kucuk ? 3e6 : 7e6; const say = n => { inen += n; ilerle?.(Math.min(.97, inen / top)); };

  /* ham küp dokular: yeri bir kez ayrılır, sonra karo karo doldurulur */
  const kupDoku = (F, renk) => { const t = new THREE.CubeTexture(), h = gl.createTexture(); r.state.bindTexture(gl.TEXTURE_CUBE_MAP, h); gl.texStorage2D(gl.TEXTURE_CUBE_MAP, 1, gl.RGBA8, F, F);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_CUBE_MAP, a, b);
    const p = r.properties.get(t); p.__webglTexture = h; p.__webglInit = true; p.__version = 0; t.boy = F; t.sil = () => { gl.deleteTexture(h); r.properties.remove(t); }; return t; };
  const karo = (t, yuz, x, z, b) => { r.state.activeTexture(gl.TEXTURE0); r.state.bindTexture(gl.TEXTURE_CUBE_MAP, r.properties.get(t).__webglTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + yuz, 0, x, z, gl.RGBA, gl.UNSIGNED_BYTE, b); };
  const bosK = kupDoku(1); for (const k of ['aG', 'aL', 'aD', 'bG', 'bL', 'bD', 'sG', 'sL']) U[k].value = bosK;
  const bos2 = new THREE.DataTexture(new Uint8Array([90, 88, 84, 255]), 1, 1); bos2.needsUpdate = true; U.tG.value = U.tL.value = bos2;
  const bmp = b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });

  /* yükleme kuyruğu: her karede süre bütçesi kadar karo */
  const Q = []; let hizli = true; // ilk açılışta perde kapalıyken bütçe geniştir
  const pompa = () => { const t = performance.now(), but = hizli ? 14 : 2; let n = 0; while (Q.length && (n === 0 || performance.now() - t < but) && n < (hizli ? 8 : kucuk ? 1 : 2)) { Q.shift()(); n++; } return n; };
  const HAV = new Map(), sinir = kucuk ? 14 : 12;
  const paket = (ad, s) => { let p = HAV.get(ad); if (p) { HAV.delete(ad); HAV.set(ad, p); return p; }
    p = indir(`film/${ad}.webp${v}`, s && say).then(b => { const d = new DataView(b), n = d.getUint32(0, true), F = d.getUint32(4, true), P = []; let k = 8 + 4 * n; for (let i = 0; i < n; i++) { const u = d.getUint32(8 + 4 * i, true); P.push(new Blob([new Uint8Array(b, k, u)], { type: 'image/webp' })); k += u; } return { F, P }; });
    HAV.set(ad, p); p.catch(() => HAV.delete(ad)); for (const k of HAV.keys()) { if (HAV.size <= sinir) break; if (k !== ad) HAV.delete(k); } return p; };
  async function doldur(P, L, gecerli) { // L: [parça no, doku, yüz, x, y]
    let s = 0; const isci = async () => { while (s < L.length && gecerli()) { const [i, t, yuz, x, z] = L[s++], b = await bmp(P[i]); await new Promise(ok => Q.push(() => { if (gecerli()) karo(t, yuz, x, z, b); b.close(); ok(); })); } };
    await Promise.all([isci(), isci(), isci()]); return gecerli();
  }
  const renkL = (F, t) => Array.from({ length: 24 }, (_, i) => [i, t, i >> 2, (i & 1) * F / 2, (i >> 1 & 1) * F / 2]);

  const [parca, J] = await Promise.all([indir('film/ev.webp' + v, say).then(ac).then(coz), fetch('film/durak.json' + v).then(c => c.json())]), D = J.D, DP = D.map(d => new THREE.Vector3(d[0], 1.6, d[1]));
  const no = k => Object.keys(J.ort[k]).map(Number).filter(n => n >= 0), BOSD = no("bg"), DOLU = no("g");
  const mal = (fragmentShader, ek2) => new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader, side: THREE.DoubleSide, ...ek2 }), evM = mal(FS_EV), maM = mal(FS_MAKET), disM = mal(FS_DIS, { side: THREE.BackSide, depthTest: false, depthWrite: false });
  const kok = new THREE.Group(), gr = {}; for (const p of parca) { const m = new THREE.Mesh(p.G, evM); m.position.set(...p.mn); m.scale.setScalar(p.gen); m.frustumCulled = false; m.updateMatrix(); m.matrixAutoUpdate = false; gr[p.g] = m; kok.add(m); }
  const dis = new THREE.Mesh(new THREE.SphereGeometry(45, 24, 16), disM); dis.position.set(2.6, 1.6, 2.1); dis.renderOrder = -1; dis.frustumCulled = false; kok.add(dis);

  /* yuvalar: asıl kare, dolgu karesi, bir sonraki kare */
  const YUVA = [0, 1, 2].map(() => ({ no: -1, bos: false, G: null, L: null, D: null, g: false, l: false, nesil: 0, is: null }));
  let ana = null, dolgu = null, esyasiz = false, wa = 0, wb = 0, gece = 0, geceH = 0, lam = 0, lamH = 0, dur = 0, hizX = 0, hizZ = 0, sonX = 0, sonZ = 0, acik = true, SEC = null;
  const isikK = g => { const m = lam, k = g; U.kg.value.setRGB(1 + (.010 * (1 - m) - 1) * k, 1 + (.014 * (1 - m) - 1) * k, 1 + (.024 * (1 - m) - 1) * k); U.kl.value = m; };
  const gerek = () => ({ g: !(gece === 1 && geceH === 1 && lam === 1 && lamH === 1), l: lam > 0 || lamH > 0 }); // hangi katmanlar elde olmalı
  const tamam = y => { const n = gerek(); return y.no >= 0 && y.bos === esyasiz && y.d && (!n.g || y.g) && (!n.l || y.l); };
  const bagla = (h, y) => { U[h + 'G'].value = y?.G || bosK; U[h + 'L'].value = y?.L || bosK; U[h + 'D'].value = y?.D || bosK; if (y) U[h + 'P'].value.copy(DP[y.no]); };
  async function yukle(y, no, bosM = esyasiz) {
    if (y.no !== no || y.bos !== bosM) { y.nesil++; y.no = no; y.bos = bosM; y.g = y.l = y.d = y.dIs = false; } const n = y.nesil, G = gerek(), gec = () => y.nesil === n, is = [];
    for (const k of ['g', 'l']) if (G[k] && !y[k]) is.push(paket(`${no}_${bosM ? 'b' : ''}${k}${ek}`, hizli).then(async p => { if (!gec()) return; const K = k.toUpperCase(); if (y[K] && y[K].boy !== p.F) { y[K].sil(); y[K] = null; } y[K] ??= kupDoku(p.F); y.D ??= kupDoku(512);
      const L = renkL(p.F, y[K]); if (!y.d && !y.dIs) { y.dIs = true; for (let i = 0; i < 6; i++) L.push([24 + i, y.D, i, 0, 0]); if (await doldur(p.P, L, gec)) y[k] = y.d = true; y.dIs = false; } else if (await doldur(p.P, L, gec)) y[k] = true; }));
    y.is = Promise.all(is); try { await y.is; } catch (e) { if (gec()) { y.no = -1; y.nesil++; y.dIs = false; } dur = performance.now() + 4000; throw e; } finally { y.is = null; } return y;
  }
  const uz = (i, x, z) => Math.hypot(D[i][0] - x, D[i][1] - z), aday = () => esyasiz ? BOSD : DOLU;
  function enIyi(x, z, haric) { let e = -1, m = 1e9, e2 = -1, m2 = 1e9; const p = [x, z]; for (const i of aday()) { if (haric.includes(i)) continue; const q = uz(i, x, z) - (ana?.no === i ? .12 : 0); if (q < m2) { m2 = q; e2 = i; } if (q < m && q < (esyasiz ? 4 : 2.6) && (q < .05 || gorur(p, D[i]))) { m = q; e = i; } } return [e < 0 ? e2 : e, e >= 0]; }

  /* atlas: hiçbir fotoğrafın o an göstermediği yüzey için; açılışta küçük, sonra tam */
  const ATL = {}; const atlas = (ad, s) => ATL[ad] ??= indir(`film/${ad}.webp${v}`, s && say).then(b => bmp(new Blob([b], { type: 'image/webp' }))).then(b => { const t = new THREE.Texture(b); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; t.onUpdate = () => { t.onUpdate = null; b.close(); }; return new Promise(ok => Q.push(() => { r.initTexture(t); ok(t); })); }).catch(e => { delete ATL[ad]; throw e; });
  const atlasKoy = async () => { const n = gerek(), o = esyasiz ? 'b' : ''; const [g, l] = await Promise.all([n.g ? atlas(`atlas_${o}g${ek}`, hizli) : null, n.l ? atlas(`atlas_${o}l${ek}`, hizli) : null]); if ((o === 'b') !== esyasiz) return; if (g) U.tG.value = g; if (l) U.tL.value = l; degisti(); };
  const DISK = {}; const disari = k => DISK[k] ??= paket('dis_' + k + '_k').then(async p => { const t = kupDoku(p.F); await doldur(p.P, renkL(p.F, t), () => true); U['s' + k.toUpperCase()].value = t; degisti(); }).catch(() => { delete DISK[k]; });

  const ortal = () => { if (!ana) return 1; const a = J.ort[esyasiz ? 'bg' : 'g'][ana.no] ?? .3, b = J.ort[esyasiz ? 'bl' : 'l'][ana.no] ?? .3; return Math.max(.0015, a * U.kg.value.g + b * U.kl.value); };
  const api = {
    kok, gr, YUVA, D, U, get ana() { return ana; }, get esyasiz() { return esyasiz; }, get gece() { return gece; }, get lam() { return lamH; }, get mesgul() { return Q.length; },
    poz() { return Math.max(.36, Math.min(7 + 8 * gece, (.63 - .20 * gece) / Math.pow(ortal(), .86))); },
    pompa,
    gorunus(maket) { acik = !maket; for (const k in gr) gr[k].material = maket ? maM : evM; gr.t.visible = !maket; gr.e.visible = !esyasiz; dis.visible = !maket; },
    async hazir(p, s) { hizli = true; [sonX, sonZ] = p; const y = YUVA[0]; await Promise.all([yukle(y, enIyi(p[0], p[1], [])[0]), atlasKoy().catch(() => {})]); ana = y; wa = 1; wb = 0; bagla('a', y); bagla('b', null); U.w.value.set(1, 0); hizli = false; disari('g'); },
    async esya(v) { // eşyalı ve eşyasız ev ayrı çekilmiş iki fotoğraf takımıdır
      if (esyasiz === !v) return; const bosM = !v, y = YUVA.find(q => q !== ana && q !== dolgu) || YUVA.find(q => q !== ana); if (y === dolgu) { dolgu = null; wb = 0; U.w.value.y = 0; }
      const eski = esyasiz; esyasiz = bosM; const no = enIyi(sonX, sonZ, [])[0]; esyasiz = eski; api.kilit = true;
      try { const n = gerek(), o = bosM ? 'b' : ''; const [, g, l] = await Promise.all([yukle(y, no, bosM), n.g ? atlas(`atlas_${o}g${ek}`) : null, n.l ? atlas(`atlas_${o}l${ek}`) : null]); esyasiz = bosM; if (g) U.tG.value = g; if (l) U.tL.value = l; ana = y; dolgu = null; wa = 1; wb = 0; bagla('a', y); bagla('b', null); U.w.value.set(1, 0); gr.e.visible = v; degisti(); } finally { api.kilit = false; }
    },
    isik(g, l) { geceH = g; lamH = l; atlasKoy().catch(() => {}); if (lamH) disari('l'); },
    hizla(p, h) { hizX = h[0]; hizZ = h[1]; },
    /* her karede: ışığı yumuşat, en yakın fotoğrafa geç, sıradakini hazırla */
    adim(dt, p, az) {
      let d = pompa() > 0; const vx = (p[0] - sonX) / Math.max(dt, .004), vz = (p[1] - sonZ) / Math.max(dt, .004), q = Math.min(1, dt * 5); hizX += (vx - hizX) * q; hizZ += (vz - hizZ) * q; [sonX, sonZ] = p;
      if (!acik || !ana) return d;
      if ((gece !== geceH || lam !== lamH) && tamam(ana)) { const f = az ? 1 : dt * 1.3; gece += Math.sign(geceH - gece) * Math.min(Math.abs(geceH - gece), f); lam += Math.sign(lamH - lam) * Math.min(Math.abs(lamH - lam), f); isikK(gece); bagla('a', ana); if (dolgu) { if (tamam(dolgu)) bagla('b', dolgu); else { dolgu = null; wb = 0; } } d = true; }
      if (api.kilit) return d; const t = performance.now();
      const gecis = wa < 1, m = Math.hypot(hizX, hizZ);
      if (!SEC || SEC.b !== esyasiz || SEC.a !== ana.no || (t - SEC.t > 90 && Math.hypot(p[0] - SEC.x, p[1] - SEC.z) + Math.abs(m - SEC.m) * .1 > .04)) { const ox = p[0] + (m > .2 ? hizX / m * 1.1 : 0), oz = p[1] + (m > .2 ? hizZ / m * 1.1 : 0), n1 = enIyi(p[0], p[1], [])[0], n2 = enIyi(ox, oz, [n1])[0]; SEC = { t, m, x: p[0], z: p[1], ox, oz, a: ana.no, b: esyasiz, n: [n1, n2, m > .2 ? enIyi(p[0], p[1], [n1, n2])[0] : -1] }; }
      const [n1, n2, n3] = SEC.n, { ox, oz } = SEC;
      if (!gecis && n1 !== ana.no) { const y = YUVA.find(q => q.no === n1 && tamam(q)); if (y) { const e = ana; ana = y; dolgu = e; bagla('a', y); bagla('b', e); wa = az ? 1 : 0; wb = 1 - wa; d = true; } }
      if (t > dur && !YUVA.some(y => y.is)) { // aynı anda tek durak iner
        const eksik = [n1, n2, n3].filter(i => i >= 0).slice(0, 2).find(i => !YUVA.some(y => y.no === i && tamam(y)));
        if (eksik !== undefined) { let y = YUVA.find(q => q.no === eksik && q.bos === esyasiz) || YUVA.find(q => q !== ana && q !== dolgu && ![n1, n2].includes(q.no)) || YUVA.find(q => q !== ana && q !== dolgu); if (!y && !gecis && dolgu) y = dolgu; if (y && !(gecis && (y === ana || y === dolgu))) { if (y === dolgu && y.no !== eksik) { dolgu = null; wb = 0; } yukle(y, eksik).then(degisti, () => {}); } }
        else for (const [i] of D.map((_, i) => [i, uz(i, ox, oz)]).filter(q => q[1] < 2.2 && aday().includes(q[0])).sort((a, b) => a[1] - b[1]).slice(0, kucuk ? 4 : 5)) { const g = gerek(), o = esyasiz ? 'b' : ''; if (g.g) paket(`${i}_${o}g${ek}`).catch(() => {}); if (g.l) paket(`${i}_${o}l${ek}`).catch(() => {}); }
      }
      if (wa < 1) { wa = Math.min(1, wa + dt * 2.6); wb = Math.max(.012, 1 - wa); d = true; }
      else { // dolgu: asıl fotoğrafın görmediği yeri en yakın öteki fotoğraf doldurur
        let iyi = null; for (const y of YUVA) if (y !== ana && !y.is && tamam(y) && (!iyi || uz(y.no, p[0], p[1]) < uz(iyi.no, p[0], p[1]) - .2)) iyi = y;
        if (iyi !== dolgu) { if (dolgu && wb > 0 && tamam(dolgu)) { wb = Math.max(0, wb - dt * .06); } else { dolgu = iyi; wb = 0; bagla('b', iyi); } d = true; } else if (dolgu && wb < .012) { wb = Math.min(.012, wb + dt * .06); d = true; } }
      U.w.value.set(wa, dolgu ? wb : 0); return d;
    },
  };
  isikK(0); return api;
}
