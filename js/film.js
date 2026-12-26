// Film kareleri: her durakta ışın izlemeyle çekilmiş 360° görüntü, evin gerçek yüzeylerine yansıtılır.
// Göz durakların arasında serbest dolaşır; bir karenin göremediği yüzeyi öteki kare, o da yoksa işlenmiş ışık doldurur.
import * as THREE from 'three';

export const FILM = { // bütün malzemelerin paylaştığı değerler
  fGa: { value: null }, fLa: { value: null }, fGb: { value: null }, fLb: { value: null }, fDa: { value: null }, fDb: { value: null },
  fPa: { value: new THREE.Vector3() }, fPb: { value: new THREE.Vector3() }, fW: { value: new THREE.Vector2(0, 0) }, fAk: { value: 0 }, fPx: { value: 1 / 1024 }, fGd: { value: null }, fLd: { value: null }, fDv: { value: 0 },
};
const bos = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); bos.needsUpdate = true; for (const k of ['fGa', 'fLa', 'fGb', 'fLb', 'fGd', 'fLd']) FILM[k].value = bos;
const bosK = new THREE.WebGLCubeRenderTarget(1); FILM.fDa.value = FILM.fDb.value = bosK.texture;

export const FILM_GLSL = `
uniform sampler2D fGa,fLa,fGb,fLb;uniform samplerCube fDa,fDb;uniform vec3 fPa,fPb;uniform vec2 fW;uniform float fPx;
vec3 fCoz(vec3 t){return .006*(exp2(10.*t)-1.);}
vec2 fUv(vec3 d){return vec2(fract(.5+atan(d.x,-d.z)*.15915494),.5-asin(clamp(d.y,-1.,1.))*.31830989);}
vec3 fAl(sampler2D t,vec2 u){return fCoz(textureLod(t,u,0.).rgb);}
float fGor(samplerCube s,vec3 v,float uzak,vec3 p){ // bu yüzey o duraktan görünüyor mu; göz tam duraktaysa hepsi görünür
  float yk=smoothstep(.02,.12,length(cameraPosition-p));if(yk<=0.)return 1.;
  float r=length(v);vec3 d=v/r,a=normalize(abs(d.y)<.9?cross(d,vec3(0.,1.,0.)):cross(d,vec3(1.,0.,0.))),b=cross(d,a);float e=2.2*fPx*yk,g=1.;
  for(int i=0;i<5;i++){vec3 q=d+(i==1?a:i==2?-a:i==3?b:i==4?-b:vec3(0.))*e;float m=textureLod(s,q,0.).r;
    g=min(g,uzak>.5?step(60.,m):1.-smoothstep(.03+.012*r,.06+.024*r,r-m));}
  return mix(1.,g,yk);}
float fAc(vec3 v){vec3 d=normalize(v);return length(cross(dFdx(d),dFdy(d)));} // bir ekran pikselinin o noktadan kapladığı açı
vec4 fFilm(vec3 y,float uzak,vec3 kg,vec3 kl){vec3 va=y-fPa,vb=y-fPb;float ac=max(fAc(y-cameraPosition),1e-12),qa=1.,qb=1.;
  if(uzak<.5){qa=smoothstep(.05,.16,fAc(va)/ac);qb=smoothstep(.05,.16,fAc(vb)/ac);} // eğik ve çok büyüyen kare bulanıktır, yerini keskin olana bırakır
  float a=fW.x>0.?fW.x*fGor(fDa,va,uzak,fPa):0.,b=fW.y>0.?fW.y*fGor(fDb,vb,uzak,fPb):0.,s=a+b;vec3 c=vec3(0.);if(s<=0.)return vec4(0.);a*=max(qa,.001);b*=max(qb,.001);
  if(a>0.){vec2 u=fUv(normalize(va));c+=a*(fAl(fGa,u)*kg+fAl(fLa,u)*kl);}
  if(b>0.){vec2 u=fUv(normalize(vb));c+=b*(fAl(fGb,u)*kg+fAl(fLb,u)*kl);}
  return vec4(c/(a+b),smoothstep(0.,.011,s)*(a*qa+b*qb)/(a+b));}`;

