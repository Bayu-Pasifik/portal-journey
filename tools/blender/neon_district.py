"""Neon District: jalan sempit low-poly. Jalankan di Blender (via MCP execute_blender_code).

Konvensi: 1 unit = 1 m. Jalan memanjang di sumbu +Y Blender (= -Z di glTF/three),
y = -32 (dekat kamera, awal) sampai y = +24 (ujung). Portal berada di y = +16 (z = -16 di three).
Tiap material digabung ke SATU objek (draw call rendah). AO di-bake ke vertex color.
"""
import bpy, bmesh, math, random
from mathutils import Vector

ROOT = "D:/Coding/Web/portal-journey/"
TEX = ROOT + "blender/tex/"
SCENE = "NeonDistrict"
Y0, Y1 = -32.0, 24.0
STREET_HALF = 6.0  # muka bangunan di x = ±6

# ---------- scene bersih (tidak menyentuh scene milik pengguna) ----------
old = bpy.data.scenes.get(SCENE)
if old:
    for o in list(old.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.scenes.remove(old)
for m in list(bpy.data.meshes):
    if m.name.startswith("ND_"):
        bpy.data.meshes.remove(m)
for m in list(bpy.data.materials):
    if m.name.startswith("ND_"):
        bpy.data.materials.remove(m)
sc = bpy.data.scenes.new(SCENE)
bpy.context.window.scene = sc
col = bpy.data.collections.new("NeonDistrict")
sc.collection.children.link(col)

# ---------- material ----------
def load_img(path, srgb=True):
    img = bpy.data.images.load(path, check_existing=True)
    img.colorspace_settings.name = "sRGB" if srgb else "Non-Color"
    return img

def mat_textured(name, key):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    a = nt.nodes.new("ShaderNodeTexImage"); a.image = load_img(f"{TEX}{key}_albedo.webp")
    r = nt.nodes.new("ShaderNodeTexImage"); r.image = load_img(f"{TEX}{key}_rough.webp", False)
    n = nt.nodes.new("ShaderNodeTexImage"); n.image = load_img(f"{TEX}{key}_normal.webp", False)
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(a.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(r.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(n.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    return m

def mat_flat(name, rgb, rough=0.8):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    return m

def mat_emit(name, rgb, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (0.02, 0.02, 0.03, 1)
    b.inputs["Emission Color"].default_value = (*rgb, 1)
    b.inputs["Emission Strength"].default_value = strength
    return m

MATS = {
    "asphalt": mat_textured("ND_asphalt", "neon-asphalt"),
    "wall": mat_textured("ND_wall", "neon-wall"),
    "metal": mat_textured("ND_metal", "neon-metal"),
    "roof": mat_flat("ND_roof", (0.05, 0.035, 0.08)),
    "curb": mat_flat("ND_curb", (0.09, 0.07, 0.13)),
    "magenta": mat_emit("ND_neon_magenta", (1.0, 0.18, 0.58), 5.0),
    "cyan": mat_emit("ND_neon_cyan", (0.22, 0.9, 1.0), 5.0),
    "lamp": mat_emit("ND_lamp", (1.0, 0.85, 0.5), 3.0),
}
EMISSIVE = {"magenta", "cyan", "lamp"}
BM = {k: bmesh.new() for k in MATS}  # satu bmesh per material
UVSCALE = {"asphalt": 1 / 6.0, "wall": 1 / 12.0, "metal": 1 / 3.0, "roof": 1.0, "curb": 1.0, "magenta": 1.0, "cyan": 1.0, "lamp": 1.0}

def add_box(mat, dims, loc, vcuts=0):
    """Box dengan UV planar berskala meter. vcuts = irisan horizontal (untuk gradasi AO)."""
    bm = BM[mat]
    tmp = bmesh.new()
    bmesh.ops.create_cube(tmp, size=1.0)
    for v in tmp.verts:
        v.co.x *= dims[0]; v.co.y *= dims[1]; v.co.z *= dims[2]
    if vcuts:
        vert_edges = [e for e in tmp.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > 1e-4]
        bmesh.ops.subdivide_edges(tmp, edges=vert_edges, cuts=vcuts, use_grid_fill=True)
    for v in tmp.verts:
        v.co += Vector(loc)
    uvl = tmp.loops.layers.uv.verify()
    s = UVSCALE[mat]
    for f in tmp.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            c = l.vert.co
            u, v = ((c.y, c.z), (c.x, c.z), (c.x, c.y))[ax]
            l[uvl].uv = (u * s, v * s)
    me = bpy.data.meshes.new("tmp")
    tmp.to_mesh(me); tmp.free()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)

def add_cyl(mat, radius, height, loc, seg=8):
    bm = BM[mat]
    r = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=radius, radius2=radius, depth=height)
    bmesh.ops.translate(bm, verts=r["verts"], vec=loc)

def add_ground():
    bm = BM["asphalt"]
    r = bmesh.ops.create_grid(bm, x_segments=32, y_segments=56, size=1.0)
    verts = r["verts"]
    # create_grid menghasilkan ukuran bawaan; dinormalisasi manual ke lebar 32 m x panjang 56 m
    xs = [v.co.x for v in verts]; ys = [v.co.y for v in verts]
    wx = max(xs) - min(xs); wy = max(ys) - min(ys)
    for v in verts:
        v.co.x = v.co.x / wx * 32.0
        v.co.y = v.co.y / wy * (Y1 - Y0) + (Y0 + Y1) / 2
    uvl = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for l in f.loops:
            l[uvl].uv = (l.vert.co.x * UVSCALE["asphalt"], l.vert.co.y * UVSCALE["asphalt"])

rng = random.Random(42)
add_ground()

# ---------- bangunan di kedua sisi ----------
for side in (-1, 1):
    y = Y0
    i = 0
    while y < Y1:
        length = rng.uniform(7, 11)
        depth = rng.uniform(6, 10)
        height = rng.uniform(9, 24)
        cy = y + length / 2
        cx = side * (STREET_HALF + depth / 2)
        add_box("wall", (depth, length, height), (cx, cy, height / 2), vcuts=max(2, int(height / 2.5)))
        add_box("roof", (depth + 0.4, length + 0.4, 0.4), (cx, cy, height + 0.2))
        if rng.random() < 0.6:  # tangki / unit AC di atap
            add_cyl("roof", 0.9, 1.8, (cx + rng.uniform(-1, 1), cy + rng.uniform(-2, 2), height + 1.3), 8)
        if rng.random() < 0.5:  # antena
            add_cyl("roof", 0.06, 4.0, (cx, cy, height + 2.4), 5)
        face_x = side * STREET_HALF
        # toko lantai dasar: rolling shutter
        add_box("metal", (0.2, length * 0.55, 3.2), (face_x - side * 0.1 + side * 0.1, cy, 1.6))
        # kanopi + garis neon di tepinya
        col_name = "magenta" if (i + (side > 0)) % 2 == 0 else "cyan"
        add_box("curb", (1.0, length * 0.7, 0.18), (face_x - side * 0.5, cy, 3.5))
        add_box(col_name, (0.1, length * 0.7, 0.12), (face_x - side * 1.0, cy, 3.5))
        # papan neon vertikal
        sh = rng.uniform(3.0, 6.5)
        sz = rng.uniform(5.0, 9.0)
        scol = "cyan" if col_name == "magenta" else "magenta"
        add_box(scol, (0.35, 1.1, sh), (face_x - side * 0.45, y + rng.uniform(1.5, length - 1.5), sz + sh / 2))
        y += length + rng.uniform(0.6, 1.2)
        i += 1

# ---------- trotoar & tiang lampu ----------
for side in (-1, 1):
    add_box("curb", (1.6, Y1 - Y0, 0.18), (side * 5.2, (Y0 + Y1) / 2, 0.09))
    yy = Y0 + 4
    k = 0
    while yy < Y1 - 4:
        px = side * 4.7
        add_cyl("curb", 0.09, 6.0, (px, yy, 3.0), 6)
        add_box("curb", (1.4, 0.12, 0.12), (px - side * 0.7, yy, 6.0))
        add_box("lamp", (0.5, 0.3, 0.12), (px - side * 1.35, yy, 5.9))
        yy += 12.0
        k += 1

# marka jalan putus-putus
yy = Y0 + 1
while yy < Y1 - 1:
    add_box("lamp", (0.18, 2.0, 0.02), (0.0, yy, 0.02))
    yy += 4.0

# ---------- bentuk objek dari bmesh ----------
objs = {}
for key, bm in BM.items():
    if not bm.verts:
        bm.free(); continue
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(f"ND_{key}")
    bm.to_mesh(me); bm.free()
    me.materials.append(MATS[key])
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new(f"ND_{key}", me)
    col.objects.link(ob)
    objs[key] = ob

print({k: (len(o.data.vertices), len(o.data.polygons)) for k, o in objs.items()})
print("tris:", sum(len(p.vertices) - 2 for o in objs.values() for p in o.data.polygons))
