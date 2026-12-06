// Đọc timing.json / timing-short.json do `npm run voice` tạo ra.
import { FPS } from './theme';

export type Word = { w: string; start: number; end: number };
export type Beat = { speaker?: string; text: string; start: number; end: number; words: Word[]; mood?: string };
export type TScene = { index: number; id: string; star: boolean; start: number; end: number; sound?: string; visual?: string; beats: Beat[] };
export type Timing = {
  title: string; cut: 'long' | 'short'; voices?: Record<string, string>; duration: number; next?: string;
  hook?: string; hookEnd?: number; scenes: TScene[];
};

export const sec = (s: number) => Math.round(s * FPS);
export const totalFrames = (t: Timing) => sec(t.duration) + 1;

/**
 * Mốc trong một cảnh, tính theo khung cục bộ của Sequence bắt đầu ở khung `s` (toàn tập):
 *   start / end  = đầu / cuối cảnh · vo = lúc bắt đầu đọc · beat(k) = câu thứ k
 *   cue('chữ', k?) = lúc đọc chữ đầu tiên chứa 'chữ' (trong câu k, hoặc mọi câu)
 * Bản ngắn đọc ít câu hơn: chữ không có trong lời → trả về mốc đầu lời (không báo lỗi), để một cảnh dùng chung hai bản.
 */
export const sceneCues = (sc: TScene, s: number) => {
  const words = sc.beats.flatMap((b, k) => b.words.map((w) => ({ ...w, k })));
  const vo = sc.beats.length ? sec(sc.beats[0].start) - s : sec(sc.start) - s + 15;
  return {
    start: sec(sc.start) - s,
    end: sec(sc.end) - s,
    vo,
    voEnd: sc.beats.length ? sec(sc.beats[sc.beats.length - 1].end) - s : vo,
    beat: (k: number) => (sc.beats[k] ? sec(sc.beats[k].start) - s : vo),
    has: (needle: string) => words.some((w) => w.w.toLocaleLowerCase('vi').includes(needle.toLocaleLowerCase('vi'))),
    cue: (needle: string, k?: number) => {
      const n = needle.toLocaleLowerCase('vi');
      const w = words.find((x) => (k === undefined || x.k === k) && x.w.toLocaleLowerCase('vi').includes(n));
      return w ? sec(w.start) - s : vo;
    },
  };
};
export type Cues = ReturnType<typeof sceneCues>;
