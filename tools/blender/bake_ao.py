"""Bake ambient occlusion ke vertex color 'AO' untuk scene NeonDistrict."""
import bpy

sc = bpy.data.scenes["NeonDistrict"]
bpy.context.window.scene = sc
vl = bpy.context.view_layer
EMISSIVE = {"ND_magenta", "ND_cyan", "ND_lamp"}

try:
    sc.render.engine = "CYCLES"
except TypeError as e:
    raise RuntimeError(f"Cycles tidak tersedia: {e}")
sc.cycles.samples = 48
sc.cycles.device = "CPU"
try:
    sc.render.bake.target = "VERTEX_COLORS"
except TypeError as e:
    print("target enum error:", e)
print("bake targets:", [i.identifier for i in bpy.types.BakeSettings.bl_rna.properties["target"].enum_items])

# AO dari sekeliling, jarak pendek agar tidak menggelapkan semuanya
sc.world = sc.world or bpy.data.worlds.new("ND_world")
sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.0
sc.world.light_settings.distance = 6.0  # jarak AO (m)

for ob in sc.objects:
    me = ob.data
    ca = me.color_attributes.get("AO") or me.color_attributes.new("AO", "BYTE_COLOR", "CORNER")
    me.color_attributes.active_color = ca
    if ob.name in EMISSIVE:
        for d in ca.data:
            d.color = (1, 1, 1, 1)
        continue
    for o in sc.objects:
        o.select_set(False)
    ob.select_set(True)
    vl.objects.active = ob
    bpy.ops.object.bake(type="AO")
    print("baked", ob.name)

# ringkas: nilai AO min/rata-rata per objek
for ob in sc.objects:
    vals = [d.color[0] for d in ob.data.color_attributes["AO"].data]
    print(ob.name, round(min(vals), 3), round(sum(vals) / len(vals), 3))
