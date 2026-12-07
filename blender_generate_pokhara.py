import bpy
import bmesh
import math
import os
import traceback

OUT_DIR = r"C:\Users\om prakash\.gemini\antigravity\scratch\kathmandu-chaos\assets"
os.makedirs(OUT_DIR, exist_ok=True)
LOG_PATH = os.path.join(OUT_DIR, "blender_pokhara.log")


def log(msg):
    with open(LOG_PATH, "a", encoding="utf-8") as f:
        f.write(msg + "\n")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.45, metallic=0.0, emission=None, emission_strength=0.0):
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


def add_box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.04, smooth=False):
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
    if smooth:
        bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def add_cyl(name, r, d, loc, mat, rot=(0, 0, 0), verts=20):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def add_sphere(name, r, loc, scale, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=r, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_apply=True)
    log(f"Exported {filename} ({os.path.getsize(path)} bytes)")


# 1. Iconic Pumdikot Lord Shiva Statue (Pokhara — Towering Bronze Mahadev + Trishul + Lotus Pedestal)
def build_pumdikot_shiva():
    clear_scene()
    m_stone = make_mat("PumdikotStone", (0.76, 0.72, 0.66), roughness=0.85)
    m_marble = make_mat("WhiteMarble", (0.94, 0.93, 0.90), roughness=0.45)
    m_bronze = make_mat("ShivaBronze", (0.28, 0.22, 0.16), roughness=0.32, metallic=0.82)
    m_gold = make_mat("SacredGold", (0.96, 0.76, 0.16), roughness=0.22, metallic=0.95, emission=(0.7, 0.5, 0.08), emission_strength=0.45)
    m_moon = make_mat("CrescentSilver", (0.95, 0.97, 1.0), roughness=0.1, metallic=0.9, emission=(0.85, 0.92, 1.0), emission_strength=2.0)
    m_saffron = make_mat("SaffronDrapery", (0.85, 0.42, 0.06), roughness=0.7)

    # Grand Circular Stepped Pumdikot Viewpoint Base
    add_cyl("Base1", 11.5, 1.6, (0, 0, 0.8), m_stone, verts=32)
    add_cyl("Base2", 9.6, 1.6, (0, 0, 2.4), m_marble, verts=32)
    add_cyl("Base3", 7.8, 1.8, (0, 0, 4.1), m_stone, verts=32)

    # Sacred Lotus Pedestal (16 radial lotus petals!)
    add_cyl("LotusCore", 5.8, 1.4, (0, 0, 5.7), m_gold, verts=24)
    for i in range(16):
        ang = (i / 16.0) * math.pi * 2
        px = math.cos(ang) * 5.6
        py = math.sin(ang) * 5.6
        add_sphere(f"Petal_{i}", 1.35, (px, py, 5.7), (1.1, 0.55, 0.8), m_gold, rot=(0, 0.35, ang))

    # Seated Meditating Lord Shiva (Padmasana Lotus Posture)
    # Crossed Legs Base
    add_sphere("LegsBase", 4.6, (0, 0.4, 7.6), (1.15, 0.82, 0.46), m_bronze)
    add_sphere("KneeL", 1.75, (-3.9, 1.2, 7.5), (1.1, 0.9, 0.65), m_bronze)
    add_sphere("KneeR", 1.75, (3.9, 1.2, 7.5), (1.1, 0.9, 0.65), m_bronze)
    # Waist / Tiger-Skin Dhoti Accent
    add_cyl("Waist", 2.35, 2.2, (0, 0.0, 9.6), m_saffron, verts=20)

    # Sculpted Broad Chest & Shoulders
    add_sphere("Torso", 2.8, (0, 0.0, 12.6), (1.28, 0.78, 1.35), m_bronze)
    add_sphere("ShoulderL", 1.35, (-3.2, 0.0, 14.3), (1.0, 0.9, 0.9), m_bronze)
    add_sphere("ShoulderR", 1.35, (3.2, 0.0, 14.3), (1.0, 0.9, 0.9), m_bronze)
    # Sacred Rudraksha / Gold Garland
    bpy.ops.mesh.primitive_torus_add(major_radius=1.75, minor_radius=0.22, location=(0, 0.45, 14.5), rotation=(0.45, 0, 0))
    garland = bpy.context.active_object
    garland.data.materials.append(m_gold)

    # Meditating Arms resting on knees
    for sx in (-1, 1):
        add_cyl(f"UpperArm_{sx}", 0.78, 3.6, (sx * 3.5, 0.4, 12.2), m_bronze, rot=(0.15, sx * 0.18, 0), verts=14)
        add_cyl(f"ForeArm_{sx}", 0.66, 3.2, (sx * 3.4, 1.4, 9.4), m_bronze, rot=(0.85, sx * -0.15, 0), verts=14)
        add_sphere(f"Hand_{sx}", 0.62, (sx * 3.2, 2.5, 8.2), (1, 1, 0.7), m_bronze)

    # Neck, Serene Head, Jata (Topknot) & Glowing Crescent Moon
    add_cyl("Neck", 0.95, 1.4, (0, 0.1, 15.8), m_bronze, verts=16)
    add_sphere("Head", 1.55, (0, 0.2, 17.6), (0.92, 1.02, 1.15), m_bronze)
    # Jata (Coiled Hair Bun)
    add_sphere("JataBase", 1.25, (0, -0.1, 19.3), (1.0, 1.0, 0.85), m_bronze)
    add_sphere("JataTop", 0.85, (0, -0.1, 20.4), (0.95, 0.95, 0.85), m_bronze)
    # Glowing Crescent Moon on Jata
    bpy.ops.mesh.primitive_torus_add(major_radius=0.65, minor_radius=0.14, location=(0.75, 0.65, 19.3), rotation=(math.pi / 2, 0.3, 0))
    moon = bpy.context.active_object
    moon.data.materials.append(m_moon)

    # Towering Sacred Golden Trishul (Trident) standing beside Lord Shiva!
    tx, ty = 6.2, 0.8
    add_cyl("TrishulShaft", 0.24, 21.5, (tx, ty, 14.5), m_gold, verts=14)
    # Center blade
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.55, radius2=0.05, depth=3.6, location=(tx, ty, 26.8))
    bpy.context.active_object.data.materials.append(m_gold)
    # Side curved prongs
    for px in (-1.35, 1.35):
        add_box(f"ProngBase_{px}", (1.4, 0.28, 0.35), (tx + px * 0.5, ty, 24.4), m_gold, bevel=0.04)
        bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.38, radius2=0.04, depth=2.8, location=(tx + px, ty, 25.8), rotation=(0, -px * 0.12, 0))
        bpy.context.active_object.data.materials.append(m_gold)
    # Damaru (Sacred Drum) tied to Trishul
    add_cyl("Damaru", 0.65, 1.1, (tx - 0.55, ty, 21.8), m_saffron, rot=(0, math.pi / 2, 0), verts=14)

    export_glb("pumdikot_shiva.glb")


