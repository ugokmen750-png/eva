window.EVA={"wa":"905354305730","sayfa":{"index.html":["Eva","#07424F"],"daireler.html":["Daireler","#0A3B66"],"gez.html":["3B gezi","#23303B"],"avlu.html":["Avlu","#1A4A2C"],"konum.html":["Konum","#074A44"],"iletisim.html":["İletişim","#0C2A63"]},"nokta":[{"ad":"Basketbol sahası","x":53.4,"y":64.4,"foto":"park","poz":"88% 55%","metin":"Zemini mavi, çevresi telli. Top sokağa kaçmaz."},{"ad":"Çocuk parkı","x":60.3,"y":65.4,"foto":"park","poz":"30% 50%","metin":"Kaydırak, salıncak, yumuşak zemin. Karşısında bank, nöbet tutmak kolay."},{"ad":"Güllü yol","x":52.5,"y":51.4,"foto":"gul","poz":"60% 60%","metin":"Bloklar arasındaki yol araçsız durduğunda bisikletlerin olur."},{"ad":"Kamelya","x":78,"y":34,"foto":"hava-kose-k","poz":"58% 82%","metin":"Bahçenin kenarında gölgelik. Komşuyla ilk çay burada içilir."},{"ad":"Mahalle parkı","x":21,"y":69,"foto":"hava-kose-k","poz":"6% 92%","metin":"Sitenin hemen yanında, yolun karşısında ikinci bir park."}],"oda":[{"id":"balkon","ad":"Balkon","m2":14,"foto":"ic-balkon","alt":"Ahşap görünümlü zeminli, korkuluklu geniş balkon","metin":"Bir masa, dört sandalye ve çamaşırlık aynı anda sığar. Kombi de burada, evin içinde yer kaplamaz."},{"id":"oda-2","ad":"Oda","m2":14,"foto":"ic-oda2","alt":"Pencereli, boş ikinci oda","metin":"Çocuk odası, çalışma odası ya da “şimdilik ütü odası”."},{"id":"mutfak","ad":"Mutfak","m2":15,"foto":"ic-mutfak","alt":"Ahşap ve açık renk dolaplı mutfak, balkona açılan cam kapı","metin":"Dolaplar takılı, buzdolabının yeri ayrılmış. Balkona buradan çıkılır, çay soğumaz."},{"id":"salon","ad":"Salon","m2":24,"foto":"ic-salon","alt":"İki yöne pencereli, gizli ışıklı tavanı olan salon","metin":"Evin en büyüğü. İki yönden ışık alır, misafir geldiğinde sandalye taşımazsınız."},{"id":"oda-1","ad":"Oda","m2":15,"foto":"ic-oda1","alt":"Pencereli, boş oda","metin":"Kapıyı kapatınca kimin olduğu belli olan oda."},{"id":"yatak","ad":"Yatak odası","m2":15,"foto":"ic-yatak","alt":"Uzun ve aydınlık yatak odası","metin":"Çift kişilik yatak da sığar, iki yanına komodin de."}]};
(function () {
  "use strict";
  var V = window.EVA, D = document, H = D.documentElement, az = H.classList.contains("az"), lenis = null;
  var $ = function (s, k) { return (k || D).querySelector(s); }, $$ = function (s, k) { return Array.from((k || D).querySelectorAll(s)); };
  if (!window.gsap) { H.classList.remove("acilista", "seritli"); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  if (!az && window.Lenis) {
    lenis = new Lenis({ lerp: 0.12, anchors: { offset: -96 } }); lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0);
  }
  var kaydi = function () { H.classList.toggle("kaydi", scrollY > 60); }; addEventListener("scroll", kaydi, { passive: true }); kaydi();

  /* sayfa geçişi: iki şerit */
  var serit = $(".serit"), sr = $$("i", serit), sy = $("span", serit), sb = $("b", serit), gidiyor = false;
  function sifir() { gidiyor = false; H.classList.remove("seritli"); gsap.set([serit, sr, sy], { clearProps: "all" }); }
  function kapa(url, ad, renk) {
    if (gidiyor) return; gidiyor = true;
    serit.style.setProperty("--r", renk); sy.textContent = ad; sb.style.setProperty("--n", Math.max(ad.length, 6));
    try { sessionStorage.setItem("eva-serit", "1"); } catch (x) {}
    var git = function () { location.href = url; };
    gsap.set(serit, { visibility: "visible" });
    if (az) { gsap.fromTo(serit, { opacity: 0 }, { opacity: 1, duration: 0.2, onComplete: git }); return; }
    gsap.timeline({ onComplete: git }).fromTo(sr[0], { xPercent: -101 }, { xPercent: 0, duration: 0.5, ease: "power3.inOut" }, 0)
      .fromTo(sr[1], { xPercent: 101 }, { xPercent: 0, duration: 0.5, ease: "power3.inOut" }, 0).fromTo(sy, { yPercent: 115 }, { yPercent: 0, duration: 0.4, ease: "power3.out" }, 0.28);
  }
  function ac(son) {
    if (az) { gsap.to(serit, { opacity: 0, duration: 0.25, onComplete: sifir }); son(); return; }
    gsap.timeline({ delay: 0.15, onComplete: sifir }).to(sy, { yPercent: -115, duration: 0.35, ease: "power3.in" })
      .to(sr[0], { xPercent: 101, duration: 0.6, ease: "power3.inOut" }, 0.25).to(sr[1], { xPercent: -101, duration: 0.6, ease: "power3.inOut" }, 0.25).add(son, 0.45);
  }
  D.addEventListener("click", function (e) {
    var a = e.target.closest("a"); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin) return;
    var f = a.pathname.split("/").pop() || "index.html", s = V.sayfa[f]; if (!s || a.pathname === location.pathname || (f === "index.html" && location.pathname.slice(-1) === "/")) return;
    e.preventDefault(); kapa(a.href, s[0], s[1]);
  });
  addEventListener("pageshow", function (e) { if (e.persisted) { sifir(); try { sessionStorage.removeItem("eva-serit"); } catch (x) {} } });

  /* havadan bakış */
  var hv = $("[data-hava]");
  if (hv) {
    var al = $(".hava__alan", hv), kt = $(".hava__kart", hv), nk = $$(".nokta", hv), sonN = null;
    var kartKapa = function (odak) { kt.hidden = true; nk.forEach(function (n) { n.setAttribute("aria-pressed", "false"); }); if (odak && sonN) sonN.focus(); };
    var ortala = function (x) { al.scrollLeft = al.scrollWidth > al.clientWidth * 1.3 ? al.scrollWidth * x - al.clientWidth / 2 : 0; }; ortala(0.56);
    $$("[data-aci]", hv).forEach(function (b) { b.addEventListener("click", function () {
      $$("[data-aci]", hv).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      $$("[data-kare]", hv).forEach(function (k) { var o = k.dataset.kare === b.dataset.aci; k.classList.toggle("on", o); if (o) k.removeAttribute("aria-hidden"); else k.setAttribute("aria-hidden", "true"); });
      nk.forEach(function (n) { n.tabIndex = b.dataset.aci === "tepe" ? 0 : -1; }); kartKapa(); ortala(0.56);
    }); });
    nk.forEach(function (n) { n.setAttribute("aria-pressed", "false"); n.addEventListener("click", function () {
      var v = V.nokta[n.dataset.nokta], im = $("img", kt); sonN = n; kartKapa(); n.setAttribute("aria-pressed", "true");
      im.src = "img/" + v.foto + ".webp"; im.style.objectPosition = v.poz; $("h3", kt).textContent = v.ad; $("p", kt).textContent = v.metin; kt.hidden = false;
      if (!az) gsap.fromTo(kt, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.out", clearProps: "transform,opacity" });
    }); });
    $("button", kt).addEventListener("click", function () { kartKapa(true); });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && !kt.hidden) kartKapa(true); });
  }

  /* teknik çizimler */
  var cz = $("[data-cizim]");
  if (cz) $$("[data-ciz]", cz).forEach(function (b) { b.addEventListener("click", function () {
    $$("[data-ciz]", cz).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
    $$("[data-pafta]", cz).forEach(function (f) { f.hidden = f.dataset.pafta !== b.dataset.ciz; if (!f.hidden && !az) gsap.fromTo(f, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.7, ease: "power3.inOut", clearProps: "clipPath" }); });
    ScrollTrigger.refresh();
  }); });

  /* oda gezgini */
  var dt = $("[data-detay]");
  if (dt) {
    var im = $$(".detay__sahne img", dt), li = $$(".detay__liste li", dt), no = $(".detay__no", dt), su = 3;
    var sec = function (i) {
      if (i === su) return; var e = su; su = i;
      im.forEach(function (x, j) { x.classList.toggle("on", j === i); x.classList.toggle("eski", j === e); });
      li.forEach(function (x, j) { x.classList.toggle("on", j === i); $("button", x).setAttribute("aria-expanded", j === i); });
      no.textContent = V.oda[i].m2 + " m²";
      if (!az) gsap.fromTo(im[i], { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0%)", duration: 0.7, ease: "power3.inOut", overwrite: true, clearProps: "clipPath" });
    };
    li.forEach(function (x, i) { $("button", x).addEventListener("click", function () { sec(i); }); });
    $$("[data-oda]").forEach(function (a) { a.addEventListener("click", function () { sec(+a.dataset.oda); }); });
  }

  /* form → WhatsApp */
  var fr = $("[data-form]");
  if (fr) fr.addEventListener("submit", function (e) {
    e.preventDefault(); var ad = fr.ad.value.trim(), h = $(".hata", fr);
    if (!ad) { h.textContent = "Adınızı yazın ki size adınızla seslenelim."; h.hidden = false; fr.ad.setAttribute("aria-invalid", "true"); fr.ad.focus(); return; }
    h.hidden = true; fr.ad.removeAttribute("aria-invalid"); var m = fr.mesaj.value.trim();
    window.open("https://wa.me/" + V.wa + "?text=" + encodeURIComponent("Merhaba, ben " + ad + ". Eva Söğütevler, konu: " + fr.konu.value + "." + (m ? "\n" + m : "")), "_blank", "noopener");
  });

  /* girişler */
  function basla() {
    if (az) return;
    gsap.from("[data-gir]", { y: 34, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.07, clearProps: "transform,opacity" });
    if ($("[data-cekim] img")) {
      gsap.from("[data-cekim]", { clipPath: "inset(0 0 0 100%)", duration: 1.1, ease: "power3.inOut", clearProps: "clipPath" });
      gsap.fromTo("[data-cekim] img", { scale: 1.08 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".sahne--ana", start: "top top", end: "bottom top", scrub: true } });
    }
    if ($(".oda")) gsap.from(".oda", { yPercent: 40, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.06, delay: 0.15, clearProps: "transform,opacity" });
    if ($(".igne")) { gsap.from(".harita g:first-child path", { opacity: 0, duration: 1.2, stagger: 0.15 }); gsap.from(".igne", { y: -60, opacity: 0, duration: 0.8, delay: 0.5, ease: "bounce.out", clearProps: "transform,opacity" }); }
    D.fonts.ready.then(function () {
      $$("[data-bol]").forEach(function (x) { SplitText.create(x, { type: "lines", mask: "lines", linesClass: "satir", autoSplit: true, onSplit: function (o) { return gsap.from(o.lines, { yPercent: 105, duration: 0.85, ease: "power4.out", stagger: 0.09, scrollTrigger: { trigger: x, start: "top 90%" } }); } }); });
      $$(".arsa i,.sure i").forEach(function (x) { gsap.from(x, { scaleX: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: x, start: "top 92%" } }); });
      $$("[data-say]").forEach(function (x) { var o = { n: 0 }, h = +x.dataset.say; gsap.to(o, { n: h, duration: 1.3, ease: "power2.out", scrollTrigger: { trigger: x, start: "top 92%" }, onUpdate: function () { x.textContent = Math.round(o.n).toLocaleString("tr-TR"); } }); });
      $$(".kapi,.pano,.servis,.kart--foto,.avlu .kare,.hikaye li,.yuru li").forEach(function (x) { gsap.from(x, { y: 44, opacity: 0, duration: 0.8, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: { trigger: x, start: "top 94%" } }); });
      ScrollTrigger.refresh();
    });
  }
  function giris(son) {
    var g = D.createElement("div"); g.className = "giris"; g.innerHTML = '<span class="elogo"></span><button type="button">Geç</button>'; D.body.appendChild(g); H.classList.remove("acilista");
    var bitti = false, t = gsap.timeline();
    var bit = function () { if (bitti) return; bitti = true; t.kill(); son(); gsap.to(g, { yPercent: -100, duration: 0.7, ease: "power3.inOut", onComplete: function () { g.remove(); } }); };
    t.fromTo($(".elogo", g), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.95, ease: "power2.inOut" }).add(bit, 1.25);
    g.addEventListener("click", bit); addEventListener("keydown", bit, { once: true });
  }
  if (az) { H.classList.remove("acilista"); if (H.classList.contains("seritli")) ac(function () {}); }
  else if (H.classList.contains("seritli")) ac(basla);
  else if (H.classList.contains("acilista")) giris(basla);
  else basla();
})();
