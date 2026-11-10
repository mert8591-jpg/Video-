import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { loadFont as loadArchivo } from "@remotion/google-fonts/Archivo";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { HEART, STATS, W, W_COLORS, W_TIME, type Stat } from "../storyboard";
import { Heart, StatIcon } from "./Icons";

const { fontFamily: SANS } = loadArchivo("normal", {
  weights: ["500", "700", "900"],
  subsets: ["latin", "latin-ext"],
});
const { fontFamily: MONO } = loadMono("normal", { weights: ["500", "700"], subsets: ["latin", "latin-ext"] });

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fmt = (n: number) => Math.floor(n).toLocaleString("tr-TR");
const statValue = (s: Stat, t: number) => s.perSecond * t;
const heartBeats = (t: number) => (t * HEART.bpm) / 60;

// Şimşek sahnesindeki ekran parlamaları (sn)
const FLASHES = [8.15, 9.55, 10.35, 11.7];

// ---------------------------------------------------------------------------

const Background: React.FC<{ t: number }> = ({ t }) => {
  const heart = interpolate(t, [W_TIME.heartStart - 0.2, W_TIME.heartStart + 0.4, W_TIME.outroStart, W_TIME.outroStart + 0.6], [0, 1, 1, 0], CLAMP);
  const beat = beatPulse(t);
  return (
    <AbsoluteFill style={{ backgroundColor: W_COLORS.bg }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 80% 55% at 50% 45%, rgba(60,66,96,0.35), rgba(0,0,0,0) 70%)",
        }}
      />
      <AbsoluteFill
        style={{
          opacity: heart * (0.55 + 0.45 * beat),
          background: `radial-gradient(circle at 50% 46%, ${HEART.color}55, rgba(0,0,0,0) 55%)`,
        }}
      />
      {/* Hafif grain: koyu gradyanlarda bantlaşmayı önler */}
      <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "screen" }}>
        <svg width="100%" height="100%">
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(t * 12) % 7} />
            <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Kalp atışı: "lub" + "dub"
const beatPulse = (t: number) => {
  const period = 60 / HEART.bpm;
  const d = t - Math.floor(t / period) * period;
  const lub = Math.exp(-d / 0.09);
  const dub = d > 0.27 ? 0.7 * Math.exp(-(d - 0.27) / 0.09) : 0;
  return Math.min(1, lub + dub);
};

// ---------------------------------------------------------------------------

