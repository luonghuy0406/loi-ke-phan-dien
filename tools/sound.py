#!/usr/bin/env python3
"""Nhạc & tiếng động của series "Lời Kẻ Phản Diện", tổng hợp bằng code (không bản quyền, chạy lại ra y hệt).

    npm run sound        → public/music/*.wav, public/sfx/*.wav

Nhạc cụ chủ đề: đàn bầu (một dây, tiếng bồi, nắn cần đàn luyến nốt và rung) và sáo trúc (hơi thổi, rung),
trên thang ngũ cung. "Chữ ký" của series: tiếng chuông chùa ngân xa (bell.wav) mỗi khi trời ra tay giúp người được chọn.
Có bản thu thật thì cứ ghi đè cùng tên file: mọi tập tự dùng.
"""
import os
import sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 44100
ROOT = os.path.join(os.path.dirname(__file__), '..', 'public')
rng = np.random.default_rng(12)


# ---------------- công cụ ----------------
def t_(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return rng.standard_normal(int(d * SR))


def bp(x, lo, hi, o=2):
    return signal.sosfilt(signal.butter(o, [lo, hi], btype='band', fs=SR, output='sos'), x)


def lp(x, f, o=2):
    return signal.sosfilt(signal.butter(o, f, btype='low', fs=SR, output='sos'), x)


def hp(x, f, o=2):
    return signal.sosfilt(signal.butter(o, f, btype='high', fs=SR, output='sos'), x)


def env(d, a=0.01, r=None, tau=None):
    t = t_(d)
    e = np.clip(t / max(a, 1e-4), 0, 1)
    if tau:
        e = e * np.exp(-np.maximum(0, t - a) / tau)
    if r:
        e = e * np.clip((d - t) / r, 0, 1)
    return e


def add(y, at, x, g=1.0):
    i = int(at * SR)
    if i >= len(y):
        return
    j = min(len(y), i + len(x))
    y[i:j] += g * x[: j - i]


def reverb(x, secs=2.4, mix=0.35, damp=3000):
    """Vang không gian (đình, chùa, đêm làng): nhân chập với đuôi nhiễu tắt dần."""
    ir = noise(secs) * np.exp(-t_(secs) / (secs / 5))
    ir = lp(ir, damp)
    ir /= np.sqrt(np.sum(ir ** 2))
    wet = signal.fftconvolve(x, ir)[: len(x) + int(secs * SR)]
    out = np.zeros(len(wet))
    out[: len(x)] += x * (1 - mix)
    return out + wet * mix


def save(folder, name, x, peak_db=-3.0, fade=0.02):
    os.makedirs(os.path.join(ROOT, folder), exist_ok=True)
    x = np.asarray(x, dtype=np.float64)
    n = int(fade * SR)
    if n and len(x) > 2 * n:
        x[:n] *= np.linspace(0, 1, n)
        x[-n:] *= np.linspace(1, 0, n)
    m = np.max(np.abs(x)) or 1
    x = x / m * 10 ** (peak_db / 20)
    wavfile.write(os.path.join(ROOT, folder, f'{name}.wav'), SR, (x * 32767).astype(np.int16))
    print(f'  {folder}/{name}.wav  {len(x) / SR:.1f}s')


def loopify(y, tail):
    """Gập đuôi vang về đầu để file lặp liền mạch."""
    n = int(tail * SR)
    out = y[:-n].copy()
    out[:n] += y[-n:]
    return out


# ---------------- nhạc cụ ----------------
NOTE = {n: 440 * 2 ** ((i - 9) / 12) for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}


def hz(n, o):
    return NOTE[n] * 2 ** (o - 4)


def danbau(f, d, bend=0.0, vib=0.012, amp=1.0, slide_from=None):
    """Đàn bầu: tiếng bồi gần như sin thuần, gảy rồi ngân; nắn cần → luyến từ slide_from tới f, cuối nốt uốn `bend` (cung 1/2)."""
    t = t_(d)
    f0 = f if slide_from is None else slide_from
    glide = f0 + (f - f0) * (1 - np.exp(-t / 0.09))
    tail = np.clip((t - d * 0.55) / (d * 0.45), 0, 1)
    fr = glide * 2 ** (bend * tail ** 1.5 / 12)
    depth = vib * np.clip((t - 0.25) / 0.6, 0, 1)
    fr = fr * (1 + depth * np.sin(2 * np.pi * 5.2 * t))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    x = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    pick = bp(noise(0.03), 1500, 5000) * env(0.03, 0.001, tau=0.008) * 0.3
    e = env(d, 0.006, r=0.25, tau=d * 0.9)
    x = x * e
    x[: len(pick)] += pick
    return amp * x


def sao(f, d, vib=0.01, amp=1.0, breath=0.18):
    """Sáo trúc: hơi thổi (nhiễu lọc quanh nốt) + rung, vào ra mềm."""
    t = t_(d)
    depth = vib * np.clip((t - 0.2) / 0.5, 0, 1)
    fr = f * (1 + depth * np.sin(2 * np.pi * 5.0 * t + 0.4))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    x = np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph)
    b = bp(noise(d), f * 0.8, min(f * 3, 12000)) * breath
    e = env(d, 0.09, r=min(0.35, d * 0.4))
    return amp * (x + b) * e


