// Chuyển động mượt bằng GSAP, theo cách tất định (deterministic) cho Remotion.
//
// GSAP bình thường chạy theo đồng hồ thật (requestAnimationFrame). Remotion render từng khung độc lập,
// có khi không theo thứ tự và trên nhiều tab, nên ở đây chỉ dùng:
//   1. đường cong ease của GSAP (hàm thuần t → giá trị), và
//   2. timeline GSAP tạm dừng, tua (seek) tới đúng thời điểm của khung hiện tại, tween trên object JS thường (không đụng DOM).
import { gsap } from 'gsap';
import { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type EaseName = string; // 'power3.inOut', 'back.out(1.7)', 'expo.out', 'elastic.out(1, 0.4)', 'sine.inOut', ...

const cache = new Map<string, (t: number) => number>();
/** Hàm ease của GSAP theo tên. */
export function ease(name: EaseName): (t: number) => number {
  let f = cache.get(name);
  if (!f) {
    f = gsap.parseEase(name) as (t: number) => number;
    if (!f) throw new Error(`Ease không hợp lệ: ${name}`);
    cache.set(name, f);
  }
  return f;
}

/** Tiến độ 0..1 (đã ease) của một chuyển động bắt đầu ở khung `start`, dài `dur` khung. */
export const progress = (frame: number, start: number, dur: number, e: EaseName = 'power2.out') =>
  ease(e)(Math.min(1, Math.max(0, (frame - start) / Math.max(1, dur))));

/** Nội suy a → b theo ease. */
export const tween = (frame: number, start: number, dur: number, a: number, b: number, e: EaseName = 'power2.out') =>
  a + (b - a) * progress(frame, start, dur, e);

/** Như `progress` nhưng đọc khung hiện tại. */
export function useEase(start: number, dur: number, e: EaseName = 'power2.out'): number {
  return progress(useCurrentFrame(), start, dur, e);
}

/** Xuất hiện chuẩn của kênh: phóng to có vượt nhẹ (back.out) + hiện dần, ~0,45 s. */
export const ENTER = { dur: 14, ease: 'back.out(1.6)' } as const;
export function useEnter(at: number, dur: number = ENTER.dur, e: EaseName = ENTER.ease) {
  const frame = useCurrentFrame();
  return {
    /** tỉ lệ (có thể >1 một chút khi vượt) */ s: progress(frame, at, dur, e),
    /** độ mờ 0..1 */ o: progress(frame, at, Math.max(1, dur * 0.5), 'power1.out'),
    /** đã bắt đầu chưa */ on: frame >= at,
  };
}

/**
 * Timeline GSAP tua theo khung. `build` nhận một timeline đã tạm dừng và object trạng thái,
 * thêm các tween (đơn vị giây, tính từ đầu Sequence hiện tại). Trả về bản sao trạng thái tại khung hiện tại.
 *
 *   const st = useTimeline({ a: 0, labels: [{ o: 0 }, { o: 0 }, { o: 0 }] }, (tl, s) => {
 *     tl.to(s, { a: 1, duration: 0.6, ease: 'power3.inOut' }, 0.2)
 *       .to(s.labels, { o: 1, duration: 0.3, stagger: 0.1, ease: 'back.out(1.7)' }, '>');
 *   }, [deps]);
 */
export function useTimeline<T extends object>(initial: T, build: (tl: gsap.core.Timeline, state: T) => void, deps: unknown[] = []): T {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pair = useMemo(() => {
    const state = snapshot(initial);
    const tl = gsap.timeline({ paused: true });
    build(tl, state);
    return { tl, state };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  pair.tl.seek(frame / fps, false);
  return snapshot(pair.state);
}

/** Sao chép trạng thái, bỏ thuộc tính nội bộ `_gsap` mà GSAP gắn vào đối tượng được tween. */
function snapshot<T>(v: T): T {
  if (Array.isArray(v)) return v.map(snapshot) as T;
  if (v && typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) if (k !== '_gsap') o[k] = snapshot(x);
    return o as T;
  }
  return v;
}
