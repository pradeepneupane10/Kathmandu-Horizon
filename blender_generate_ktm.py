import bpy
import bmesh
import math
import os
import traceback

OUT_DIR = r"C:\Users\om prakash\.gemini\antigravity\scratch\kathmandu-chaos\assets"
os.makedirs(OUT_DIR, exist_ok=True)
LOG_PATH = os.path.join(OUT_DIR, "blender_build.log")


def log(msg):
    with open(LOG_PATH, "a", encoding="utf-8") as f:
        f.write(msg + "\n")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.75, metallic=0.0, emission=None, emission_strength=0.0):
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
            elif "Emission" in bsdf.inputs:
                bsdf.inputs["Emission"].default_value = (*emission, 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        mod = obj.modifiers.new(name="Bevel", type="BEVEL")
        mod.width = bevel
        mod.segments = 2
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.data.materials.append(mat)
    return obj


def add_cyl(name, radius, depth, loc, mat, rot=(0, 0, 0), verts=16):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    return obj


def add_cone(name, r1, r2, depth, loc, mat, verts=4, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    return obj


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
    )
    log(f"Exported {filename} ({os.path.getsize(path)} bytes)")


# 1. Authentic Kathmandu Newari Brick Building
# Facing +X toward the road (local origin at ground center)
def build_newari_house():
    clear_scene()
    m_brick = make_mat("NewariBrick", (0.48, 0.14, 0.09), roughness=0.88)
    m_wood = make_mat("CarvedWood", (0.16, 0.08, 0.04), roughness=0.72)
    m_tile = make_mat("JhingatiTile", (0.28, 0.09, 0.06), roughness=0.82)
    m_plinth = make_mat("StonePlinth", (0.32, 0.30, 0.28), roughness=0.92)
    m_shutter = make_mat("ShopShutter", (0.12, 0.36, 0.44), roughness=0.45, metallic=0.5)
    m_glow = make_mat("WarmWindow", (1.0, 0.82, 0.48), roughness=0.2, emission=(1.0, 0.78, 0.42), emission_strength=2.2)
    m_sign = make_mat("ShopSign", (0.95, 0.68, 0.05), roughness=0.3, emission=(0.95, 0.65, 0.08), emission_strength=1.4)
    m_tank = make_mat("HilltakeTank", (0.04, 0.04, 0.05), roughness=0.35)

    w, d, h = 7.2, 9.2, 10.6

    # Stone plinth base
    add_box("Plinth", (w + 0.4, d + 0.4, 0.45), (0, 0, 0.225), m_plinth, bevel=0.04)

    # Main 3-story Newari brick core
    add_box("MainCore", (w, d, h), (0, 0, 0.45 + h / 2), m_brick, bevel=0.06)

    # Horizontal carved wooden floor cornices
    for z in (3.5, 6.8, 10.2):
        add_box(f"Cornice_{z}", (w + 0.35, d + 0.35, 0.28), (0, 0, z), m_wood, bevel=0.03)

    # Ground floor shop shutter & wooden columns (+X street-facing side)
    add_box("Shutter1", (0.18, 3.2, 2.55), (w / 2 + 0.04, -1.9, 1.72), m_shutter)
    add_box("Shutter2", (0.18, 3.2, 2.55), (w / 2 + 0.04, 1.9, 1.72), m_shutter)
    for y in (-3.8, 0.0, 3.8):
        add_box(f"Pillar_{y}", (0.32, 0.32, 3.0), (w / 2 + 0.16, y, 1.95), m_wood)

    # Glowing Nepali Shop Signboard & Awning
    add_box("Signboard", (0.24, 6.8, 0.85), (w / 2 + 0.28, 0, 3.55), m_sign, bevel=0.03)
    add_box("Awning", (1.2, 7.6, 0.1), (w / 2 + 0.55, 0, 3.05), m_tile, rot=(0, 0.22, 0))

    # Carved Newari Windows (Tiki Jhyal / Sajhya) on Floors 2 & 3
    for floor_z in (5.15, 8.45):
        for y in (-2.7, 0.0, 2.7):
            # Outer carved wooden frame
            add_box(f"WinFrame_{floor_z}_{y}", (0.36, 1.75, 1.95), (w / 2 + 0.1, y, floor_z), m_wood, bevel=0.03)
            # Overhanging carved top lintel
            add_box(f"WinLintel_{floor_z}_{y}", (0.58, 2.15, 0.2), (w / 2 + 0.18, y, floor_z + 1.0), m_wood)
            # Warm glowing window glass
            add_box(f"WinGlass_{floor_z}_{y}", (0.12, 1.35, 1.52), (w / 2 + 0.24, y, floor_z), m_glow)
            # Wooden lattice bars
            add_box(f"WinMullionV_{floor_z}_{y}", (0.18, 0.1, 1.56), (w / 2 + 0.28, y, floor_z), m_wood)
            add_box(f"WinMullionH_{floor_z}_{y}", (0.18, 1.38, 0.1), (w / 2 + 0.28, y, floor_z), m_wood)

    # Sloped Jhingati Tiled Pagoda Roof (2 pitched slopes)
    roof_z = 11.75
    add_box("RoofFront", (5.4, d + 1.6, 0.26), (1.95, 0, roof_z), m_tile, rot=(0, 0.42, 0), bevel=0.04)
    add_box("RoofBack", (5.4, d + 1.6, 0.26), (-1.95, 0, roof_z), m_tile, rot=(0, -0.42, 0), bevel=0.04)
    add_box("RoofRidge", (0.55, d + 1.8, 0.45), (0, 0, roof_z + 1.05), m_wood, bevel=0.04)

    # Diagonal carved wooden roof struts (Tundal)
    for y in (-3.2, -1.1, 1.1, 3.2):
        add_box(f"Strut_{y}", (0.18, 0.18, 1.35), (w / 2 + 0.45, y, 10.65), m_wood, rot=(0, -0.58, 0))

    # Iconic Kathmandu Rooftop Black Water Tank (Hilltake)
    add_cyl("WaterTank", 0.72, 1.45, (-1.8, 2.2, 12.6), m_tank, verts=16)
    add_cyl("WaterTankCap", 0.3, 0.15, (-1.8, 2.2, 13.38), m_tank, verts=12)

    export_glb("newari_house.glb")


# 2. Modern Kathmandu Ring Road Commercial Building (4 Stories)
def build_modern_ktm_building():
    clear_scene()
    m_plaster = make_mat("CreamPlaster", (0.76, 0.67, 0.56), roughness=0.84)
    m_accent = make_mat("TerracottaBand", (0.62, 0.22, 0.14), roughness=0.8)
    m_concrete = make_mat("Concrete", (0.35, 0.36, 0.38), roughness=0.9)
    m_glass = make_mat("GlassGlow", (0.55, 0.82, 1.0), roughness=0.15, metallic=0.2, emission=(0.45, 0.75, 1.0), emission_strength=1.5)
    m_sign = make_mat("NeonBoard", (0.9, 0.12, 0.28), roughness=0.25, emission=(0.95, 0.15, 0.32), emission_strength=2.0)
    m_rail = make_mat("SteelRail", (0.14, 0.16, 0.20), roughness=0.4, metallic=0.7)
    m_tank = make_mat("BlackTank", (0.04, 0.04, 0.05), roughness=0.35)

    w, d, h = 8.2, 10.4, 14.2

    add_box("Base", (w + 0.3, d + 0.3, 0.4), (0, 0, 0.2), m_concrete)
    add_box("Body", (w, d, h), (0, 0, 0.4 + h / 2), m_plaster, bevel=0.06)

    # Accent vertical piers
    for y in (-4.8, 0.0, 4.8):
        add_box(f"Pier_{y}", (w + 0.25, 0.75, h), (0, y, 0.4 + h / 2), m_accent)

    # Glass storefronts & upper balconies
    add_box("StoreGlass", (0.2, 8.6, 2.8), (w / 2 + 0.05, 0, 1.85), m_glass)
    for floor_z in (4.8, 8.2, 11.6):
        # Projecting concrete balcony slab
        add_box(f"Balcony_{floor_z}", (1.1, 8.8, 0.22), (w / 2 + 0.5, 0, floor_z - 1.15), m_concrete, bevel=0.02)
        # Metal railing
        add_box(f"RailTop_{floor_z}", (0.1, 8.8, 0.12), (w / 2 + 0.98, 0, floor_z - 0.32), m_rail)
        add_box(f"RailMid_{floor_z}", (0.08, 8.8, 0.08), (w / 2 + 0.98, 0, floor_z - 0.72), m_rail)
        # Windows
        for y in (-2.4, 2.4):
            add_box(f"Win_{floor_z}_{y}", (0.15, 3.4, 1.7), (w / 2 + 0.05, y, floor_z), m_glass)

    # Rooftop Parapet Wall + Neon Billboard + Water Tank
    add_box("ParapetF", (0.25, d + 0.2, 0.95), (w / 2, 0, h + 0.85), m_accent)
    add_box("ParapetB", (0.25, d + 0.2, 0.95), (-w / 2, 0, h + 0.85), m_accent)
    add_box("Billboard", (0.28, 7.2, 2.2), (w / 2 - 0.1, 0, h + 2.4), m_sign, bevel=0.04)
    add_cyl("Tank1", 0.75, 1.5, (-1.8, -2.5, h + 1.2), m_tank)
    add_cyl("Tank2", 0.75, 1.5, (-1.8, -0.6, h + 1.2), m_tank)

    export_glb("modern_ktm_building.glb")


# 3. Authentic 2-Tier Nepali Pagoda Temple
def build_nepali_temple():
    clear_scene()
    m_brick = make_mat("TempleBrick", (0.52, 0.13, 0.08), roughness=0.86)
    m_wood = make_mat("TempleWood", (0.18, 0.08, 0.04), roughness=0.68)
    m_tile = make_mat("PagodaRoof", (0.26, 0.08, 0.05), roughness=0.78)
    m_gold = make_mat("TempleGold", (0.98, 0.78, 0.18), roughness=0.22, metallic=0.92, emission=(0.7, 0.5, 0.08), emission_strength=0.6)

    # 3-stepped brick plinth (Peti)
    add_box("Step1", (9.0, 9.0, 0.6), (0, 0, 0.3), m_brick, bevel=0.04)
    add_box("Step2", (7.6, 7.6, 0.6), (0, 0, 0.9), m_brick, bevel=0.04)
    add_box("Step3", (6.2, 6.2, 0.6), (0, 0, 1.5), m_brick, bevel=0.04)

    # Lower Sanctum + Carved Wooden Colonnade
    add_box("Sanctum1", (4.4, 4.4, 3.2), (0, 0, 3.4), m_brick)
    for sx in (-2.6, 2.6):
        for sy in (-2.6, 0.0, 2.6):
            add_box(f"Col_{sx}_{sy}", (0.26, 0.26, 3.1), (sx, sy, 3.35), m_wood)

    # Tier 1 Pagoda Roof (4-sided pyramid)
    add_cone("Roof1", 5.8, 2.2, 1.9, (0, 0, 5.85), m_tile, verts=4, rot=(0, 0, math.pi / 4))

    # Upper Sanctum
    add_box("Sanctum2", (3.0, 3.0, 2.2), (0, 0, 7.6), m_brick)

    # Tier 2 Pagoda Roof
    add_cone("Roof2", 4.1, 0.6, 1.7, (0, 0, 9.45), m_tile, verts=4, rot=(0, 0, math.pi / 4))

    # Golden Gajur Pinnacle
    add_cyl("GajurBase", 0.55, 0.45, (0, 0, 10.45), m_gold, verts=16)
    add_cone("GajurSpire", 0.36, 0.04, 1.6, (0, 0, 11.45), m_gold, verts=16)

    export_glb("nepali_temple.glb")


# 4. Authentic Kathmandu Ring Road Segment (Curbs, Utility Poles, Tangled Cables & Prayer Flags)
# Road runs along Z axis (length 18m, width 16m so curbs sit at X = +/- 8m)
def build_ktm_road_segment():
    clear_scene()
    m_curb_y = make_mat("CurbYellow", (0.92, 0.72, 0.06), roughness=0.72)
    m_curb_b = make_mat("CurbBlack", (0.10, 0.11, 0.13), roughness=0.82)
    m_walk = make_mat("SidewalkStone", (0.36, 0.34, 0.32), roughness=0.92)
    m_pole = make_mat("SteelPole", (0.26, 0.29, 0.34), roughness=0.45, metallic=0.65)
    m_bulb = make_mat("LampBulb", (1.0, 0.85, 0.52), roughness=0.2, emission=(1.0, 0.82, 0.45), emission_strength=3.0)
    m_wire = make_mat("KtmWire", (0.04, 0.04, 0.05), roughness=0.6)

    flag_mats = [
        make_mat("FlagBlue", (0.11, 0.38, 0.86), roughness=0.65),
        make_mat("FlagWhite", (0.95, 0.95, 0.97), roughness=0.65),
        make_mat("FlagRed", (0.86, 0.09, 0.24), roughness=0.65),
        make_mat("FlagGreen", (0.09, 0.64, 0.30), roughness=0.65),
        make_mat("FlagYellow", (0.96, 0.72, 0.04), roughness=0.65),
    ]

    road_w = 16.0
    seg_len = 18.0

    # Alternating yellow-black Kathmandu curbs + stone sidewalks on both sides
    for side in (-1, 1):
        # Sidewalk slab
        add_box(f"Walk_{side}", (3.4, seg_len, 0.32), (side * (road_w / 2 + 1.8), 0, 0.16), m_walk)
        # 6 alternating yellow/black curb blocks
        block_len = seg_len / 6.0
        for i in range(6):
            y_pos = -seg_len / 2 + block_len * (i + 0.5)
            mat = m_curb_y if i % 2 == 0 else m_curb_b
            add_box(f"Curb_{side}_{i}", (0.38, block_len - 0.03, 0.36), (side * (road_w / 2 + 0.18), y_pos, 0.18), mat, bevel=0.02)

        # Kathmandu Utility / Streetlight Pole
        px = side * (road_w / 2 + 1.15)
        add_cyl(f"Pole_{side}", 0.13, 8.6, (px, 0, 4.3), m_pole, verts=10)
        # Crossbar for electric insulators
        add_box(f"Crossbar_{side}", (1.4, 0.12, 0.12), (px, 0, 6.2), m_pole)
        # Streetlamp arm + glowing LED fixture
        add_box(f"LampArm_{side}", (2.4, 0.14, 0.14), (px - side * 1.1, 0, 8.45), m_pole)
        add_box(f"LampHead_{side}", (0.9, 0.36, 0.18), (px - side * 2.1, 0, 8.32), m_bulb)

        # Iconic Kathmandu overhead electric cable bundle running along the street
        for dz in (0.0, -0.22, -0.42):
            add_cyl(
                f"Cable_{side}_{dz}",
                0.035,
                seg_len,
                (px + side * 0.35, 0, 6.1 + dz),
                m_wire,
                rot=(math.pi / 2, 0, 0),
                verts=6,
            )

    # Overhead 5-Color Nepali Prayer Flag (Lungta) Arch
    n_flags = 15
    for i in range(n_flags):
        t = i / (n_flags - 1)
        x = -(road_w / 2 + 1.0) + t * (road_w + 2.0)
        sag = 4.0 * t * (1.0 - t) * 1.35
        add_box(f"Lungta_{i}", (0.92, 0.04, 0.72), (x, 0, 7.65 - sag), flag_mats[i % 5])

    export_glb("ktm_road_segment.glb")


if __name__ == "__main__":
    try:
        if os.path.exists(LOG_PATH):
            os.remove(LOG_PATH)
        log("Starting Blender Kathmandu Asset Generation...")
        build_newari_house()
        build_modern_ktm_building()
        build_nepali_temple()
        build_ktm_road_segment()
        log("ALL_DONE_OK")
    except Exception:
        log("ERROR:\n" + traceback.format_exc())
        raise
