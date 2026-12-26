// Gerçekçi daire: Blender'da kurulan model + yüzeylere işlenmiş ışık (gündüz ve lambalar ayrı katman).
// Model dosyasının uzantısı bilerek .webp: indirme yöneticileri (IDM) .bin/.dat isteğini kapıp sayfaya boş yanıt bırakıyor.
import * as THREE from 'three';
import { Reflector } from './three/Reflector.js';
import { FILM, FILM_GLSL } from './film.js?v=c306351e';

const LOS = ['antre', 'banyo', 'wc', 'tuv', 'kiler']; // penceresi olmayanlar: lamba baştan açık

async function indir(u, ilerle) {
  const c = await fetch(u); if (!c.ok) throw new Error(u + ' ' + c.status); if (!c.body) return c.arrayBuffer();
  const o = c.body.getReader(), p = []; let n = 0; for (;;) { const { done, value } = await o.read(); if (done) break; p.push(value); n += value.length; ilerle(value.length); }
  const b = new Uint8Array(n); let k = 0; for (const q of p) { b.set(q, k); k += q.length; } return b.buffer;
}
async function ac(buf) { const b = new Uint8Array(buf); if (b[0] !== 31 || b[1] !== 139) return buf; return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }

function coz(buf) { // daire.3b.webp → parça listesi
  const hn = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hn))), B = new Uint8Array(buf, 4 + hn); let k = 0;
  const al = (nv, nk, T) => { const N = nv * nk, o = new T(N); for (let c = 0; c < nk; c++) { let s = 0; for (let i = 0; i < nv; i++) { const j = c * nv + i; s = (s + (B[k + j] | B[k + N + j] << 8)) & 65535; o[i * nk + c] = s; } } k += 2 * N; return o; };
  return h.p.map(([g, oda, m, nv, ni, ua, va, ub]) => {
    const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let y = 0; for (let i = 0; i < ni; i++) { const v = y - (B[k + i] | B[k + ni + i] << 8 | B[k + 2 * ni + i] << 16); I[i] = v; if (v === y) y++; } k += 3 * ni;
    const P = al(nv, 3, Uint16Array), n = al(nv, 3, Uint16Array), u = al(nv, 2, Uint16Array), w = al(nv, 2, Uint16Array), p = new Float32Array(nv * 3), N = new Int8Array(nv * 3), U = new Float32Array(nv * 2);
    for (let i = 0; i < nv * 3; i++) { p[i] = P[i] / 65535 * h.gen + h.mn[i % 3]; N[i] = Math.max(-127, n[i] - 128); } for (let i = 0; i < nv; i++) { U[2 * i] = u[2 * i] / 65535 * ub + ua; U[2 * i + 1] = u[2 * i + 1] / 65535 * ub + va; }
    const G = new THREE.BufferGeometry(); G.setIndex(new THREE.BufferAttribute(I, 1)); G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3, true)); G.setAttribute('uv', new THREE.BufferAttribute(U, 2)); G.setAttribute('uv1', new THREE.BufferAttribute(w, 2, true));
    return { g, oda, m, G };
  });
}

