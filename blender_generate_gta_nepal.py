import bpy
import math
import os
import traceback

OUT_DIR = r"C:\Users\om prakash\.gemini\antigravity\scratch\kathmandu-chaos\assets"
os.makedirs(OUT_DIR, exist_ok=True)
LOG_PATH = os.path.join(OUT_DIR, "blender_gta_nepal.log")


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


def add_box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.03, smooth=False):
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


def add_cyl(name, r1, r2, d, loc, mat, verts=20, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=d, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def add_sphere(name, r, loc, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=r, location=loc)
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


# 1. Exact Kalanki Chowk Flyover / Underpass Structure
# Lower road passes straight through along Y (underpass clearance 6.8m high x 17m wide)
# Upper flyover deck crosses perpendicular along X with sloped ramps on both sides!
def build_kalanki_flyover():
    clear_scene()
    m_conc = make_mat("FlyoverConcrete", (0.58, 0.59, 0.61), roughness=0.86)
    m_asphalt = make_mat("UpperDeckAsphalt", (0.16, 0.17, 0.20), roughness=0.78)
    m_yellow = make_mat("SafetyYellow", (0.94, 0.74, 0.06), roughness=0.55)
    m_rail = make_mat("SteelRail", (0.72, 0.75, 0.80), roughness=0.35, metallic=0.75)
    m_led = make_mat("UnderpassLED", (1.0, 0.94, 0.78), roughness=0.1, emission=(1.0, 0.92, 0.72), emission_strength=3.5)

    # Heavy concrete bridge piers outside the 17m wide lower Ring Road
    for sx in (-10.8, 10.8):
        for sy in (-5.2, 5.2):
            add_box(f"Pier_{sx}_{sy}", (2.2, 2.2, 7.2), (sx, sy, 3.6), m_conc, bevel=0.06)
        # Retaining side walls with yellow-black Kalanki safety stripe
        add_box(f"Wall_{sx}", (1.2, 14.0, 6.8), (sx * 1.12, 0, 3.4), m_conc, bevel=0.04)
        add_box(f"Stripe_{sx}", (1.3, 14.2, 0.45), (sx * 1.12, 0, 1.4), m_yellow, bevel=0.02)

    # Upper Flyover Bridge Deck (spanning X = -18 to +18 at height 7.4m)
    add_box("BridgeSlab", (36.0, 14.4, 1.0), (0, 0, 7.3), m_conc, bevel=0.05)
    add_box("BridgeAsphalt", (36.2, 13.0, 0.14), (0, 0, 7.86), m_asphalt, bevel=0.01)
    # Center yellow divider on upper flyover
    add_box("UpperLine", (36.0, 0.35, 0.05), (0, 0, 7.95), m_yellow, bevel=0.0)

    # Sloped Concrete Approach Ramps on West (-X) and East (+X) sides
    for sx in (-1, 1):
        add_box(f"Ramp_{sx}", (28.0, 14.2, 1.0), (sx * 31.2, 0, 3.7), m_conc, rot=(0, sx * 0.26, 0), bevel=0.04)
        add_box(f"RampAsph_{sx}", (28.0, 12.8, 0.14), (sx * 31.2, 0, 4.24), m_asphalt, rot=(0, sx * 0.26, 0), bevel=0.0)

    # Steel Guardrails along upper deck
    for sy in (-6.8, 6.8):
        add_box(f"Guard_{sy}", (36.0, 0.35, 1.1), (0, sy, 8.4), m_rail, bevel=0.03)

    # Glowing Underpass Ceiling LED Light Bars (classic Kalanki Underpass look!)
    for ly in (-4.5, 0.0, 4.5):
        add_box(f"UnderLED_{ly}", (15.0, 0.35, 0.12), (0, ly, 6.72), m_led, bevel=0.01)

    export_glb("kalanki_flyover.glb")


# 2. Iconic Pashupatinath Temple (Golden 2-Tier Pagoda + Nandi Bull + Bagmati Ghat Steps!)
def build_pashupatinath():
    clear_scene()
    m_brick = make_mat("PashupatiBrick", (0.54, 0.14, 0.09), roughness=0.84)
    m_gold = make_mat("SacredGold", (0.98, 0.78, 0.14), roughness=0.2, metallic=0.95, emission=(0.7, 0.5, 0.06), emission_strength=0.45)
    m_silver = make_mat("SilverDoor", (0.86, 0.88, 0.92), roughness=0.18, metallic=0.94)
    m_stone = make_mat("GhatStone", (0.52, 0.48, 0.44), roughness=0.9)
    m_wood = make_mat("CarvedWood", (0.18, 0.08, 0.04), roughness=0.7)

    # Courtyard Stone Plinth & Bagmati Ghat Steps
    add_box("Courtyard", (22.0, 22.0, 1.4), (0, 0, 0.7), m_stone, bevel=0.06)
    add_box("SanctumBase", (13.0, 13.0, 1.4), (0, 0, 2.1), m_brick, bevel=0.05)

    # Lower Sanctum with 4 Iconic Silver Doors
    add_box("LowerSanctum", (8.6, 8.6, 5.2), (0, 0, 5.4), m_brick, bevel=0.04)
    for rot_z in (0, math.pi / 2, math.pi, -math.pi / 2):
        add_box(f"SilverDoor_{rot_z}", (2.4, 0.25, 3.6), (math.sin(rot_z) * 4.35, math.cos(rot_z) * 4.35, 4.6), m_silver, rot=(0, 0, -rot_z), bevel=0.03)
    # Carved wooden perimeter columns
    for sx in (-5.2, 5.2):
        for sy in (-5.2, -1.8, 1.8, 5.2):
            add_box(f"Col_{sx}_{sy}", (0.35, 0.35, 5.0), (sx, sy, 5.3), m_wood)

    # Tier 1 & Tier 2 Gilded Golden Pagoda Roofs!
    add_cyl("GoldRoof1", 9.6, 3.6, 2.8, (0, 0, 9.4), m_gold, verts=4, rot=(0, 0, math.pi / 4))
    add_box("UpperSanctum", (5.4, 5.4, 3.4), (0, 0, 12.2), m_brick)
    add_cyl("GoldRoof2", 6.8, 1.0, 2.6, (0, 0, 15.2), m_gold, verts=4, rot=(0, 0, math.pi / 4))
    add_cyl("Gajur", 0.7, 0.08, 3.2, (0, 0, 18.0), m_gold, verts=16)

    # Iconic Giant Golden Nandi Bull Statue facing the Western Gate!
    add_box("NandiBase", (3.8, 5.2, 1.2), (0, -8.5, 2.0), m_stone, bevel=0.04)
    add_sphere("NandiBody", 1.55, (0, -8.5, 3.6), (0.85, 1.35, 0.78), m_gold)
    add_sphere("NandiHead", 0.72, (0, -6.7, 4.4), (0.85, 1.15, 0.9), m_gold)

    export_glb("pashupatinath_temple.glb")


# 3. Iconic Swayambhunath Stupa (Hilltop Monkey Temple + Stone Staircase!)
def build_swayambhu():
    clear_scene()
    m_hill = make_mat("SwayambhuHill", (0.20, 0.32, 0.16), roughness=0.94)
    m_white = make_mat("StupaWhite", (0.96, 0.96, 0.94), roughness=0.62)
    m_gold = make_mat("StupaGold", (0.98, 0.78, 0.14), roughness=0.22, metallic=0.92, emission=(0.7, 0.5, 0.08), emission_strength=0.45)
    m_stone = make_mat("StairStone", (0.58, 0.55, 0.50), roughness=0.9)
    m_blue = make_mat("WisdomBlue", (0.06, 0.24, 0.72), roughness=0.35)

    # Green Hilltop Mound + Iconic 365-Step Stone Staircase
    add_cyl("Hill", 26.0, 13.5, 14.0, (0, 0, 7.0), m_hill, verts=16)
    add_box("Stairway", (3.6, 22.0, 1.2), (0, 15.0, 7.2), m_stone, rot=(0.56, 0, 0), bevel=0.03)

    # Whitewashed Stupa Dome on Hilltop
    add_cyl("Plinth", 10.5, 10.2, 1.4, (0, 0, 14.7), m_white, verts=28)
    add_sphere("Dome", 8.2, (0, 0, 15.6), (1.0, 1.0, 0.85), m_white)

    # Golden Harmika with Buddha Eyes + 13-Tier Golden Spire
    add_box("Harmika", (3.4, 3.4, 2.8), (0, 0, 23.0), m_gold, bevel=0.05)
    for rz in (0, math.pi / 2, math.pi, -math.pi / 2):
        add_box(f"Eye_{rz}", (2.2, 0.15, 0.55), (math.sin(rz) * 1.72, math.cos(rz) * 1.72, 23.2), m_blue, rot=(0, 0, -rz), bevel=0.01)
    add_cyl("Spire", 2.0, 0.2, 6.2, (0, 0, 27.5), m_gold, verts=4, rot=(0, 0, math.pi / 4))
    add_cyl("Umbrella", 1.3, 1.3, 0.3, (0, 0, 30.8), m_gold, verts=16)

    export_glb("swayambhu_temple.glb")


# 4. Patan Durbar Square / Krishna Mandir (Lalitpur Heritage Site!)
def build_patan_durbar():
    clear_scene()
    m_stone = make_mat("CarvedStone", (0.42, 0.40, 0.38), roughness=0.86)
    m_brick = make_mat("PatanBrick", (0.56, 0.16, 0.10), roughness=0.84)
    m_gold = make_mat("PatanGold", (0.96, 0.76, 0.16), roughness=0.25, metallic=0.9)

    # Stepped Lalitpur Stone Plinth
    add_box("Base1", (14.0, 14.0, 1.2), (0, 0, 0.6), m_stone, bevel=0.04)
    add_box("Base2", (11.5, 11.5, 1.2), (0, 0, 1.8), m_stone, bevel=0.04)
    # 3-story Carved Stone Krishna Mandir Shikhara Pavilions
    add_box("Story1", (9.0, 9.0, 3.6), (0, 0, 4.2), m_stone, bevel=0.05)
    add_box("Story2", (6.8, 6.8, 3.2), (0, 0, 7.6), m_stone, bevel=0.05)
    add_box("Story3", (4.6, 4.6, 2.8), (0, 0, 10.6), m_stone, bevel=0.05)
    # Towering Central Shikhara Spire + 4 Corner Mini-Spires (21 Pinnacles style!)
    add_cyl("MainShikhara", 2.8, 0.35, 7.2, (0, 0, 15.6), m_stone, verts=4, rot=(0, 0, math.pi / 4))
    add_cyl("TopGajur", 0.55, 0.06, 1.8, (0, 0, 20.0), m_gold, verts=14)
    for sx in (-3.2, 3.2):
        for sy in (-3.2, 3.2):
            add_cyl(f"MiniSpire_{sx}_{sy}", 1.1, 0.15, 3.4, (sx, sy, 10.8), m_stone, verts=4, rot=(0, 0, math.pi / 4))

    # Adjacent Patan Newari Palace Wing
    add_box("PalaceWing", (8.0, 16.0, 9.5), (12.5, 0, 4.75), m_brick, bevel=0.06)
    add_box("PalaceRoof", (9.6, 17.5, 0.6), (12.5, 0, 9.8), m_stone, bevel=0.04)

    export_glb("patan_durbar.glb")


# 5. Playable Realistic Standing Nepali Character & NPC Rig (with Named Limbs for Walk Animation!)
def build_nepali_character():
    clear_scene()
    m_skin = make_mat("NepaliSkin", (0.52, 0.34, 0.22), roughness=0.58)
    m_hair = make_mat("DarkHair", (0.04, 0.03, 0.03), roughness=0.72)
    m_jacket = make_mat("CharJacket", (0.12, 0.16, 0.22), roughness=0.62)
    m_shirt = make_mat("InnerTee", (0.86, 0.12, 0.22), roughness=0.7)
    m_jeans = make_mat("CharJeans", (0.09, 0.13, 0.22), roughness=0.84)
    m_shoe = make_mat("Sneaker", (0.92, 0.92, 0.94), roughness=0.55)
    m_gun = make_mat("PistolMetal", (0.08, 0.09, 0.11), roughness=0.35, metallic=0.85)

    # Torso & Head (standing upright, total height ~1.78m, facing +Y -> -Z in Three.js)
    add_sphere("Torso", 0.19, (0, 0, 1.16), (1.18, 0.72, 1.48), m_jacket)
    add_box("ShirtFront", (0.14, 0.18, 0.42), (0, 0.08, 1.16), m_shirt, bevel=0.02)
    add_cyl("Neck", 0.065, 0.06, 0.12, (0, 0, 1.48), m_skin, 14)
    add_sphere("Head", 0.12, (0, 0.01, 1.63), (0.88, 1.0, 1.14), m_skin)
    add_sphere("Hair", 0.122, (0, -0.018, 1.66), (0.92, 0.98, 0.96), m_hair)

    # Left & Right Arms (Named ArmL / ArmR for procedural walk/aim animation!)
    add_cyl("ArmL", 0.062, 0.046, 0.56, (-0.25, 0, 1.12), m_jacket, 12)
    add_sphere("HandL", 0.048, (-0.25, 0, 0.82), (1, 1, 1), m_skin)

    add_cyl("ArmR", 0.062, 0.046, 0.56, (0.25, 0, 1.12), m_jacket, 12)
    add_sphere("HandR", 0.048, (0.25, 0, 0.82), (1, 1, 1), m_skin)
    # Compact pistol mesh attached to right hand area (toggled visible when aiming/shooting)
    add_box("WeaponMesh", (0.045, 0.24, 0.12), (0.25, 0.14, 0.84), m_gun, bevel=0.008)

    # Left & Right Legs (Named LegL / LegR for smooth walking stride!)
    add_cyl("LegL", 0.085, 0.058, 0.78, (-0.11, 0, 0.44), m_jeans, 14)
    add_box("ShoeL", (0.11, 0.24, 0.09), (-0.11, 0.05, 0.045), m_shoe, bevel=0.02, smooth=True)

    add_cyl("LegR", 0.085, 0.058, 0.78, (0.11, 0, 0.44), m_jeans, 14)
    add_box("ShoeR", (0.11, 0.24, 0.09), (0.11, 0.05, 0.045), m_shoe, bevel=0.02, smooth=True)

    export_glb("nepali_character.glb")


if __name__ == "__main__":
    try:
        if os.path.exists(LOG_PATH):
            os.remove(LOG_PATH)
        log("Starting Blender GTA Nepal Heritage + Flyover + Character Generation...")
        build_kalanki_flyover()
        build_pashupatinath()
        build_swayambhu()
        build_patan_durbar()
        build_nepali_character()
        log("ALL_GTA_NEPAL_OK")
    except Exception:
        log("ERROR:\n" + traceback.format_exc())
        raise
