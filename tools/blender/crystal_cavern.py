"""Crystal Cavern: terowongan gua berfaset dengan kristal emisif. Portal di y = +16."""
exec(open("D:/Coding/Web/portal-journey/tools/blender/common.py", encoding="utf-8").read())
import random, math
rng = random.Random(21)
w = World("CrystalCavern")
w.tex("rock", "crystal-rock", 6.0)
w.flat("dark", (0.03, 0.09, 0.11), 0.9)
w.emit("teal", (0.36, 0.95, 0.84), 1.9)
w.emit("aqua", (0.4, 0.7, 1.0), 1.7)

RX, RZ, CZ = 8.0, 5.5, 4.8
SEG = 28
STEP = 1.5

def wobble(a, y):
    return 1.0 + 0.12 * (math.sin(a * 3 + y * 0.31) * 0.9 + math.sin(a * 5 - y * 0.73) * 0.6 + math.sin(a * 2 + y * 1.3) * 0.4)

def surf(a, y, k=1.0):
    f = wobble(a, y) * k
    return (RX * f * math.cos(a), y, max(0.0, CZ + RZ * f * math.sin(a)))

def tube(t):
    uvl = t.loops.layers.uv.verify()
    ys = [w.y0 + STEP * j for j in range(int((w.y1 - w.y0) / STEP) + 1)]
    rows = []
    for y in ys:
        rows.append([t.verts.new(surf(2 * math.pi * i / SEG, y)) for i in range(SEG)])
    for j in range(len(ys) - 1):
        for i in range(SEG):
            k = (i + 1) % SEG
            f = t.faces.new((rows[j][i], rows[j + 1][i], rows[j + 1][k], rows[j][k]))
    # arahkan normal ke dalam terowongan (menghadap sumbu)
    flip = 0
    for f in t.faces:
        c = f.calc_center_median()
        if f.normal.dot(Vector((-c.x, 0, CZ - c.z))) < 0:
            flip += 1
    if flip > len(t.faces) / 2:
        bmesh.ops.reverse_faces(t, faces=t.faces)
    for f in t.faces:
        for l in f.loops:
            c = l.vert.co
            ang = math.atan2(c.z - CZ, c.x)
            l[uvl].uv = (ang * 6.0 / 6.0, c.y / 6.0)

w.raw("rock", tube, planar=False, recalc=False)

def crystal_cluster(x, y, z, ty, n, mat_pool, scale=1.0):
    for _ in range(n):
        h = rng.uniform(1.4, 4.6) * scale
        r = rng.uniform(0.25, 0.6) * scale
        t0 = ty + rng.uniform(-0.45, 0.45)
        t1 = rng.uniform(-0.45, 0.45)
        # sumbu lokal Z -> arah (sin t0 cos t1, ..., cos t0 cos t1); pusatkan setengah tinggi
        dx, dz = math.sin(t0) * math.cos(t1), math.cos(t0) * math.cos(t1)
        dy = -math.sin(t1)
        ox, oy, oz = x + rng.uniform(-0.5, 0.5), y + rng.uniform(-0.5, 0.5), z
        m = rng.choice(mat_pool)
        w.cone(m, r, 0.0, h, (ox + dx * h / 2, oy + dy * h / 2, oz + dz * h / 2), seg=6, rotz=0.0, tilt=(t1, t0))

# kristal di dinding/lantai: sebar sepanjang terowongan, hindari koridor tengah (|x| < 3.2 di lantai)
for j in range(34):
    y = rng.uniform(w.y0 + 2, w.y1 - 2)
    a = rng.choice([rng.uniform(math.pi * 0.95, math.pi * 1.55), rng.uniform(-math.pi * 0.55, math.pi * 0.05)])
    px, py, pz = surf(a, y, 0.97)
    if abs(px) < 3.4 and pz < 2.5:
        continue
    th = math.atan2(-math.cos(a), -math.sin(a))
    crystal_cluster(px, py, pz, th, rng.randint(2, 4), ["teal", "teal", "aqua"], rng.uniform(0.8, 1.5))

# stalaktit & stalagmit gelap
for j in range(46):
    y = rng.uniform(w.y0 + 1, w.y1 - 1)
    a = rng.uniform(0.25 * math.pi, 0.8 * math.pi)  # langit-langit
    px, py, pz = surf(a, y, 0.98)
    h = rng.uniform(1.0, 3.6)
    w.cone("dark", rng.uniform(0.25, 0.6), 0.0, h, (px, py, pz - h / 2 + 0.2), seg=5, tilt=(math.pi, 0))
for j in range(20):
    y = rng.uniform(w.y0 + 1, w.y1 - 1)
    x = rng.choice([-1, 1]) * rng.uniform(3.6, 6.8)
    h = rng.uniform(0.8, 2.6)
    w.cone("dark", rng.uniform(0.3, 0.7), 0.0, h, (x, y, h / 2), seg=5)

w.finish()
w.bake_ao(distance=5.0)
w.export("crystal-cavern", vertex_color=True)
