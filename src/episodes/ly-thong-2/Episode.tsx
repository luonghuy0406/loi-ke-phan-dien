// Lời Kẻ Phản Diện – Mùa 1: Lý Thông – Tập 2: Miếu chằn tinh. Kịch bản: script.md (mỗi cảnh một khối ##, id khớp SCENES).
// Mọi cảnh dựng theo phong cách 2D cel-shaded, tự bố cục cho cả khung ngang và dọc (scenes.tsx).
import type { SceneDef } from '../../kit/track';
import type { Timing } from '../../kit/timing';
import timingLong from './timing.json';
import timingShort from './timing-short.json';
import {
  MoDau2, HoiTuongC, DemMeConC, LyThongMinhC, BuaComToiC, ThachSanhVacC, LyThongQuyC, GaGayCoC, ThachSanhDungC,
  LyThongNamC, ThachSanhLuiC, CungDienLyC, VuaBatCuoiC, LyThongAoC, TroiToiSamC, makeKet,
} from './scenes';

export const TIMING = { long: timingLong as Timing, short: timingShort as Timing };
export const EPISODE = 'Tập 2 – Miếu chằn tinh';

export const SCENES: SceneDef[] = [
  { id: 'mo-dau', C: MoDau2, focus: 980, dark: true },
  { id: 'hoi-tuong-nam', C: HoiTuongC, enter: 'black', focus: 960, sfx: (q) => [[q.beat(2) + 7, 'slam'], [0, 'wind', 0.5]] },
  { id: 'dem-me-con', C: DemMeConC, enter: 'black', focus: 960, dark: true, sfx: () => [[0, 'crackle', 0.5]] },
  { id: 'ly-thong-minh', C: LyThongMinhC, focus: 960, dark: true, sfx: (q) => [[0, 'insects', 0.5], [q.beat(3), 'cough', 0.6], [(q.has('xé') ? q.cue('xé') : q.beat(4)) + 2, 'tear']] },
  { id: 'bua-com-toi', C: BuaComToiC, focus: 960, dark: true },
  { id: 'thach-sanh-vac', C: ThachSanhVacC, focus: 960, dark: true, sfx: () => [[0, 'footsteps', 0.6], [0, 'wind', 0.4]] },
  { id: 'ly-thong-quy', C: LyThongQuyC, enter: 'black', focus: 960, dark: true, sfx: (q) => [[0, 'heartbeat', 0.5], [(q.has('xin') ? q.cue('xin') : q.beat(0) + 50), 'roar', 0.8], [(q.has('xin') ? q.cue('xin') : q.beat(0) + 50) + 20, 'clash', 0.7]] },
  { id: 'ga-gay-co', C: GaGayCoC, enter: 'black', focus: 960, dark: true, sfx: () => [[0, 'rooster', 0.6], [14, 'knock'], [52, 'knock']] },
  { id: 'thach-sanh-dung', C: ThachSanhDungC, focus: 960, sfx: () => [[4, 'creak', 0.7]] },
  { id: 'ly-thong-nam', C: LyThongNamC, focus: 960 },
  { id: 'thach-sanh-lui', C: ThachSanhLuiC, focus: 960, sfx: () => [[0, 'wind', 0.4]] },
  { id: 'cung-dien-ly', C: CungDienLyC, enter: 'black', focus: 960, sfx: (q) => [[0, 'drum', 0.7], [(q.has('Nếu') ? q.cue('Nếu') : q.beat(1)), 'clash', 0.5]] },
  { id: 'vua-bat-cuoi', C: VuaBatCuoiC, focus: 960, sfx: (q) => [[q.beat(2), 'fanfare', 0.6]] },
  { id: 'ly-thong-ao', C: LyThongAoC, enter: 'black', focus: 960, dark: true },
  { id: 'troi-toi-sam', C: TroiToiSamC, focus: 960, dark: true, sfx: () => [[22, 'thunder', 0.25], [30, 'wings', 0.3]] },
  { id: 'ket', C: makeKet((timingLong as Timing).next), enter: 'black', native: true, dark: true },
];
