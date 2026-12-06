// Âm thanh của tập: tự đặt nhạc + tiếng theo cột `âm:` của kịch bản (từ khoá), cảnh nào cần chính xác thì tự đặt thêm.
// File âm: public/music/*.wav, public/sfx/*.wav (npm run sound). Phần tử HTML: đặt ngoài <Stage>.
import React from 'react';
import { Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { sec, type Timing, type TScene } from './timing';

export type MusicName = 'theme' | 'danbau-long' | 'danbau-low' | 'sao-warm' | 'sao-sad' | 'bed-soft' | 'drone-dark';
export type SfxName = 'bell' | 'page' | 'market' | 'shatter' | 'cough' | 'coins' | 'coin-drop' | 'wind' | 'insects' | 'rooster' | 'knock'
  | 'drum' | 'drum-roll' | 'thunder' | 'heartbeat' | 'rocks' | 'wings' | 'roar' | 'water' | 'creak' | 'thud'
  | 'cry' | 'tear' | 'clash' | 'chains' | 'fanfare' | 'arrow' | 'rope' | 'hooves' | 'footsteps' | 'drip' | 'crackle' | 'lute' | 'lute-off' | 'wedding' | 'slam';

/** Nhạc lặp (nền) hay chơi một lần (câu nhạc có đầu có cuối). */
const MUSIC_LOOP: Record<MusicName, boolean> = { theme: false, 'danbau-long': false, 'danbau-low': false, 'sao-warm': true, 'sao-sad': true, 'bed-soft': true, 'drone-dark': true };
/** Tiếng nền lặp suốt cảnh (không phải tiếng một lần). */
const SFX_LOOP: Partial<Record<SfxName, boolean>> = { market: true, wind: true, insects: true, water: true, heartbeat: true, wings: true, cry: true, chains: true, hooves: true, drip: true, crackle: true, wedding: true };
/** Âm lượng so với giọng đọc (1 = bằng giọng). Chỉnh một chỗ cho cả series. */
const LEVEL: Record<SfxName, number> = {
  bell: 0.55, page: 0.5, market: 0.22, shatter: 0.55, cough: 0.4, coins: 0.4, 'coin-drop': 0.45, wind: 0.2, insects: 0.16, rooster: 0.35,
  knock: 0.55, drum: 0.6, 'drum-roll': 0.6, thunder: 0.8, heartbeat: 0.45, rocks: 0.75, wings: 0.4, roar: 0.6, water: 0.25, creak: 0.4, thud: 0.6,
  cry: 0.3, tear: 0.5, clash: 0.45, chains: 0.3, fanfare: 0.5, arrow: 0.5, rope: 0.4, hooves: 0.35, footsteps: 0.35, drip: 0.35, crackle: 0.25,
  lute: 0.55, 'lute-off': 0.6, wedding: 0.3, slam: 0.6,
};
const MUSIC_LEVEL = 0.3;

/**
 * Từ khoá trong cột `âm:` → âm thanh. Thứ tự quan trọng (cụm dài trước). Thêm từ khoá mới ở đây khi kịch bản dùng cách gọi khác.
 * "im lặng" = cảnh không nhạc nền (chỉ còn tiếng động ghi rõ).
 */
const MUSIC_WORDS: [RegExp, MusicName][] = [
  [/nhạc chủ đề/i, 'theme'], [/đàn bầu (trĩu|chùng|buồn)|đàn bầu.*xuống/i, 'danbau-low'], [/đàn bầu/i, 'danbau-long'],
  [/sáo trúc (buồn|nhẹ)|sáo trúc$/i, 'sao-sad'], [/sáo trúc/i, 'sao-warm'], [/nhạc trầm|u tối|căng thẳng/i, 'drone-dark'], [/nhạc nhẹ/i, 'bed-soft'],
];
const SFX_WORDS: [RegExp, SfxName][] = [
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
    if ((n === 'creak' && sfx.includes('slam')) || (n === 'fanfare' && sfx.includes('wedding'))) continue;
    sfx.push(n);
  }
  return { music, sfx, silent: /^im lặng/i.test(text.trim()) };
}

