// Dựng một tập từ danh sách cảnh: chuyển cảnh, khung dọc cho bản ngắn, phụ đề, thẻ chữ, âm thanh.
//
//   export const SCENES: SceneDef[] = [{ id: 'mo-dau', C: MoDau, focus: 980 }, …];   // id khớp `## … id` trong script.md
//   <Episode timing={timing} scenes={SCENES} cut="long" />
//
// Mỗi cảnh vẽ trên khung 1920×1080. Bản ngắn 9:16 phóng khung lên cho kín chiều cao và cắt một dải dọc quanh `focus`
// (x trong khung 1920; số, hoặc các khoá [khung cục bộ, x] để lia theo nhân vật).
import React from 'react';
import { AbsoluteFill, Audio, Sequence, getInputProps, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, W, H, type Cut } from './theme';
import { progress, ease } from './ease';
import { sceneCues, sec, type Cues, type Timing, type TScene } from './timing';
import { SoundTrack, autoSounds, manualSounds, clampToEnd, type SfxCue, type SoundEvent } from './sound';
import { Finish, SizeCtx, VERTICAL } from './paper';

export type SceneProps = { sc: TScene; q: Cues; cut: Cut; dur: number };
export type Transition = 'fade' | 'black' | 'cut';
export type SceneDef = {
  id: string;
  C: React.FC<SceneProps>;
  /** chuyển vào cảnh: hoà tan (mặc định), qua màn đen, cắt thẳng */ enter?: Transition;
  /** tâm khung dọc ở bản ngắn (x trên khung 1920, sau máy quay). Hàm (q) → khoá để bám theo nhân vật theo mốc lời. */ focus?: number | [number, number][] | ((q: Cues) => [number, number][]);
  /** tiếng một lần đặt tay (khung cục bộ, tính từ cues); có thì bỏ tiếng một lần tự động của cảnh */ sfx?: (q: Cues) => SfxCue[];
  /** cảnh tối: viền tối 4 góc đậm hơn */ dark?: boolean;
  /** cảnh tự dàn theo khung thật (thẻ chữ HTML): bản ngắn không phóng/cắt */ native?: boolean;
  /** bản ngắn: chưa có bố cục dọc riêng → cắt dải dọc từ khung ngang quanh `focus` (dự phòng) */ crop?: boolean;
};

const T: Record<Transition, number> = { fade: 24, black: 36, cut: 0 };

const focusAt = (f: number | [number, number][] | undefined, frame: number) => {
  if (f === undefined) return W / 2;
  if (typeof f === 'number') return f;
  const ks = [...f].sort((a, b) => a[0] - b[0]);
  if (frame <= ks[0][0]) return ks[0][1];
  const io = ease('power2.inOut');
  for (let i = 1; i < ks.length; i++) if (frame <= ks[i][0]) return ks[i - 1][1] + (ks[i][1] - ks[i - 1][1]) * io((frame - ks[i - 1][0]) / Math.max(1, ks[i][0] - ks[i - 1][0]));
  return ks[ks.length - 1][1];
};

/** Khung cảnh theo bản: dài = nguyên khung; ngắn = phóng 1920/1080 lần, cắt dải dọc quanh focus. */
const Framed: React.FC<{ cut: Cut; focus: number | [number, number][] | undefined; native?: boolean; children: React.ReactNode }> = ({ cut, focus, native, children }) => {
  const frame = useCurrentFrame();
  if (cut === 'long' || native) return <AbsoluteFill>{children}</AbsoluteFill>; // short/doc: cắt dải dọc
  const k = 1920 / H; // 1.778
  const fx = Math.min(W - 1080 / k / 2, Math.max(1080 / k / 2, focusAt(focus, frame)));
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: W * k, height: 1920, left: 540 - fx * k, top: 0 }}>{children}</div>
    </AbsoluteFill>
  );
};

