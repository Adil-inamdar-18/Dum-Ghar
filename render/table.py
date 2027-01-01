# Table ki lakdi: public/art/wood.webp (upar se) aur wood-edge.webp (kinara). Chalane ke liye: python3 render/table.py
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / "public" / "art"
N = 2048
rng = np.random.default_rng(7)


def noise(cx, cy, w=N, h=N):
    a = Image.fromarray(rng.random((cy + 3, cx + 3)).astype(np.float32), "F")
    return np.asarray(a.resize((w, h), Image.BICUBIC, box=(1, 1, cx + 1, cy + 1)), dtype=np.float32) - 0.5


def smooth(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mix(c, color, k):
    return c + (np.array(color, np.float32) - c) * k[..., None]


y, x = np.mgrid[0:N, 0:N].astype(np.float32) / (N / 2) - 1
r = np.hypot(x, y)
c = np.zeros((N, N, 3), np.float32)
edges = [-1.02, -0.62, -0.25, 0.14, 0.55, 1.02]  # paanch takhte
for i, (a, b) in enumerate(zip(edges, edges[1:])):
    inside = (x >= a) & (x < b)
    # har takhte ka apna rang aur apni dhaari
    tone = np.array([(104, 53, 25), (122, 66, 31), (96, 47, 22), (116, 60, 28), (101, 52, 26)][i], np.float32)
    wave = noise(3, 3) * 1.3 + noise(9, 5) * 0.28
    t = (x - a) * 8.5 + wave * 3.2 + noise(40, 6) * 0.35
    ring = np.abs(np.sin(np.pi * t)) ** 0.35  # 0 = gehri saalana lakeer
    board = tone + noise(5, 7)[..., None] * np.array([46, 30, 16], np.float32)
    board = mix(board, (48, 20, 8), (1 - ring) * (0.55 + noise(12, 4)))
    board = mix(board, (165, 98, 48), smooth(0.05, 0.4, noise(26, 3)) * 0.45)
    c[inside] = board[inside]
# baareek reshe aur chhed
c += (noise(520, 14) * 26 + noise(1100, 60) * 18)[..., None]
c = mix(c, (38, 16, 7), smooth(0.2, 0.36, noise(700, 90)) * 0.5)
# gaanth
for kx, ky, s in [(-0.42, 0.34, 0.05), (0.33, -0.46, 0.036), (0.72, 0.2, 0.028)]:
    d = np.hypot((x - kx) * 1.6, y - ky) + noise(30, 30) * 0.02
    c = mix(c, (52, 22, 9), np.abs(np.sin(d / s * 5)) * np.exp(-(d / (s * 2.4)) ** 2) * 0.7)
    c = mix(c, (30, 12, 5), 1 - smooth(s * 0.35, s * 0.8, d))
# takhton ke jod: gehri lakeer, paas mein halki chamak
for e in edges[1:-1]:
    d = x - e + noise(4, 20) * 0.003
    c = mix(c, (24, 10, 4), np.exp(-(d / 0.0028) ** 2) * 0.9)
    c = mix(c, (190, 120, 66), np.exp(-((d - 0.006) / 0.0025) ** 2) * 0.35)
# kinare ki gehrai, peetal ki patti aur gol chamakta bevel
c *= (1 - smooth(0.55, 1.0, r) * 0.28)[..., None]
band = np.exp(-((r - 0.905) / 0.0065) ** 6)
brass = np.array([196, 150, 78], np.float32) + (noise(300, 300) * 40 - x * 26 - y * 34)[..., None]
c = c * (1 - band[..., None]) + brass * band[..., None]
for ring in (0.894, 0.916):
    c = mix(c, (30, 12, 5), np.exp(-((r - ring) / 0.0028) ** 2) * 0.85)
c = mix(c, (52, 22, 9), smooth(0.955, 0.975, r) * 0.65)
c = mix(c, (214, 148, 86), np.exp(-((r - 0.987) / 0.006) ** 2) * (0.35 + 0.45 * smooth(-0.6, 1, -y)))
alpha = (1 - smooth(0.997, 1.0, r)) * 255
Image.fromarray(np.dstack([np.clip(c, 0, 255), alpha]).astype(np.uint8), "RGBA").save(OUT / "wood.webp", quality=86, method=6)

# kinara: upar roshni, neeche andhera, lete hue reshe
W, H = 2048, 96
v = np.linspace(0, 1, H)[:, None]
side = np.array([92, 44, 20], np.float32) + (noise(12, 16, W, H) * 60 + noise(90, 40, W, H) * 30)[..., None]
side *= (1.15 - 0.8 * v)[..., None]
side = mix(side, (220, 160, 96), np.exp(-((v - 0.06) / 0.05) ** 2) * np.ones((1, W)) * 0.7)
Image.fromarray(np.clip(side, 0, 255).astype(np.uint8)).save(OUT / "wood-edge.webp", quality=86, method=6)