def drone(f, d, amp=1.0):
    """Nền trầm (đàn bầu bấm dây buông thật nhẹ + tiếng bồi), thở chậm."""
    t = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * k * t + k) for k, a in [(1, 1), (2, 0.35), (3, 0.12), (1.5, 0.15)])
    return amp * x * (0.75 + 0.25 * np.sin(2 * np.pi * t / 7.3))


def bellnote(f=110, d=9.0, amp=1.0):
    """Chuông chùa lớn: các phần âm không điều hoà (hum, prime, tierce, quint, nominal…), tắt chậm, có phách."""
    t = t_(d)
    partials = [(0.5, 1.0, 7.5), (1.0, 0.8, 6.0), (1.003, 0.5, 6.0), (1.19, 0.45, 4.0), (1.5, 0.35, 3.2), (2.0, 0.5, 3.0),
                (2.003, 0.3, 3.0), (2.5, 0.2, 1.8), (2.66, 0.25, 1.5), (3.2, 0.15, 1.0), (4.1, 0.1, 0.7), (5.4, 0.06, 0.4)]
    x = sum(a * np.sin(2 * np.pi * f * r * t + r * 3) * np.exp(-t / tau) for r, a, tau in partials)
    strike = lp(noise(0.08), 2500) * env(0.08, 0.001, tau=0.02) * 0.6
    x[: len(strike)] += strike
    return amp * x * np.clip(t / 0.004, 0, 1)


def drum_hit(d=1.6, f0=95, f1=55, amp=1.0):
    """Trống làng (trống cái): mặt da căng, cao độ trượt xuống, tiếng dùi."""
    t = t_(d)
    fr = f1 + (f0 - f1) * np.exp(-t / 0.08)
    ph = 2 * np.pi * np.cumsum(fr) / SR
    body = np.sin(ph) * np.exp(-t / 0.45) + 0.4 * np.sin(1.6 * ph) * np.exp(-t / 0.2)
    click = lp(noise(d), 1800) * np.exp(-t / 0.02) * 0.5
    return amp * (body + click)


# ---------------- nhạc ----------------
PENTA = [('A', 3), ('C', 4), ('D', 4), ('E', 4), ('G', 4), ('A', 4), ('C', 5), ('D', 5), ('E', 5)]


def theme():
    """Nhạc chủ đề (~36 s): đàn bầu hát giai điệu ngũ cung thứ trên nền trầm, sáo trúc đáp lại, kết lơ lửng."""
    d = 36
    y = np.zeros(int((d + 4) * SR))
    add(y, 0, drone(hz('A', 2), d + 3) * env(d + 3, 3, r=4), 0.18)
    add(y, 0, drone(hz('E', 3), d + 3) * env(d + 3, 5, r=4), 0.08)
    # (nốt, quãng tám, độ dài, luyến từ, uốn cuối)
    phrase = [('E', 4, 1.6, None, 0), ('G', 4, 0.8, 'E', 0), ('A', 4, 2.4, None, -1), ('G', 4, 0.8, None, 0), ('E', 4, 1.2, None, 0),
              ('D', 4, 0.8, None, 0), ('E', 4, 3.2, 'D', 1)]
    t = 1.5
    for n, o, du, sf, bend in phrase:
        add(y, t, danbau(hz(n, o), du + 0.9, bend=bend, slide_from=hz(sf, o) if sf else None), 0.55)
        t += du
    t += 1.0
    for n, o, du in [('A', 5, 1.2), ('G', 5, 0.6), ('E', 5, 1.4), ('D', 5, 0.8), ('E', 5, 2.6)]:
        add(y, t, sao(hz(n, o), du + 0.2), 0.32)
        t += du
    t += 0.6
    phrase2 = [('A', 3, 1.6, None, 0), ('C', 4, 0.8, None, 0), ('D', 4, 1.6, 'C', 0), ('E', 4, 0.8, None, 0), ('D', 4, 1.2, None, -1),
               ('C', 4, 0.8, None, 0), ('A', 3, 4.0, 'C', -0.5)]
    for n, o, du, sf, bend in phrase2:
        add(y, t, danbau(hz(n, o), du + 0.9, bend=bend, slide_from=hz(sf, o) if sf else None), 0.55)
        t += du
    add(y, t + 0.3, bellnote(110, 6), 0.12)
    return reverb(y, 2.8, 0.3)


