"""Les petits bruits du calendrier, écrits en code (aucun enregistrement) : la planche de l'interface et un son par clip,
calé sur ce qu'on y voit. Tout est feutré : attaques adoucies, aigus rabotés, volumes posés dans js/son.js.
  python bruits.py <dossier de sortie wav>   → ui.wav, ui.json (départ et durée de chaque bruit), <clip>.wav"""
import json, sys, os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100; rng = np.random.default_rng(25); OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
T = lambda d: np.arange(int(SR * d)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(y, bas=None, haut=None, o=2):                     # bas = coupe sous, haut = coupe au-dessus
    if bas: y = sosfilt(butter(o, bas, "high", fs=SR, output="sos"), y)
    if haut: y = sosfilt(butter(o, haut, "low", fs=SR, output="sos"), y)
    return y
def bruit(d, bas=None, haut=None, o=2): y = filt(rng.normal(size=int(SR * d)), bas, haut, o); return y / (np.abs(y).max() + 1e-9)
def env(d, a, r, p=2.0): t = T(d); return np.minimum(1, t / max(a, 1e-4)) * np.clip(np.minimum(1, (d - t) / r), 0, 1) ** p
def cloche(f, d, v=1.0, dec=3.0):
    t = T(d); y = np.sin(2 * np.pi * f * t) * np.exp(-t * dec) + 0.2 * np.sin(4 * np.pi * f * t) * np.exp(-t * dec * 1.9) + 0.09 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 18)
    return v * y * np.minimum(1, t / 0.004) * np.minimum(1, (d - t) / 0.03)
def coup(d, f0=95, f1=42, v=1.0, dec=9.0, grain=0.25):     # choc sourd : une hauteur qui tombe, un peu de poussière
    t = T(d); f = f1 + (f0 - f1) * np.exp(-t * 16); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * dec) * np.minimum(1, t / 0.004)
    return v * (y + grain * bruit(d, 80, 900) * np.exp(-t * 14))
def souffle(d, f0, f1, v=1.0, pic=0.5, larg=0.6):          # air qui passe : bande de bruit qui glisse de f0 à f1
    t = T(d); n = rng.normal(size=len(t)); k = np.clip(t / d, 0, 1); fc = f0 * (f1 / f0) ** k; y = np.zeros(len(t)); a = b = 0.0
    w = 2 * np.sin(np.pi * np.minimum(fc, SR / 6.5) / SR); lo = bd = 0.0; out = np.empty(len(t))
    for i in range(len(t)):
        lo += w[i] * bd; hi = n[i] - lo - larg * bd; bd += w[i] * hi; out[i] = bd
    e = np.where(k < pic, (k / pic) ** 1.6, ((1 - k) / (1 - pic)) ** 1.8); out *= e; return v * out / (np.abs(out).max() + 1e-9)
