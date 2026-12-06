// Bộ nhận diện "Lời Kẻ Phản Diện": hoạt hình kể chuyện 2D cel-shaded, ánh sáng điện ảnh, vẽ hoàn toàn bằng code (SVG).
// Màu đất trầm; đêm chàm lạnh, ánh đèn dầu hổ phách; nét viền nâu đen ấm, thanh đậm (viền ngoài dày, chi tiết trong mảnh).
// Chữ: tiêu đề nét bút lông mềm (Charm) gợi chữ viết tay sách truyện cổ; chữ đọc là serif sách truyện (Alegreya).
import { loadFont as loadCharm } from '@remotion/google-fonts/Charm';
import { loadFont as loadAlegreya } from '@remotion/google-fonts/Alegreya';
import { loadFont as loadAlegreyaSC } from '@remotion/google-fonts/AlegreyaSC';

const charm = loadCharm('normal', { weights: ['400', '700'], subsets: ['vietnamese', 'latin'] });
const alegreya = loadAlegreya('normal', { weights: ['500', '700', '800'], subsets: ['vietnamese', 'latin'] });
const alegreyaItalic = loadAlegreya('italic', { weights: ['500'], subsets: ['vietnamese', 'latin'] });
const alegreyaSC = loadAlegreyaSC('normal', { weights: ['500', '700'], subsets: ['vietnamese', 'latin'] });

export const FPS = 30;
/** Bản dài (YouTube, video Facebook) và bản ngắn (TikTok, Reels, Shorts). Cảnh luôn vẽ trên khung 1920×1080. */
export const FORMAT = {
  long: { width: 1920, height: 1080, fps: FPS },
  short: { width: 1080, height: 1920, fps: FPS },
  /** bản dài khung dọc (TikTok dài): kịch bản + giọng bản dài, dựng khung dọc như bản ngắn */ doc: { width: 1080, height: 1920, fps: FPS },
} as const;
export type Cut = keyof typeof FORMAT;
/** Khung vẽ của mọi cảnh. */
export const W = 1920;
export const H = 1080;

export const FONT = {
  /** tiêu đề series, thẻ tập, câu hỏi kết */ title: charm.fontFamily,
  /** phụ đề, chữ thường */ body: alegreya.fontFamily,
  bodyItalic: alegreyaItalic.fontFamily,
  /** nhãn nhỏ, số tập (chữ hoa nhỏ kiểu sách cổ) */ caps: alegreyaSC.fontFamily,
};

/**
 * Bảng màu hoạt hình kể chuyện 2D cel-shaded: màu đất trầm, dịu, không gắt; đêm chàm lạnh, đèn hổ phách ấm; nét viền nâu đen ấm.
 * Giữ tên khoá cũ để mọi cảnh dùng chung. Dùng tên, đừng viết mã màu rời trong cảnh.
 * Mỗi màu có 3 sắc độ qua `tone(c)`: base / shadow (lạnh, trầm) / hi (ấm, sáng).
 */
export const C = {
  ink: '#241C18', // nét viền nâu đen ấm
  paper: '#E6D7B8', // nền sáng (thẻ chữ, trang kit)
  paperDeep: '#CDB892',
  diep: '#F2EADB', // trắng kem
  son: '#A8412F', // đỏ son trầm
  sonDeep: '#78291F',
  hoe: '#D6A14A', // vàng hổ phách
  hoeLight: '#EDC77E',
  cham: '#30495F', // chàm
  chamLight: '#5E7E94',
  la: '#5D7742', // xanh lá rêu
  laDeep: '#3B4F2E',
  hong: '#CF8B7A', // má
  da: '#E7C29E', // da người
  daShade: '#C39270',
  nau: '#6B4630', // nâu đất: áo vải, gỗ
  nauLight: '#97694A',
  rom: '#B8955D', // rơm rạ, tre
  tro: '#837B70', // xám tro
  night: '#18212E', // đêm chàm lạnh
  nightDeep: '#0C1119',
  lamp: '#FFC06A', // ánh đèn dầu hổ phách
  halo: '#FFD98A', // quầng sáng của người được trời chọn
  white: '#FFFFFF',
} as const;

/** Nét thanh đậm (px ở khung 1920×1080): `outline` cho đường bao ngoài, `detail` cho nếp vải, mắt, mày, nếp nhăn. */
export const STROKE = { outline: 4.5, bold: 5, regular: 4.5, thin: 2.2, detail: 1.75 } as const;

export function mixHex(a: string, b: string, t: number): string {
  const k = Math.max(0, Math.min(1, t));
  // mã 3 chữ số (#fff) → 6 chữ số, kẻo ra NaN = đen
  const full = (h: string) => (h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h);
  a = full(a); b = full(b);
  const p = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16);
  const c = (i: number) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k).toString(16).padStart(2, '0');
  return `#${c(1)}${c(3)}${c(5)}`;
}

/** Bóng lạnh: trộn về tím than lạnh rồi giảm sáng (bóng cel không bao giờ là xám chết). */
const SHADOW_TINT = '#2B2638';
const HI_TINT = '#FFE6BC';
export const shade = (c: string, k = 0.38) => mixHex(c, SHADOW_TINT, k);
export const lift = (c: string, k = 0.32) => mixHex(c, HI_TINT, k);
/** Ba sắc độ của một màu: base / shadow / hi. */
export const tone = (c: string, sh = 0.38, hi = 0.3) => ({ base: c, shadow: shade(c, sh), hi: lift(c, hi) });

/** Ánh sáng chủ đạo của cảnh: màu viền sáng (rim) và độ đậm mảng tối. */
export const LIGHTS = {
  lamp: { rim: '#FFC673', shadow: 0.42 },
  dusk: { rim: '#FFC98A', shadow: 0.36 },
  day: { rim: '#FFF0CF', shadow: 0.3 },
  moon: { rim: '#A9C2DE', shadow: 0.45 },
  halo: { rim: '#FFE3A0', shadow: 0.3 },
} as const;
export type LightKind = keyof typeof LIGHTS;