def danbau_long():
    """Một nốt đàn bầu ngân dài, uốn lên rồi chùng xuống (mở đầu tập, câu kết)."""
    y = np.zeros(int(10 * SR))
    add(y, 0.2, danbau(hz('A', 3), 7.5, bend=-1.2, vib=0.018, slide_from=hz('G', 3)), 0.8)
    add(y, 0, drone(hz('A', 2), 9) * env(9, 1.5, r=3), 0.12)
    return reverb(y, 2.5, 0.32)


def danbau_low():
    """Đàn bầu trĩu xuống: chuỗi nốt đi xuống, nốt cuối bị nắn chùng (buồn, nặng)."""
    y = np.zeros(int(10 * SR))
    t = 0.2
    for n, o, du, bend in [('E', 4, 1.0, 0), ('D', 4, 1.0, 0), ('C', 4, 1.0, 0), ('A', 3, 4.5, -2)]:
        add(y, t, danbau(hz(n, o), du + 1.0, bend=bend, vib=0.016), 0.7)
        t += du
    add(y, 0, drone(hz('A', 2), 9.5) * env(9.5, 1, r=3), 0.14)
    return reverb(y, 2.5, 0.3)


def sao_warm():
    """Sáo trúc ấm áp (vòng lặp ~24 s): giai điệu trưởng ngũ cung, đệm đàn bầu gảy thưa."""
    d = 24
    y = np.zeros(int((d + 3) * SR))
    mel = [('G', 5, 1.2), ('A', 5, 0.6), ('C', 6, 1.2), ('A', 5, 0.6), ('G', 5, 1.8), ('E', 5, 0.6), ('D', 5, 0.6), ('E', 5, 2.4),
           ('G', 5, 0.6), ('A', 5, 1.2), ('G', 5, 0.6), ('E', 5, 1.2), ('D', 5, 0.6), ('C', 5, 2.4)]
    t = 1.0
    for n, o, du in mel:
        add(y, t, sao(hz(n, o), du + 0.15, vib=0.008), 0.35)
        t += du
    for i, (n, o) in enumerate([('C', 3), ('G', 3), ('A', 3), ('G', 3)] * 3):
        add(y, i * 2.0, danbau(hz(n, o) * 2, 1.8, vib=0.006), 0.2)
    add(y, 0, drone(hz('C', 3), d + 2) * env(d + 2, 2, r=2), 0.07)
    return loopify(reverb(y, 2.4, 0.3)[: int((d + 2.4) * SR)], 2.4)


def sao_sad():
    """Sáo trúc buồn (vòng lặp ~26 s): thứ ngũ cung, chậm, nhiều khoảng lặng."""
    d = 26
    y = np.zeros(int((d + 3) * SR))
    mel = [('E', 5, 2.0), ('D', 5, 1.0), ('C', 5, 1.0), ('A', 4, 3.0), (None, 0, 1.2), ('C', 5, 1.0), ('D', 5, 1.0), ('E', 5, 1.6),
           ('G', 5, 0.8), ('E', 5, 3.2), (None, 0, 1.0), ('D', 5, 1.2), ('C', 5, 1.2), ('A', 4, 4.0)]
    t = 1.0
    for n, o, du in mel:
        if n:
            add(y, t, sao(hz(n, o), du + 0.2, vib=0.012, breath=0.22), 0.33)
        t += du
    add(y, 0, drone(hz('A', 2), d + 2) * env(d + 2, 2, r=2), 0.12)
    return loopify(reverb(y, 2.8, 0.34)[: int((d + 2.8) * SR)], 2.8)