/** Âm lượng có né lời kể (hạ khi đang có lời, nâng ở khoảng nghỉ) + mờ vào/ra ở hai đầu đoạn. */
const ducked = (timing: Timing, from: number, len: number, level: number, duck: number, fadeIn: number, fadeOut: number, fps: number) => (f: number) => {
  const t = (f + from) / fps;
  let d = Infinity;
  for (const sc of timing.scenes) for (const b of sc.beats) {
    if (t >= b.start && t <= b.end) { d = 0; break; }
    d = Math.min(d, Math.abs(t - b.start), Math.abs(t - b.end));
  }
  const k = d === 0 ? duck : duck + (1 - duck) * Math.min(1, d / 0.35);
  const inn = Math.min(1, f / Math.max(1, fadeIn * fps)); const out = Math.min(1, (len - f) / Math.max(1, fadeOut * fps));
  return level * k * Math.max(0, inn) * Math.max(0, out);
};

/** Phát một tiếng tại khung `at` (khung trong Sequence hiện tại). */
export const Sfx: React.FC<{ at: number; name: SfxName; volume?: number }> = ({ at, name, volume = 1 }) => (
  <Sequence from={Math.max(0, Math.round(at))} layout="none" name={`sfx:${name}`}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={LEVEL[name] * volume} />
  </Sequence>
);

export type SfxCue = [number, SfxName, number?];

/**
 * Nhạc + tiếng nền của cả tập theo cột `âm:`. Đoạn nhạc lặp liền nhau cùng tên được nối thành một (không phát lại từ đầu);
 * cảnh không ghi nhạc dùng nền `bed-soft` rất nhỏ; cảnh "im lặng" không có nhạc.
 * `manual` = danh sách id cảnh tự đặt tiếng một lần (bỏ phần tự động của cảnh đó, vẫn giữ nhạc và tiếng nền lặp).
 */
export const AutoSound: React.FC<{ timing: Timing; manual?: string[]; underscore?: MusicName | false }> = ({ timing, manual = [], underscore = 'bed-soft' }) => {
  const { fps } = useVideoConfig();
  type Seg = { name: string; loop: boolean; from: number; to: number; level: number; music: boolean };
  const segs: Seg[] = [];
  const shots: { at: number; name: SfxName }[] = [];
  timing.scenes.forEach((sc: TScene) => {
    const snd = soundFor(sc.sound);
    const from = sec(sc.start); const to = sec(sc.end);
    const m = snd.music ?? (snd.silent ? undefined : underscore || undefined);
    if (m) {
      const loop = MUSIC_LOOP[m];
      const last = segs.filter((g) => g.music).pop();
      const level = snd.music ? MUSIC_LEVEL : MUSIC_LEVEL * 0.6;
      if (loop && last && last.name === m && last.loop && last.to >= from - 1) last.to = to;
      else segs.push({ name: m, loop, from: loop ? from : from + (sc.index === 0 ? 0 : 6), to: loop ? to : Math.max(to, from + sec(10)), level, music: true });
    }
    for (const n of snd.sfx) {
      if (SFX_LOOP[n]) segs.push({ name: n, loop: true, from, to, level: LEVEL[n], music: false });
      else if (!manual.includes(sc.id)) shots.push({ at: from + (n === 'bell' ? sec(0.8) : sec(0.4)), name: n });
    }
  });
  const fade = 1.2;
  return (
    <>
      {segs.map((g, i) => {
        const from = Math.max(0, g.from - sec(g.loop ? 0.4 : 0)); const len = g.to - from + sec(g.loop ? fade : 0);
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, len)} layout="none" name={`${g.music ? 'music' : 'bed'}:${g.name}`}>
            <Audio src={staticFile(`${g.music ? 'music' : 'sfx'}/${g.name}.wav`)} loop={g.loop}
              volume={ducked(timing, from, len, g.level, g.music ? 0.45 : 0.7, g.loop ? fade : 0.05, g.loop ? fade : 0.6, fps)} />
          </Sequence>
        );
      })}
      {shots.map((s, i) => <Sfx key={`s${i}`} at={s.at} name={s.name} />)}
    </>
  );
};
