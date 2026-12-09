// Mỗi tập có ba bản: `<tập>` (16:9 YouTube/Facebook), `<tập>-ngan` (9:16 TikTok/Reels/Shorts, cảnh ★),
// `<tập>-doc` (9:16 bản dài đầy đủ cho TikTok). Độ dài lấy từ timing.
// Cảnh (component) không đi qua props: Remotion tuần tự hoá props thành JSON, hàm sẽ mất. Vì vậy mỗi bản là một component bọc riêng.
import React from 'react';
import { Composition, Folder } from 'remotion';
import { FORMAT, type Cut } from './kit/theme';
import { Episode, episodeSounds, type SceneDef } from './kit/track';
import { totalFrames, type Timing } from './kit/timing';
import * as LyThong1 from './episodes/ly-thong-1/Episode';
import * as LyThong2 from './episodes/ly-thong-2/Episode';
import * as LyThong3 from './episodes/ly-thong-3/Episode';
import * as LyThong4 from './episodes/ly-thong-4/Episode';
import { Thumbnail, type ThumbProps } from './kit/thumb';
import { SHEETS } from './sheets';
import { AVATARS } from './brand';
import cap1 from './episodes/ly-thong-1/caption.json';
import cap2 from './episodes/ly-thong-2/caption.json';
import cap3 from './episodes/ly-thong-3/caption.json';
import cap4 from './episodes/ly-thong-4/caption.json';

/** Ảnh bìa mọi tập (kể cả tập chưa dựng cảnh): chữ lấy từ caption.json. */
const THUMBS: [string, ThumbProps][] = [
  ['ly-thong-1', { text: cap1.thumbnail, episode: 1, face: 'sad', tsHolding: 'firewood' }],
  ['ly-thong-2', { text: cap2.thumbnail, episode: 2, face: 'fear', tsHolding: 'head' }],
  ['ly-thong-3', { text: cap3.thumbnail, episode: 3, face: 'fear', tsHolding: 'axe' }],
  ['ly-thong-4', { text: cap4.thumbnail, episode: 4, face: 'tired', tsHolding: 'none' }],
];

type Mod = { TIMING: { long: Timing; short: Timing }; SCENES: SceneDef[] };
/** Thêm tập mới: import module Episode.tsx của tập và thêm một dòng ở đây. */
const EPISODES: [string, Mod][] = [['ly-thong-1', LyThong1], ['ly-thong-2', LyThong2], ['ly-thong-3', LyThong3], ['ly-thong-4', LyThong4]];

const make = (id: string, mod: Mod, cut: Cut): React.FC => {
  const C: React.FC = () => (
    <Episode timing={mod.TIMING[cut === 'short' ? 'short' : 'long']} scenes={mod.SCENES} cut={cut} audio={`audio/${id}/${cut === 'short' ? 'voice-short' : 'voice'}.wav`} />
  );
  C.displayName = `${id}-${cut}`;
  return C;
};
/** Danh sách tiếng của tập trả về qua props (tools/pvt.mjs đọc bằng selectComposition để đưa sang Studio thành đoạn riêng). */
const soundsOf = (mod: Mod, cut: 'long' | 'short') => () => ({ props: { sounds: episodeSounds(mod.TIMING[cut], mod.SCENES) } });
const COMPS = EPISODES.map(([id, mod]) => ({ id, mod, long: make(id, mod, 'long'), short: make(id, mod, 'short'), doc: make(id, mod, 'doc') }));

export const RemotionRoot: React.FC = () => (
  <>
    {COMPS.map(({ id, mod, long, short, doc }) => (
      <Folder key={id} name={id}>
        <Composition id={id} component={long} durationInFrames={totalFrames(mod.TIMING.long)} {...FORMAT.long} defaultProps={{}} calculateMetadata={soundsOf(mod, 'long')} />
        <Composition id={`${id}-ngan`} component={short} durationInFrames={totalFrames(mod.TIMING.short)} {...FORMAT.short} defaultProps={{}} calculateMetadata={soundsOf(mod, 'short')} />
        {/* bản dài khung dọc cho TikTok */}
        <Composition id={`${id}-doc`} component={doc} durationInFrames={totalFrames(mod.TIMING.long)} {...FORMAT.doc} defaultProps={{}} calculateMetadata={soundsOf(mod, 'long')} />
      </Folder>
    ))}
    <Folder name="kit">
      {SHEETS.map(([id, C]) => <Composition key={id} id={id} component={C} durationInFrames={60} fps={30} width={1920} height={1080} />)}
      {AVATARS.map(([id, C]) => <Composition key={id} id={id} component={C} durationInFrames={60} fps={30} width={1024} height={1024} />)}
    </Folder>
    <Folder name="bia">
      {THUMBS.map(([id, p]) => (
        <React.Fragment key={id}>
          <Composition id={`${id}-bia`} component={Thumbnail} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={p} />
          <Composition id={`${id}-bia-doc`} component={Thumbnail} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ ...p, vertical: true }} />
        </React.Fragment>
      ))}
    </Folder>
  </>
);