def bed_soft():
    """Nhạc nhẹ hơi chùng (vòng lặp ~30 s): nền trầm + đàn bầu gảy rải rác, không giai điệu rõ (đặt dưới lời kể)."""
    d = 30
    y = np.zeros(int((d + 3) * SR))
    add(y, 0, drone(hz('D', 3), d + 2) * env(d + 2, 2, r=2), 0.16)
    notes = [('A', 3), ('D', 4), ('C', 4), ('A', 3), ('G', 3), ('A', 3), ('E', 4), ('D', 4)]
    for i, (n, o) in enumerate(notes):
        add(y, 1.5 + i * 3.5 + (i % 3) * 0.3, danbau(hz(n, o), 3.0, bend=(-0.5 if i % 4 == 3 else 0), vib=0.01), 0.32)
    return loopify(reverb(y, 2.6, 0.32)[: int((d + 2.6) * SR)], 2.6)


def drone_dark():
    """Nhạc trầm u tối (vòng lặp ~30 s): hai nền trầm quãng nửa cung, tiếng gió xa, trống cái thưa."""
    d = 30
    y = np.zeros(int((d + 3) * SR))
    add(y, 0, drone(hz('A', 1) * 2, d + 2) * env(d + 2, 3, r=3), 0.22)
    add(y, 0, drone(hz('A#', 1) * 2, d + 2) * env(d + 2, 6, r=3), 0.07)
    add(y, 0, lp(noise(d + 2), 400) * (0.6 + 0.4 * np.sin(2 * np.pi * t_(d + 2) / 9)), 0.05)
    for k in range(4):
        add(y, 4 + k * 7, drum_hit(2.0, 70, 45), 0.25)
    return loopify(reverb(y, 3.0, 0.35)[: int((d + 3.0) * SR)], 3.0)


# ---------------- tiếng động ----------------
def bell():
    """Chuông chùa ngân xa: tiếng chuông lớn đặt xa (lọc bớt cao, vang dài). Chữ ký của series."""
    y = np.zeros(int(12 * SR))
    add(y, 0.05, bellnote(98, 10), 1)
    return reverb(lp(y, 3500), 4.0, 0.45)


def page():
    """Giấy lật: tiếng sột soạt rung nhanh rồi phạch."""
    d = 0.7
    t = t_(d)
    x = bp(noise(d), 900, 7000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 18 * t))) * env(d, 0.05, r=0.15)
    flap = bp(noise(0.12), 300, 3000) * env(0.12, 0.002, tau=0.03)
    add(x, 0.48, flap, 1.4)
    return x


def market():
    """Chợ quê xa (vòng lặp 14 s): rì rầm người nói (nhiễu lọc dải giọng, lên xuống ngẫu nhiên) + tiếng va lách cách."""
    d = 16
    y = np.zeros(int(d * SR))
    for _ in range(26):
        s = rng.uniform(0, d - 2)
        du = rng.uniform(0.6, 2.2)
        f = rng.uniform(250, 700)
        v = bp(noise(du), f, f * 3.5) * env(du, 0.15, r=0.3) * (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(3, 6) * t_(du)) ** 2)
        add(y, s, v, rng.uniform(0.2, 0.5))
    for _ in range(14):
        s = rng.uniform(0, d - 1)
        f = rng.uniform(1800, 3600)
        add(y, s, np.sin(2 * np.pi * f * t_(0.25)) * env(0.25, 0.001, tau=0.04), rng.uniform(0.05, 0.12))
    return loopify(reverb(lp(y, 4000), 1.2, 0.3)[: int((d + 1.2) * SR) - int(0.8 * SR)], 1.2)


def shatter():
    """Gốm vỡ: va đập + mảnh vỡ leng keng."""
    d = 1.6
    y = np.zeros(int(d * SR))
    add(y, 0, lp(noise(0.25), 3000) * env(0.25, 0.001, tau=0.05), 1.0)
    add(y, 0, np.sin(2 * np.pi * 160 * t_(0.3)) * env(0.3, 0.001, tau=0.08), 0.6)
    for _ in range(10):
        s = rng.uniform(0.03, 0.8)
        f = rng.uniform(1200, 4200)
        add(y, s, (np.sin(2 * np.pi * f * t_(0.2)) + 0.5 * np.sin(2 * np.pi * f * 1.47 * t_(0.2))) * env(0.2, 0.001, tau=0.04), rng.uniform(0.1, 0.3))
    return reverb(y, 0.8, 0.2)


def cough():
    """Tiếng ho (bà mẹ ốm): hai tiếng ho khan, khàn."""
    y = np.zeros(int(1.6 * SR))
    for s, g in [(0.05, 1.0), (0.5, 0.8), (0.85, 0.6)]:
        d = 0.22
        x = bp(noise(d), 350, 1800) * env(d, 0.004, tau=0.06) + 0.4 * bp(noise(d), 2000, 4500) * env(d, 0.004, tau=0.03)
        add(y, s, x, g)
    return reverb(y, 0.6, 0.2)


