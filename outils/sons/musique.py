"""La musique du calendrier, écrite en code : « Douce nuit » (Gruber, 1818) puis « Mon beau sapin » (air traditionnel),
deux mélodies du domaine public, arrangement original pour boîte à musique, nappe et basse.
Boucle sans couture : le fichier commence par la fin de la boucle et finit par son début (voir PRE dans js/son.js).
  python musique.py sortie.wav"""
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve, butter, sosfilt

SR, B, PRE = 44100, 0.74, 0.5          # fréquence, durée d'un temps, marge de chaque côté de la boucle
T = 5                                  # fa majeur
rng = np.random.default_rng(24)
N = {"c": 0, "d": 2, "e": 4, "f": 5, "g": 7, "a": 9, "b": 11}
def midi(n):                           # g = sol4, c' = do5, c'' = do6
    return 60 + N[n[0]] + 12 * n.count("'") + T

NUIT = """g1.5 a.5 g1 | e3 | g1.5 a.5 g1 | e3 | d'2 d'1 | b3 | c'2 c'1 | g3 | a2 a1 | c'1.5 b.5 a1 | g1.5 a.5 g1 | e3 |
a2 a1 | c'1.5 b.5 a1 | g1.5 a.5 g1 | e3 | d'2 d'1 | f'1.5 d'.5 b1 | c'3 | e'3 | c'1 g1 e1 | g1.5 f.5 d1 | c3 | c3"""
NUIT_A = "C C C C G G C C F F C C F F C C G G7 C C C G7 C C".split()
SAPIN = """r2 g1 | c'.75 c'.25 c'1.5 d'.5 | e'.75 e'.25 e'1.5 e'.5 | d'.5 e'.5 f'1 b1 | d'1 c'1 g1 | c'.75 c'.25 c'1.5 d'.5 | e'.75 e'.25 e'1.5 e'.5 |
d'.5 e'.5 f'1 b1 | d'1 c'1 r.5 g'.5 | g'.5 e'.5 a'1.5 g'.5 | g'.5 f'.5 f'1.5 f'.5 | f'.5 d'.5 g'1.5 f'.5 | f'.5 e'.5 e'1 g1 |
c'.75 c'.25 c'1.5 d'.5 | e'.75 e'.25 e'1.5 e'.5 | d'.5 e'.5 f'1 b1 | d'1 c'2 | r3"""
SAPIN_A = "C C C G7 C C C G7 C C G7 G7 C C C G7 C C".split()
ACC = {"C": (0, 4, 7), "F": (5, 9, 12), "G": (7, 11, 14), "G7": (5, 7, 11)}
BASSE = {"C": 0, "F": 5, "G": 7, "G7": 7}

def lire(txt):
    out, t = [], 0.0
    for mesure in txt.replace("\n", " ").split("|"):
        for m in mesure.split():
            i = next(k for k, c in enumerate(m) if c.isdigit() or c == ".")
            n, d = m[:i], float(m[i:])
            if n != "r": out.append((t, midi(n), d))
            t += d
    return out, t

def boite(f, dur, v):                  # lame de boîte à musique : fondamentale longue, partiels inharmoniques brefs
    t = np.arange(int(SR * dur)) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 1.5) + 0.22 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 2.6)
    y += 0.10 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 16) + 0.03 * np.sin(2 * np.pi * f * 8.9 * t) * np.exp(-t * 30)
    return v * y * np.minimum(1, t / 0.004)

def nappe(f, dur, v):                  # cordes très douces : trois voix désaccordées, harmoniques qui s'éteignent
    t = np.arange(int(SR * dur)) / SR; y = 0
    for c in (-4, 0, 5):
        ff = f * 2 ** (c / 1200); p = rng.uniform(0, 6.28, 5)
        y = y + sum(np.sin(2 * np.pi * ff * k * t + p[k - 1]) / k ** 2.4 for k in range(1, 6))
    e = np.minimum(1, t / 1.1) * np.minimum(1, (dur - t) / 1.3)
    return v * y / 3 * np.clip(e, 0, 1) ** 1.3

def poser(piste, t, y, pan=0.0):
    i = int(t * SR); L = piste.shape[0]
    idx = (i + np.arange(len(y))) % L   # ce qui dépasse la fin revient au début : la boucle est exacte
    np.add.at(piste, (idx, 0), y * np.cos((pan + 1) * np.pi / 4)); np.add.at(piste, (idx, 1), y * np.sin((pan + 1) * np.pi / 4))

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
nuit, n1 = lire(NUIT); sapin, n2 = lire(SAPIN)
total = n1 + n2; sec = np.zeros((int(round(total * B * SR)), 2))
def jouer(notes, accords, debut):
    for t, m, d in notes:
        h = rng.normal(0, 0.006); poser(sec, (debut + t) * B + max(0, h + 0.01), boite(hz(m + 12), 3.2, 0.30 * (1 + 0.12 * (t % 3 == 0))), 0.12)
        if d >= 2: poser(sec, (debut + t + 1) * B, boite(hz(m + 24), 2.0, 0.035), 0.4)      # écho à l'octave sur les tenues
    for k, a in enumerate(accords):
        t0 = (debut + 3 * k) * B
        poser(sec, t0, nappe(hz(36 + T + BASSE[a]), 3 * B + 1.0, 0.16)); poser(sec, t0, nappe(hz(48 + T + BASSE[a] - (12 if BASSE[a] > 5 else 0)), 3 * B + 1.0, 0.05))
        for n, p in zip(ACC[a], (-0.45, 0.0, 0.45)): poser(sec, t0, nappe(hz(60 + T + n - 12), 3 * B + 1.1, 0.075), p)
        for j, n in enumerate((ACC[a][0], ACC[a][1], ACC[a][2])):                             # petit arpège, à peine posé
            poser(sec, t0 + j * B + 0.012, boite(hz(60 + T + n), 2.2, 0.07), -0.3 + 0.3 * j)
jouer(nuit, NUIT_A, 0); jouer(sapin, SAPIN_A, n1)

# grande pièce feutrée : réverbération de bruit filtré, circulaire elle aussi
t = np.arange(int(2.6 * SR)) / SR; sos = butter(2, 3800, fs=SR, output="sos")
hum = np.stack([fftconvolve(np.concatenate([sec[-len(t):, c], sec[:, c]]), sosfilt(sos, rng.normal(size=len(t)) * np.exp(-t * 2.4) * np.minimum(1, t / 0.02)))[len(t):len(t) + len(sec)] for c in (0, 1)], 1)
hum *= 0.30 * np.sqrt((sec ** 2).mean() / (hum ** 2).mean()); y = sec + hum
y = sosfilt(butter(2, 7000, fs=SR, output="sos"), np.concatenate([y[-SR:], y]), axis=0)[SR:]
p = int(PRE * SR); y = np.concatenate([y[-p:], y, y[:p]]); y *= 0.5 / np.abs(y).max()
wavfile.write(sys.argv[1], SR, (y * 32767).astype(np.int16)); print(f"boucle {len(sec) / SR:.4f} s, fichier {len(y) / SR:.3f} s, niveau {20 * np.log10(np.sqrt((y ** 2).mean())):.1f} dB")
