"""Void Hub: lantai lingkaran gelap bergaris cyan, monolit, serpihan melayang. Portal di y = +16."""
exec(open("D:/Coding/Web/portal-journey/tools/blender/common.py", encoding="utf-8").read())
import random, math
rng = random.Random(7)
w = World("VoidHub")
w.flat("floor", (0.035, 0.025, 0.08), 0.9)
w.flat("stone", (0.07, 0.05, 0.14), 0.7)
w.emit("cyan", (0.22, 0.9, 1.0), 5.0)
w.emit("violet", (0.6, 0.3, 1.0), 4.0)

w.disc("floor", 30, 0.0, seg=72, rings=10)
for r in (3.0, 7.0, 12.0, 18.0, 25.0):
    w.ring("cyan", r, r + 0.14, 0.02, seg=120)
for k in range(6):
    w.box("cyan", (0.08, 56.0, 0.02), (0, 0, 0.025), rotz=k * math.pi / 6)

# panggung portal
w.cone("stone", 5.8, 5.4, 0.3, (0, 16, 0.15), seg=48)
w.ring("cyan", 4.3, 4.5, 0.32, seg=96, center=(0, 16))

# monolit (hindari koridor kamera: |x| < 6 untuk -12 < y < 18)
placed = 0
while placed < 10:
    a = rng.uniform(0, 2 * math.pi)
    r = rng.uniform(11, 25)
    x, y = r * math.cos(a), r * math.sin(a)
    if abs(x) < 7 and -14 < y < 20:
        continue
    h = rng.uniform(6, 16)
    rz = rng.uniform(0, math.pi)
    w.cone("stone", 1.7, 0.9, h, (x, y, h / 2), seg=4, rotz=rz)
    w.cone("cyan", 0.9, 0.0, 1.1, (x, y, h + 0.55), seg=4, rotz=rz)
    w.ring("cyan", 1.9, 2.05, 0.03, seg=4, center=(x, y))
    placed += 1

# serpihan melayang
for i in range(16):
    a = rng.uniform(0, 2 * math.pi)
    r = rng.uniform(8, 27)
    x, y = r * math.cos(a), r * math.sin(a)
    if abs(x) < 5 and -14 < y < 20:
        continue
    z = rng.uniform(3, 13)
    s = rng.uniform(0.4, 0.9)
    m = "cyan" if rng.random() < 0.6 else "violet"
    rz = rng.uniform(0, math.pi)
    w.cone(m, s * 0.6, 0.0, s * 1.2, (x, y, z + s * 0.6), seg=4, rotz=rz)
    w.cone(m, s * 0.6, 0.0, s * 1.2, (x, y, z - s * 0.6), seg=4, rotz=rz, tilt=(math.pi, 0))

w.finish()
w.export("void-hub", vertex_color=False)