def coins():
    """Xu khẽ chạm: vài tiếng kim loại nhỏ."""
    y = np.zeros(int(1.2 * SR))
    for s in [0.05, 0.22, 0.31, 0.58]:
        f = rng.uniform(2800, 4200)
        x = sum(a * np.sin(2 * np.pi * f * r * t_(0.3)) for r, a in [(1, 1), (2.76, 0.4), (5.4, 0.2)]) * env(0.3, 0.001, tau=0.05)
        add(y, s, x, rng.uniform(0.4, 0.8))
    return y


def coin_drop():
    """Xu rơi lăn trên nền đất."""
    y = np.zeros(int(1.6 * SR))
    s = 0.02
    gap = 0.22
    for k in range(9):
        f = 3000 + rng.uniform(-200, 200)
        add(y, s, sum(a * np.sin(2 * np.pi * f * r * t_(0.15)) for r, a in [(1, 1), (2.76, 0.4)]) * env(0.15, 0.001, tau=0.03), 0.9 * 0.82 ** k)
        s += gap
        gap *= 0.78
    return y


def wind():
    """Gió lùa (vòng lặp 12 s)."""
    d = 13
    t = t_(d)
    x = lp(noise(d), 700) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 6.1) ** 2) + 0.3 * bp(noise(d), 900, 2400) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 4.3 + 1)) ** 3
    return loopify(x, 1.0)


def insects():
    """Côn trùng đêm hè (vòng lặp 10 s): dế kêu từng chuỗi."""
    d = 11
    y = np.zeros(int(d * SR))
    for k in range(3):
        f = 4300 + k * 450
        period = 0.55 + k * 0.17
        s = rng.uniform(0, 0.4)
        while s < d - 0.3:
            for p in range(3):
                add(y, s + p * 0.045, np.sin(2 * np.pi * f * t_(0.03)) * env(0.03, 0.003, r=0.01), 0.25)
            s += period * rng.uniform(0.9, 1.1)
    y += 0.04 * hp(noise(d), 5000)
    return loopify(reverb(y, 1.0, 0.25)[: int((d + 1.0) * SR)], 1.0)


def rooster():
    """Gà gáy xa (giọng tổng hợp: chuỗi cao độ trượt có nhiều hoạ âm)."""
    y = np.zeros(int(2.8 * SR))
    for s, f0, f1, d in [(0.05, 600, 900, 0.25), (0.32, 900, 1000, 0.25), (0.6, 1000, 1150, 0.5), (1.12, 1150, 700, 0.8)]:
        t = t_(d)
        fr = f0 + (f1 - f0) * t / d
        ph = 2 * np.pi * np.cumsum(fr * (1 + 0.02 * np.sin(2 * np.pi * 30 * t))) / SR
        x = sum(a * np.sin(k * ph) for k, a in [(1, 1), (2, 0.6), (3, 0.4), (4, 0.2)]) * env(d, 0.02, r=0.08)
        add(y, s, bp(x, 400, 5000), 0.6)
    return reverb(lp(y, 4000), 1.8, 0.4)


def knock():
    """Gõ cửa phên gỗ: ba tiếng gõ dồn."""
    y = np.zeros(int(1.2 * SR))
    for s in [0.02, 0.2, 0.38, 0.75, 0.9]:
        x = (np.sin(2 * np.pi * 180 * t_(0.12)) + 0.6 * bp(noise(0.12), 400, 2000)) * env(0.12, 0.001, tau=0.025)
        add(y, s, x, 1)
    return reverb(y, 0.5, 0.2)


def drum():
    """Một tiếng trống làng."""
    return reverb(drum_hit(2.2), 1.6, 0.3)


def drum_roll():
    """Trống làng dồn dập ~6 s (thưa → dày), tắt đột ngột ở cuối."""
    d = 6.2
    y = np.zeros(int(d * SR))
    s = 0.0
    gap = 0.6
    while s < 5.6:
        add(y, s, drum_hit(1.2, 100, 58), 0.8 + 0.2 * (s / 5.6))
        s += gap
        gap = max(0.12, gap * 0.86)
    out = reverb(y, 1.2, 0.25)[: int(d * SR)]
    out[int(5.75 * SR):] *= np.linspace(1, 0, len(out) - int(5.75 * SR)) ** 4  # tắt đột ngột
    return out


