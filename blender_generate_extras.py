import bpy
import bmesh
import math
import os
import traceback

OUT_DIR = r"C:\Users\om prakash\.gemini\antigravity\scratch\kathmandu-chaos\assets"
os.makedirs(OUT_DIR, exist_ok=True)
LOG_PATH = os.path.join(OUT_DIR, "blender_extras.log")


def log(msg):
    with open(LOG_PATH, "a", encoding="utf-8") as f:
        f.write(msg + "\n")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.3, metallic=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*color, 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if emission is not None and emission_strength > 0:
            if "Emission Color" in bsdf.inputs:
                bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.03):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.data.materials.append(mat)
    return obj


def add_extruded_profile(name, profile_yz, width_x, mat, bevel=0.06):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj

    bm = bmesh.new()
    hw = width_x / 2.0
    lv = [bm.verts.new((-hw, y, z)) for (y, z) in profile_yz]
    rv = [bm.verts.new((hw, y, z)) for (y, z) in profile_yz]
    bm.faces.new(lv)
    bm.faces.new(list(reversed(rv)))
    n = len(profile_yz)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([lv[i], rv[i], rv[j], lv[j]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    if bevel > 0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.data.materials.append(mat)
    return obj


def add_wheel(name, x, y, z, radius, width, m_tire, m_rim, m_caliper):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=radius, depth=width, location=(x, y, z), rotation=(0, math.pi / 2, 0))
    tire = bpy.context.active_object
    tire.name = name + "_Tire"
    mod = tire.modifiers.new("Bevel", "BEVEL")
    mod.width = radius * 0.14
    mod.segments = 2
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.shade_smooth()
    tire.data.materials.append(m_tire)

    bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=radius * 0.66, depth=width + 0.03, location=(x, y, z), rotation=(0, math.pi / 2, 0))
    rim = bpy.context.active_object
    rim.name = name + "_Rim"
    rim.data.materials.append(m_rim)

    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=radius * 0.24, depth=width + 0.05, location=(x, y, z), rotation=(0, math.pi / 2, 0))
    hub = bpy.context.active_object
    hub.name = name + "_Hub"
    hub.data.materials.append(m_caliper)


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_apply=True)
    log(f"Exported {filename} ({os.path.getsize(path)} bytes)")


# 1. Tesla Model S Plaid (2026 Ultra Red EV Sports Sedan)
def build_tesla_plaid():
    clear_scene()
    m_paint = make_mat("TeslaUltraRed", (0.76, 0.04, 0.09), roughness=0.14, metallic=0.82)
    m_glass = make_mat("PanoramicGlass", (0.03, 0.04, 0.07), roughness=0.05, metallic=0.92)
    m_dark = make_mat("CarbonDiffuser", (0.05, 0.05, 0.06), roughness=0.45, metallic=0.3)
    m_rim = make_mat("AeroTurbine", (0.14, 0.15, 0.18), roughness=0.22, metallic=0.88)
    m_tire = make_mat("SportTire", (0.04, 0.04, 0.05), roughness=0.85)
    m_caliper = make_mat("RedCaliper", (0.95, 0.08, 0.12), roughness=0.25, metallic=0.5)
    m_head = make_mat("MatrixLED", (0.92, 0.98, 1.0), roughness=0.05, emission=(0.92, 0.98, 1.0), emission_strength=4.5)
    m_tail = make_mat("TailBar", (1.0, 0.04, 0.08), roughness=0.08, emission=(1.0, 0.06, 0.1), emission_strength=4.0)

    # Sleek fastback aerodynamic silhouette (+Y = forward)
    plaid_profile = [
        (-2.38, 0.34),
        (2.42, 0.32),   # low front splitter
        (2.48, 0.72),   # sleek nose
        (1.22, 0.96),   # low hood
        (0.32, 1.42),   # swept windshield
        (-0.88, 1.42),  # fastback roof
        (-2.15, 1.02),  # sweeping rear glass
        (-2.44, 0.94),  # ducktail trunk
    ]
    add_extruded_profile("PlaidBody", plaid_profile, 1.98, m_paint, bevel=0.11)

    # Full panoramic glass canopy
    canopy_profile = [
        (1.12, 0.97),
        (0.30, 1.44),
        (-0.86, 1.44),
        (-2.05, 1.04),
    ]
    add_extruded_profile("GlassCanopy", canopy_profile, 1.66, m_glass, bevel=0.04)

    # Carbon front splitter, rear diffuser, and trunk lip spoiler
    add_box("FrontSplitter", (1.98, 0.34, 0.08), (0, 2.38, 0.28), m_dark, bevel=0.02)
    add_box("RearDiffuser", (1.94, 0.36, 0.16), (0, -2.32, 0.34), m_dark, bevel=0.02)
    add_box("CarbonLip", (1.76, 0.22, 0.06), (0, -2.38, 1.02), m_dark, rot=(-0.18, 0, 0), bevel=0.02)

    # Sleek LED Headlights & Full-Width Rear Lightbar
    for sx in (-0.74, 0.74):
        add_box(f"HL_{sx}", (0.48, 0.12, 0.1), (sx, 2.44, 0.68), m_head, bevel=0.02)
        add_box(f"Mirror_{sx}", (0.2, 0.12, 0.1), (sx * 1.42, 0.85, 1.05), m_paint, bevel=0.03)
    add_box("RearLightBar", (1.78, 0.1, 0.11), (0, -2.42, 0.84), m_tail, bevel=0.02)

    # 21-inch Sport Wheels
    add_wheel("FL", -0.98, 1.48, 0.40, 0.40, 0.30, m_tire, m_rim, m_caliper)
    add_wheel("FR", 0.98, 1.48, 0.40, 0.40, 0.30, m_tire, m_rim, m_caliper)
    add_wheel("RL", -0.98, -1.46, 0.40, 0.40, 0.32, m_tire, m_rim, m_caliper)
    add_wheel("RR", 0.98, -1.46, 0.40, 0.40, 0.32, m_tire, m_rim, m_caliper)

    export_glb("tesla_plaid.glb")