const Fade: React.FC<{ enter: Transition; tIn: number; tOut: number; exit: Transition; dur: number; children: React.ReactNode }> = ({ enter, tIn, tOut, exit, dur, children }) => {
  const frame = useCurrentFrame();
  let o = 1; let black = 0;
  if (tIn > 0 && frame < tIn) {
    if (enter === 'fade') o = progress(frame, 0, tIn, 'sine.inOut');
    if (enter === 'black') black = 1 - progress(frame, tIn / 2, tIn / 2, 'sine.out');
  }
  if (tOut > 0 && frame >= dur - tOut && exit === 'black') black = Math.max(black, progress(frame, dur - tOut, tOut / 2, 'sine.in'));
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {children}
      {black > 0 && <AbsoluteFill style={{ background: C.nightDeep, opacity: black }} />}
    </AbsoluteFill>
  );
};

/** Phụ đề bản ngắn: một dòng 2–7 chữ, chữ đang đọc vàng hoè, chữ serif có viền đen. Tránh mép phải/dưới của TikTok. */
export const ShortCaptions: React.FC<{ timing: Timing; y?: number; skip?: string[]; /** độ đen của màn chuyển cảnh tại khung f (0..1): phụ đề tắt theo */ dim?: (f: number) => number }> = ({ timing, y = 1250, skip = [], dim }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const chunks = React.useMemo(() => {
    const out: { words: { w: string; start: number; end: number }[]; start: number; end: number; speaker?: string }[] = [];
    for (const sc of timing.scenes) if (!skip.includes(sc.id)) for (const b of sc.beats) {
      let cur: typeof out[number]['words'] = [];
      const flush = () => { if (cur.length) out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end, speaker: b.speaker }); cur = []; };
      b.words.forEach((w) => { cur.push(w); if (cur.length >= 7 || (/[.!?…,;:]["'”’]*$/.test(w.w) && cur.length >= 2)) flush(); });
      flush();
      // không để một chữ đứng trơ trọi thành một cụm: gộp vào cụm trước cùng câu
      for (let k = out.length - 1; k > 0; k--) if (out[k].words.length === 1 && out[k - 1].speaker === out[k].speaker && out[k].start - out[k - 1].end < 0.4 && out[k - 1].words.length <= 7) {
        out[k - 1].words.push(...out[k].words); out[k - 1].end = out[k].end; out.splice(k, 1);
      }
    }
    return out;
  }, [timing]);
  let i = -1; chunks.forEach((c, k) => { if (c.start <= t) i = k; });
  if (i < 0) return null;
  const c = chunks[i]; const next = chunks[i + 1];
  if (t > c.end + 0.6 && (!next || t < next.start)) return null;
  const enter = progress(frame, Math.round(c.start * fps) - 3, 8, 'power2.out');
  // không có cụm nối ngay sau (cuối cảnh / chuyển màn đen): phụ đề mờ dần cùng hình, không trơ trên nền đen
  const tail = !next || next.start - c.end > 0.3 ? 1 - progress(frame, Math.round((c.end + 0.15) * fps), 10, 'sine.in') : 1;
  const other = c.speaker && c.speaker !== 'kể';
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: y, left: 60, right: 100, display: 'flex', justifyContent: 'center', opacity: enter * tail * (1 - (dim ? dim(frame) : 0)), transform: `translateY(${(1 - enter) * 16}px)` }}>
       <div style={{ textAlign: 'center', textWrap: 'balance', padding: '14px 26px 18px', borderRadius: 26, background: 'rgba(14,19,28,0.48)', boxShadow: '0 0 40px 18px rgba(14,19,28,0.30)' } as React.CSSProperties}>
        {c.words.map((w, k) => {
          const on = t >= w.start && t <= w.end + 0.05;
          return (
            <span key={k} style={{
              fontFamily: other ? FONT.bodyItalic : FONT.body, fontWeight: 700, fontSize: 66, lineHeight: 1.22, margin: '0 9px', display: 'inline-block',
              color: on ? C.hoeLight : C.diep, WebkitTextStroke: `11px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `0 5px 0 ${C.ink}`,
            }}>{w.w}</span>
          );
        })}
       </div>
      </div>
    </AbsoluteFill>
  );
};

/** Chữ to mở đầu bản ngắn (3 giây đầu, câu móc). */
const Hook: React.FC<{ text: string; end: number }> = ({ text, end }) => {
  const frame = useCurrentFrame();
  const o = progress(frame, 2, 10, 'power2.out') * (1 - progress(frame, end - 10, 10, 'power2.in'));
  if (o <= 0) return null;
  const [a, ...rest] = text.split(/(?<=\.)\s+/);
  return (
    <AbsoluteFill style={{ background: C.nightDeep, opacity: Math.min(1, o * 1.4), justifyContent: 'center', alignItems: 'center', padding: 90 }}>
      <div style={{ fontFamily: FONT.title, fontWeight: 700, fontSize: 96, lineHeight: 1.15, color: C.diep, textAlign: 'center', transform: `scale(${0.94 + 0.06 * o})` }}>
        {a}
        {rest.length > 0 && <div style={{ color: C.hoe, marginTop: 40, fontSize: 84 }}>{rest.join(' ')}</div>}
      </div>
      <div style={{ position: 'absolute', bottom: 260, fontFamily: FONT.body, fontSize: 40, color: C.paperDeep, letterSpacing: 6, textTransform: 'uppercase' }}>Lời Kẻ Phản Diện</div>
    </AbsoluteFill>
  );
};

/** Render cho pyVideoTrans Studio (`--props '{"studio":true}'`): chỉ hình, không giọng đọc, không nhạc / tiếng hiệu ứng, không phụ đề cứng.
 *  Lời đọc, phụ đề và từng tiếng (episodeSounds) do Studio dựng lại thành đoạn riêng để chỉnh tay (tools/pvt.mjs). */
const STUDIO = Boolean((getInputProps() as { studio?: boolean }).studio);

/** Cửa sổ khung hình của từng cảnh trong tập (gối nhau nửa màn chuyển cảnh ở hai đầu). */
const sceneWindows = (timing: Timing, scenes: SceneDef[]) => {
  const byId = new Map(scenes.map((d) => [d.id, d]));
  const list = timing.scenes.map((sc) => {
    const def = byId.get(sc.id);
    if (!def) throw new Error(`Cảnh "${sc.id}" có trong timing nhưng chưa có trong SCENES của Episode.tsx`);
    return { sc, def };
  });
  return list.map(({ sc, def }, i) => {
    const enter = i === 0 ? 'cut' : (def.enter ?? 'fade');
    const nextEnter = list[i + 1] ? (list[i + 1].def.enter ?? 'fade') : 'cut';
    const tIn = T[enter]; const tOut = T[nextEnter];
    const from = sec(sc.start) - Math.round(tIn / 2);
    const to = list[i + 1] ? sec(list[i + 1].sc.start) + Math.round(tOut / 2) : sec(timing.duration) + 1;
    return { sc, def, enter, nextEnter, tIn, tOut, from, dur: Math.max(1, to - from) };
  });
};

/** Mọi tiếng của tập (nhạc, tiếng nền lặp, tiếng một lần tự động + đặt tay), theo khung toàn tập. */
export function episodeSounds(timing: Timing, scenes: SceneDef[]): SoundEvent[] {
  const manual = scenes.filter((d) => d.sfx).map((d) => d.id);
  const hand = sceneWindows(timing, scenes).flatMap(({ sc, def, from, dur }) => {
    if (!def.sfx) return [];
    const base = Math.max(0, from);
    return manualSounds(def.sfx(sceneCues(sc, from)), base, dur - (base - from), sc.id);
  });
  return clampToEnd([...autoSounds(timing, manual), ...hand], timing).sort((a, b) => a.from - b.from);
}

/** Một tập hoàn chỉnh (bản dài hoặc ngắn). */
export const Episode: React.FC<{ timing: Timing; scenes: SceneDef[]; cut: Cut; audio: string }> = ({ timing, scenes, cut, audio }) => {
  const byId = new Map(scenes.map((d) => [d.id, d]));
  const list = timing.scenes.map((sc) => {
    const def = byId.get(sc.id);
    if (!def) throw new Error(`Cảnh "${sc.id}" có trong timing nhưng chưa có trong SCENES của Episode.tsx`);
    return { sc, def };
  });
  const sounds = React.useMemo(() => episodeSounds(timing, scenes), [timing, scenes]);
  // độ đen của màn chuyển cảnh theo khung toàn tập (cùng công thức với Fade, lấy cảnh nằm trên cùng)
  const wins = list.map(({ sc, def }, i) => {
    const enter = i === 0 ? 'cut' : (def.enter ?? 'fade');
    const nextEnter = list[i + 1] ? (list[i + 1].def.enter ?? 'fade') : 'cut';
    const tIn = T[enter]; const tOut = T[nextEnter];
    const from = sec(sc.start) - Math.round(tIn / 2);
    const to = list[i + 1] ? sec(list[i + 1].sc.start) + Math.round(tOut / 2) : sec(timing.duration) + 1;
    return { from, dur: Math.max(1, to - from), enter, nextEnter, tIn, tOut };
  });
  const blackAt = (f: number) => {
    for (let i = wins.length - 1; i >= 0; i--) {
      const w = wins[i]; const l = f - w.from;
      if (l < 0 || l >= w.dur) continue;
      let b = 0;
      if (w.tIn > 0 && l < w.tIn && w.enter === 'black') b = 1 - progress(l, w.tIn / 2, w.tIn / 2, 'sine.out');
      if (w.tOut > 0 && l >= w.dur - w.tOut && w.nextEnter === 'black') b = Math.max(b, progress(l, w.dur - w.tOut, w.tOut / 2, 'sine.in'));
      return b;
    }
    return 0;
  };
  return (
    <AbsoluteFill style={{ background: C.nightDeep }}>
      {list.map(({ sc, def }, i) => {
        const enter = i === 0 ? 'cut' : (def.enter ?? 'fade');
        const nextEnter = list[i + 1] ? (list[i + 1].def.enter ?? 'fade') : 'cut';
        const tIn = T[enter]; const tOut = T[nextEnter];
        const from = sec(sc.start) - Math.round(tIn / 2);
        const to = list[i + 1] ? sec(list[i + 1].sc.start) + Math.round(tOut / 2) : sec(timing.duration) + 1;
        const dur = Math.max(1, to - from);
        const q = sceneCues(sc, from);
        return (
          <Sequence key={sc.id} from={Math.max(0, from)} durationInFrames={dur} name={`${sc.index} ${sc.id}${sc.star ? ' ★' : ''}`}>
            <Fade enter={enter} tIn={tIn} exit={nextEnter} tOut={tOut} dur={dur}>
              {cut !== 'long' && !def.crop ? (
                // bản ngắn dựng riêng khung dọc 1080×1920: cảnh tự bố cục theo useSize()
                <SizeCtx.Provider value={VERTICAL}>
                  <AbsoluteFill><def.C sc={sc} q={q} cut={cut} dur={dur} /></AbsoluteFill>
                  <Finish vignette={def.dark ? 0.6 : 0.32} />
                </SizeCtx.Provider>
              ) : (
                <>
                  <Framed cut={cut} focus={typeof def.focus === 'function' ? def.focus(q) : def.focus} native={def.native}>
                    <def.C sc={sc} q={q} cut={cut} dur={dur} />
                  </Framed>
                  <Finish vignette={def.dark ? 0.6 : 0.32} />
                </>
              )}
            </Fade>
          </Sequence>
        );
      })}
      {cut !== 'long' && !STUDIO && <ShortCaptions timing={timing} skip={scenes.filter((d) => d.native).map((d) => d.id)} dim={blackAt} />}
      {cut === 'short' && timing.hook && <Sequence durationInFrames={sec(timing.hookEnd ?? 3) + 4}><Hook text={timing.hook} end={sec(timing.hookEnd ?? 3)} /></Sequence>}
      {!STUDIO && <Audio src={staticFile(audio)} />}
      {!STUDIO && <SoundTrack timing={timing} events={sounds} />}
    </AbsoluteFill>
  );
};