def thunder():
    """Sấm nổ gần: tiếng xé + ì ầm kéo dài."""
    d = 6
    t = t_(d)
    crack = hp(noise(0.4), 800) * env(0.4, 0.002, tau=0.08)
    rumble = lp(noise(d), 160) * np.exp(-t / 1.8) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.3 * t) ** 2)
    y = rumble * 2.5
    add(y, 0, crack, 1.2)
    return reverb(y, 2.0, 0.3)


def heartbeat():
    """Tim đập (vòng lặp 1 s = 60 nhịp/phút)."""
    y = np.zeros(int(1.0 * SR))
    for s, g in [(0.0, 1), (0.28, 0.7)]:
        add(y, s, np.sin(2 * np.pi * 52 * t_(0.18)) * env(0.18, 0.004, tau=0.05), g)
    return y


def rocks():
    """Đá lăn ầm ầm (lấp hang) ~4 s rồi im bặt."""
    d = 4.2
    y = lp(noise(d), 300) * env(d, 0.2, r=0.15) * 1.5
    for _ in range(22):
        add(y, rng.uniform(0, 3.9), np.sin(2 * np.pi * rng.uniform(50, 110) * t_(0.3)) * env(0.3, 0.002, tau=0.07), rng.uniform(0.4, 1))
    return y


def wings():
    """Cánh chim lớn đập (vòng lặp ~3 s)."""
    d = 3.2
    y = np.zeros(int(d * SR))
    for k in range(5):
        add(y, k * 0.64, lp(noise(0.4), 900) * np.sin(np.pi * t_(0.4) / 0.4) ** 2, 1)
    return y


def roar():
    """Tiếng gầm vọng (quái vật dưới hang): âm trầm rè có biến điệu."""
    d = 3.0
    t = t_(d)
    f = 70 + 15 * np.sin(2 * np.pi * 0.7 * t)
    saw = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR)
    x = bp(saw * (1 + 0.5 * lp(noise(d), 30)), 80, 900) * env(d, 0.3, r=0.8)
    return reverb(x, 2.5, 0.5)


def water():
    """Nước chảy róc rách (vòng lặp 8 s)."""
    d = 9
    y = 0.4 * bp(noise(d), 400, 3000)
    for _ in range(60):
        f = rng.uniform(500, 1500)
        add(y, rng.uniform(0, d - 0.1), np.sin(2 * np.pi * (f + 3000 * t_(0.05)) * t_(0.05)) * env(0.05, 0.002, tau=0.015), 0.4)
    return loopify(y, 1.0)


def creak():
    """Cửa phên kẽo kẹt (hé cửa nhìn ra)."""
    d = 1.4
    t = t_(d)
    rate = 18 + 30 * t / d
    pulses = (np.sin(2 * np.pi * np.cumsum(rate) / SR) > 0.97).astype(float)
    x = bp(signal.lfilter([1], [1, -0.97], pulses), 300, 2500) * env(d, 0.05, r=0.2)
    return reverb(x, 0.5, 0.2)


def thud():
    """Tiếng huỵch (ngã, đá đổ vò)."""
    return (np.sin(2 * np.pi * 70 * t_(0.4)) + 0.5 * lp(noise(0.4), 600)) * env(0.4, 0.002, tau=0.07)


def cry():
    """Tiếng khóc nấc xa (vòng lặp ~6 s): tiếng nấc ngắt quãng, cao độ trượt xuống."""
    d = 6.5
    y = np.zeros(int(d * SR))
    s = 0.1
    while s < d - 1.2:
        du = rng.uniform(0.35, 0.8)
        t = t_(du)
        f = rng.uniform(330, 420) * (1 - 0.25 * t / du)
        ph = 2 * np.pi * np.cumsum(f * (1 + 0.03 * np.sin(2 * np.pi * 7 * t))) / SR
        v = bp(sum(a * np.sin(k * ph) for k, a in [(1, 1), (2, 0.5), (3, 0.3)]) + 0.3 * noise(du), 250, 3000) * env(du, 0.03, r=0.15)
        add(y, s, v, rng.uniform(0.5, 0.9))
        s += du + rng.uniform(0.15, 0.6)
    return loopify(reverb(y, 1.5, 0.4)[: int((d + 1.5) * SR)], 1.5)


def tear():
    """Xé giấy: tiếng rách sột soạt kéo dài."""
    d = 0.9
    t = t_(d)
    x = bp(noise(d), 1500, 9000) * (0.4 + 0.6 * (np.sin(2 * np.pi * 60 * t) > 0)) * env(d, 0.02, r=0.1)
    return x


