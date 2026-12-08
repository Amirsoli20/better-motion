#!/usr/bin/env python3
# Build a 3D LUT (.cube) that moves a source frame's colour toward a reference image's look.
# CIELAB: lightness = smoothed quantile curve, colour (a, b) = mean/std transfer (no banding).
#   python3 match_lut.py source_frame.jpg reference.jpg out.cube [strength 0..1]
#   ffmpeg -i in.mp4 -vf lut3d=out.cube,eq=contrast=1.08:saturation=1.25 graded.mp4
# Needs: numpy, Pillow.
import numpy as np, sys
from PIL import Image
def srgb2lin(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def lin2srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
M = np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]); Mi = np.linalg.inv(M); WP = np.array([.95047, 1., 1.08883])
def f(t): return np.where(t > (6/29)**3, np.cbrt(t), t / (3 * (6/29)**2) + 4/29)
def fi(t): return np.where(t > 6/29, t**3, 3 * (6/29)**2 * (t - 4/29))
def rgb2lab(rgb):
    xyz = srgb2lin(rgb) @ M.T / WP; fx, fy, fz = f(xyz[..., 0]), f(xyz[..., 1]), f(xyz[..., 2])
    return np.stack([116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)], -1)
def lab2rgb(lab):
    fy = (lab[..., 0] + 16) / 116; fx = fy + lab[..., 1] / 500; fz = fy - lab[..., 2] / 200
    xyz = np.stack([fi(fx), fi(fy), fi(fz)], -1) * WP; return lin2srgb(xyz @ Mi.T)
src = np.asarray(Image.open(sys.argv[1]).convert("RGB").resize((540, 960)), dtype=np.float64) / 255
ref = np.asarray(Image.open(sys.argv[2]).convert("RGB"), dtype=np.float64) / 255
S, R = rgb2lab(src).reshape(-1, 3), rgb2lab(ref).reshape(-1, 3)
# smooth mapping: lightness = smoothed quantile curve; colour (a, b) = mean/std transfer (no banding)
qs = np.linspace(0.005, 0.995, 21); xs, ys = np.quantile(S[:, 0], qs), np.quantile(R[:, 0], qs)
co = np.polyfit(xs, ys, 3)
mu_s, sd_s, mu_r, sd_r = S.mean(0), S.std(0), R.mean(0), R.std(0)
def apply(lab):
    out = lab.copy(); out[..., 0] = np.clip(np.polyval(co, lab[..., 0]), 0, 100)
    for c in (1, 2): out[..., c] = (lab[..., c] - mu_s[c]) * (sd_r[c] / sd_s[c]) + mu_r[c]
    return out
N = 33; g = np.linspace(0, 1, N); B, G, Rr = np.meshgrid(g, g, g, indexing="ij"); grid = np.stack([Rr, G, B], -1).reshape(-1, 3)
outlab = apply(rgb2lab(grid)); strength = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
mixed = rgb2lab(grid) * (1 - strength) + outlab * strength
out = np.clip(lab2rgb(mixed), 0, 1)
with open(sys.argv[3], "w") as fh:
    fh.write(f"LUT_3D_SIZE {N}\n")
    for r in out: fh.write(f"{r[0]:.6f} {r[1]:.6f} {r[2]:.6f}\n")
print("lut written", sys.argv[3])