const Timer: React.FC<{ t: number }> = ({ t }) => {
  const s = Math.min(W.seconds - 1, Math.floor(t));
  const blink = t - Math.floor(t) < 0.5 ? 1 : 0.25;
  const fadeOut = interpolate(t, [W.seconds - W_TIME.fadeOut, W.seconds], [1, 0], CLAMP);
  return (
    <div
      style={{
        position: "absolute",
        top: W.safeTop - 60,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "14px 30px",
          borderRadius: 999,
          border: `2px solid ${W_COLORS.line}`,
          background: "rgba(255,255,255,0.03)",
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 44,
          color: W_COLORS.text,
          letterSpacing: 2,
        }}
      >
        <div style={{ width: 18, height: 18, borderRadius: 9, background: HEART.color, opacity: blink }} />
        00:{String(s).padStart(2, "0")}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------

const Hook: React.FC<{ t: number; fps: number; frame: number }> = ({ t, fps, frame }) => {
  const out = interpolate(t, [W_TIME.hookEnd - 0.35, W_TIME.hookEnd], [1, 0], CLAMP);
  const sub = spring({ frame: frame - 12, fps, config: { damping: 200 } });
  // İlk kare tam görünür olmalı (küçük resim ve döngü için) — giriş animasyonu yok.
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        opacity: out,
        transform: `scale(${1 + (1 - out) * 0.08})`,
        filter: `blur(${(1 - out) * 12}px)`,
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 150,
          lineHeight: 1.0,
          color: W_COLORS.text,
          textAlign: "center",
          letterSpacing: -4,
        }}
      >
        Sen bunu
        <br />
        izlerken…
      </div>
      <div
        style={{
          marginTop: 48,
          fontFamily: SANS,
          fontWeight: 500,
          fontSize: 50,
          color: W_COLORS.dim,
          opacity: sub,
          transform: `translateY(${(1 - sub) * 20}px)`,
        }}
      >
        dünyada neler oluyor?
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------

// Sayı, sahnenin sonundaki hane sayısına göre ekrana sığacak boyutta sabitlenir (zıplamasın).
const heroFontSize = (maxValue: number) => {
  const chars = fmt(maxValue).length;
  return Math.min(250, 900 / (chars * 0.66));
};

const HeroBlock: React.FC<{
  frame: number;
  fps: number;
  start: number;
  end: number;
  icon: React.ReactNode;
  label: string;
  value: string;
  fontSize: number;
  unit: string;
  rateText: string;
  color: string;
  iconScale?: number;
}> = ({ frame, fps, start, end, icon, label, value, fontSize, unit, rateText, color, iconScale = 1 }) => {
  const enter = spring({ frame: frame - start * fps, fps, config: { damping: 16, mass: 0.7 } });
  const exit = interpolate(frame / fps, [end - 0.3, end], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  if (frame < start * fps || frame > end * fps) return null;
  const late = spring({ frame: frame - start * fps - 6, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill
      style={{
        top: 500,
        height: 720,
        alignItems: "center",
        justifyContent: "flex-start",
        opacity: (1 - exit) * Math.min(1, enter * 1.5),
        transform: `translateY(${(1 - enter) * 80 + exit * 140}px) scale(${1 - exit * 0.35})`,
      }}
    >
      <div style={{ transform: `scale(${enter * iconScale})`, height: 150 }}>{icon}</div>
      <div
        style={{
          marginTop: 30,
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 50,
          color: W_COLORS.text,
          opacity: late,
        }}
      >
        {label}
      </div>
      <div
        style={{
          marginTop: 4,
          fontFamily: SANS,
          fontWeight: 900,
          fontSize,
          lineHeight: 1.05,
          color,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: -fontSize * 0.03,
          textShadow: `0 0 60px ${color}55`,
        }}
      >
        {value}
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: W_COLORS.text, opacity: late }}>{unit}</div>
      <div
        style={{
          marginTop: 22,
          fontFamily: MONO,
          fontWeight: 500,
          fontSize: 36,
          color: W_COLORS.dim,
          opacity: late,
        }}
      >
        {rateText}
      </div>
    </AbsoluteFill>
  );
};

const StatHero: React.FC<{ stat: Stat; frame: number; fps: number }> = ({ stat, frame, fps }) => {
  const t = frame / fps;
  const v = statValue(stat, t);
  // Düşük oranlı sayaçlarda her artışta ikon "atar"
  const frac = v - Math.floor(v);
  const pop = stat.perSecond < 10 ? 1 + 0.12 * Math.exp(-frac * 6) : 1;
  return (
    <HeroBlock
      frame={frame}
      fps={fps}
      start={stat.start}
      end={stat.end}
      icon={<StatIcon id={stat.id} size={150} color={stat.color} />}
      iconScale={pop}
      label={stat.label}
      value={fmt(v)}
      fontSize={heroFontSize(statValue(stat, stat.end))}
      unit={stat.unit}
      rateText={stat.rateText}
      color={stat.color}
    />
  );
};

// ---------------------------------------------------------------------------
// Sahneye özel efektler

const BabyDots: React.FC<{ t: number }> = ({ t }) => {
  const s = STATS.find((x) => x.id === "babies")!;
  if (t < s.start - 0.2 || t > s.end) return null;
  const fade = interpolate(t, [s.end - 0.3, s.end], [1, 0], CLAMP);
  const first = Math.ceil(s.start * s.perSecond);
  const last = Math.floor(t * s.perSecond);
  const dots = [];
  for (let k = first; k <= last; k++) {
    const age = t - k / s.perSecond;
    const a = random(`ba${k}`) * Math.PI * 2;
    const r = 330 + random(`br${k}`) * 160;
    const grow = Math.min(1, age / 0.25);
    const life = interpolate(age, [0, 0.15, 1.6], [0, 1, 0], CLAMP);
    dots.push(
      <div
        key={k}
        style={{
          position: "absolute",
          left: 540 + Math.cos(a) * r * (0.7 + 0.3 * grow) - 14,
          top: 830 + Math.sin(a) * r * 0.85 * (0.7 + 0.3 * grow) - 14,
          width: 28,
          height: 28,
          borderRadius: 14,
          background: s.color,
          opacity: life * fade * 0.8,
          transform: `scale(${grow})`,
          boxShadow: `0 0 24px ${s.color}`,
        }}
      />,
    );
  }
  return <AbsoluteFill>{dots}</AbsoluteFill>;
};

const LightningFlash: React.FC<{ t: number }> = ({ t }) => {
  let o = 0;
  for (const f of FLASHES) {
    const d = t - f;
    if (d >= 0) o = Math.max(o, Math.exp(-d / 0.08) + (d > 0.07 && d < 0.13 ? 0.5 : 0));
  }
  return <AbsoluteFill style={{ background: "#EEF0FF", opacity: Math.min(0.45, o * 0.45) }} />;
};

const Orbit: React.FC<{ t: number }> = ({ t }) => {
  const s = STATS.find((x) => x.id === "earth")!;
  const vis = interpolate(t, [s.start - 0.2, s.start + 0.4, s.end - 0.3, s.end], [0, 1, 1, 0], CLAMP);
  if (vis <= 0) return null;
  const cx = 540;
  const cy = 2160;
  const r = 950;
  const a = -Math.PI / 2 - 0.6 + (t - s.start) * 0.24;
  return (
    <AbsoluteFill style={{ opacity: vis }}>
      <svg width={1080} height={1920}>
        <defs>
          <radialGradient id="sun">
            <stop offset="0" stopColor="#FFD27A" stopOpacity="0.9" />
            <stop offset="1" stopColor="#FF8A3D" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={620} fill="url(#sun)" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeOpacity="0.25" strokeWidth="3" strokeDasharray="6 16" />
        <circle cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={16} fill={s.color} />
        <circle cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={40} fill={s.color} opacity="0.2" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Biriken liste

type Row = { key: string; color: string; label: string; value: number; appear: number; icon: React.ReactNode };

const ListRows: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const t = frame / fps;
  const rows: Row[] = STATS.map((s) => ({
    key: s.id,
    color: s.color,
    label: s.listLabel,
    value: statValue(s, t),
    appear: s.end - 0.15,
    icon: <StatIcon id={s.id} size={40} color={s.color} />,
  }));
  rows.push({
    key: "heart",
    color: HEART.color,
    label: "kalp atışın",
    value: heartBeats(t),
    appear: W_TIME.outroStart + 0.3,
    icon: <Heart size={40} color={HEART.color} />,
  });

  const dimDuringHeart = interpolate(
    t,
    [W_TIME.heartStart - 0.1, W_TIME.heartStart + 0.3, W_TIME.outroStart, W_TIME.outroStart + 0.4],
    [1, 0.12, 0.12, 1],
    CLAMP,
  );
  const toTop = spring({ frame: frame - W_TIME.outroStart * fps, fps, config: { damping: 200 } });
  const top = interpolate(toTop, [0, 1], [1290, 860]);
  const scale = interpolate(toTop, [0, 1], [1, 1.12]);

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 90,
        right: 90,
        opacity: dimDuringHeart,
        transform: `scale(${scale})`,
        transformOrigin: "50% 0%",
      }}
    >
      {rows.map((r, i) => {
        const p = spring({ frame: frame - r.appear * fps, fps, config: { damping: 18, mass: 0.6 } });
        if (p <= 0.001) return null;
        return (
          <div
            key={r.key}
            style={{
              position: "absolute",
              top: i * 84,
              left: 0,
              right: 0,
              height: 72,
              display: "flex",
              alignItems: "center",
              gap: 22,
              opacity: Math.min(1, p),
              transform: `translateY(${(1 - p) * 50}px)`,
              borderBottom: `2px solid ${W_COLORS.line}`,
            }}
          >
            <div style={{ width: 44, display: "flex", justifyContent: "center" }}>{r.icon}</div>
            <div style={{ flex: 1, fontFamily: SANS, fontWeight: 500, fontSize: 40, color: W_COLORS.dim }}>{r.label}</div>
            <div
              style={{
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: 48,
                color: r.color,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {fmt(r.value)}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------

const HeartScene: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const t = frame / fps;
  const beat = beatPulse(t);
  return (
    <HeroBlock
      frame={frame}
      fps={fps}
      start={W_TIME.heartStart}
      end={W_TIME.outroStart}
      icon={<Heart size={150} color={HEART.color} />}
      iconScale={1 + beat * 0.18}
      label="ve senin kalbin"
      value={fmt(heartBeats(t))}
      fontSize={250}
      unit="kez attı."
      rateText="dakikada ~70 atış"
      color={HEART.color}
    />
  );
};

const Outro: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const p = spring({ frame: frame - (W_TIME.outroStart + 0.1) * fps, fps, config: { damping: 200 } });
  if (frame < W_TIME.outroStart * fps) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 470,
        width: "100%",
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: 104,
        lineHeight: 1.02,
        letterSpacing: -3,
        color: W_COLORS.text,
        opacity: p,
        transform: `translateY(${(1 - p) * 40}px)`,
      }}
    >
      Hepsi bu
      <br />
      30 saniyede oldu.
    </div>
  );
};

// ---------------------------------------------------------------------------

const Sounds: React.FC<{ fps: number }> = ({ fps }) => {
  const at = (s: number) => Math.round(s * fps);
  const ticks = [];
  for (let s = 1; s < W.seconds; s++) {
    if (s >= W_TIME.heartStart && s < W_TIME.outroStart) continue;
    ticks.push(
      <Sequence key={`t${s}`} from={at(s)} durationInFrames={at(0.2)} layout="none">
        <Audio src={staticFile("watch/tick.wav")} volume={0.32} />
      </Sequence>,
    );
  }
  const beats = [];
  const period = 60 / HEART.bpm;
  for (let k = Math.ceil(W_TIME.heartStart / period); k * period < W_TIME.outroStart + 0.4; k++) {
    beats.push(
      <Sequence key={`h${k}`} from={at(k * period)} durationInFrames={at(0.8)} layout="none">
        <Audio src={staticFile("watch/heartbeat.wav")} volume={0.95} />
      </Sequence>,
    );
  }
  const whooshes = [...STATS.map((s) => s.start), W_TIME.heartStart, W_TIME.outroStart].map((s) => (
    <Sequence key={`w${s}`} from={Math.max(0, at(s - 0.4))} durationInFrames={at(0.75)} layout="none">
      <Audio src={staticFile("watch/whoosh.wav")} volume={0.45} />
    </Sequence>
  ));
  return (
    <>
      <Audio src={staticFile("watch/drone.wav")} volume={0.5} />
      {ticks}
      {beats}
      {whooshes}
      {FLASHES.map((f) => (
        <Sequence key={`z${f}`} from={at(f)} durationInFrames={at(0.65)} layout="none">
          <Audio src={staticFile("watch/zap.wav")} volume={0.55} />
        </Sequence>
      ))}
      <Sequence from={at(W_TIME.outroStart)} durationInFrames={at(3.2)} layout="none">
        <Audio src={staticFile("watch/outro.wav")} volume={0.55} />
      </Sequence>
    </>
  );
};

// ---------------------------------------------------------------------------

export const SenIzlerken: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Bilerek global zaman: sayaçlar videonun ilk karesinden beri gerçek zamanlı akar.
  const t = frame / fps;
  const endFade = interpolate(t, [W.seconds - W_TIME.fadeOut, W.seconds - 1 / fps], [0, 1], CLAMP);

  return (
    <AbsoluteFill style={{ backgroundColor: W_COLORS.bg, overflow: "hidden" }}>
      <Background t={t} />
      <Orbit t={t} />
      <BabyDots t={t} />
      {t < W_TIME.hookEnd && <Hook t={t} fps={fps} frame={frame} />}
      {STATS.map((s) => (
        <StatHero key={s.id} stat={s} frame={frame} fps={fps} />
      ))}
      <HeartScene frame={frame} fps={fps} />
      <ListRows frame={frame} fps={fps} />
      <Outro frame={frame} fps={fps} />
      <Timer t={t} />
      <LightningFlash t={t} />
      <AbsoluteFill style={{ background: "#000", opacity: endFade }} />
      <Sounds fps={fps} />
    </AbsoluteFill>
  );
};
