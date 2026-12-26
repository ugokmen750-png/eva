// Temsili 3+1 daire ve blok. Birim metre. Plan, görünüş, kesit ve 3B model aynı veriden çıkar.
// KANITLI: oda alanları (Eva'nın örnek daire videosu), blok dış ölçüsü ve girintiler (tepeden drone fotoğrafı, ~0,076 m/px), 5 kat.
// VARSAYIM: odaların birbirine göre yeri, duvar kalınlıkları, kat yüksekliği, kapı/pencere ölçüleri, mobilya.
// x: 0 = uzun cephe, y: 0 = kısa cephe. Dairenin dört aynası bir katı oluşturur.
export const BW = 19.3, BL = 34.8, KAT = 5, KY = 2.95, TY = 2.7, SU = 1.0;
// duvar: [x0,y0,x1,y1, tür, açıklıklar]  tür: d dış · i iç · o ortak. Açıklık: [tür, başlangıç, en, alt, üst, etiket, kapı yönü]
// kapı yönü: [menteşe 0|1, açıldığı taraf -1|1]
export const DUVAR = [
  [4.2, 0, 9.65, .25, 'd', [['fransiz', 6.1, 1.8, .08, 2.3, 'P1']]],
  [4.2, .25, 4.45, 5.08, 'd', [['pencere', .85, 1.6, .9, 2.3, 'P2']]],
  [0, 3.3, 4.2, 3.55, 'd', [['camkapi', 2.75, .9, 0, 2.3, 'K6', [1, -1]], ['pencere', 1.35, 1.1, .95, 2.3, 'P3']]],
  [0, 3.55, .25, 10.08, 'd', [['pencere', 5.15, 1.1, .95, 2.3, 'P3'], ['pencere', 7.6, 1.6, .9, 2.3, 'P2']]],
  [.25, 9.83, 1.87, 10.08, 'd', []],
  [1.62, 10.08, 1.87, 13.77, 'd', [['pencere', 11.1, 1.6, .9, 2.3, 'P2']]],
  [0, 13.77, 1.87, 14.02, 'd', []],
  [0, 14.02, .25, 17.4, 'd', [['pencere', 14.85, 1.6, .9, 2.3, 'P2']]],
  [9.55, .25, 9.65, 11.2, 'o', []],
  [.25, 17.3, 6.94, 17.4, 'o', []],
  [4.45, 4.96, 9.55, 5.08, 'i', [['kapi', 5.75, 1.0, 0, 2.15, 'K2', [0, -1]]]],
  [5.42, 5.08, 5.54, 14.02, 'i', [['kapi', 5.35, .9, 0, 2.15, 'K3', [1, -1]], ['kapi', 8.78, .9, 0, 2.15, 'K3', [1, -1]], ['kapi', 12.85, .9, 0, 2.15, 'K3', [1, -1]]]],
  [.25, 6.81, 5.42, 6.93, 'i', []],
  [1.87, 9.83, 5.42, 9.95, 'i', []],
  [1.87, 13.9, 5.42, 14.02, 'i', []],
  [4.82, 14.02, 4.94, 17.3, 'i', [['kapi', 14.12, .9, 0, 2.15, 'K3', [0, -1]]]],
  [4.94, 15.14, 5.54, 15.2, 'i', []],
  [6.94, 5.08, 7.06, 11.2, 'i', [['kapi', 6.6, .8, 0, 2.15, 'K4', [1, 1]], ['kapi', 7.75, .8, 0, 2.15, 'K4', [0, 1]], ['kapi', 10.25, .8, 0, 2.15, 'K4', [1, 1]]]],
  [7.06, 7.5, 9.55, 7.62, 'i', []],
  [8.32, 7.62, 8.42, 9.5, 'i', [['kapi', 7.72, .7, 0, 2.15, 'K5', [0, 1]]]],
  [7.06, 9.5, 9.55, 9.62, 'i', []],
  [7.06, 11.2, 9.65, 11.4, 'o', []],
  [6.94, 11.2, 7.14, 17.4, 'o', [['kapi', 12.0, 1.0, 0, 2.15, 'K1', [1, -1]]]],
];
// oda: ad, alan (yayınlanan ya da çizimden), dikdörtgenler, döşeme, yazı yeri, göz konumu, bakış
export const ODALAR = [
  { id: 'antre', ad: 'Antre', kisa: 'Antre', r: [[5.54, 5.08, 6.94, 17.3], [4.94, 14.02, 5.54, 15.14]], z: 'seramik', yaz: [6.24, 10.9], goz: [6.24, 12.5], bak: [6.2, 5.2] },
  { id: 'salon', ad: 'Salon', kisa: 'Salon', m2: 24, r: [[4.45, .25, 9.55, 4.96]], z: 'seramik', yaz: [7.0, 3.25], goz: [6.3, 4.55], bak: [7.6, .6] },
  { id: 'mutfak', ad: 'Mutfak', kisa: 'Mutfak', m2: 15, r: [[.25, 3.55, 4.2, 6.81], [4.2, 5.08, 5.42, 6.81]], z: 'seramik', yaz: [3.4, 5.35], goz: [4.05, 5.35], bak: [.6, 4.95] },
  { id: 'balkon', ad: 'Balkon', kisa: 'Balkon', m2: 14, r: [[.05, .05, 4.2, 3.3]], z: 'ahsap', yaz: [2.75, 2.35], goz: [3.3, 2.6], bak: [.3, 1.0] },
  { id: 'yatak', ad: 'Yatak odası', kisa: 'Yatak odası', m2: 15, r: [[.25, 6.93, 5.42, 9.83]], z: 'seramik', yaz: [4.25, 8.35], goz: [4.95, 9.15], bak: [.4, 8.0] },
  { id: 'oda2', ad: 'Oda', kisa: 'Küçük oda', m2: 14, r: [[1.87, 9.95, 5.42, 13.9]], z: 'seramik', yaz: [4.2, 11.55], goz: [4.95, 13.3], bak: [2.2, 10.9] },
  { id: 'oda1', ad: 'Oda', kisa: 'Büyük oda', m2: 15, r: [[.25, 14.02, 4.82, 17.3]], z: 'seramik', yaz: [3.1, 15.6], goz: [4.35, 14.6], bak: [.5, 16.2] },
  { id: 'banyo', ad: 'Banyo', kisa: 'Banyo', r: [[7.06, 5.08, 9.55, 7.5]], z: 'gri', yaz: [8.1, 6.55], goz: [7.45, 7.0], bak: [9.3, 5.5] },
  { id: 'wc', ad: 'Lavabo', kisa: 'Lavabo', r: [[7.06, 7.62, 8.32, 9.5]], z: 'gri', yaz: [7.72, 8.75], goz: [7.4, 8.15], bak: [7.8, 9.5] },
  { id: 'tuv', ad: 'WC', kisa: 'WC', r: [[8.42, 7.62, 9.55, 9.5]], z: 'gri', yaz: [8.98, 8.3] },
  { id: 'kiler', ad: 'Kiler', kisa: 'Kiler', r: [[7.06, 9.62, 9.55, 11.2]], z: 'seramik', yaz: [8.0, 10.2] },
];
// eşya: tür, x0,y0,x1,y1, yön (sırtın baktığı yer: K üst, G alt, B sol, D sağ), etiket, 1 = sabit (eşyasızken de kalır)
export const ESYA = [
  ['kanepe', 8.6, 1.0, 9.5, 3.3, 'D', 'kanepe'], ['koltuk', 7.0, 3.95, 7.85, 4.8, 'G', 'koltuk'], ['sehpa', 7.2, 1.65, 8.2, 2.65, 'K', 'sehpa'], ['tv', 4.47, 2.3, 4.97, 4.74, 'B', 'TV ünitesi'], ['hali', 6.6, 1.1, 8.7, 3.2, 'K', ''],
  ['tezgah', .25, 4.0, .85, 6.81, 'B', 'tezgâh', 1], ['tezgah2', .85, 6.21, 2.9, 6.81, 'G', '', 1], ['buzdolabi', 2.9, 6.13, 3.55, 6.81, 'G', 'buzdolabı', 1], ['masa', 1.2, 4.15, 2.55, 5.0, 'K', 'masa'],
  ['kombi', 3.72, 2.95, 4.15, 3.28, 'G', 'kombi', 1], ['bmasa', .95, .95, 1.65, 1.65, 'K', 'masa'],
  ['yatak', 1.55, 6.98, 3.15, 9.03, 'K', 'çift kişilik yatak'], ['komodin', 1.05, 6.95, 1.5, 7.35, 'K', ''], ['komodin', 3.2, 6.95, 3.65, 7.35, 'K', ''], ['dolap', 3.72, 6.95, 5.4, 7.53, 'K', 'gardırop'],
  ['tekyatak', 1.95, 10.0, 2.9, 12.0, 'K', 'yatak'], ['masa1', 3.2, 9.98, 4.6, 10.58, 'K', 'çalışma masası'], ['dolap', 1.95, 13.3, 3.75, 13.88, 'G', 'gardırop'],
  ['tekyatak', .3, 16.3, 2.3, 17.25, 'B', 'yatak'], ['masa1', 2.2, 14.05, 3.6, 14.65, 'K', 'çalışma masası'], ['dolap', 2.7, 16.7, 4.5, 17.28, 'G', 'gardırop'],
  ['kitaplik', 0.32, 14.04, 1.4, 14.42, 'K', 'kitaplık'], ['dus', 8.55, 5.1, 9.53, 6.1, 'D', 'duş', 1], ['klozet', 8.85, 6.75, 9.53, 7.15, 'D', 'klozet', 1], ['lavabo', 7.3, 5.1, 8.2, 5.58, 'K', 'lavabo', 1],
  ['lavabo', 7.35, 9.02, 8.2, 9.48, 'G', 'lavabo', 1], ['hela', 8.75, 8.7, 9.25, 9.3, 'G', 'hela taşı', 1],
  ['raf', 9.15, 9.65, 9.53, 11.17, 'D', 'raflar', 1], ['gomme', 4.96, 15.22, 5.52, 17.28, 'B', 'gömme dolap', 1],
];
// site: blokların tepe fotoğrafındaki yeri (m). a = 90° dönük
export const SITE = [
  { x: -38.4, y: -39.6 }, { x: -12.9, y: -39.5, en: 26.6, boy: 25.5 }, { x: 20.2, y: -38.3 }, { x: -39.1, y: .9 }, { x: -12.4, y: 16.7, a: 1 }, { x: 31.6, y: 3 },
];
// çatı: aynı eğimli kırma çatıların birleşimi [x0,y0,x1,y1] (saçak payıyla)
export const EGIM = .316, CATI = [[1.12, -.5, 18.18, 35.3], [-.5, -.5, 19.8, 10.58], [-.5, 13.27, 19.8, 21.53], [-.5, 24.22, 19.8, 35.3]];