def grains(d, n, f=(500, 2600), v=1.0, dec=60, dens=lambda u: 1 - u): # petits heurts épars : gravier, papier, glace
    y = np.zeros(int(SR * d) + SR // 4)
    for _ in range(n):
        u = rng.random()
        if rng.random() > dens(u): continue
        e = T(0.06); g = np.sin(2 * np.pi * rng.uniform(*f) * e) * np.exp(-e * dec * rng.uniform(0.7, 1.6)) * np.minimum(1, e / 0.0015); i = int(u * d * SR); y[i:i + len(g)] += g * rng.uniform(0.2, 1)
    return v * y[:int(SR * d)] / (np.abs(y).max() + 1e-9)
def grelots(d, n, v=1.0, au=None):                          # petits grelots, aigus rabotés
    y = np.zeros(int(SR * (d + 0.4)))
    for t0 in (au if au is not None else np.sort(rng.random(n)) * d):
        e = T(0.32); g = sum(np.sin(2 * np.pi * f * rng.uniform(0.985, 1.015) * e + rng.uniform(0, 6)) * a for f, a in ((3150, 1), (4020, 0.7), (5230, 0.45), (6400, 0.2))) * np.exp(-e * rng.uniform(13, 20)) * np.minimum(1, e / 0.003)
        i = int(t0 * SR); y[i:i + len(g)] += g * rng.uniform(0.5, 1)
    return v * filt(y, None, 6500) / (np.abs(y).max() + 1e-9)
def piece(y, q=0.22, d=0.7, haut=3200):                     # une petite pièce autour du son
    t = T(d); h = filt(rng.normal(size=len(t)), 200, haut) * np.exp(-t * 7 / d); w = fftconvolve(np.concatenate([y, np.zeros(len(t))]), h)[:len(y) + len(t)]
    w *= q * np.sqrt((y ** 2).sum() / ((w ** 2).sum() + 1e-9)); w[:len(y)] += y; return w
class Piste:
    def __init__(s, d): s.y = np.zeros(int(SR * d))
    def __call__(s, t, y, v=1.0): i = max(0, int(t * SR)); y = y[:max(0, len(s.y) - i)]; s.y[i:i + len(y)] += v * y; return s
def finir(y, crete=0.7, fondu=0.03): y = filt(y, 45, 9000, 1); y = y * crete / (np.abs(y).max() + 1e-9); n = int(SR * fondu); y[-n:] *= np.linspace(1, 0, n); return y

# ------------------------------------------------------------------ l'interface
F = 77                                                       # fa5 : la tonalité de la musique
UI = {}
UI["lame"] = cloche(hz(F + 12), 1.5, 1, 3.2)                 # une lame : le survol, le compteur, « copié » (la hauteur change à la lecture)
UI["touche"] = coup(0.16, 330, 190, 0.8, 34, 0.35)           # un doigt sur du bois
UI["frappe"] = filt(coup(0.05, 900, 620, 0.5, 90, 0.9), 300, 3800)
p = Piste(0.75); p(0, souffle(0.32, 500, 1500, 0.4, 0.35)); p(0.02, grains(0.35, 60, (900, 3200), 0.45)); p(0.1, coup(0.3, 170, 90, 0.7, 16, 0.3)); p(0.16, cloche(hz(F), 0.6, 0.35, 5)); p(0.25, cloche(hz(F + 7), 0.5, 0.35, 5)); UI["porte"] = p.y
p = Piste(0.6); p(0, souffle(0.3, 1300, 450, 0.45, 0.4)); p(0.2, coup(0.3, 150, 80, 0.8, 18, 0.3)); p(0.03, cloche(hz(F + 7), 0.5, 0.22, 6)); p(0.12, cloche(hz(F), 0.48, 0.25, 6)); UI["referme"] = p.y
p = Piste(0.42); p(0, souffle(0.34, 600, 2600, 0.6, 0.7)); [p(0.03 + 0.05 * i, cloche(hz(F + 12 + n), 0.3, 0.16, 11)) for i, n in enumerate((0, 4, 7, 9, 12, 16))]; UI["vol"] = p.y
p = Piste(1.7); p(0, coup(0.35, 140, 70, 0.6, 12, 0.3)); [p(0.012 + 0.035 * i, cloche(hz(F + n), 1.5, 0.42 - 0.04 * i, 3.4)) for i, n in enumerate((0, 4, 7, 12, 16))]; p(0.05, filt(bruit(1.2, 3000, 7000), None, 6000) * np.exp(-T(1.2) * 4.5), 0.08); UI["eclat"] = piece(p.y, 0.3)[:len(p.y)]
p = Piste(0.34); p(0, souffle(0.28, 900, 2300, 0.55, 0.45)); p(0.01, grains(0.25, 34, (1200, 3600), 0.35)); UI["page"] = p.y
p = Piste(1.0); [p(0.13 * i + 0.02 * (i % 2), coup(0.22, 190 - 12 * i, 110, 0.7 - 0.1 * i, 22, 0.5)) for i in range(4)]; p(0.03, grelots(0.5, 7, 0.28)); UI["remue"] = p.y
UI["grelots"] = piece(grelots(1.1, 0, 0.8, [0, 0.09, 0.27, 0.36, 0.54, 0.63, 0.81, 0.9]), 0.25)
p = Piste(3.6); p(0, grains(0.9, 40, (300, 1200), 0.16, 40, lambda u: u)); p(0.55, souffle(0.7, 250, 900, 0.3, 0.85)); p(1.16, coup(0.6, 210, 85, 0.8, 9, 0.5)); p(1.18, souffle(1.1, 700, 2600, 0.42, 0.25)); p(1.2, grelots(1.3, 16, 0.2))
[p(1.24 + 0.085 * i, cloche(hz(F + n), 1.6, 0.30, 3.0)) for i, n in enumerate((0, 4, 7, 12, 16, 19, 24))]; [p(2.3, cloche(hz(F - 12 + n), 1.3, 0.24, 1.8)) for n in (0, 4, 7, 12)]; p(1.9, souffle(1.0, 900, 3200, 0.22, 0.6)); UI["cadeau"] = piece(p.y, 0.3, 1.0)[:len(p.y)]
ordre, y, marge = {}, [np.zeros(int(0.15 * SR))], 0.15
for n, s in UI.items(): s = finir(s.copy()); ordre[n] = [round(sum(map(len, y)) / SR, 4), round(len(s) / SR, 4)]; y += [s, np.zeros(int(marge * SR))]
wavfile.write(f"{OUT}/ui.wav", SR, (np.concatenate(y) * 32767).astype(np.int16)); json.dump(ordre, open(f"{OUT}/ui.json", "w"))

# ------------------------------------------------------------------ les clips : D secondes, l'instant 0 est la première image
D = 3.4; C = {}
pas = lambda p, ts, v=0.5, f=(150, 80): [p(t, coup(0.22, f[0], f[1], v, 22, 0.8)) for t in ts]
def choc(p, t, v=1.0, pluie=1.4, n=90): p(t, coup(0.9, 120, 40, v, 6, 0.4)); p(t, bruit(0.5, 200, 1800) * np.exp(-T(0.5) * 9), 0.30 * v); p(t + 0.12, grains(pluie, n, (280, 1500), 0.34 * v)); p(t, bruit(1.4, 60, 420) * np.exp(-T(1.4) * 2.6), 0.22 * v)
def nappe(p, t, d, notes, v=0.2): [p(t, sum(np.sin(2 * np.pi * hz(F - 24 + n) * (1 + c) * T(d)) for c in (-0.002, 0.0017)) * env(d, 0.6, 0.9, 1.3), v / len(notes)) for n in notes]
def clip(nom, d=D): p = Piste(d); C[nom] = p; return p
p = clip("rig"); pas(p, (0.25, 0.8, 1.35, 1.9, 2.45, 3.0)); [p(t + 0.1, cloche(hz(F - 12 + n), 0.3, 0.10, 12)) for t, n in zip((0.25, 0.8, 1.35, 1.9, 2.45, 3.0), (0, 4, 7, 4, 9, 7))]
p = clip("toon-shading"); [p(t, bruit(d, 900, 3600) * env(d, 0.05, 0.08, 1) * (0.7 + 0.3 * np.sin(2 * np.pi * 17 * T(d))), 0.35) for t, d in ((0.1, 0.45), (0.7, 0.3), (1.25, 0.55), (2.0, 0.3), (2.5, 0.5))]
p = clip("textures"); [p(t, grains(0.55, 120, (400, 2200), 0.45, 80, lambda u: 1)) for t in (0.15, 0.95, 1.8, 2.6)]
p = clip("ombres-de-contact"); p(0.12, souffle(0.3, 700, 300, 0.25, 0.4)); p(0.36, coup(0.5, 130, 60, 0.9, 11, 0.5)); [p(0.4 + 0.06 * i, cloche(hz(F - 12 + n), 1.0, 0.13, 4)) for i, n in enumerate((0, 7, 12))]
p = clip("herbe-et-vent"); p(0, bruit(D, 250, 1500) * (0.45 + 0.35 * np.sin(2 * np.pi * T(D) / 1.7 - 1) + 0.2 * np.sin(2 * np.pi * T(D) / 0.6)), 0.4); p(0.3, grains(2.8, 130, (1600, 4200), 0.16, 110, lambda u: 0.5 + 0.5 * np.sin(u * 12)))
p = clip("heure-doree"); nappe(p, 0, D, (0, 7, 12, 16)); [p(t, np.sin(2 * np.pi * np.cumsum(f + 420 * np.sin(2 * np.pi * 21 * T(0.13))) / SR) * env(0.13, 0.02, 0.06), 0.09) for t, f in ((0.7, 3100), (0.9, 3500), (1.08, 3250), (2.2, 2900), (2.42, 3300))]
p = clip("rayons"); nappe(p, 0, D, (7, 12, 19)); p(0, souffle(D, 900, 2600, 0.16, 0.5)); [p(0.3 + 0.5 * i, cloche(hz(F + n), 1.2, 0.09, 4)) for i, n in enumerate((0, 7, 4, 12, 9))]
p = clip("rim-light"); p(0.05, souffle(0.9, 500, 2800, 0.3, 0.75)); p(0.8, cloche(hz(F + 12), 1.8, 0.24, 2.4)); p(0.86, cloche(hz(F + 19), 1.6, 0.14, 2.6)); nappe(p, 0.7, 2.6, (0, 7), 0.12)
p = clip("bloom"); p(0, sum(np.sin(2 * np.pi * 100 * k * T(D)) / k for k in (1, 2, 3, 5)) * env(D, 0.25, 0.6, 1), 0.13); [p(t, coup(0.09, 1300, 900, 0.25, 60, 0.6)) for t in (0.08, 0.17)]; p(0.2, cloche(hz(F + 7), 2.2, 0.16, 2)); p(1.6, cloche(hz(F + 12), 1.6, 0.10, 2.4))
p = clip("clair-obscur"); p(0.12, coup(0.08, 1500, 800, 0.6, 60, 0.8)); p(0.2, coup(0.07, 1100, 700, 0.35, 70, 0.8)); nappe(p, 0.2, 3.1, (-12, -5, 3), 0.3)
p = clip("sol-mouille"); p(0, bruit(D, 1400, 5200) * env(D, 0.3, 0.6, 1), 0.10); [p(t, np.sin(2 * np.pi * np.cumsum(f * (1 + 0.5 * T(0.12) / 0.12)) / SR) * np.exp(-T(0.12) * 34) * np.minimum(1, T(0.12) / 0.003), v) for t, f, v in zip(np.sort(rng.random(22)) * 3.2, rng.uniform(650, 1700, 22), rng.uniform(0.08, 0.3, 22))]
p = clip("etalonnage"); [p(t, coup(0.03, 1500, 900, 0.16, 120, 1.0)) for t in np.arange(0.05, 1.3, 0.075)]; nappe(p, 0.7, 2.7, (0, 4, 7, 12), 0.24); p(1.0, cloche(hz(F + 12), 1.6, 0.13, 2.8))
p = clip("contre-plongee"); nappe(p, 0, D, (-24, -17, -12), 0.55); [p(t, coup(0.8, 80, 36, 0.75, 7, 0.3)) for t in (0.35, 1.9)]
p = clip("avant-plan"); [p(t, grains(0.5, 80, (1500, 4400), 0.32, 120, lambda u: np.sin(u * 3.14))) for t in (0.1, 0.9, 1.9, 2.7)]; p(0, bruit(D, 250, 1100) * env(D, 0.5, 0.7, 1), 0.10)
p = clip("profondeur-de-champ"); [p(t, bruit(d, 700, 1900) * env(d, 0.05, 0.07, 1) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 46 * T(d)))), 0.16) for t, d in ((0.15, 0.5), (1.6, 0.45))]; [p(t, cloche(hz(F + n), 0.5, 0.14, 8)) for t, n in ((0.7, 12), (0.8, 12), (2.1, 14), (2.2, 14))]
p = clip("travelling"); p(0.2, souffle(1.1, 300, 1500, 0.4, 0.75)); choc(p, 1.0, 0.7); p(1.25, souffle(1.8, 1500, 300, 0.42, 0.2))
p = clip("dolly-zoom"); t = T(D); k = np.clip(t / 2.6, 0, 1); p(0, sum(np.sin(2 * np.pi * np.cumsum(f * 2 ** (s * k)) / SR) for f, s in ((110, 0.5), (165, -0.42), (220, 0.5))) * env(D, 0.8, 0.7, 1.2), 0.12); p(0, souffle(D, 260, 1300, 0.22, 0.7))
p = clip("ralenti", 5.0); p(0.3, souffle(0.8, 250, 700, 0.3, 0.85)); p(1.05, coup(2.6, 74, 27, 1.0, 1.7, 0.12)); p(1.05, bruit(3.2, 60, 480) * np.exp(-T(3.2) * 1.2) * np.minimum(1, T(3.2) / 0.05), 0.30); p(1.5, grains(3.2, 60, (180, 700), 0.22, 18))
p = clip("anticipation", 3.0); p(0.5, bruit(1.2, 180, 520) * env(1.2, 0.8, 0.25, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 24 * T(1.2))), 0.22); p(1.62, souffle(0.36, 400, 1900, 0.5, 0.75)); choc(p, 1.92, 0.7, 0.9, 60)
p = clip("hit-stop"); p(0.75, souffle(0.28, 500, 1700, 0.4, 0.8)); p(1.0, coup(0.16, 210, 75, 1.0, 20, 0.6)); choc(p, 1.3, 0.75)
p = clip("impact-frame"); p(0.7, souffle(0.3, 500, 2000, 0.4, 0.85)); p(0.97, bruit(0.13, 500, 3600) * np.exp(-T(0.13) * 22), 0.5); choc(p, 1.1, 0.8)
p = clip("camera-shake"); choc(p, 0.88, 0.85, 1.0, 60); choc(p, 1.9, 0.8, 1.2, 60)
p = clip("debris"); p(0.35, souffle(0.36, 1300, 380, 0.35, 0.8)); choc(p, 0.7, 1.0, 2.2, 190)
p = clip("aura"); p(0, bruit(D, 90, 620) * (0.7 + 0.3 * np.abs(np.sin(2 * np.pi * 5.3 * T(D)))) * env(D, 0.2, 0.6, 1), 0.36); nappe(p, 0, D, (0, 7, 12), 0.2); [p(t, grains(0.16, 26, (1500, 3800), 0.22, 160, lambda u: 1)) for t in (0.37, 0.83, 1.5, 2.1, 2.77)]
p = clip("final", 6.0); p(0, bruit(1.0, 90, 620) * env(1.0, 0.1, 0.3, 1), 0.3); p(0.7, souffle(0.7, 350, 1700, 0.42, 0.45)); p(1.7, souffle(0.35, 500, 1500, 0.3, 0.7)); p(2.0, coup(0.6, 130, 50, 0.7, 9, 0.4)); p(2.4, souffle(1.3, 500, 1500, 0.2, 0.5)); [p(2.5 + 0.16 * i, cloche(hz(F + n), 1.4, 0.13, 3)) for i, n in enumerate((0, 4, 7, 12, 16))]; p(3.55, souffle(0.42, 1700, 420, 0.4, 0.85)); choc(p, 3.98, 0.9, 1.6, 120); p(5.15, coup(0.7, 90, 38, 0.55, 8, 0.4)); nappe(p, 4.4, 1.6, (0, 7, 12, 16), 0.2)
for n, p in C.items(): y = piece(p.y, 0.2, 0.6)[:len(p.y)]; wavfile.write(f"{OUT}/{n}.wav", SR, (finir(y, 0.7, 0.25) * 32767).astype(np.int16))
print(len(UI), "bruits,", len(C), "clips,", ordre)
