import sys, json, wave, os
import numpy as np
from scipy import signal as sg
SR = 48000; N = SR * 60; rng = np.random.default_rng(24)
def setze(dauer, saat):
    global N, rng
    N = int(SR * dauer); rng = np.random.default_rng(saat)
def spur(): return np.zeros((N + SR * 4, 2))
def rein(s, x, t, g=1.0, pan=0.0):
    i = int(t * SR); x = x if x.ndim == 2 else np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2
    j = 0
    if i < 0: j = -i; i = 0
    n = min(len(x) - j, len(s) - i)
    if n > 0: s[i:i + n] += x[j:j + n] * g
def T(d): return np.arange(int(d * SR)) / SR
def rausch(d): return rng.standard_normal(int(d * SR))
def band(x, a, b, o=2): return sg.sosfilt(sg.butter(o, [a, b], 'bandpass', fs=SR, output='sos'), x, axis=0)
def tief(x, f, o=2): return sg.sosfilt(sg.butter(o, f, 'lowpass', fs=SR, output='sos'), x, axis=0)
def hoch(x, f, o=2): return sg.sosfilt(sg.butter(o, f, 'highpass', fs=SR, output='sos'), x, axis=0)
def saum(x, a=.002, r=.01):
    n, m = int(a * SR), int(r * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def hz(m): return 440 * 2 ** ((m - 69) / 12)

# ---------- Klänge
def metall(f=2400, d=.35, hell=1.0, hart=1.0):
    t = T(d); x = sum(a * np.exp(-t * (9 + k * 9) / d * .35 * (1.2 if k else 1)) * np.sin(2 * np.pi * f * r * t + rng.uniform(0, 6)) for k, (r, a) in enumerate(((1, 1), (2.32, .62 * hell), (3.87, .42 * hell), (5.43, .30 * hell), (7.1, .18 * hell))) if f * r < 20000)
    c = band(rausch(.012), 2500, 14000); x[:len(c)] += c * np.exp(-T(.012)[:len(c)] * 420) * 1.6 * hart
    return saum(x * .28, .0004)
def schlag(d=.5, tiefe=1.0):
    t = T(d); x = sum(a * np.exp(-t * z) * np.sin(2 * np.pi * f * t) for f, a, z in ((92, 1.1 * tiefe, 13), (178, .8, 18), (431, .5, 26), (972, .34, 34), (2210, .22, 46), (3870, .14, 60)))
    c = rausch(.03) * np.exp(-T(.03) * 160); x[:len(c)] += c * .5; return saum(x * .45, .0004)
def wucht(d=2.6, f0=120, f1=34):
    t = T(d); ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 16)) / SR
    x = np.tanh(np.sin(ph) * 1.7) * np.exp(-t * 1.9); c = tief(rausch(d), 900) * np.exp(-t * 11) * .7; return saum(x + c, .001) * .8
def wisch(d, f0, f1, breite=.5, spitze=.7):
    x = rausch(d); f, tt, Z = sg.stft(x, SR, nperseg=1024); u = tt / d; m = f0 * (f1 / f0) ** u
    Z *= np.exp(-(np.log((f[:, None] + 20) / m[None]) / breite) ** 2); _, y = sg.istft(Z, SR, nperseg=1024); y = y[:len(x)]; t = np.arange(len(y)) / SR / d
    e = np.where(t < spitze, (t / spitze) ** 2.4, ((1 - t) / (1 - spitze)).clip(0) ** 1.4); y = y * e; return saum(y / (np.abs(y).max() + 1e-9) * .6, .005)
def blip(f, d=.07): t = T(d); return saum(np.sin(2 * np.pi * f * t) * np.exp(-t * 55) * .5, .001)

# ---------- Instrumente
def kick(): t = T(.34); return saum(np.tanh(np.sin(2 * np.pi * np.cumsum(46 + 105 * np.exp(-t * 34)) / SR) * 1.5) * np.exp(-t * 10.5) + np.pad(hoch(rausch(.006), 2500) * .25, (0, len(t) - int(.006 * SR))), .0005)
def bass(m, d, off=1.0):
    t = T(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.25 * np.exp(-t * (k - 1) * 3.2 / off) for k in range(1, 9)); return saum(np.tanh(x * .9) * np.exp(-t * 1.6), .004, .03) * .55
def flaeche(akk, d, hell=1800):
    t = T(d); L = np.zeros(len(t)); R = np.zeros(len(t))
    for m in akk:
        for v in (-.09, -.03, .04, .10):
            f = hz(m + v); ph = rng.uniform(0, 1); s = 2 * ((f * t + ph) % 1) - 1
            if v < 0: L += s; R += s * .45
            else: R += s; L += s * .45
    x = np.stack([L, R], 1) / (len(akk) * 3.2); x = tief(x, hell, 2); e = np.minimum(1, t / .10) * np.minimum(1, (d - t) / .16).clip(0); return x * e[:, None]
def zupf(m, d=.7, hell=1.0):
    t = T(d); f = hz(m); mod = np.sin(2 * np.pi * f * 2 * t) * 2.1 * hell * np.exp(-t * 13); return saum((np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 5.2) + .25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 17)) * .5, .001, .05)
def hihat(d=.05): return saum(hoch(rausch(d), 8200) * np.exp(-T(d) * 85), .0005) * .5
def klatsch():
    x = band(rausch(.22), 950, 5200); t = T(.22); e = sum(np.exp(-(t - q).clip(0) * 190) * (t >= q) for q in (0, .011, .021)) + np.exp(-(t - .03).clip(0) * 24) * (t >= .03) * .8; return x * e * .42

def hall(x, d=1.9, misch=.25, dunkel=5200):
    n = int(d * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 6.9 / d)[:, None]; ir[:int(.012 * SR)] = 0; ir = tief(ir, dunkel); ir /= np.sqrt((ir ** 2).sum(0))
    y = np.stack([sg.fftconvolve(x[:, k], ir[:, k])[:len(x)] for k in (0, 1)], 1); return x + y * misch
def echo(x, z=.375, r=.42, n=4):
    y = x.copy(); k = int(z * SR)
    for i in range(1, n + 1): q = np.zeros_like(x); q[k * i:] = x[:-k * i]; y += (q[:, ::-1] if i % 2 else q) * r ** i
    return y

