// Lời Kẻ Phản Diện – Mùa 1: Lý Thông – Tập 4: Tiếng đàn. Kịch bản: script.md (mỗi cảnh một khối ##, id khớp SCENES).
// Mọi cảnh dựng theo phong cách 2D cel-shaded, tự bố cục cho cả khung ngang và dọc (scenes.tsx).
import type { SceneDef } from '../../kit/track';
import type { Timing } from '../../kit/timing';
import timingLong from './timing.json';
import timingShort from './timing-short.json';
import {
  MoDau4, DuoiHangThachC, LyThongNgoiC, DemHaiBongC, LyThongQuy4C, DemLyThongC, NgucToiThachC, CongChuaNgheC, DienVuaThachC,
  CanCayDanC, VuaGiaoMeC, ThachSanhLacC, HaiMeConC, TroiNoiGiongC, CanCanhMatC, LyThongGia4C, makeKet,
} from './scenes';

export const TIMING = { long: timingLong as Timing, short: timingShort as Timing };
export const EPISODE = 'Tập 4 – Tiếng đàn';

// Tiếng động đặt tay, âm lượng vừa phải để không lấn lời đọc (giọng là chính).
export const SCENES: SceneDef[] = [
  { id: 'mo-dau', C: MoDau4, focus: 980, dark: true, sfx: () => [[0, 'crackle', 0.3], [0, 'wind', 0.2]] },
  { id: 'duoi-hang-thach', C: DuoiHangThachC, enter: 'black', focus: 960, dark: true, sfx: (q) => [[0, 'roar', 0.3], [8, 'clash', 0.3], [(q.has('tặng') ? q.cue('tặng') : q.beat(1) + 100), 'lute', 0.3], [q.beat(2) - 3, 'bell', 0.25]] },
  { id: 'ly-thong-ngoi', C: LyThongNgoiC, enter: 'black', focus: 960, sfx: (q) => [[0, 'water', 0.2], [q.beat(2) - 3, 'footsteps', 0.3]] },
  { id: 'dem-hai-bong', C: DemHaiBongC, enter: 'black', focus: 960, dark: true, sfx: (q) => [[0, 'wind', 0.3], [q.beat(1) - 3, 'chains', 0.35]] },
  { id: 'ly-thong-quy', C: LyThongQuy4C, enter: 'black', focus: 960, sfx: () => [[0, 'drum', 0.3]] },
  { id: 'dem-ly-thong', C: DemLyThongC, enter: 'black', focus: 960, dark: true, sfx: () => [[0, 'drip', 0.3], [0, 'footsteps', 0.25]] },
  { id: 'nguc-toi-thach', C: NgucToiThachC, focus: 960, dark: true, sfx: () => [[0, 'lute', 0.4], [40, 'bell', 0.2]] },
  { id: 'cong-chua-nghe', C: CongChuaNgheC, focus: 960, sfx: () => [[0, 'lute', 0.3]] },
  { id: 'dien-vua-thach', C: DienVuaThachC, enter: 'black', focus: 960, sfx: () => [[0, 'drum', 0.25]] },
  { id: 'can-cay-dan', C: CanCayDanC, focus: 960, dark: true, sfx: (q) => [[0, 'lute-off', 0.35], [q.beat(2) - 3, 'roar', 0.2]] },
  { id: 'vua-giao-me', C: VuaGiaoMeC, focus: 960, sfx: () => [[0, 'heartbeat', 0.3]] },
  { id: 'thach-sanh-lac', C: ThachSanhLacC, focus: 960, sfx: (q) => [[q.beat(1) - 3, 'creak', 0.35], [q.beat(1), 'lute', 0.25]] },
  { id: 'hai-me-con', C: HaiMeConC, enter: 'black', focus: 960, sfx: (q) => [[0, 'insects', 0.2], [q.beat(3) - 3, 'wind', 0.3]] },
  { id: 'troi-noi-giong', C: TroiNoiGiongC, focus: 960, dark: true, sfx: (q) => [[0, 'wind', 0.3], [(q.has('sét') ? q.cue('sét') : q.beat(1) + 40) - 2, 'thunder', 0.45]] },
  { id: 'can-canh-mat', C: CanCanhMatC, enter: 'black', focus: 960, sfx: () => [[0, 'insects', 0.3]] },
  { id: 'ly-thong-gia', C: LyThongGia4C, enter: 'black', focus: 960, dark: true, sfx: () => [[0, 'crackle', 0.25]] },
  { id: 'ket', C: makeKet((timingLong as Timing).next), enter: 'black', native: true, dark: true, sfx: () => [[10, 'water', 0.3]] },
];