# 2. Tesla Cybertruck (Brushed Stainless Steel Armored Off-Road EV)
def build_tesla_cybertruck():
    clear_scene()
    m_steel = make_mat("StainlessSteel", (0.72, 0.75, 0.79), roughness=0.26, metallic=0.92)
    m_glass = make_mat("ArmorGlass", (0.04, 0.05, 0.08), roughness=0.06, metallic=0.88)
    m_trim = make_mat("FenderBlack", (0.06, 0.06, 0.07), roughness=0.65)
    m_tire = make_mat("AllTerrainTire", (0.04, 0.04, 0.05), roughness=0.88)
    m_rim = make_mat("CyberAeroRim", (0.12, 0.13, 0.15), roughness=0.35, metallic=0.7)
    m_head = make_mat("CyberLightBar", (0.94, 0.99, 1.0), roughness=0.05, emission=(0.94, 0.99, 1.0), emission_strength=4.8)
    m_tail = make_mat("CyberTailBar", (1.0, 0.05, 0.08), roughness=0.05, emission=(1.0, 0.06, 0.1), emission_strength=4.2)

    # Iconic sharp angular Cybertruck wedge profile!
    cyber_profile = [
        (-2.65, 0.54),
        (2.68, 0.56),   # high off-road clearance front
        (2.74, 1.12),   # lightbar nose
        (0.45, 1.92),   # iconic apex peak
        (-2.62, 1.44),  # straight tonneau bed slope
        (-2.72, 0.92),  # tailgate
    ]
    add_extruded_profile("CyberBody", cyber_profile, 2.16, m_steel, bevel=0.03)

    # Side Armor Windows
    add_box("SideWin", (2.19, 2.25, 0.48), (0, 0.18, 1.45), m_glass, bevel=0.01)
    # Full-width iconic LED Front Lightbar & Rear Lightbar
    add_box("FrontLightBar", (2.12, 0.1, 0.1), (0, 2.74, 1.12), m_head, bevel=0.01)
    add_box("RearLightBar", (2.12, 0.1, 0.1), (0, -2.66, 1.38), m_tail, bevel=0.01)
    # Heavy matte black bumpers & rocker panels
    add_box("FrontBumper", (2.22, 0.28, 0.34), (0, 2.72, 0.66), m_trim, bevel=0.02)
    add_box("RearBumper", (2.22, 0.26, 0.34), (0, -2.72, 0.66), m_trim, bevel=0.02)

    # Huge 35-inch Off-Road Cyber Wheels
    add_wheel("FL", -1.08, 1.65, 0.52, 0.52, 0.38, m_tire, m_rim, m_steel)
    add_wheel("FR", 1.08, 1.65, 0.52, 0.52, 0.38, m_tire, m_rim, m_steel)
    add_wheel("RL", -1.08, -1.62, 0.52, 0.52, 0.38, m_tire, m_rim, m_steel)
    add_wheel("RR", 1.08, -1.62, 0.52, 0.52, 0.38, m_tire, m_rim, m_steel)

    export_glb("tesla_cybertruck.glb")


# 3. Sculpted Multi-Tiered Nepali Himalayan Pine / Sal Tree
def build_nepali_tree():
    clear_scene()
    m_bark = make_mat("Bark", (0.24, 0.14, 0.08), roughness=0.92)
    m_leaf1 = make_mat("PineDark", (0.08, 0.26, 0.12), roughness=0.84)
    m_leaf2 = make_mat("PineMid", (0.12, 0.34, 0.15), roughness=0.82)

    # Tapered trunk
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.32, depth=3.6, location=(0, 0, 1.8))
    trunk = bpy.context.active_object
    trunk.data.materials.append(m_bark)

    # 4 layered pine bough tiers
    tiers = [
        (3.4, 2.8, 3.2, m_leaf1),
        (5.1, 2.3, 2.9, m_leaf2),
        (6.6, 1.75, 2.6, m_leaf1),
        (7.9, 1.15, 2.2, m_leaf2),
    ]
    for idx, (z, r, h, mat) in enumerate(tiers):
        bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=r, radius2=0.1, depth=h, location=(0, 0, z), rotation=(0, 0, idx * 0.45))
        c = bpy.context.active_object
        c.data.materials.append(mat)

    export_glb("nepali_tree.glb")


if __name__ == "__main__":
    try:
        if os.path.exists(LOG_PATH):
            os.remove(LOG_PATH)
        log("Starting Blender Extras Generation...")
        build_tesla_plaid()
        build_tesla_cybertruck()
        build_nepali_tree()
        log("ALL_EXTRAS_OK")
    except Exception:
        log("ERROR:\n" + traceback.format_exc())
        raise