# 2. Pokhara Lakeside Boutique Hotel & Cafe
def build_lakeside_hotel():
    clear_scene()
    m_stone = make_mat("PokharaStone", (0.62, 0.58, 0.52), roughness=0.88)
    m_cream = make_mat("ResortPlaster", (0.90, 0.86, 0.78), roughness=0.78)
    m_timber = make_mat("HimalayanTimber", (0.28, 0.14, 0.06), roughness=0.68)
    m_slate = make_mat("SlateRoof", (0.16, 0.18, 0.22), roughness=0.75)
    m_glow = make_mat("CafeGlow", (1.0, 0.84, 0.52), roughness=0.15, emission=(1.0, 0.8, 0.44), emission_strength=2.4)
    m_awning = make_mat("LakesideTeal", (0.06, 0.54, 0.58), roughness=0.6)

    w, d, h = 8.4, 11.2, 9.6
    add_box("StoneBase", (w + 0.6, d + 0.6, 3.2), (0, 0, 1.6), m_stone, bevel=0.05)
    add_box("UpperBody", (w, d, h - 3.0), (0, 0, 3.2 + (h - 3.0) / 2), m_cream, bevel=0.05)

    # Terraced wooden balconies facing the road (+X)
    for z in (3.4, 6.4):
        add_box(f"Balc_{z}", (1.4, d - 0.6, 0.22), (w / 2 + 0.65, 0, z), m_timber, bevel=0.02)
        add_box(f"Rail_{z}", (0.12, d - 0.6, 0.85), (w / 2 + 1.28, 0, z + 0.52), m_timber, bevel=0.02)
        for y in (-3.2, 0.0, 3.2):
            add_box(f"Win_{z}_{y}", (0.18, 2.2, 1.85), (w / 2 + 0.06, y, z + 1.25), m_glow)

    # Ground-floor Lakeside Cafe Awning & Glowing Patio
    add_box("CafeGlass", (0.2, 8.8, 2.4), (w / 2 + 0.3, 0, 1.5), m_glow)
    add_box("CafeAwning", (2.2, 9.6, 0.12), (w / 2 + 1.1, 0, 2.95), m_awning, rot=(0, 0.25, 0))

    # Sloped Himalayan Slate Roof
    add_box("RoofF", (6.2, d + 1.8, 0.28), (2.2, 0, h + 1.1), m_slate, rot=(0, 0.36, 0), bevel=0.03)
    add_box("RoofB", (6.2, d + 1.8, 0.28), (-2.2, 0, h + 1.1), m_slate, rot=(0, -0.36, 0), bevel=0.03)

    export_glb("pokhara_lakeside_hotel.glb")


