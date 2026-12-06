// Thẻ trong lời kể (trường `lời:` / `ngắn:` của script.md): dùng chung cho tools/voice.mjs và tools/check.mjs.
// (Chép từ dự án de-hieu-lam, bỏ nhân vật Ủa: người nói mặc định là `kể` = người kể ngôi thứ nhất.)
//
//   [mẹ] / [kể]                 người nói, đầu dòng (giọng gán bằng dòng "@mẹ = Ngọc Linh" ở đầu script.md)
//   [mẹ sợ] / [thì thầm]        sắc thái cả dòng, đầu dòng (bảng MOOD)
//   [cười] [thở dài] [hắng giọng]  âm không lời của VieNeu v3 Turbo, đầu hoặc giữa câu, không hiện ở phụ đề
//   [nghỉ 1.2] [lấy 2]          cuối dòng
// Emoji viết tắt cho âm không lời (tự đổi về thẻ chữ): 😂 😄 😆 🤣 😁 → [cười] · 😮‍💨 😔 😩 → [thở dài] · 😤 🗣️ → [hắng giọng]

// sắc thái: t = cộng vào nhiệt độ, tempo = tốc độ (giữ cao độ), gain = dB so với mức chuẩn
export const MOOD = {
  'vui': { t: 0.08, tempo: 1.04, gain: 0.5 },
  'hào hứng': { t: 0.1, tempo: 1.06, gain: 1 },
  'ngạc nhiên': { t: 0.1, tempo: 1, gain: 1.5 },
  'lo': { t: 0.05, tempo: 1.03, gain: 0 },
  'sợ': { t: 0.08, tempo: 1.05, gain: -0.5 },
  'thì thầm': { t: -0.05, tempo: 0.95, gain: -4 },
  'nghiêm': { t: -0.1, tempo: 0.95, gain: 0 },
  'chậm': { t: 0, tempo: 0.92, gain: 0 },
  'buồn': { t: -0.05, tempo: 0.98, gain: -1 },
  'nghẹn': { t: 0.05, tempo: 0.96, gain: -1.5 },
  'nhanh': { t: 0, tempo: 1.08, gain: 0 },
};

export const NONVERBAL_TAGS = ['cười', 'thở dài', 'hắng giọng']; // VieNeu v3 Turbo: <|emotion_1..3|>
export const NONVERBAL = /\[(cười|thở dài|hắng giọng)\]/g;
export const NONVERBAL_SPLIT = /(\[(?:cười|thở dài|hắng giọng)\])/;


// chuỗi dài trước (😮‍💨 chứa 😮), bỏ biến thể U+FE0F
const EMOJI = [
  ['😮‍💨', 'thở dài'], ['😔', 'thở dài'], ['😩', 'thở dài'],
  ['😂', 'cười'], ['😄', 'cười'], ['😆', 'cười'], ['🤣', 'cười'], ['😁', 'cười'],
  ['😤', 'hắng giọng'], ['🗣', 'hắng giọng'],
];
export const EMOJI_ALIASES = Object.fromEntries(EMOJI);

/** Đổi emoji viết tắt thành thẻ chữ. */
export function normalizeEmoji(line) {
  let s = line.replace(/️/g, '');
  for (const [e, tag] of EMOJI) s = s.split(e).join(` [${tag}] `);
  return s.replace(/[ \t]+/g, ' ').replace(/\[\s+/g, '[').trim();
}

const TAIL = /\[(nghỉ|lấy)\s+([\d.]+)\]\s*$/;

/**
 * Tách một dòng kịch bản (đã bỏ dòng #, @, dòng trống) thành các phần.
 * speakers: danh sách tên người nói đã biết (mặc định Ủa, kể).
 * Trả về { speaker, mood, take, pause, text, cues, problems: [{ level: 'error'|'warn', fatal?, msg }] }
 * fatal = voice.mjs dừng hẳn (không đoán được ý); lỗi khác voice.mjs tự xử lý được (bỏ thẻ lạ) nên chỉ cảnh báo.
 * text giữ thẻ âm không lời, đã bỏ thẻ lạ.
 */
export function parseLine(rawLine, speakers = ['kể']) {
  const problems = [];
  let text = normalizeEmoji(rawLine), pause = null, take = 1;
  for (;;) { // thẻ cuối dòng, thứ tự tuỳ ý
    const t = text.match(TAIL);
    if (!t) break;
    if (t[1] === 'nghỉ') pause = Number(t[2]); else take = Math.max(1, Math.round(Number(t[2])));
    text = text.slice(0, t.index).trim();
  }
  let speaker = 'kể', mood = null;
  const head = text.match(/^\[([^\]]+)\]\s*/);
  if (head && !NONVERBAL_TAGS.includes(head[1].trim())) {
    let rest = head[1].trim();
    const who = speakers.find((k) => rest === k || rest.startsWith(`${k} `) || rest.startsWith(`${k},`));
    if (who) { speaker = who; rest = rest.slice(who.length).replace(/^[\s,]+/, ''); }
    else if (!MOOD[rest]) { speaker = rest.split(/[\s,]+/)[0]; rest = rest.slice(speaker.length).replace(/^[\s,]+/, ''); }
    if (rest) {
      if (NONVERBAL_TAGS.includes(rest)) {
        problems.push({ level: 'error', fatal: true, msg: `[${head[1].trim()}]: "${rest}" là âm không lời, không phải sắc thái → viết [${speaker}] [${rest}] ... (hoặc [${speaker} vui] [${rest}] ...)` });
      } else if (!MOOD[rest]) {
        problems.push({ level: 'error', fatal: true, msg: `Sắc thái "${rest}" không có. Dùng: ${Object.keys(MOOD).join(', ')}` });
      } else mood = rest;
    }
    text = text.slice(head[0].length);
  }
  // thẻ lạ trong câu: VieNeu sẽ đọc thành chữ → bỏ và báo
  text = text.replace(/\[([^\]]*)\]/g, (m, inner) => {
    const tag = inner.trim();
    if (NONVERBAL_TAGS.includes(tag)) return `[${tag}]`;
    problems.push({ level: 'error', msg: `Thẻ lạ [${inner}] (chỉ hỗ trợ ${NONVERBAL_TAGS.map((x) => `[${x}]`).join(', ')} trong câu; người nói/sắc thái chỉ ở đầu dòng; [nghỉ N]/[lấy N] chỉ ở cuối dòng)` });
    return ' ';
  }).replace(/\s+/g, ' ').trim();
  // âm không lời ở cuối câu: silenceremove trong voice.mjs cắt mất tiếng nhỏ
  for (const m of text.matchAll(/\[(cười|thở dài|hắng giọng)\]\s*(?=[.!?…]|$)/g)) {
    const before = text.slice(0, m.index).trim();
    if (before) problems.push({ level: 'error', msg: `[${m[1]}] ở cuối câu sẽ bị cắt lặng ăn mất → chuyển lên đầu hoặc giữa câu` });
  }
  const cues = (text.match(NONVERBAL) || []).map((m) => m.slice(1, -1));
  return { speaker, mood, take, pause, text, cues, problems };
}