def clash():
    """Kim loại va (búa, giáo mác, xích): tiếng keng có hoạ âm không điều hoà."""
    d = 1.6
    y = np.zeros(int(d * SR))
    f = 820
    x = sum(a * np.sin(2 * np.pi * f * r * t_(d)) * np.exp(-t_(d) / tau) for r, a, tau in [(1, 1, 0.4), (2.4, 0.6, 0.25), (3.9, 0.4, 0.15), (5.3, 0.3, 0.1)])
    add(y, 0, x + hp(noise(d), 3000) * env(d, 0.001, tau=0.02), 1)
    return reverb(y, 1.2, 0.3)


def chains():
    """Xích sắt lê (vòng lặp ~4 s): chuỗi tiếng leng keng nhỏ."""
    d = 4.5
    y = np.zeros(int(d * SR))
    for _ in range(40):
        f = rng.uniform(2200, 5200)
        add(y, rng.uniform(0, d - 0.2), np.sin(2 * np.pi * f * t_(0.12)) * env(0.12, 0.001, tau=0.03), rng.uniform(0.2, 0.6))
    return loopify(reverb(y, 1.0, 0.3)[: int((d + 1.0) * SR)], 1.0)


def fanfare():
    """Kèn trống triều đình: kèn (răng cưa lọc) thổi quãng năm + trống cái."""
    d = 5.0
    y = np.zeros(int(d * SR))
    for s, n, o, du in [(0.0, 'D', 4, 0.5), (0.5, 'A', 4, 0.5), (1.0, 'D', 5, 1.5), (2.6, 'A', 4, 0.4), (3.0, 'D', 5, 1.8)]:
        t = t_(du)
        f = hz(n, o) * (1 + 0.006 * np.sin(2 * np.pi * 5.5 * t))
        saw = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR)
        add(y, s, lp(saw, 2600) * env(du, 0.04, r=0.12), 0.35)
    for s in [0, 1.0, 2.0, 2.6, 3.0]:
        add(y, s, drum_hit(1.4, 90, 52), 0.7)
    return reverb(y, 2.0, 0.3)


def arrow():
    """Tên rít: tiếng gió xé trượt cao độ rồi phập."""
    d = 0.9
    t = t_(d)
    f = 3000 - 2200 * t / d
    x = np.zeros(len(t))
    for i in range(0, len(t), 512):
        seg = noise(min(512, len(t) - i) / SR)
        x[i:i + len(seg)] = bp(seg, max(200, f[i] * 0.8), f[i] * 1.2)
    x *= env(d, 0.3, r=0.05)
    add(x, 0.82, lp(noise(0.08), 800) * env(0.08, 0.001, tau=0.02), 1.5)
    return x


def rope():
    """Dây thừng căng kẽo kẹt."""
    d = 2.0
    t = t_(d)
    rate = 9 + 6 * np.sin(2 * np.pi * 0.7 * t)
    pulses = (np.sin(2 * np.pi * np.cumsum(rate) / SR) > 0.985).astype(float)
    return bp(signal.lfilter([1], [1, -0.985], pulses), 150, 1200) * env(d, 0.1, r=0.3)


def hooves():
    """Vó ngựa (vòng lặp 2 s): phi nước kiệu trên đất."""
    d = 2.0
    y = np.zeros(int(d * SR))
    for b in range(4):
        for s in [0, 0.09, 0.2]:
            add(y, b * 0.5 + s, (lp(noise(0.06), 900) + 0.6 * np.sin(2 * np.pi * 140 * t_(0.06))) * env(0.06, 0.001, tau=0.015), 1)
    return y


def footsteps():
    """Bước chân trên nền đất (vòng lặp 2 s), có thể cắt để "dừng lại"."""
    d = 2.0
    y = np.zeros(int(d * SR))
    for s in [0.1, 0.65, 1.2, 1.75]:
        add(y, s, lp(noise(0.12), 700) * env(0.12, 0.004, tau=0.03), 1)
    return y


def drip():
    """Giọt nước trong ngục (vòng lặp ~5 s)."""
    d = 5.0
    y = np.zeros(int(d * SR))
    for s in [0.3, 1.9, 2.6, 4.1]:
        t = t_(0.12)
        add(y, s, np.sin(2 * np.pi * (900 + 1600 * t / 0.12) * t) * env(0.12, 0.001, tau=0.03), 1)
    return loopify(reverb(y, 2.0, 0.5)[: int((d + 2.0) * SR)], 2.0)


def crackle():
    """Đèn dầu lách tách (vòng lặp 4 s)."""
    d = 4.5
    y = 0.05 * lp(noise(d), 1500)
    for _ in range(25):
        add(y, rng.uniform(0, d - 0.05), hp(noise(0.01), 2000) * env(0.01, 0.0005, tau=0.002), rng.uniform(0.3, 1))
    return loopify(y, 0.5)