# 3. Iconic Colorful Pokhara Phewa Lake Wooden Boat (Dunga)
def build_phewa_boat():
    clear_scene()
    m_blue = make_mat("BoatBlue", (0.06, 0.44, 0.82), roughness=0.45)
    m_yellow = make_mat("BoatYellow", (0.96, 0.74, 0.06), roughness=0.45)
    m_red = make_mat("BoatRed", (0.86, 0.12, 0.22), roughness=0.45)
    m_wood = make_mat("BoatWood", (0.42, 0.26, 0.12), roughness=0.72)

    # Pointed wooden hull (+Y length)
    add_box("HullMid", (1.35, 3.8, 0.52), (0, 0, 0.28), m_blue, bevel=0.14, smooth=True)
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.68, radius2=0.06, depth=1.5, location=(0, 2.5, 0.34), rotation=(-math.pi / 2, 0, 0))
    bow = bpy.context.active_object
    bow.scale = (1.0, 0.65, 1.0)
    bpy.ops.object.transform_apply(scale=True)
    bow.data.materials.append(m_red)

    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.68, radius2=0.06, depth=1.5, location=(0, -2.5, 0.34), rotation=(math.pi / 2, 0, 0))
    stern = bpy.context.active_object
    stern.scale = (1.0, 0.65, 1.0)
    bpy.ops.object.transform_apply(scale=True)
    stern.data.materials.append(m_yellow)

    # Colorful gunwale stripes & wooden benches
    add_box("TrimStripe", (1.42, 3.6, 0.12), (0, 0, 0.48), m_yellow, bevel=0.02)
    for by in (-1.1, 0.0, 1.1):
        add_box(f"Bench_{by}", (1.18, 0.28, 0.07), (0, by, 0.46), m_wood, bevel=0.01)

    export_glb("phewa_boat.glb")


# 4. Iconic Machhapuchhre (Fishtail Mountain) Towering Twin-Pronged Snow Peak!
def build_machhapuchhre():
    clear_scene()
    m_rock = make_mat("HimalayanGranite", (0.24, 0.26, 0.34), roughness=0.92)
    m_snow = make_mat("FishtailSnow", (0.96, 0.98, 1.0), roughness=0.52)

    # Broad mountain base massif
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=145, radius2=38, depth=150, location=(0, 0, 75))
    bpy.context.active_object.data.materials.append(m_rock)

    # Iconic Twin Fishtail Summits!
    bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=58, radius2=2, depth=145, location=(-24, 0, 195), rotation=(0, -0.14, 0.3))
    bpy.context.active_object.data.materials.append(m_snow)

    bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=46, radius2=2, depth=118, location=(28, 8, 178), rotation=(0, 0.16, 0.6))
    bpy.context.active_object.data.materials.append(m_snow)

    export_glb("machhapuchhre_peak.glb")


if __name__ == "__main__":
    try:
        if os.path.exists(LOG_PATH):
            os.remove(LOG_PATH)
        log("Starting Blender Pokhara Asset Generation...")
        build_pumdikot_shiva()
        build_lakeside_hotel()
        build_phewa_boat()
        build_machhapuchhre()
        log("ALL_POKHARA_OK")
    except Exception:
        log("ERROR:\n" + traceback.format_exc())
        raise
