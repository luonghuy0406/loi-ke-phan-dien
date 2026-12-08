// Nhận diện kênh "Lời Kẻ Phản Diện": avatar vuông 1024×1024 (nền tảng sẽ cắt tròn — giữ mọi thứ trong vòng tròn giữa).
// A: người kể chuyện trước ngọn đèn dầu, hắt bóng quỷ khổng lồ lên vách đất.
// B: chân dung nửa mặt sáng đèn dầu, nửa mặt chìm đêm chàm với ánh mắt đỏ ẩn trong bóng tối.
// C: dấu son sơn mài khắc tên kênh "Lời Kẻ Phản Diện" cùng ngọn đèn dầu cổ.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { FONT } from './kit/theme';

const S = 1024;
/** Khung cắt dấu son: bỏ viền nền tối, lấy 196…828 px của ảnh gốc rồi phóng ra cả khung. */
const SEAL0 = 196; const SEALK = S / (828 - 196);

/** A. Đèn dầu & cái bóng: người bình thường trước ngọn đèn dầu, cái bóng đổ lên vách hóa quỷ dữ. */
export const AvatarA: React.FC = () => (
  <AbsoluteFill style={{ background: '#0B0B0D' }}>
    <Img src={staticFile('brand/avatar-a.png')} style={{ width: S, height: S, objectFit: 'cover' }} />
  </AbsoluteFill>
);

/** B. Nửa mặt sáng tối: ánh đèn dầu hắt lên nửa mặt người, nửa còn lại chìm vào đêm chàm và khói mờ. */
export const AvatarB: React.FC = () => (
  <AbsoluteFill style={{ background: '#090D14' }}>
    <Img src={staticFile('brand/avatar-b.png')} style={{ width: S, height: S, objectFit: 'cover' }} />
  </AbsoluteFill>
);

/** C. Dấu son: ấn sơn mài đỏ với đèn dầu cổ, khắc chữ "Lời Kẻ Phản Diện" ánh vàng ngà cổ. */
export const AvatarC: React.FC = () => (
  <AbsoluteFill style={{ background: '#101216' }}>
    {/* phóng dấu son cho lấp kín khung (mép dấu trong ảnh gốc ≈ 187…830 px) */}
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: S, height: S, transform: `translate(${-SEAL0 * SEALK}px, ${-SEAL0 * SEALK}px) scale(${SEALK})`, transformOrigin: '0 0' }}>
        <Img src={staticFile('brand/avatar-c-seal.png')} style={{ width: S, height: S, objectFit: 'cover' }} />
      </div>
    </div>
    <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="seal-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF4DA" />
          <stop offset="0.52" stopColor="#F0D89B" />
          <stop offset="1" stopColor="#D6AD58" />
        </linearGradient>
        <filter id="seal-carve" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#2C0804" floodOpacity="0.9" />
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="7" result="grain" />
          <feColorMatrix type="matrix" in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.12 0.88" result="alphaGrain" />
          <feComposite in="SourceGraphic" in2="alphaGrain" operator="in" />
        </filter>
      </defs>
      <g transform={`translate(${-SEAL0 * SEALK},${-SEAL0 * SEALK}) scale(${SEALK})`}>
      <g filter="url(#seal-carve)" textAnchor="middle" fontFamily={FONT.title} fontWeight={700}>
        <text x={512} y={352} fontSize={98} fill="url(#seal-gold)" stroke="#380B06" strokeWidth={4} paintOrder="stroke" letterSpacing={2}>
          Lời Kẻ
        </text>
        <text x={512} y={438} fontSize={78} fill="url(#seal-gold)" stroke="#380B06" strokeWidth={3.5} paintOrder="stroke" letterSpacing={1.5}>
          Phản Diện
        </text>
      </g>
      </g>
    </svg>
  </AbsoluteFill>
);

export const AVATARS: [string, React.FC][] = [['avatar-a', AvatarA], ['avatar-b', AvatarB], ['avatar-c', AvatarC]];