def lute(notes=None, off=False):
    """Đàn thần (tiếng gảy dây kiểu đàn nguyệt, Karplus–Strong); off = một nốt lạc, chùng dây."""
    notes = notes or [('A', 4), ('C', 5), ('D', 5), ('E', 5), ('D', 5), ('C', 5), ('A', 4)]
    y = np.zeros(int((len(notes) * 0.45 + 3) * SR))
    for i, (n, o) in enumerate(notes):
        f = hz(n, o) * (2 ** (-0.6 / 12) if off else 1)
        N = int(SR / f)
        buf = rng.uniform(-1, 1, N)
        out = np.zeros(int(2.5 * SR))
        for k in range(len(out)):
            out[k] = buf[k % N]
            buf[k % N] = 0.996 * 0.5 * (buf[k % N] + buf[(k + 1) % N])
        add(y, i * 0.45, out, 0.7)
    return reverb(y, 2.2, 0.35)


def lute_off():
    """Một nốt đàn lạc: gảy rồi bị chùng, uốn xuống."""
    return lute([('E', 5)], off=True)


def wedding():
    """Kèn trống đám cưới nghe méo đi (vòng lặp ~6 s): kèn bầu vui nhưng bị chậm, chùng, như trong cơn mê."""
    d = 6.5
    y = np.zeros(int(d * SR))
    t0 = 0.2
    for n, o, du in [(n, o, 0.6) for n, o in [('D', 5), ('E', 5), ('G', 5), ('A', 5), ('G', 5), ('E', 5), ('D', 5), ('E', 5)]]:
        t = t_(du)
        f = hz(n, o) * 0.94 * (1 + 0.02 * np.sin(2 * np.pi * 1.3 * (t + t0)))
        sq = signal.square(2 * np.pi * np.cumsum(f) / SR, duty=0.3)
        add(y, t0, bp(sq, 500, 3000) * env(du, 0.03, r=0.1), 0.3)
        t0 += du + 0.1
    for k in range(6):
        add(y, 0.2 + k * 1.0, drum_hit(1.0, 110, 70), 0.4)
    return loopify(reverb(lp(y, 2200), 2.5, 0.5)[: int((d + 2.5) * SR)], 2.5)


def slam():
    """Cửa gỗ đóng sập."""
    y = (np.sin(2 * np.pi * 85 * t_(0.6)) + lp(noise(0.6), 1200)) * env(0.6, 0.001, tau=0.09)
    return reverb(y, 1.2, 0.3)


def main():
    only = sys.argv[1:]  # python tools/sound.py cry lute → chỉ tạo các tiếng này
    print('Nhạc:')
    for name, fn in [('theme', theme), ('danbau-long', danbau_long), ('danbau-low', danbau_low), ('sao-warm', sao_warm),
                     ('sao-sad', sao_sad), ('bed-soft', bed_soft), ('drone-dark', drone_dark)]:
        if not only or name in only:
            save('music', name, fn(), peak_db=-4)
    print('Tiếng động:')
    # tiếng đã có bản ghi thật (tools/fetch-sfx.mjs, public/sfx/CREDITS.json): bản tổng hợp ghi vào public/sfx-synth/
    import json
    cred_path = os.path.join(ROOT, 'sfx', 'CREDITS.json')
    real = set(json.load(open(cred_path))) if os.path.exists(cred_path) else set()
    for name, fn in [('bell', bell), ('page', page), ('market', market), ('shatter', shatter), ('cough', cough), ('coins', coins),
                     ('coin-drop', coin_drop), ('wind', wind), ('insects', insects), ('rooster', rooster), ('knock', knock), ('drum', drum),
                     ('drum-roll', drum_roll), ('thunder', thunder), ('heartbeat', heartbeat), ('rocks', rocks), ('wings', wings),
                     ('roar', roar), ('water', water), ('creak', creak), ('thud', thud), ('cry', cry), ('tear', tear), ('clash', clash),
                     ('chains', chains), ('fanfare', fanfare), ('arrow', arrow), ('rope', rope), ('hooves', hooves), ('footsteps', footsteps),
                     ('drip', drip), ('crackle', crackle), ('lute', lute), ('lute-off', lute_off), ('wedding', wedding), ('slam', slam)]:
        if not only or name in only:
            save('sfx-synth' if name in real else 'sfx', name, fn())


if __name__ == '__main__':
    main()
