// Đọc kịch bản một tập (src/episodes/<tập>/script.md) thành danh sách cảnh. Dùng chung cho voice.mjs, check.mjs, export.mjs.
//
// Định dạng (giữ đúng bảng kịch bản của series: mỗi dòng bảng = một cảnh):
//
//   # Tập 1 – Gốc đa
//   @kể = Đức Trí, tốc độ 0.8             giọng người kể (và tốc độ, giữ cao độ)
//   @mẹ = Ngọc Linh                       giọng nhân vật khác nếu có dòng [mẹ] trong lời
//   @nghỉ = 0.7                           khoảng nghỉ giữa các câu (giây)
//   @mở = Tôi là Lý Thông. Chưa ông Bụt nào hiện lên với tôi.   chữ to 3 giây đầu bản ngắn
//   @tiếp = Tập 2: Miếu chằn tinh         thẻ tập sau ở cảnh cuối
//   @nhịp = ô                             cảnh dài đúng ô thời gian của kịch bản (mặc định: theo lời + giữ hình ≤ 4,5 s)
//
//   ## 0:00–0:20 ★ mo-dau                 mốc giờ (= độ dài TỐI THIỂU của cảnh ở bản dài), ★ = vào bản ngắn, id cảnh (tuỳ chọn)
//   hình: Màn đen. Đèn dầu bật sáng…      mô tả hình (để dàn cảnh, không đọc)
//   lời: "Tôi là Lý Thông. …"             lời kể bản dài; nhiều dòng được (mỗi dòng có thể mở đầu bằng [mẹ], [kể buồn]…)
//   ngắn: Tôi là Lý Thông. …              lời bản ngắn (phần in đậm của kịch bản gốc); bỏ trống = đọc nguyên `lời`
//   âm: Đàn bầu ngân dài, tiếng giấy lật  âm thanh: tự đặt nhạc/tiếng theo từ khoá (src/kit/sound.ts)
//   chờ: 1.5                              giây lặng đầu cảnh trước khi đọc (mặc định 1)
//   giữ: 6                                giây giữ hình sau lời (mặc định: phần còn lại của ô thời gian, 1,4–4,5 s)
//
// `lời: (im lặng)` hoặc `(không lời)` = cảnh không có lời.
import { readFileSync } from 'node:fs';

const KEYS = { 'hình': 'visual', 'lời': 'vo', 'ngắn': 'short', 'âm': 'sound', 'chờ': 'lead', 'giữ': 'hold' };
const NUM = new Set(['lead', 'hold']);
const toSec = (t) => { const [m, s] = t.split(':').map(Number); return m * 60 + s; };

/** Câu → các câu nhỏ (một nhịp lồng tiếng mỗi câu: VieNeu ổn định hơn với câu ngắn, mốc chữ chính xác hơn). */
export function sentences(text) {
  return text
    .split(/(?<=[.!?…]["'”’»)]*)\s+(?=["'“‘(«]?[\p{Lu}\d])/u)
    .map((x) => x.trim()).filter(Boolean);
}

const strip = (s) => s.trim().replace(/^["“](.*)["”]$/s, '$1').trim();
const silent = (s) => !s || /^\((im lặng|không lời)\)$/i.test(s.trim());

export function parseScript(path) {
  const meta = { title: '', cast: {}, speed: {}, pause: null, hook: '', next: '', pace: '' };
  const scenes = [];
  let cur = null; let lastKey = null;
  readFileSync(path, 'utf8').split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('<!--')) return;
    const h1 = line.match(/^#\s+(.+)$/);
    if (h1 && !line.startsWith('##')) { meta.title = h1[1].trim(); return; }
    const at = line.match(/^@\s*(\S+)\s*=\s*(.+)$/);
    if (at && !cur) {
      const [, k, v] = at;
      if (k === 'nghỉ') meta.pause = Number(v);
      else if (k === 'mở') meta.hook = v.trim();
      else if (k === 'tiếp') meta.next = v.trim();
      else if (k === 'nhịp') meta.pace = v.trim();
      else {
        const sp = v.match(/^(.+?)\s*,\s*tốc độ\s+([\d.]+)\s*$/);
        meta.cast[k] = (sp ? sp[1] : v).trim();
        if (sp) meta.speed[k] = Number(sp[2]);
      }
      return;
    }
    const h2 = line.match(/^##\s+(\d+:\d+)\s*[–-]\s*(\d+:\d+)\s*(★)?\s*([\w-]+)?\s*$/u);
    if (h2) {
      cur = { index: scenes.length, id: h2[4] || `c${scenes.length + 1}`, from: toSec(h2[1]), to: toSec(h2[2]), star: !!h2[3],
        visual: '', vo: '', short: '', sound: '', lead: null, hold: null, line: i + 1 };
      cur.slot = Math.max(0.5, cur.to - cur.from);
      scenes.push(cur); lastKey = null;
      return;
    }
    if (!cur) return;
    const kv = line.match(/^([\p{L}]+)\s*:\s*(.*)$/u);
    if (kv && KEYS[kv[1].toLowerCase()]) {
      lastKey = KEYS[kv[1].toLowerCase()];
      cur[lastKey] = NUM.has(lastKey) ? Number(kv[2]) : kv[2].trim();
      return;
    }
    if (lastKey && !NUM.has(lastKey)) cur[lastKey] += `\n${line}`; // dòng tiếp theo của trường trước
  });
  for (const s of scenes) {
    s.vo = silent(s.vo) ? '' : s.vo.split('\n').map(strip).join('\n');
    s.short = silent(s.short) ? '' : s.short.split('\n').map(strip).join('\n');
  }
  return { meta, scenes };
}

/** Lời của cảnh theo bản: 'long' = lời, 'short' = ngắn (hoặc lời nếu trống). Trả về các dòng (mỗi dòng có thể có thẻ đầu dòng). */
export const sceneLines = (scene, cut) => {
  const text = cut === 'short' ? (scene.short || scene.vo) : scene.vo;
  return text ? text.split('\n').filter(Boolean) : [];
};
