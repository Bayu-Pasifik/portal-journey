"""Final Gate: plaza marmer emas dengan barisan pilar dan gerbang bercahaya di y = +16 (tanpa portal lanjutan)."""
exec(open("D:/Coding/Web/portal-journey/tools/blender/common.py", encoding="utf-8").read())
import random, math
rng = random.Random(5)
w = World("FinalGate")
w.tex("marble", "final-marble", 6.0)
w.flat("stone", (0.42, 0.34, 0.24), 0.8)
w.emit("gold", (1.0, 0.78, 0.36), 1.7)
w.emit("light", (1.0, 0.86, 0.55), 2.3)

w.grid("marble", 26.0, w.y0, w.y1, step=1.0)

# jalur emas di lantai
for x in (-3.2, 3.2):
    w.box("gold", (0.12, w.y1 - w.y0, 0.02), (x, (w.y0 + w.y1) / 2, 0.03))
for r in (5.0, 9.0):
    w.ring("gold", r, r + 0.12, 0.03, seg=96, center=(0, 14))

# barisan pilar
y = w.y0 + 4
while y < 14:
    for s in (-1, 1):
        x = s * 8.0
        w.box("stone", (1.6, 1.6, 10.0), (x, y, 5.0))
        w.box("gold", (1.9, 1.9, 0.25), (x, y, 10.1))
        w.box("gold", (1.9, 1.9, 0.25), (x, y, 0.13))
        w.box("stone", (2.4, 2.4, 0.5), (x, y, 10.4))
    y += 7.0

# dais + gerbang
w.cone("stone", 7.0, 6.6, 0.45, (0, 14.5, 0.22), seg=48)
for s in (-1, 1):
    w.box("stone", (2.2, 2.2, 17.0), (s * 6.2, 16.5, 8.5))
    w.box("gold", (2.6, 2.6, 0.3), (s * 6.2, 16.5, 17.15))
    w.box("gold", (2.6, 2.6, 0.3), (s * 6.2, 16.5, 0.45))
w.box("stone", (15.0, 2.4, 2.0), (0, 16.5, 18.0))
w.box("gold", (15.4, 2.7, 0.2), (0, 16.5, 19.1))
w.box("light", (10.0, 0.3, 15.0), (0, 17.2, 8.0))   # pintu bercahaya

# serpihan emas melayang
for i in range(18):
    a = rng.uniform(0, 2 * math.pi)
    r = rng.uniform(8, 20)
    x, yy = r * math.cos(a), 6 + r * math.sin(a) * 1.2
    if abs(x) < 4.5 and -10 < yy < 16:
        continue
    z = rng.uniform(3, 12)
    s = rng.uniform(0.3, 0.7)
    rz = rng.uniform(0, math.pi)
    w.cone("gold", s * 0.6, 0.0, s * 1.3, (x, yy, z + s * 0.65), seg=4, rotz=rz)
    w.cone("gold", s * 0.6, 0.0, s * 1.3, (x, yy, z - s * 0.65), seg=4, rotz=rz, tilt=(math.pi, 0))

w.finish()
w.bake_ao(distance=5.0)
w.export("final-gate", vertex_color=True)
