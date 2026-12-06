// Lời Kẻ Phản Diện – Mùa 1: Lý Thông – Tập 3: Cửa hang. Kịch bản: script.md (mỗi cảnh một khối ##, id khớp SCENES).
// Mọi cảnh dựng theo phong cách 2D cel-shaded, tự bố cục cho cả khung ngang và dọc (scenes.tsx).
import type { SceneDef } from '../../kit/track';
import type { Timing } from '../../kit/timing';
import timingLong from './timing.json';
import timingShort from './timing-short.json';
import {
  MoDau3, LyThongQuyC, QuanLinhLungC, LeHoiLonC, HoiTuongThachC, LyThongOmC, MiengHangToiC, DuoiHangBongC, SoiDayRungC,
  TuDayHangC, CanMatLyC, LyThongPhayC, ManHinhToiC, BaNgaySauC, LyThongGiaC, DamCuoiLinhC, CanMatCongC, makeKet,
} from './scenes';

export const TIMING = { long: timingLong as Timing, short: timingShort as Timing };
export const EPISODE = 'Tập 3 – Cửa hang';

// Tiếng động đặt tay, âm lượng vừa phải để không lấn lời đọc (giọng là chính).
export const SCENES: SceneDef[] = [
  { id: 'mo-dau', C: MoDau3, focus: 980, dark: true },
  { id: 'ly-thong-quy', C: LyThongQuyC, enter: 'black', focus: 960, sfx: () => [[0, 'drum-roll', 0.35]] },
  { id: 'quan-linh-lung', C: QuanLinhLungC, enter: 'black', focus: 960, sfx: (q) => [[0, 'hooves', 0.35], [q.beat(1) - 3, 'water', 0.3], [0, 'wind', 0.25]] },
  { id: 'le-hoi-lon', C: LeHoiLonC, enter: 'black', focus: 960, sfx: () => [[0, 'drum', 0.3], [0, 'market', 0.25]] },
  { id: 'hoi-tuong-thach', C: HoiTuongThachC, focus: 960, sfx: (q) => [[q.beat(1) + 19, 'arrow', 0.4], [q.beat(2) - 3, 'bell', 0.3]] },
  { id: 'ly-thong-om', C: LyThongOmC, focus: 960 },
  { id: 'mieng-hang-toi', C: MiengHangToiC, enter: 'black', focus: 960, dark: true, sfx: (q) => [[0, 'wind', 0.3], [q.beat(1) - 3, 'rope', 0.35]] },
  { id: 'duoi-hang-bong', C: DuoiHangBongC, focus: 960, dark: true, sfx: (q) => [[0, 'roar', 0.3], [10, 'clash', 0.3], [q.beat(1) - 3, 'rocks', 0.35], [q.beat(3) - 3, 'footsteps', 0.35]] },
  { id: 'soi-day-rung', C: SoiDayRungC, focus: 960, dark: true, sfx: () => [[4, 'rope', 0.4]] },
  { id: 'tu-day-hang', C: TuDayHangC, focus: 960, dark: true, sfx: (q) => [[0, 'roar', 0.35], [8, 'wings', 0.3], [q.beat(1) - 3, 'rocks', 0.3]] },
  { id: 'can-mat-ly', C: CanMatLyC, focus: 960, dark: true, sfx: () => [[0, 'heartbeat', 0.45]] },
  { id: 'ly-thong-phay', C: LyThongPhayC, focus: 960, dark: true, sfx: (q) => [[q.voEnd, 'rocks', 0.5]] },
  { id: 'man-hinh-toi', C: ManHinhToiC, enter: 'cut', native: true, dark: true },
  { id: 'ba-ngay-sau', C: BaNgaySauC, enter: 'black', focus: 960, sfx: () => [[0, 'wind', 0.35]] },
  { id: 'ly-thong-gia', C: LyThongGiaC, enter: 'black', focus: 960, dark: true, sfx: (q) => [[(q.has('đá') ? q.cue('đá') : q.beat(1) + 60), 'rocks', 0.35]] },
  { id: 'dam-cuoi-linh', C: DamCuoiLinhC, enter: 'black', focus: 960, sfx: () => [[0, 'wedding', 0.3]] },
  { id: 'can-mat-cong', C: CanMatCongC, focus: 960, dark: true },
  { id: 'ket', C: makeKet((timingLong as Timing).next), enter: 'black', native: true, dark: true },
];
