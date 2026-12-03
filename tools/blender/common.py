"""Pustaka bersama skrip dunia Blender. Pakai: exec(open('.../common.py').read()) lalu buat World(...).

Konvensi: 1 unit = 1 m. Dunia memanjang di +Y Blender (= -Z three). Satu bmesh per material
digabung jadi satu objek, sehingga draw call = jumlah material.
"""
import bpy, bmesh, math, os
from mathutils import Vector

ROOT = "D:/Coding/Web/portal-journey/"
TEX = ROOT + "blender/tex/"


class World:
    def __init__(self, name, y0=-32.0, y1=24.0):
        self.name, self.y0, self.y1 = name, y0, y1
        old = bpy.data.scenes.get(name)
        if old:
            for o in list(old.objects):
                bpy.data.objects.remove(o, do_unlink=True)
            bpy.data.scenes.remove(old)
        pre = self.pre = name[:2].upper() + "_"
        for m in list(bpy.data.meshes):
            if m.name.startswith(pre):
                bpy.data.meshes.remove(m)
        for m in list(bpy.data.materials):
            if m.name.startswith(pre):
                bpy.data.materials.remove(m)
        self.scene = bpy.data.scenes.new(name)
        bpy.context.window.scene = self.scene
        self.col = bpy.data.collections.new(name)
        self.scene.collection.children.link(self.col)
        self.mats, self.bm, self.uvs, self.emissive, self.objs = {}, {}, {}, set(), {}

    # ---------- material ----------
    def _new(self, key, uv):
        m = bpy.data.materials.new(self.pre + key)
        m.use_nodes = True
        self.mats[key], self.bm[key], self.uvs[key] = m, bmesh.new(), uv
        return m, next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")

    def tex(self, key, texkey, uv_m):
        """Material bertekstur (albedo + roughness + normal). uv_m = ukuran satu tile dalam meter."""
        m, b = self._new(key, 1.0 / uv_m)
        nt = m.node_tree
        def img(suffix, srgb):
            n = nt.nodes.new("ShaderNodeTexImage")
            n.image = bpy.data.images.load(f"{TEX}{texkey}_{suffix}.webp", check_existing=True)
            n.image.colorspace_settings.name = "sRGB" if srgb else "Non-Color"
            return n
        a, r, n = img("albedo", True), img("rough", False), img("normal", False)
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nt.links.new(a.outputs["Color"], b.inputs["Base Color"])
        nt.links.new(r.outputs["Color"], b.inputs["Roughness"])
        nt.links.new(n.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])

    def flat(self, key, rgb, rough=0.8):
        m, b = self._new(key, 1.0)
        b.inputs["Base Color"].default_value = (*rgb, 1)
        b.inputs["Roughness"].default_value = rough

    def emit(self, key, rgb, strength=5.0):
        m, b = self._new(key, 1.0)
        b.inputs["Base Color"].default_value = (0.02, 0.02, 0.03, 1)
        b.inputs["Emission Color"].default_value = (*rgb, 1)
        b.inputs["Emission Strength"].default_value = strength
        self.emissive.add(self.pre + key)

    # ---------- geometri ----------
    def _commit(self, mat, tmp, loc, rotz=0.0, planar=True, recalc=True):
        for v in tmp.verts:
            if rotz:
                c, s = math.cos(rotz), math.sin(rotz)
                v.co.x, v.co.y = v.co.x * c - v.co.y * s, v.co.x * s + v.co.y * c
            v.co += Vector(loc)
        if recalc:
            bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
        if planar:
            uvl = tmp.loops.layers.uv.verify()
            s = self.uvs[mat]
            for f in tmp.faces:
                n = f.normal
                ax = max(range(3), key=lambda i: abs(n[i]))
                for l in f.loops:
                    c = l.vert.co
                    u, v = ((c.y, c.z), (c.x, c.z), (c.x, c.y))[ax]
                    l[uvl].uv = (u * s, v * s)
        me = bpy.data.meshes.new("tmp")
        tmp.to_mesh(me); tmp.free()
        self.bm[mat].from_mesh(me)
        bpy.data.meshes.remove(me)

    def box(self, mat, dims, loc, rotz=0.0, vcuts=0):
        t = bmesh.new()
        bmesh.ops.create_cube(t, size=1.0)
        for v in t.verts:
            v.co.x *= dims[0]; v.co.y *= dims[1]; v.co.z *= dims[2]
        if vcuts:
            ed = [e for e in t.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > 1e-4]
            bmesh.ops.subdivide_edges(t, edges=ed, cuts=vcuts, use_grid_fill=True)
        self._commit(mat, t, loc, rotz)

    def cone(self, mat, r_bottom, r_top, h, loc, seg=6, rotz=0.0, tilt=(0.0, 0.0)):
        """Kerucut/silinder; titik pusat di tengah tinggi. tilt = (rot_x, rot_y) radian."""
        t = bmesh.new()
        bmesh.ops.create_cone(t, cap_ends=True, segments=seg, radius1=r_bottom, radius2=r_top, depth=h)
        if tilt != (0.0, 0.0):
            bmesh.ops.rotate(t, verts=t.verts, cent=(0, 0, 0), matrix=(
                __import__("mathutils").Euler((tilt[0], tilt[1], 0)).to_matrix()))
        self._commit(mat, t, loc, rotz)

    def ring(self, mat, r_in, r_out, z, seg=72, center=(0.0, 0.0)):
        t = bmesh.new()
        vi = [t.verts.new((r_in * math.cos(a), r_in * math.sin(a), 0)) for a in [2 * math.pi * i / seg for i in range(seg)]]
        vo = [t.verts.new((r_out * math.cos(a), r_out * math.sin(a), 0)) for a in [2 * math.pi * i / seg for i in range(seg)]]
        for i in range(seg):
            j = (i + 1) % seg
            t.faces.new((vi[i], vo[i], vo[j], vi[j]))
        self._commit(mat, t, (center[0], center[1], z))

    def disc(self, mat, r, z, seg=48, center=(0.0, 0.0), rings=1):
        """Cakram datar bertingkat radial (rings) agar punya vertex untuk AO."""
        t = bmesh.new()
        prev = None
        for k in range(1, rings + 1):
            rr = r * k / rings
            cur = [t.verts.new((rr * math.cos(a), rr * math.sin(a), 0)) for a in [2 * math.pi * i / seg for i in range(seg)]]
            if prev is None:
                c = t.verts.new((0, 0, 0))
                for i in range(seg):
                    t.faces.new((c, cur[i], cur[(i + 1) % seg]))
            else:
                for i in range(seg):
                    j = (i + 1) % seg
                    t.faces.new((prev[i], cur[i], cur[j], prev[j]))
            prev = cur
        self._commit(mat, t, (center[0], center[1], z))

    def grid(self, mat, width, y0, y1, cx=0.0, z=0.0, step=1.0):
        t = bmesh.new()
        nx, ny = max(1, int(width / step)), max(1, int((y1 - y0) / step))
        vs = [[t.verts.new((-width / 2 + width * i / nx, y0 + (y1 - y0) * j / ny, 0)) for i in range(nx + 1)] for j in range(ny + 1)]
        for j in range(ny):
            for i in range(nx):
                t.faces.new((vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]))
        self._commit(mat, t, (cx, 0, z))

    def raw(self, mat, build, loc=(0, 0, 0), planar=True, recalc=True):
        """build(bmesh) membuat geometri sendiri. planar=False: UV diatur oleh build."""
        t = bmesh.new()
        build(t)
        self._commit(mat, t, loc, planar=planar, recalc=recalc)

    # ---------- selesai ----------
    def finish(self):
        for key, bm in self.bm.items():
            if not bm.verts:
                bm.free(); continue
            me = bpy.data.meshes.new(self.pre + key)
            bm.to_mesh(me); bm.free()
            me.materials.append(self.mats[key])
            for p in me.polygons:
                p.use_smooth = False
            ob = bpy.data.objects.new(self.pre + key, me)
            self.col.objects.link(ob)
            self.objs[key] = ob
        tris = sum(len(p.vertices) - 2 for o in self.objs.values() for p in o.data.polygons)
        print(self.name, {k: len(o.data.polygons) for k, o in self.objs.items()}, "tris", tris)

    def bake_ao(self, distance=6.0, samples=48):
        sc = self.scene
        bpy.context.window.scene = sc
        sc.render.engine = "CYCLES"
        sc.cycles.samples, sc.cycles.device = samples, "CPU"
        sc.render.bake.target = "VERTEX_COLORS"
        sc.world = sc.world or bpy.data.worlds.new(self.pre + "world")
        sc.world.use_nodes = True
        sc.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.0
        sc.world.light_settings.distance = distance
        vl = bpy.context.view_layer
        for ob in sc.objects:
            ca = ob.data.color_attributes.get("AO") or ob.data.color_attributes.new("AO", "BYTE_COLOR", "CORNER")
            ob.data.color_attributes.active_color = ca
            if ob.name in self.emissive:
                for d in ca.data:
                    d.color = (1, 1, 1, 1)
                continue
            for o in sc.objects:
                o.select_set(False)
            ob.select_set(True)
            vl.objects.active = ob
            bpy.ops.object.bake(type="AO")
        print("AO baked")

    def export(self, name, vertex_color=True):
        sc = self.scene
        bpy.context.window.scene = sc
        os.makedirs(ROOT + "blender/export", exist_ok=True)
        out = f"{ROOT}blender/export/{name}.raw.glb"
        bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", use_selection=False, export_apply=True,
                                  export_yup=True, export_vertex_color="ACTIVE" if vertex_color else "NONE",
                                  export_active_vertex_color_when_no_material=False,
                                  export_image_format="AUTO", export_cameras=False, export_lights=False)
        bpy.ops.wm.save_as_mainfile(filepath=f"{ROOT}blender/{name}.blend", copy=True)
        print("exported", out, os.path.getsize(out))
