"""La musique du calendrier : un fond d'hiver feutré (piano, basse, balais), sans clochettes. Titre original, généré pour cette page.
Ici on n'en garde qu'une boucle : le raccord est choisi là où deux passages se ressemblent le plus, fondu sur deux temps,
graves allégés pour les petits haut-parleurs, mono à 22 kHz (10 Mo une fois décodée, au lieu de 36).
Le fichier commence par la fin de la boucle et finit par son début (PRE), pour que le raccord tombe toujours juste (BOUCLE dans js/son.js).
  python musique.py source.mp3 sortie.wav [durée visée en secondes]"""
import sys
import numpy as np, librosa
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt

SR, PRE = 44100, 0.5
src, dst, vise = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 110
y, _ = librosa.load(src, sr=SR, mono=True)
tempo, temps = librosa.beat.beat_track(y=y, sr=SR, units="time"); noire = float(np.median(np.diff(temps)))
C = librosa.feature.chroma_cqt(y=y, sr=SR, hop_length=1024); M = librosa.feature.mfcc(y=y, sr=SR, hop_length=1024, n_mfcc=13); M = (M - M.mean(1, keepdims=True)) / (M.std(1, keepdims=True) + 1e-6)
X = np.concatenate([C * 2, M * 0.5]); im = lambda t: int(t * SR / 1024); fen = im(4 * noire)
def proche(a, b):                      # ressemblance des quatre temps qui entourent les deux points
    u, v = X[:, im(a) - fen // 2:im(a) + fen // 2].ravel(), X[:, im(b) - fen // 2:im(b) + fen // 2].ravel()
    return float(u @ v / (np.linalg.norm(u) * np.linalg.norm(v))) if len(u) == len(v) else -1
mieux = max(((proche(a, b), a, b) for a in temps if 12 < a < 45 for b in temps if vise * 0.85 < b - a < vise * 1.2 and b < len(y) / SR - 14), key=lambda r: r[0])
s, a, b = mieux; ia, ib, f = int(a * SR), int(b * SR), int(2 * noire * SR)
boucle = y[ia:ib].copy(); k = np.linspace(0, 1, f); boucle[-f:] = boucle[-f:] * np.cos(k * np.pi / 2) + y[ia - f:ia] * np.sin(k * np.pi / 2)   # la fin glisse vers ce qui précède le début
L = len(boucle); large = np.concatenate([boucle[-SR:], boucle, boucle[:SR]])
large = sosfiltfilt(butter(1, 95, "highpass", fs=SR, output="sos"), large); medium = sosfiltfilt(butter(1, [350, 1800], "bandpass", fs=SR, output="sos"), large)
p = int(PRE * SR); z = (large + 0.45 * medium)[SR - p:SR + L + p]; z *= 0.7 / np.abs(z).max()
wavfile.write(dst, SR, (z * 32767).astype(np.int16)); print(f"tempo {60 / noire:.1f}, boucle {L / SR:.4f} s de {a:.2f} à {b:.2f}, ressemblance {s:.3f}, saut au raccord {abs(boucle[0] - boucle[-1]):.4f}, fichier {len(z) / SR:.3f} s")