export function filmKur({ r, sahne, kok, gizle, D, ek, V, gorur, degisti }) {
  const uz = ek ? 512 : 1024, derin = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'varying vec3 w;uniform vec3 o;void main(){gl_FragColor=vec4(length(w-o),0.,0.,1.);}', uniforms: { o: { value: new THREE.Vector3() } } });
  FILM.fPx.value = 1 / uz * 2;
  const kup = () => new THREE.WebGLCubeRenderTarget(uz, { type: THREE.HalfFloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
  const YUVA = [0, 1].map(() => ({ no: -1, w: 0, h: 0, kup: kup() })), kam = new THREE.CubeCamera(.03, 100, YUVA[0].kup), HAV = new Map(), BLOB = new Map(); let acik = true, sira = null, son = -1, dur = 0;
  const blob = (i, k) => { const a = i + k; if (!BLOB.has(a)) BLOB.set(a, fetch(`film/${i}_${k}${ek}.webp?v=${V}`).then(c => { if (!c.ok) throw new Error('film ' + a); return c.blob(); }).catch(e => { BLOB.delete(a); throw e; })); return BLOB.get(a); };
  const tex = async (i, k) => { const b = await createImageBitmap(await blob(i, k), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), t = new THREE.Texture(b); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; t.onUpdate = () => { t.onUpdate = null; b.close(); }; r.initTexture(t); return t; };
  const al = i => { let q = HAV.get(i); if (q) { HAV.delete(i); HAV.set(i, q); return q; } q = Promise.all([tex(i, 'g'), tex(i, 'l')]); HAV.set(i, q); q.catch(() => HAV.delete(i)); for (const [k, e] of HAV) { if (HAV.size <= (ek ? 5 : 6)) break; if (YUVA.some(y => y.no === k) || k === i) continue; HAV.delete(k); e.then(t => t.forEach(x => x.dispose())).catch(() => {}); } return q; };
  function derinlik(y, p) {
    const acK = [], eskiO = sahne.overrideMaterial, bg = sahne.background, tm = r.toneMapping; for (const c of sahne.children) if (c.visible) { acK.push(c); c.visible = false; } let u = kok; const zin = []; while (u) { zin.push([u, u.visible]); u.visible = true; u = u.parent; }
    const kard = []; for (const [n] of zin) if (n.parent && n !== kok) for (const c of n.children) if (!zin.some(z => z[0] === c) && c.visible) { kard.push(c); c.visible = false; } const gz = gizle(); gz.forEach(m => { m.visible = false; });
    sahne.overrideMaterial = derin; sahne.background = null; r.toneMapping = THREE.NoToneMapping; derin.uniforms.o.value.copy(p); const cr = new THREE.Color(), ca = r.getClearAlpha(); r.getClearColor(cr); r.setClearColor(new THREE.Color(1000, 0, 0), 1); kam.position.copy(p); kam.renderTarget = y.kup; kam.update(r, sahne); r.setClearColor(cr, ca);
    sahne.overrideMaterial = eskiO; sahne.background = bg; r.toneMapping = tm; gz.forEach(m => { m.visible = true; }); kard.forEach(c => { c.visible = true; }); zin.forEach(([n, v]) => { n.visible = v; }); acK.forEach(c => { c.visible = true; });
  }
  Promise.all([tex('dis', 'g'), tex('dis', 'l')]).then(([g, l]) => { FILM.fGd.value = g; FILM.fLd.value = l; FILM.fDv.value = 1; degisti(); }).catch(() => {});
  const P = D.map(d => new THREE.Vector3(d[0], 1.6, d[1])), uygula = () => { const [a, b] = YUVA; FILM.fW.value.set(acik ? a.w : 0, acik ? b.w : 0); };
  const enYakin = p => { let e = -1, m = 1e9, e2 = -1, m2 = 1e9; for (let i = 0; i < D.length; i++) { const q = Math.hypot(D[i][0] - p[0], D[i][1] - p[1]) - (i === son ? .12 : 0); if (q < m2) { m2 = q; e2 = i; } if (q < m && q < 2.6 && (q < .05 || gorur(p, D[i]))) { m = q; e = i; } } return e < 0 ? e2 : e; };
  const yakin2 = (p, i) => { let e = -1, m = 1e9; for (let k = 0; k < D.length; k++) { if (k === i) continue; const q = Math.hypot(D[k][0] - p[0], D[k][1] - p[1]) - (YUVA.some(y => y.no === k) ? .3 : 0); if (q < m && q < 2.6 && (q < .05 || gorur(p, D[k]))) { m = q; e = k; } } return e; };
  let dolan = false; // dolgu: ikinci en yakın kare öteki yuvada bekler, asıl karenin görmediği yeri doldurur
  async function koy(i, dol = false) {
    sira = i; dolan = dol;
    try {
      const [g, l] = await al(i); if (sira !== i) return; const y = dol ? (YUVA[0].h ? 1 : 0) : YUVA[0].w <= YUVA[1].w ? 0 : 1, Y = YUVA[y], h = 'ab'[y];
      Y.no = i; FILM['fG' + h].value = g; FILM['fL' + h].value = l; FILM['fP' + h].value.copy(P[i]); FILM['fD' + h].value = Y.kup.texture; derinlik(Y, P[i]); if (dol) { Y.w = .012; Y.h = 0; } else { Y.w = 0; Y.h = 1; YUVA[1 - y].h = 0; } uygula(); degisti();
      if (!dol) D.map((d, k) => [k, Math.hypot(d[0] - D[i][0], d[1] - D[i][1])]).filter(q => q[1] < 1.7 && q[0] !== i).sort((a, b) => a[1] - b[1]).slice(0, 5).forEach(q => { blob(q[0], 'g').catch(() => {}); blob(q[0], 'l').catch(() => {}); });
    } catch { if (!dol) son = -1; dur = performance.now() + 5000; } finally { if (sira === i) sira = null; }
  }
  return {
    ac(v) { if (acik === v) return; acik = v; if (v) { son = -1; YUVA.forEach(y => { y.no = -1; y.w = y.h = 0; }); } uygula(); degisti(); }, get acik() { return acik; }, YUVA,
    hazir: p => koy(son = enYakin(p)).then(() => { YUVA.forEach(y => { y.w = y.h; }); uygula(); }),
    adim(dt, p) { if (!acik) return false; const i = enYakin(p); if (i !== son && (sira === null || dolan) && performance.now() > dur) { sira = null; son = i; const v = YUVA.find(y => y.no === i && y.w > 0); if (v) { YUVA.forEach(y => { y.h = y === v ? 1 : 0; }); } else koy(i); }
      if (sira === null && i === son && YUVA.some(y => y.h && y.w === 1) && performance.now() > dur) { const j = yakin2(p, i); if (j >= 0 && !YUVA.some(y => y.no === j)) koy(j, true); }
      let d = false; for (const y of YUVA) { const h = y.h ? 1 : y.no < 0 ? 0 : .012; if (y.w !== h) { y.w += Math.sign(h - y.w) * Math.min(Math.abs(h - y.w), dt * 2.6); d = true; } } if (d) uygula(); return d; },
  };
}
