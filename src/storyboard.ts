// Videonun tüm ayarları tek yerde.

export const FPS = 30;
export const SECONDS = 13;
export const DURATION = FPS * SECONDS; // 390 kare; son kare ilk kareye kusursuz bağlanır
export const WIDTH = 1080; // Instagram Reels 9:16
export const HEIGHT = 1920;

// Renkler: canlı, doygun pembe ve su yeşili (doğrusal ışık değerleri, 0..1)
export const PINK: [number, number, number] = [1.0, 0.16, 0.58];
export const AQUA: [number, number, number] = [0.02, 0.92, 0.78];
export const GLOW: [number, number, number] = [0.95, 0.55, 0.9]; // tünelin sonundaki parlak pus

// Şimşek çizgisi renkleri
export const BOLT_CORE = "#FFFFFF";
export const BOLT_GLOW = "#F3E2FF";

// Uçuş ve kamera
export const SPEED = 9; // dünya birimi / sn, dümdüz ileri
export const ROT_SPEED = 0.2; // radyan / sn (~11°/sn): bulutlar etrafımızda yavaşça döner
export const FOV = 1.1; // shader görüş açısı çarpanı
// Bulutların hesaplandığı çözünürlük oranı (1 = çıktı çözünürlüğü). Şimşek çizgileri her zaman tam çözünürlükte.
export const CLOUD_RES = 0.5;

// Şimşekler: zaman (sn), açı (radyan), yarıçap ve önümüzdeki mesafe
export type Strike = { t: number; angle: number; radius: number; ahead: number; seed: number; power: number };

export const STRIKES: Strike[] = [
  { t: 1.4, angle: -0.9, radius: 6, ahead: 38, seed: 11, power: 1.0 },
  { t: 4.3, angle: 2.3, radius: 7, ahead: 45, seed: 23, power: 0.8 },
  { t: 6.9, angle: 0.4, radius: 5, ahead: 32, seed: 37, power: 1.0 },
  { t: 8.6, angle: -2.6, radius: 8, ahead: 50, seed: 41, power: 0.7 },
];

// Gök gürültüsü sesi şimşekten bu kadar sonra başlar (sn)
export const THUNDER_DELAY = [0.35, 0.8, 0.25, 1.0];

// ---------------------------------------------------------------------------
// "Sen bunu izlerken…" — YouTube Shorts (9:16, 30 sn). Tüm sabitler burada.
// ---------------------------------------------------------------------------

export const W = {
  fps: 30,
  seconds: 30,
  width: 1080,
  height: 1920,
  // Güvenli alan (Shorts arayüzü için üst/alt boşluk, px)
  safeTop: 240,
  safeBottom: 300,
} as const;

export const W_COLORS = {
  bg: "#06070B",
  text: "#F4F1EA",
  dim: "#8A8C99",
  line: "#1B1D27",
} as const;

// Zaman çizelgesi (sn)
export const W_TIME = {
  hookEnd: 2.5, // "Sen bunu izlerken…"
  heartStart: 22.5, // her şey kararır, yalnızca kalp kalır
  outroStart: 27, // "Hepsi bu 30 saniyede oldu."
  fadeOut: 0.5, // sondaki siyaha geçiş (döngü için)
} as const;

export type StatId = "babies" | "lightning" | "earth" | "search";

export type Stat = {
  id: StatId;
  start: number; // ekrana büyük geldiği an (sn)
  end: number; // listeye küçüldüğü an (sn)
  perSecond: number; // saniyedeki oran
  label: string; // sayının üstü
  unit: string; // sayının altı
  rateText: string;
  listLabel: string;
  color: string;
  source: string; // doğrulama notu (videoda gösterilmez)
};

// Sayaçlar videonun en başından (0. sn) itibaren gerçek zamanlı akar.
export const STATS: Stat[] = [
  {
    id: "babies",
    start: 2.5,
    end: 7.5,
    perSecond: 4.2,
    label: "dünyada doğan bebek",
    unit: "bebek",
    rateText: "her saniye ~4",
    listLabel: "doğan bebek",
    color: "#FF7AA8",
    source: "BM Dünya Nüfus Beklentileri: yılda ~132 milyon doğum",
  },
  {
    id: "lightning",
    start: 7.5,
    end: 12.5,
    perSecond: 44,
    label: "yere ve göğe çakan şimşek",
    unit: "şimşek",
    rateText: "her saniye ~44",
    listLabel: "çakan şimşek",
    color: "#FFE15A",
    source: "NASA uydu ölçümleri: yılda ~1,4 milyar şimşek",
  },
  {
    id: "earth",
    start: 12.5,
    end: 17.5,
    perSecond: 29.8,
    label: "Dünya Güneş'in etrafında",
    unit: "km yol aldı",
    rateText: "saniyede ~30 km",
    listLabel: "km uzay yolculuğu",
    color: "#5BB3FF",
    source: "Dünya'nın ortalama yörünge hızı 29,78 km/s",
  },
  {
    id: "search",
    start: 17.5,
    end: 22.5,
    perSecond: 158000,
    label: "internette yapılan arama",
    unit: "arama",
    rateText: "her saniye ~158.000",
    listLabel: "internet araması",
    color: "#4BE3A0",
    source: "Google (2025): yılda 5 trilyondan fazla arama",
  },
];

export const HEART = {
  bpm: 70, // ortalama dinlenme nabzı (varsayım)
  color: "#FF3B4E",
} as const;
