import bpy
import math
import os
import traceback

OUT_DIR = r"C:\Users\om prakash\.gemini\antigravity\scratch\kathmandu-chaos\assets"
os.makedirs(OUT_DIR, exist_ok=True)
LOG_PATH = os.path.join(OUT_DIR, "blender_city_center.log")


def log(msg):
    with open(LOG_PATH, "a", encoding="utf-8") as f:
        f.write(msg + "\n")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.5, metallic=0.0, emission=None, emission_strength=0.0):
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


def add_cyl(name, r1, r2, d, loc, mat, verts=24):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=d, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_apply=True)
    log(f"Exported {filename} ({os.path.getsize(path)} bytes)")


# 1. Iconic Dharahara (Bhimsen Tower) — Central Kathmandu Landmark!
def build_dharahara():
    clear_scene()
    m_white = make_mat("DharaharaWhite", (0.95, 0.94, 0.91), roughness=0.55)
    m_brick = make_mat("PlazaBrick", (0.56, 0.18, 0.12), roughness=0.84)
    m_gold = make_mat("DharaharaGold", (0.98, 0.78, 0.16), roughness=0.2, metallic=0.95, emission=(0.75, 0.55, 0.1), emission_strength=0.5)
    m_rail = make_mat("BalconyDark", (0.14, 0.16, 0.2), roughness=0.45, metallic=0.7)
    m_glow = make_mat("TowerLight", (1.0, 0.9, 0.65), roughness=0.2, emission=(1.0, 0.88, 0.6), emission_strength=2.2)

    # Stepped circular brick & white plaza base
    add_cyl("Plaza1", 11.0, 10.5, 1.2, (0, 0, 0.6), m_brick, 28)
    add_cyl("Plaza2", 8.2, 7.8, 1.4, (0, 0, 1.9), m_white, 28)

    # Tall iconic tapering white minaret shaft (42m tall!)
    add_cyl("MainShaft", 4.6, 2.8, 36.0, (0, 0, 20.5), m_white, 24)

    # Viewing balcony rings along the tower
    for bz, br in ((14.0, 4.35), (25.0, 3.8), (35.5, 3.65)):
        add_cyl(f"BalconySlab_{bz}", br + 0.85, br + 0.85, 0.55, (0, 0, bz), m_white, 24)
        add_cyl(f"BalconyRail_{bz}", br + 0.8, br + 0.8, 0.85, (0, 0, bz + 0.65), m_rail, 24)
        add_cyl(f"GlowRing_{bz}", br + 0.2, br + 0.2, 0.35, (0, 0, bz + 1.2), m_glow, 24)

    # Top Pavilion, Dome & Golden Gajur Spire
    add_cyl("TopPavilion", 2.5, 2.5, 3.2, (0, 0, 40.0), m_glow, 16)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=2.65, location=(0, 0, 42.2))
    dome = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    dome.data.materials.append(m_white)
    add_cyl("GoldenSpire", 0.55, 0.05, 5.2, (0, 0, 46.8), m_gold, 16)

    export_glb("dharahara_tower.glb")


# 2. Iconic Maitighar Mandala Central Roundabout Monument!
def build_maitighar_mandala():
    clear_scene()
    m_crimson = make_mat("MandalaRed", (0.82, 0.09, 0.18), roughness=0.55)
    m_gold = make_mat("MandalaGold", (0.96, 0.74, 0.08), roughness=0.32, metallic=0.65, emission=(0.6, 0.42, 0.04), emission_strength=0.35)
    m_blue = make_mat("MandalaBlue", (0.04, 0.24, 0.62), roughness=0.55)
    m_white = make_mat("MandalaWhite", (0.94, 0.94, 0.95), roughness=0.6)
    m_grass = make_mat("RoundaboutGrass", (0.12, 0.42, 0.16), roughness=0.88)

    # Outer Roundabout Curb & Lush Circular Lawn
    add_cyl("OuterCurb", 12.2, 12.2, 0.45, (0, 0, 0.225), m_white, 36)
    add_cyl("Lawn", 11.4, 11.4, 0.52, (0, 0, 0.26), m_grass, 36)

    # Iconic Concentric Sacred Mandala Rings (Red -> Blue -> Gold -> White!)
    add_cyl("RingRed", 8.8, 8.6, 0.75, (0, 0, 0.62), m_crimson, 32)
    add_cyl("RingBlue", 6.6, 6.4, 0.95, (0, 0, 0.92), m_blue, 32)
    add_cyl("RingGold", 4.5, 4.3, 1.2, (0, 0, 1.25), m_gold, 28)

    # 8 Radiant Golden Lotus Petals around the Mandala
    for i in range(8):
        ang = (i / 8.0) * math.pi * 2
        px = math.cos(ang) * 5.2
        py = math.sin(ang) * 5.2
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(px, py, 1.45), rotation=(0, 0, ang))
        p = bpy.context.active_object
        p.scale = (2.6, 1.1, 0.35)
        bpy.ops.object.transform_apply(scale=True)
        p.data.materials.append(m_gold if i % 2 == 0 else m_white)

    # Central Sacred Flame / Spire
    add_cyl("CenterBase", 1.8, 1.4, 1.8, (0, 0, 2.3), m_crimson, 20)
    add_cyl("CenterSpire", 0.9, 0.08, 3.6, (0, 0, 4.8), m_gold, 16)

    export_glb("maitighar_mandala.glb")


if __name__ == "__main__":
    try:
        if os.path.exists(LOG_PATH):
            os.remove(LOG_PATH)
        log("Starting Blender Central Kathmandu Landmarks Generation...")
        build_dharahara()
        build_maitighar_mandala()
        log("ALL_CITY_CENTER_OK")
    except Exception:
        log("ERROR:\n" + traceback.format_exc())
        raise
