// Âm thanh của tập: tự đặt nhạc + tiếng theo cột `âm:` của kịch bản (từ khoá), cảnh nào cần chính xác thì tự đặt thêm.
// File âm: public/music/*.wav, public/sfx/*.wav (npm run sound). Phần tử HTML: đặt ngoài <Stage>.
import React from 'react';
import { Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { sec, totalFrames, type Timing, type TScene } from './timing';
import audioMeta from './audio-meta.json';

export type MusicName = 'theme' | 'danbau-long' | 'danbau-low' | 'sao-warm' | 'sao-sad' | 'bed-soft' | 'drone-dark';
export type SfxName = 'bell' | 'page' | 'market' | 'shatter' | 'cough' | 'coins' | 'coin-drop' | 'wind' | 'insects' | 'rooster' | 'knock'
  | 'drum' | 'drum-roll' | 'thunder' | 'heartbeat' | 'rocks' | 'wings' | 'roar' | 'water' | 'creak' | 'thud'
  | 'cry' | 'tear' | 'clash' | 'chains' | 'fanfare' | 'arrow' | 'rope' | 'hooves' | 'footsteps' | 'drip' | 'crackle' | 'lute' | 'lute-off' | 'wedding' | 'slam'
  | 'rain' | 'waves' | 'bubbles' | 'elephant' | 'birds' | 'splash';

/** Nhạc lặp (nền) hay chơi một lần (câu nhạc có đầu có cuối). */
const MUSIC_LOOP: Record<MusicName, boolean> = { theme: false, 'danbau-long': false, 'danbau-low': false, 'sao-warm': true, 'sao-sad': true, 'bed-soft': true, 'drone-dark': true };
/** Tiếng nền lặp suốt cảnh (không phải tiếng một lần). */
const SFX_LOOP: Partial<Record<SfxName, boolean>> = { market: true, wind: true, insects: true, water: true, heartbeat: true, wings: true, cry: true, chains: true, hooves: true, drip: true, crackle: true, wedding: true, rain: true, waves: true, bubbles: true, birds: true };
/**
 * Âm lượng SO VỚI GIỌNG ĐỌC (1 = to bằng giọng, 0.3 ≈ thấp hơn 10 dB). Có nghĩa thật nhờ bù độ to từng tệp
 * (audio-meta.json, đo bằng tools/audio-prep.mjs). Chỉnh một chỗ cho cả series.
 */
const LEVEL: Record<SfxName, number> = {
  bell: 0.45, page: 0.3, market: 0.16, shatter: 0.45, cough: 0.35, coins: 0.3, 'coin-drop': 0.35, wind: 0.1, insects: 0.1, rooster: 0.3,
  knock: 0.4, drum: 0.45, 'drum-roll': 0.45, thunder: 0.35, heartbeat: 0.3, rocks: 0.35, wings: 0.3, roar: 0.45, water: 0.14, creak: 0.3, thud: 0.45,
  cry: 0.22, tear: 0.35, clash: 0.4, chains: 0.25, fanfare: 0.35, arrow: 0.35, rope: 0.3, hooves: 0.25, footsteps: 0.25, drip: 0.12, crackle: 0.16,
  lute: 0.45, 'lute-off': 0.5, wedding: 0.22, slam: 0.45,
  rain: 0.14, waves: 0.15, bubbles: 0.12, elephant: 0.35, birds: 0.1, splash: 0.3,
};
/** Nhạc nền lặp (một dòng liền cả tập) và câu nhạc một lần (đàn bầu, nhạc chủ đề), so với giọng. */
const MUSIC_LEVEL = 0.22;
const PHRASE_LEVEL = 0.32;
/** Né lời: hạ còn (−4,4 dB nhạc / −3 dB tiếng nền); hạ trong DUCK_ATTACK s trước câu, nâng lại chậm trong DUCK_RELEASE s;
 *  khoảng nghỉ ngắn hơn DUCK_HOLD s không nâng lên (khớp studio/editor.py và frontend/src/lib/sfx.ts của pyVideoTrans). */
export const DUCK = { music: 0.6, bed: 0.7, attack: 0.3, release: 1.0, hold: 1.2 };
/** Nhạc nền lặp hạ còn ngần này khi một câu nhạc một lần đang chơi (hai giai điệu không chồng nhau). */
const PHRASE_DIP = 0.35;
/** Cảnh "im lặng": không nhạc, chỉ còn tiếng phòng rất nhỏ (không bao giờ câm tuyệt đối). */
const ROOM_TONE: SfxName = 'wind';
const ROOM_LEVEL = 0.035;

/** Giọng đọc (voice.wav) ở khoảng −26 LUFS: mốc để quy đổi độ to từng tệp. */
const REF_LUFS = -26;
type Meta = Record<string, { dur?: number; lufs?: number }>;
const META = audioMeta as Meta;
/** Hệ số bù độ to của tệp (giới hạn ±18 dB). */
export const normGain = (file: string) => {
  const l = META[file]?.lufs; if (l === undefined) return 1;
  return 10 ** (Math.max(-18, Math.min(18, REF_LUFS - l)) / 20);
};
/** Độ dài tệp (giây). */
export const fileDur = (file: string) => META[file]?.dur ?? 10;

/**
 * Từ khoá trong cột `âm:` → âm thanh. Thứ tự quan trọng (cụm dài trước). Thêm từ khoá mới ở đây khi kịch bản dùng cách gọi khác.
 * "im lặng" = cảnh không nhạc nền (chỉ còn tiếng động ghi rõ).
 */
const MUSIC_WORDS: [RegExp, MusicName][] = [
  [/nhạc chủ đề/i, 'theme'], [/đàn bầu (trĩu|chùng|buồn)|đàn bầu.*xuống/i, 'danbau-low'], [/đàn bầu/i, 'danbau-long'],
  [/sáo trúc (buồn|nhẹ)|sáo trúc$/i, 'sao-sad'], [/sáo trúc/i, 'sao-warm'], [/nhạc trầm|u tối|căng thẳng/i, 'drone-dark'], [/nhạc nhẹ/i, 'bed-soft'],
];
const SFX_WORDS: [RegExp, SfxName][] = [
  // Mùa 2: trống đồng là chữ ký (dồn = hồi trống, còn lại = một nhịp); nước, mưa, sóng, voi
  [/trống đồng dồn|trống đồng,? rồi/i, 'drum-roll'], [/trống đồng|tù và/i, 'drum'], [/mưa/i, 'rain'], [/nước vỗ|sóng(?! nước)/i, 'waves'],
  [/bong bóng|nước sâu|nước sôi/i, 'bubbles'], [/(?<!\p{L})voi(?!\p{L})/iu, 'elephant'], [/tiếng chim/i, 'birds'], [/rơi tõm|tõm/i, 'splash'],
  [/đất rung/i, 'rocks'], [/tiếng nước(?! sâu)|mái chèo|nước rút|nước nhỏ giọt/i, 'water'], [/ngọc va|lách cách/i, 'coins'], [/trẻ khóc/i, 'cry'],
  [/chuông chùa(?!.*không)|tiếng chuông(?!.*không)/i, 'bell'], [/giấy lật|lật trang/i, 'page'], [/tiếng chợ|chợ/i, 'market'], [/gốm vỡ|vỡ/i, 'shatter'],
  [/tiếng ho(?!\p{L})|(?<!\p{L})ho(?!\p{L})/iu, 'cough'], [/xu rơi/i, 'coin-drop'], [/(?<!\p{L})xu(?!\p{L}| rơi)/iu, 'coins'], [/gió/i, 'wind'], [/côn trùng|dế/i, 'insects'], [/gà gáy/i, 'rooster'],
  [/gõ cửa/i, 'knock'], [/trống dồn|trống (làng|hội|điện)/i, 'drum-roll'], [/sấm/i, 'thunder'], [/tim đập/i, 'heartbeat'], [/đá lăn|đá lở/i, 'rocks'],
  [/cánh đập/i, 'wings'], [/gầm/i, 'roar'], [/nước chảy|sóng nước/i, 'water'], [/cửa gỗ đóng sập|đóng sập/i, 'slam'], [/kẽo kẹt|cửa (gỗ|phên)/i, 'creak'],
  [/tiếng khóc|khóc nấc/i, 'cry'], [/giấy xé|xé giấy/i, 'tear'], [/tiếng búa|giáo mác|gươm/i, 'clash'], [/xích sắt/i, 'chains'],
  [/kèn trống đám cưới|đám cưới/i, 'wedding'], [/kèn trống|kèn/i, 'fanfare'], [/tên rít/i, 'arrow'], [/dây thừng/i, 'rope'], [/vó ngựa/i, 'hooves'],
  [/bước chân/i, 'footsteps'], [/giọt nước/i, 'drip'], [/lách tách/i, 'crackle'], [/nốt đàn lạc|đàn lạc/i, 'lute-off'], [/đàn thần|tiếng đàn|đàn hòa/i, 'lute'],
];

export type SceneSound = { music?: MusicName; sfx: SfxName[]; silent: boolean };
export function soundFor(text = ''): SceneSound {
  const parts = text.split(/[,;]/).map((x) => x.trim());
  const music = MUSIC_WORDS.find(([re]) => re.test(text))?.[1];
  const sfx: SfxName[] = [];
  for (const p of parts) for (const [re, n] of SFX_WORDS) {
    if (!re.test(p) || /không có tiếng/i.test(p) || sfx.includes(n)) continue;
    if ((n === 'creak' && sfx.includes('slam')) || (n === 'fanfare' && sfx.includes('wedding')) || (n === 'drum' && sfx.includes('drum-roll'))) continue;
    sfx.push(n);
  }
  return { music, sfx, silent: /^im lặng/i.test(text.trim()) };
}

/** Phát một tiếng tại khung `at` (khung trong Sequence hiện tại). */
export const Sfx: React.FC<{ at: number; name: SfxName; volume?: number }> = ({ at, name, volume = 1 }) => (
  <Sequence from={Math.max(0, Math.round(at))} layout="none" name={`sfx:${name}`}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={LEVEL[name] * volume * normGain(`sfx/${name}.wav`)} />
  </Sequence>
);

export type SfxCue = [number, SfxName, number?];

/**
 * Một tiếng trong tập, theo khung toàn tập. Cùng một danh sách dùng cho bản Remotion (AutoSound phát ra) và cho
 * pyVideoTrans Studio (tools/pvt.mjs xuất ra manifest, mỗi tiếng một đoạn chỉnh được âm lượng / tốc độ / vị trí).
 * len: số khung phát (không có = hết file); duck: hệ số âm lượng khi đang có lời đọc (1 = không né);
 * fadeIn / fadeOut: giây. `level` đã gồm bù độ to của tệp.
 */
export type SoundEvent = {
  kind: 'music' | 'bed' | 'sfx'; name: string; file: string; from: number; len?: number;
  loop: boolean; level: number; duck: number; fadeIn: number; fadeOut: number; scene?: string;
  /** tiếng lặp: vị trí (giây) trong tệp ở khung đầu đoạn — để đoạn nối tiếp chạy liền pha với đoạn trước */ offset?: number;
};

/** Tiếng đặt tay (cột sfx của cảnh) ra SoundEvent: `from` = khung đầu cảnh. Phát hết tệp (không cắt ở cuối cảnh). */
export const manualSounds = (cues: SfxCue[], from: number, _len: number, scene: string): SoundEvent[] =>
  cues.map(([at, name, v = 1]) => {
    const a = Math.max(0, Math.round(at)); const file = `sfx/${name}.wav`;
    return { kind: 'sfx', name, file, from: from + a, len: sec(fileDur(file)), loop: false,
      level: LEVEL[name] * v * normGain(file), duck: 1, fadeIn: 0, fadeOut: 0, scene };
  });

/**
 * Nhạc + tiếng nền của cả tập theo cột `âm:`.
 * - Nhạc nền: MỘT dòng nhạc lặp liền cả tập. Cảnh không ghi nhạc thì giữ nhạc đang chơi; chỉ đổi khi kịch bản ghi rõ một nhạc lặp khác
 *   (hoà chuyển 3 s). Cảnh "im lặng" mờ nhạc ra rồi vào lại.
 * - Câu nhạc một lần (đàn bầu, nhạc chủ đề) phát HẾT tệp; nhạc nền hạ xuống (cắt thành đoạn nối pha liền, `offset`) trong lúc câu nhạc chơi.
 *   Câu sau đến khi câu trước chưa hết: câu trước mờ ra 2 s.
 * - Tiếng nền lặp: cảnh liền nhau cùng tiếng được gộp một đoạn, mờ vào/ra 1,5 s.
 * - Cảnh "im lặng" có tiếng phòng rất nhỏ. Mọi tiếng tắt dần về 0 đúng khung cuối video.
 * `manual` = danh sách id cảnh tự đặt tiếng một lần (bỏ tiếng một lần tự động của cảnh đó, vẫn giữ nhạc và tiếng nền lặp).
 */
export function autoSounds(timing: Timing, manual: string[] = [], underscore: MusicName | false = 'bed-soft'): SoundEvent[] {
  const END = totalFrames(timing) - 1; const S = (x: number) => Math.round(sec(x));
  const scenes = timing.scenes.map((sc) => ({ sc, snd: soundFor(sc.sound), from: sec(sc.start), to: sec(sc.end) }));
  const out: SoundEvent[] = [];

  // ---- câu nhạc một lần ----
  type Phrase = { name: MusicName; from: number; to: number; fadeOut: number; scene: string };
  const phrases: Phrase[] = [];
  for (const { sc, snd, from } of scenes) {
    if (!snd.music || MUSIC_LOOP[snd.music] || snd.silent) continue;
    const f0 = from + (sc.index === 0 ? 0 : 6);
    phrases.push({ name: snd.music, from: f0, to: f0 + sec(fileDur(`music/${snd.music}.wav`)), fadeOut: 0.6, scene: sc.id });
  }
  phrases.forEach((p, i) => { const n = phrases[i + 1]; if (n && n.from < p.to) { p.to = n.from + S(1); p.fadeOut = 2; } });

  // ---- dòng nhạc nền lặp: các đoạn chạy liền ----
  type Run = { name: MusicName; from: number; to: number; scene: string };
  const runs: Run[] = [];
  let cur: MusicName | undefined = underscore || undefined;
  for (const { sc, snd, from, to } of scenes) {
    if (snd.silent) continue;
    if (snd.music && MUSIC_LOOP[snd.music]) cur = snd.music;
    if (!cur) continue;
    const last = runs[runs.length - 1];
    if (last && last.name === cur && last.to >= from - 1) last.to = to;
    else runs.push({ name: cur, from, to, scene: sc.id });
  }
  const XF = S(3); // hoà chuyển giữa hai nhạc nền khác nhau / mờ quanh cảnh im lặng
  runs.forEach((r, i) => {
    const prev = runs[i - 1]; const next = runs[i + 1];
    const fadeIn = !prev && r.from === 0 ? 1.5 : 3; const fadeOut = 3;
    const a = Math.max(0, r.from - (prev ? XF / 2 : 0)); const b = Math.min(END, r.to + (next || r.to < END ? XF / 2 : 0));
    // cắt quanh các câu nhạc một lần: đoạn hạ mức, nối pha liền (offset theo vị trí trong vòng lặp) + hoà 1,5 s
    const file = `music/${r.name}.wav`; const D = fileDur(file); const X = S(1.5);
    const cuts: { from: number; to: number; dip: boolean }[] = [];
    let t = a;
    for (const p of phrases) {
      if (p.to <= a || p.from >= b) continue;
      const p0 = Math.max(a, p.from); const p1 = Math.min(b, p.to);
      if (p0 > t) cuts.push({ from: t, to: p0, dip: false });
      cuts.push({ from: p0, to: p1, dip: true }); t = p1;
    }
    if (t < b) cuts.push({ from: t, to: b, dip: false });
    cuts.forEach((c, k) => {
      const first = k === 0; const last = k === cuts.length - 1;
      const from = Math.max(0, c.from - (first ? 0 : X / 2)); const to = Math.min(END, c.to + (last ? 0 : X / 2));
      out.push({ kind: 'music', name: r.name, file, from, len: Math.max(1, to - from), loop: true,
        level: MUSIC_LEVEL * (c.dip ? PHRASE_DIP : 1) * normGain(file), duck: DUCK.music,
        fadeIn: first ? fadeIn : 1.5, fadeOut: last ? fadeOut : 1.5, offset: +(((from - a) / 30) % D).toFixed(3), scene: r.scene });
    });
  });

  for (const p of phrases) {
    const file = `music/${p.name}.wav`; const to = Math.min(END, p.to);
    out.push({ kind: 'music', name: p.name, file, from: p.from, len: Math.max(1, to - p.from), loop: false, level: PHRASE_LEVEL * normGain(file),
      duck: DUCK.music, fadeIn: 0.05, fadeOut: to < p.to ? 2.5 : p.fadeOut, scene: p.scene });
  }

  // ---- tiếng nền lặp (+ tiếng phòng ở cảnh im lặng) ----
  type Bed = { name: SfxName; from: number; to: number; level: number; scene: string };
  const beds: Bed[] = [];
  for (const { sc, snd, from, to } of scenes) {
    const names = snd.sfx.filter((n) => SFX_LOOP[n]);
    const list: [SfxName, number][] = names.map((n) => [n, LEVEL[n]]);
    if (snd.silent && !names.length) list.push([ROOM_TONE, ROOM_LEVEL]);
    for (const [n, lv] of list) {
      const prev = beds.filter((g) => g.name === n).pop();
      if (prev && prev.to >= from - 1 && Math.abs(prev.level - lv) < 1e-6) prev.to = to;
      else beds.push({ name: n, from, to, level: lv, scene: sc.id });
    }
  }
  const BX = S(1.5);
  for (const g of beds) {
    const file = `sfx/${g.name}.wav`; const from = Math.max(0, g.from - BX / 2); const to = Math.min(END, g.to + BX / 2);
    out.push({ kind: 'bed', name: g.name, file, from, len: Math.max(1, to - from), loop: true, level: g.level * normGain(file),
      duck: g.level === ROOM_LEVEL ? 1 : DUCK.bed, fadeIn: from === 0 ? 0.3 : 1.5, fadeOut: 1.5, offset: 0, scene: g.scene });
  }

  // ---- tiếng một lần tự động ----
  for (const { sc, snd, from } of scenes) {
    if (manual.includes(sc.id)) continue;
    for (const n of snd.sfx) {
      if (SFX_LOOP[n]) continue;
      const file = `sfx/${n}.wav`;
      out.push({ kind: 'sfx', name: n, file, from: from + (n === 'bell' ? sec(0.8) : sec(0.4)), len: sec(fileDur(file)), loop: false,
        level: LEVEL[n] * normGain(file), duck: 1, fadeIn: 0, fadeOut: 0, scene: sc.id });
    }
  }
  return out;
}

/** Mọi tiếng tắt dần về 0 đúng khung cuối video (không tắt cụt). */
export const clampToEnd = (events: SoundEvent[], timing: Timing): SoundEvent[] => {
  const END = totalFrames(timing) - 1;
  return events.filter((e) => e.from < END - 2).map((e) => {
    const len = e.len ?? sec(fileDur(e.file));
    if (e.from + len <= END) return { ...e, len };
    const l = END - e.from;
    return { ...e, len: l, fadeOut: Math.min(l / 30, Math.max(e.fadeOut, 2.5)) };
  });
};

/** Vùng đang đọc (giây) của tập: các câu liền nhau cách < DUCK.hold được gộp (không nâng nhạc lên ở khoảng nghỉ ngắn). */
const talkCache = new WeakMap<Timing, [number, number][]>();
export const talkRegions = (timing: Timing) => {
  let r = talkCache.get(timing);
  if (!r) {
    r = [];
    const bs = timing.scenes.flatMap((sc) => sc.beats.map((b) => [b.start, b.end] as [number, number])).sort((x, y) => x[0] - y[0]);
    for (const [a, b] of bs) { const l = r[r.length - 1]; if (l && a - l[1] < DUCK.hold) l[1] = Math.max(l[1], b); else r.push([a, b]); }
    talkCache.set(timing, r);
  }
  return r;
};
/** Mức né lời tại t (0 = không né, 1 = né hết): hạ trong DUCK.attack trước câu, nâng trong DUCK.release sau câu (đường cong cos). */
export const duckWeight = (regions: [number, number][], t: number) => {
  let w = 0;
  for (const [a, b] of regions) {
    if (t >= a && t <= b) return 1;
    if (t < a && a - t < DUCK.attack) w = Math.max(w, 0.5 + 0.5 * Math.cos(Math.PI * (a - t) / DUCK.attack));
    if (t > b && t - b < DUCK.release) w = Math.max(w, 0.5 + 0.5 * Math.cos(Math.PI * (t - b) / DUCK.release));
    if (a > t + DUCK.attack) break;
  }
  return w;
};

/** Âm lượng tại khung f của đoạn (f tính từ đầu đoạn): né lời + mờ vào/ra tuyến tính ở hai đầu đoạn. */
const volumeAt = (regions: [number, number][], e: SoundEvent, len: number, fps: number, f: number) => {
  const t = (f + e.from) / fps;
  const k = e.duck >= 1 ? 1 : 1 - (1 - e.duck) * duckWeight(regions, t);
  const inn = e.fadeIn > 0 ? Math.min(1, f / Math.max(1, e.fadeIn * fps)) : 1;
  const out = e.fadeOut > 0 ? Math.min(1, (len - f) / Math.max(1, e.fadeOut * fps)) : 1;
  return e.level * k * Math.max(0, inn) * Math.max(0, out);
};

/** Phát danh sách tiếng (khung toàn tập). Tiếng lặp được trải thành từng vòng (vòng đầu bắt đầu ở `offset` giây trong tệp). */
export const SoundTrack: React.FC<{ timing: Timing; events: SoundEvent[] }> = ({ timing, events }) => {
  const { fps } = useVideoConfig();
  const regions = talkRegions(timing);
  return (
    <>
      {events.flatMap((e, i) => {
        const len = e.len ?? sec(fileDur(e.file));
        const vol = (g: number) => volumeAt(regions, e, len, fps, g);
        if (!e.loop) {
          return [<Sequence key={i} from={e.from} durationInFrames={Math.max(1, len)} layout="none" name={`${e.kind}:${e.name}`}>
            <Audio src={staticFile(e.file)} volume={(f) => vol(f)} />
          </Sequence>];
        }
        const D = fileDur(e.file) * fps; const parts: React.JSX.Element[] = [];
        let pos = 0; let src = Math.round((e.offset ?? 0) * fps) % Math.max(1, Math.round(D)); let c = 0;
        while (pos < len) {
          const n = Math.min(len - pos, Math.max(1, Math.floor(D - src)));
          const p0 = pos;
          parts.push(<Sequence key={`${i}-${c}`} from={e.from + pos} durationInFrames={n} layout="none" name={`${e.kind}:${e.name}${c ? ` ↻${c}` : ''}`}>
            <Audio src={staticFile(e.file)} startFrom={src} volume={(f) => vol(f + p0)} />
          </Sequence>);
          pos += n; src = 0; c++;
        }
        return parts;
      })}
    </>
  );
};