export async function gercekKur({ r, sahne, odalar, tel, V, ilerle }) {
  const kucuk = tel || Math.min(screen.width, screen.height) < 700, ek = kucuk ? '_k' : '', v = '?v=' + V, HB = ['A_gun', 'A_lamba', 'B_gun', 'B_lamba'];
  let inen = 0; const top = kucuk ? 4.25e6 : 5.1e6, say = n => { inen += n; ilerle(Math.min(.97, inen / top)); };
  const tex = async (u, renk, tekrar) => {
    const b = await createImageBitmap(new Blob([await indir(u + v, say)]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), t = new THREE.Texture(b); t.flipY = false; t.colorSpace = renk ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    if (tekrar) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); } else { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } t.needsUpdate = true; return t; };
  const MZ = await (await fetch('model/malzeme.json' + v)).json(), ad = [...new Set(Object.values(MZ).map(z => z.d).filter(Boolean))], nor = [...new Set(Object.values(MZ).filter(z => z.d && z.n).map(z => z.d))];
  const [parca, isik, D, N] = await Promise.all([indir('model/daire.3b.webp' + v, say).then(ac).then(coz), Promise.all(HB.map(h => tex(`model/${h}${ek}.webp`))), Promise.all(ad.map(a => tex(`doku/${a}.webp`, true, true))), Promise.all(nor.map(a => tex(`doku/${a}_n.webp`, false, true)))]);
  const L = Object.fromEntries(HB.map((h, i) => [h, isik[i]])), doku = Object.fromEntries(ad.map((a, i) => [a, D[i]])), dokuN = Object.fromEntries(nor.map((a, i) => [a, N[i]]));

  const kok = new THREE.Group(), gr = Object.fromEntries('kztse'.split('').map(k => [k, new THREE.Group()])); kok.add(...Object.values(gr));
  const gun = { value: new THREE.Color(1, 1, 1) }, ODA = {};
  for (const o of [...odalar, { id: 'dis', r: [[-60, -60, 60, 60]] }]) { const q = o.r[0], g = o.goz && o.id !== 'antre' ? [(o.goz[0] + (q[0] + q[2]) / 2) / 2, (o.goz[1] + (q[1] + q[3]) / 2) / 2] : [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]; ODA[o.id] = { id: o.id, lam: { value: 0 }, hedef: LOS.includes(o.id) ? 1 : 0, mn: { value: new THREE.Vector3(q[0], 0, q[1]) }, mx: { value: new THREE.Vector3(q[2], 2.7, q[3]) }, pr: { value: new THREE.Vector3(g[0], 1.3, g[1]) }, M: [], poz: 3, kirli: true }; }
  const kesit = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1.6), ON = new Map(), kesM = [];

  // kapı kasalarının koridora bakan yüzü kendi odasının değil koridorun lambasıyla aydınlanır
  const ANT = odalar.find(o => o.id === 'antre').r.map(q => `kor(vec4(${q.map(n => n.toFixed(3)).join(',')}))`).reduce((a, b) => `max(${a},${b})`);
  function malzeme(oda, m, g) {
    const at = 'kzt'.includes(g) ? 'A' : 'B', an = [oda, m, at, g === 'k'].join('|'); if (ON.has(an)) return ON.get(an); const z = MZ[m], O = ODA[oda] || ODA.dis;
    const S = new THREE.MeshStandardMaterial({ name: m, color: z.r || '#fff', roughness: z.p, metalness: z.m || 0, envMapIntensity: oda === 'balkon' ? .3 : 1 }); if (z.cift || m === 'perde' || m === 'abajur' || m === 'yaprak') S.side = THREE.DoubleSide;
    if (z.o) { S.transparent = true; S.opacity = z.o; S.depthWrite = false; } if (z.t) { S.transparent = true; S.opacity = z.t; S.side = THREE.DoubleSide; }
    const tk = (t) => { const k = t.clone(); k.repeat.set(1 / z.s[0], (z.d.startsWith('resim') ? -1 : 1) / z.s[1]); return k; };
    if (z.d) { S.map = tk(doku[z.d]); if (z.n) { S.normalMap = tk(dokuN[z.d]); S.normalScale.set(z.n, -z.n); } }
    const isikli = !z.o && m !== 'ayna'; if (isikli) { S.lightMap = L[at + '_gun']; S.lightMap.channel = 1; S.emissive.set(z.lamba ? z.r : '#000'); }
    const un = { uLam: { value: L[at + '_lamba'] }, uGun: gun, uAc: O.lam, uAn: ODA.antre.lam, uKp: { value: m === 'kapi' ? .22 : 0 }, uMn: O.mn, uMx: O.mx, uPr: O.pr, uEm: { value: z.lamba || 0 }, ...FILM };
    S.onBeforeCompile = s => {
      Object.assign(s.uniforms, un);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer;').replace('#include <project_vertex>', '#include <project_vertex>\nvYer=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer;uniform sampler2D uLam;uniform vec3 uGun,uMn,uMx,uPr;uniform float uAc,uAn,uKp,uEm;float kor(vec4 q){vec2 d=max(q.xy-vYer.xz,vYer.xz-q.zw);return 1.-smoothstep(.02,.12,max(d.x,d.y));}vec3 coz(vec3 t){return .006*(exp2(10.*t)-1.);}' + FILM_GLSL)
        .replace('#include <envmap_physical_pars_fragment>', THREE.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );', 'reflectVec = inverseTransformDirection( reflectVec, viewMatrix );\n{vec3 a=(uMx-vYer)/reflectVec,b=(uMn-vYer)/reflectVec,c=max(a,b);float t=min(min(c.x,c.y),c.z);if(t>0.)reflectVec=normalize(vYer+reflectVec*t-uPr);}'))
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=uEm*uAc;')
        .replace('#include <lights_fragment_maps>', isikli ? `
          reflectedLight.directDiffuse=vec3(0.);reflectedLight.directSpecular=vec3(0.);
          vec3 iL=coz(texture2D(lightMap,vLightMapUv).rgb)*uGun+coz(texture2D(uLam,vLightMapUv).rgb)*max(uAc,uAn*max(uKp,${ANT}))*vec3(.95,1.03,1.20);
          float kb=clamp(1.+1.5*dot(normal-nonPerturbedNormal,normalize(vec3(.35,.75,.3))),.3,1.7);
          irradiance=iL*PI*kb;
          #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
            radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);
            radiance*=mix(1.,smoothstep(0.,.12,dot(iL,vec3(.333))),.45+.55*material.roughness);
          #endif` : `
          reflectedLight.directDiffuse=vec3(0.);reflectedLight.directSpecular=vec3(0.);irradiance=vec3(0.);
          #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
            radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);
          #endif`);
      if (isikli || m === 'ayna') s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight*=mix(vec3(1.),vec3(.905,1.,1.10),uGun.g);if(fW.x+fW.y>0.){outgoingLight*=.86;vec4 f=fFilm(vYer,0.,uGun,vec3(max(uAc,uAn*max(uKp,${ANT})))*vec3(.95,1.03,1.20));outgoingLight=mix(outgoingLight,f.rgb,f.a);${z.t ? 'diffuseColor.a=mix(diffuseColor.a,1.,f.a);' : ''}}
#include <opaque_fragment>`);
      if (!isikli) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', z.o ? 'diffuseColor.a=clamp(.03+dot(totalSpecular,vec3(.333))*.6,0.,.9);outgoingLight=totalSpecular/max(diffuseColor.a,.05);\n#include <opaque_fragment>' : '#include <opaque_fragment>');
    };
    S.customProgramCacheKey = () => 'g' + isikli + (z.o ? 'c' : '') + (z.t ? 't' : ''); O.M.push(S); if (g === 'k') kesM.push(S); S.userData.un = un; ON.set(an, S); return S;
  }
  const aynalar = [], camlar = [];
  for (const p of parca) {
    const m = new THREE.Mesh(p.G, malzeme(p.oda, p.m, p.g)); if (p.g === 'z' && p.oda === 'balkon') m.position.y = .03; m.updateMatrix(); m.matrixAutoUpdate = false; m.userData = p; gr[p.g].add(m); if (p.m === 'cam') { m.renderOrder = 5; camlar.push(m); }
    if (p.m === 'ayna') { p.G.computeBoundingBox(); aynalar.push({ m, oda: p.oda, kutu: p.G.boundingBox.clone() }); }
  }
  // aynalar: gerçek yansıma, yalnız o odadayken
  for (const a of aynalar) { const s = a.kutu.getSize(new THREE.Vector3()), c = a.kutu.getCenter(new THREE.Vector3()), xe = s.x < s.z, R = new Reflector(new THREE.PlaneGeometry(xe ? s.z : s.x, s.y), { textureWidth: kucuk ? 512 : 1536, textureHeight: kucuk ? 640 : 1024, clipBias: .002, multisample: 4, color: new THREE.Color(.5, .5, .5) }), O = ODA[a.oda].mn.value, X = ODA[a.oda].mx.value;
    if (xe) { const e = c.x < (O.x + X.x) / 2 ? 1 : -1; R.position.set(c.x + e * (s.x / 2 + .002), c.y, c.z); R.rotation.y = e * Math.PI / 2; } else { const e = c.z < (O.z + X.z) / 2 ? 1 : -1; R.position.set(c.x, c.y, c.z + e * (s.z / 2 + .002)); if (e < 0) R.rotation.y = Math.PI; }
    R.visible = false; a.R = R; gr.s.add(R); }

  /* oda yansımaları + göz alışması: her odanın içinden küçük bir küre çekilir */
  let gece = 0; const pm = new THREE.PMREMGenerator(r), ck = new THREE.WebGLCubeRenderTarget(kucuk ? 64 : 128, { type: THREE.HalfFloatType, generateMipmaps: false }), kup = new THREE.CubeCamera(.05, 300, ck), px = new Uint16Array(ck.width * ck.width * 4);
  function olc(O) {
    const gx = kok.visible, tm = r.toneMapping, sa = r.shadowMap.autoUpdate, R = aynalar.map(a => a.R.visible); aynalar.forEach(a => { a.R.visible = false; }); r.toneMapping = THREE.NoToneMapping; kok.visible = true; const fw = FILM.fW.value.clone(); FILM.fW.value.set(0, 0); camlar.forEach(c => { c.visible = false; });
    kup.position.copy(O.pr.value); kup.update(r, sahne); let top2 = 0, n = 0; for (let f = 0; f < 6; f++) { if (f === 2 || f === 3) continue; r.readRenderTargetPixels(ck, 0, 0, ck.width, ck.width, px, f); for (let i = 0; i < px.length; i += 28) { const l = (THREE.DataUtils.fromHalfFloat(px[i]) + THREE.DataUtils.fromHalfFloat(px[i + 1]) + THREE.DataUtils.fromHalfFloat(px[i + 2])) / 3; top2 += Math.log(Math.max(.004, Math.min(l, .9))); n++; } }
    const ort = Math.exp(top2 / n); O.poz = Math.max(.5, Math.min(6, (.72 - .25 * gece) / Math.pow(ort, .86))); O.ort = ort; const t = pm.fromCubemap(ck.texture, O.rt); O.rt = t; O.M.forEach(m => { if (m.envMap !== t.texture) { m.envMap = t.texture; m.needsUpdate = true; } });
    O.kirli = false; FILM.fW.value.copy(fw); r.toneMapping = tm; r.shadowMap.autoUpdate = sa; kok.visible = gx; camlar.forEach(c => { c.visible = true; }); aynalar.forEach((a, i) => { a.R.visible = R[i]; });
  }
  /* gömme dolabın üstündeki gölgeli niş: pakette bu iç yüzler yok, boş kalınca dışarısı görünüyordu */
  { const n = new THREE.Mesh(new THREE.BoxGeometry(.6, .74, 2.12), new THREE.MeshBasicMaterial({ color: new THREE.Color(.045, .036, .028), side: THREE.BackSide })); n.position.set(5.22, 2.47, 16.24); gr.t.add(n); }
  let bosL = null;
  const api = {
    kok, ODA, gr, LOS, camlar, aynalar, gun,
    esya(v) { gr.e.visible = v; const uy = B => { for (const [k, S] of ON) if (k.split('|')[2] === 'A' && S.lightMap) { S.lightMap = B ? B[0] : L.A_gun; S.lightMap.channel = 1; S.userData.un.uLam.value = B ? B[1] : L.A_lamba; } api.kirlet(); };
      if (v) { uy(null); return Promise.resolve(); } bosL ??= Promise.all(['A0_gun', 'A0_lamba'].map(h => tex(`model/${h}${ek}.webp`))); return bosL.then(B => { if (!gr.e.visible) uy(B); }); },
    kesik(v) { gr.t.visible = !v; kesM.forEach(m => { m.clippingPlanes = v ? [kesit] : null; m.needsUpdate = true; }); parca.forEach(p => { if (p.m === 'perde') p.ag.visible = !v; }); },
    gunduz(k) { gece = k; gun.value.setRGB(1, 1, 1).lerp(new THREE.Color(.010, .014, .024), k); api.kirlet(); },
    lamba(id, v) { ODA[id].hedef = v; }, kirlet() { for (const k in ODA) ODA[k].kirli = true; },
    oda(id) { for (const a of aynalar) a.R.visible = a.oda === id; return ODA[id]; },
    /* her karede: lambayı yumuşat, sırası gelen bir odayı yeniden ölç */
    adim(dt, id) { let d = false; for (const k in ODA) { const O = ODA[k], f = O.hedef - O.lam.value; if (f) { O.lam.value = Math.abs(f) < .02 ? O.hedef : O.lam.value + f * Math.min(1, dt * 9); d = true; if (O.lam.value === O.hedef) { O.kirli = true; if (k === 'mutfak' || k === 'antre' || k === 'salon') ODA[k].kirli = true; } } }
      const s = ODA[id]?.kirli && ODA[id].lam.value === ODA[id].hedef ? ODA[id] : Object.values(ODA).find(o => o.kirli && o.id !== 'dis' && o.lam.value === o.hedef); if (s) { olc(s); d = true; } return d; },
    /* gölgelendiricileri arka planda derle: önce küre ölçümü, sonra ekran hali */
    async derle(sahne, kam) { const hd = r.getRenderTarget(), bosY = pm.fromCubemap(ck.texture).texture; for (const k in ODA) ODA[k].M.forEach(m => { m.envMap ??= bosY; }); r.setRenderTarget(ck, 0); const a = r.compileAsync(sahne, kam); r.setRenderTarget(hd); const b = r.compileAsync(sahne, kam); await Promise.all([a, b]); },
    hepsi() { for (const k in ODA) { ODA[k].lam.value = ODA[k].hedef; if (k !== 'dis') olc(ODA[k]); } }
  };
  gr.k.children.concat(gr.z.children, gr.t.children, gr.s.children, gr.e.children).forEach(m => { if (m.userData.G) m.userData.ag = m; });
  return api;
}
