// "Sen bunu izlerken" videosu için telifsiz, kodla üretilen ses efektleri.
// Çalıştır: npm run watch-sfx  -> public/watch/*.wav
import { mkdirSync, writeFileSync } from "node:fs";

const RATE = 48000;
const OUT = "public/watch";
mkdirSync(OUT, { recursive: true });

const rng = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const lowpass = (x, cutoff) => {
  const a = 1 / RATE / (1 / (2 * Math.PI * cutoff) + 1 / RATE);
  const y = new Float32Array(x.length);
  let prev = 0;
  for (let i = 0; i < x.length; i++) y[i] = prev = prev + a * (x[i] - prev);
  return y;
};

const noise = (seed, n) => {
  const r = rng(seed);
  return new Float32Array(n).map(() => r() * 2 - 1);
};

// Stereo 16-bit WAV; peak -> tepe genliği (0..1)
const wav = (L, R = L, peak = 0.89) => {
  const n = L.length;
  let max = 0;
  for (let i = 0; i < n; i++) max = Math.max(max, Math.abs(L[i]), Math.abs(R[i]));
  const g = peak / (max || 1);
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 4, 40);
  const c = (v) => Math.round(Math.max(-1, Math.min(1, v * g)) * 32767);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(c(L[i]), 44 + i * 4);
    buf.writeInt16LE(c(R[i]), 46 + i * 4);
  }
  return buf;
};

const save = (name, ...args) => {
  writeFileSync(`${OUT}/${name}`, wav(...args));
  console.log(`${OUT}/${name}`);
};

// 1) Saat tıkı: kısa, kuru, yüksek perdeli
{
  const n = Math.floor(0.09 * RATE);
  const nz = noise(7, n);
  const hp = lowpass(nz, 3000);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const env = Math.exp(-t / 0.012);
    out[i] = (Math.sin(2 * Math.PI * 2400 * t) * 0.6 + (nz[i] - hp[i]) * 0.5) * env;
  }
  save("tick.wav", out, out, 0.7);
}

// 2) Kalp atışı: "lub-dub", perdesi düşen alçak vuruşlar
{
  const n = Math.floor(0.75 * RATE);
  const out = new Float32Array(n);
  const thump = (t0, amp, f0) => {
    let phase = 0;
    for (let i = Math.floor(t0 * RATE); i < n; i++) {
      const d = i / RATE - t0;
      const f = f0 * (0.55 + 0.45 * Math.exp(-d / 0.04));
      phase += (2 * Math.PI * f) / RATE;
      const env = Math.min(1, d / 0.004) * Math.exp(-d / 0.07);
      out[i] += Math.sin(phase) * env * amp;
    }
  };
  thump(0, 1, 70);
  thump(0.27, 0.7, 62);
  save("heartbeat.wav", out, out, 0.95);
}

// 3) Arka plan uğultusu: alçak, yavaşça kabaran pad (22.5 sn, sonda sert kesilir)
{
  const sec = 22.5;
  const n = Math.floor(sec * RATE);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const notes = [55, 82.41, 110, 164.81];
  const nz = lowpass(lowpass(noise(99, n), 400), 300);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const swell = 0.25 + 0.75 * Math.pow(t / sec, 1.6); // sona doğru yükselir
    const fadeIn = Math.min(1, t / 1.5);
    const cut = Math.min(1, (sec - t) / 0.03);
    let l = 0;
    let r = 0;
    notes.forEach((f, k) => {
      const w = 1 / (k + 1);
      l += Math.sin(2 * Math.PI * f * t) * w + Math.sin(2 * Math.PI * f * 2.003 * t) * w * 0.25 * swell;
      r += Math.sin(2 * Math.PI * f * 1.004 * t) * w + Math.sin(2 * Math.PI * f * 1.997 * t) * w * 0.25 * swell;
    });
    const trem = 0.85 + 0.15 * Math.sin(2 * Math.PI * (0.5 + 3 * Math.pow(t / sec, 2)) * t);
    const g = swell * fadeIn * cut * trem;
    L[i] = (l + nz[i] * 3 * swell) * g;
    R[i] = (r + nz[i] * 3 * swell) * g;
  }
  save("drone.wav", L, R, 0.8);
}

// 4) Geçiş "whoosh": yükselen filtreli gürültü
{
  const sec = 0.7;
  const n = Math.floor(sec * RATE);
  const nz = noise(55, n);
  const out = new Float32Array(n);
  let prev = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const cutoff = 300 + 5000 * Math.pow(t / sec, 1.5);
    const a = 1 / RATE / (1 / (2 * Math.PI * cutoff) + 1 / RATE);
    prev = prev + a * (nz[i] - prev);
    const env = Math.sin(Math.PI * Math.min(1, t / sec)) ** 2;
    out[i] = prev * env;
  }
  const R = new Float32Array(n);
  const d = Math.floor(RATE * 0.01);
  for (let i = d; i < n; i++) R[i] = out[i - d];
  save("whoosh.wav", out, R, 0.6);
}

// 5) Şimşek çatırtısı: kısa ve keskin
{
  const sec = 0.6;
  const n = Math.floor(sec * RATE);
  const nz = noise(31, n);
  const lp = lowpass(nz, 1200);
  const body = lowpass(lowpass(nz, 250), 180);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const crack = Math.min(1, t / 0.002) * Math.exp(-t / 0.05);
    const rumble = Math.min(1, t / 0.02) * Math.exp(-t / 0.2);
    out[i] = (nz[i] - lp[i]) * crack * 0.8 + body[i] * 12 * rumble;
  }
  save("zap.wav", out, out, 0.85);
}

// 6) Kapanış: yumuşak, açılan akor
{
  const sec = 3.2;
  const n = Math.floor(sec * RATE);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const notes = [110, 164.81, 220, 277.18, 329.63];
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const env = Math.min(1, t / 0.8) * Math.min(1, (sec - t) / 0.6);
    let l = 0;
    let r = 0;
    notes.forEach((f, k) => {
      const w = 1 / (1 + k * 0.6);
      l += Math.sin(2 * Math.PI * f * t) * w;
      r += Math.sin(2 * Math.PI * f * 1.003 * t) * w;
    });
    L[i] = l * env;
    R[i] = r * env;
  }
  save("outro.wav", L, R, 0.7);
}
