import bpy
import bmesh
import math
import os
import traceback

OUT_DIR = r"C:\Users\om prakash\.gemini\antigravity\scratch\kathmandu-chaos\assets"
os.makedirs(OUT_DIR, exist_ok=True)
LOG_PATH = os.path.join(OUT_DIR, "blender_nepal_details.log")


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


def add_box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.02, segs=1, smooth=False):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = segs
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if smooth:
        bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def add_cyl(name, r, d, loc, mat, rot=(0, 0, 0), verts=16):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def add_cone(name, r1, r2, d, loc, mat, verts=4, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=d, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    return obj


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    tris = 0
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            obj.data.calc_loop_triangles()
            tris += len(obj.data.loop_triangles)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_apply=True)
    log(f"Exported {filename} | {tris} tris | {os.path.getsize(path)} bytes")


# =========================================================================
# 1. POKHARA TAL BARAHI ISLAND TEMPLE (Center of Phewa Lake!)
# =========================================================================
def build_tal_barahi():
    clear_scene()
    m_stone = make_mat("IslandStone", (0.36, 0.34, 0.30), roughness=0.88)
    m_grass = make_mat("IslandGrass", (0.14, 0.34, 0.14), roughness=0.92)
    m_brick = make_mat("TempleBrick", (0.58, 0.18, 0.12), roughness=0.72)
    m_wood = make_mat("CarvedWood", (0.24, 0.12, 0.06), roughness=0.68)
    m_roof = make_mat("PagodaRoof", (0.32, 0.15, 0.08), roughness=0.58)
    m_gold = make_mat("GajurGold", (0.98, 0.78, 0.16), roughness=0.18, metallic=0.94, emission=(0.98, 0.75, 0.15), emission_strength=0.6)
    m_tree = make_mat("TreeLeaf", (0.10, 0.30, 0.12), roughness=0.85)
    m_lamp = make_mat("WarmLantern", (1.0, 0.76, 0.25), roughness=0.1, emission=(1.0, 0.76, 0.25), emission_strength=4.5)

    # Stone Ghat Island Base rising out of Phewa Lake
    add_cyl("IslandRock", 15.5, 2.4, (0, 0, 0.6), m_stone, verts=16)
    add_cyl("IslandCourtyard", 13.8, 0.6, (0, 0, 1.9), m_stone, verts=16)
    add_cyl("IslandGarden", 12.2, 0.5, (-2.5, -1.5, 2.15), m_grass, verts=12)

    # Wooden Boat Landing Pier
    add_box("BoatJetty", (4.2, 7.5, 0.35), (0, 15.5, 1.1), m_wood, bevel=0.05)
    for px in (-1.8, 1.8):
        for py in (13.0, 16.0, 18.8):
            add_cyl(f"PierPost_{px}_{py}", 0.18, 2.8, (px, py, 0.8), m_wood, verts=8)
            if py == 18.8:
                add_cyl(f"PierLamp_{px}", 0.22, 0.35, (px, py, 2.35), m_lamp, verts=8)

    # Iconic 2-Tier Nepali Pagoda Temple (Tal Barahi)
    add_box("Plinth1", (7.4, 7.4, 0.8), (0, 0, 2.6), m_brick, bevel=0.06)
    add_box("Plinth2", (6.2, 6.2, 0.7), (0, 0, 3.3), m_brick, bevel=0.05)
    add_box("SanctumLower", (4.6, 4.6, 3.2), (0, 0, 5.2), m_brick, bevel=0.04)
    add_box("DoorFrame", (1.6, 0.3, 2.2), (0, 2.32, 4.8), m_wood, bevel=0.03)
    add_box("GoldTorana", (1.9, 0.25, 0.65), (0, 2.36, 6.1), m_gold, bevel=0.04)

    # Tier 1 Sloped Pagoda Roof + Wooden Struts
    add_cone("RoofTier1", 5.8, 2.4, 1.9, (0, 0, 7.4), m_roof, verts=4, rot=(0, 0, math.pi / 4))
    add_box("SanctumUpper", (3.2, 3.2, 2.2), (0, 0, 8.9), m_brick, bevel=0.04)
    # Tier 2 Sloped Pagoda Roof + Golden Gajur Pinnacle
    add_cone("RoofTier2", 4.1, 0.4, 1.8, (0, 0, 10.6), m_roof, verts=4, rot=(0, 0, math.pi / 4))
    add_cone("GoldenGajur", 0.45, 0.04, 1.8, (0, 0, 12.2), m_gold, verts=12)

    # Sacred Peepal Trees around the island courtyard
    for tx, ty, sc in [(-7.5, -4.5, 1.15), (7.2, -5.2, 1.0), (-6.8, 5.4, 0.9)]:
        add_cyl(f"Trunk_{tx}", 0.42 * sc, 3.8 * sc, (tx, ty, 3.6), m_wood, verts=8)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=2.6 * sc, location=(tx, ty, 6.2 * sc))
        can = bpy.context.active_object
        can.scale = (1.15, 1.15, 0.78)
        bpy.ops.object.transform_apply(scale=True)
        bpy.ops.object.shade_smooth()
        can.data.materials.append(m_tree)

    export_glb("tal_barahi.glb")


# =========================================================================
# 2. POKHARA SARANGKOT PARAGLIDER (Colorful Curved Canopy + Pilot!)
# =========================================================================
def build_paraglider():
    clear_scene()
    palette = [
        make_mat("WingRed", (0.95, 0.14, 0.22), roughness=0.42),
        make_mat("WingAmber", (0.98, 0.68, 0.06), roughness=0.42),
        make_mat("WingCyan", (0.04, 0.72, 0.94), roughness=0.42),
        make_mat("WingPurple", (0.68, 0.22, 0.92), roughness=0.42),
    ]
    m_line = make_mat("HarnessLine", (0.15, 0.16, 0.18), roughness=0.6)
    m_pilot = make_mat("PilotSuit", (0.12, 0.14, 0.18), roughness=0.65)
    m_helmet = make_mat("PilotHelmet", (0.95, 0.95, 0.98), roughness=0.15, metallic=0.3)

    # Curved multi-cell arched paraglider canopy (9 vibrant airfoil cells)
    cells = 9
    for i in range(cells):
        t = (i - (cells - 1) / 2.0) / ((cells - 1) / 2.0)  # -1..+1
        ang = t * 0.78
        x = math.sin(ang) * 5.2
        z = 4.6 + math.cos(ang) * 1.45 - 1.45
        chord = 2.15 * (1.0 - 0.35 * t * t)
        add_box(f"WingCell_{i}", (1.08, chord, 0.24), (x, 0, z), palette[i % len(palette)], rot=(0.06, ang, 0), bevel=0.06, smooth=True)
        if i in (0, 2, 4, 6, 8):
            # Suspension riser line down to pilot harness
            lx = x * 0.5
            lz = (z + 0.4) * 0.5
            ln_len = math.hypot(x, z - 0.4)
            tilt_y = math.atan2(x, z - 0.4)
            add_cyl(f"Line_{i}", 0.018, ln_len, (lx, 0, lz), m_line, rot=(0, tilt_y, 0), verts=6)

    # Seated Pilot in Harness
    add_box("PilotHarness", (0.55, 0.85, 0.65), (0, -0.1, 0.35), m_pilot, rot=(0.25, 0, 0), bevel=0.12, smooth=True)
    add_cyl("PilotHead", 0.18, 0.28, (0, 0.18, 0.82), m_helmet, verts=12)

    export_glb("paraglider.glb")


# =========================================================================
# 3. NEPALI JHOLUNGE PUL (Muglin Trishuli Suspension Footbridge!)
# =========================================================================
def build_jholunge_bridge():
    clear_scene()
    m_steel = make_mat("BridgeSteel", (0.28, 0.34, 0.40), roughness=0.45, metallic=0.78)
    m_deck = make_mat("BridgeDeck", (0.34, 0.28, 0.22), roughness=0.82)
    m_cable = make_mat("SteelCable", (0.14, 0.16, 0.18), roughness=0.35, metallic=0.88)
    flags = [
        make_mat("FlagBlue", (0.12, 0.42, 0.88), roughness=0.6),
        make_mat("FlagWhite", (0.94, 0.94, 0.92), roughness=0.6),
        make_mat("FlagRed", (0.86, 0.14, 0.16), roughness=0.6),
        make_mat("FlagGreen", (0.12, 0.62, 0.28), roughness=0.6),
        make_mat("FlagYellow", (0.96, 0.78, 0.08), roughness=0.6),
    ]

    span = 72.0
    half = span / 2.0
    # Twin A-frame Suspension Towers on both ends
    for sx in (-half, half):
        for sy in (-1.7, 1.7):
            add_box(f"TowerPillar_{sx}_{sy}", (0.55, 0.55, 11.5), (sx, sy, 5.75), m_steel, bevel=0.04)
        add_box(f"TowerBeamTop_{sx}", (0.55, 4.0, 0.65), (sx, 0, 11.2), m_steel, bevel=0.04)
        add_box(f"TowerBeamMid_{sx}", (0.45, 3.6, 0.45), (sx, 0, 6.2), m_steel, bevel=0.03)

    # Catenary Walkway Deck, Main Cables, Vertical Suspenders & Prayer Flags!
    segs = 18
    for i in range(segs):
        t0 = -1.0 + 2.0 * (i / segs)
        t1 = -1.0 + 2.0 * ((i + 1) / segs)
        tm = (t0 + t1) * 0.5
        xm = tm * half
        sag_deck = 1.6 + 2.6 * (tm * tm)
        sag_cable = 4.2 + 6.8 * (tm * tm)
        slope = math.atan2(5.2 * tm, half)
        seg_len = span / segs + 0.15
        add_box(f"Deck_{i}", (seg_len, 2.7, 0.25), (xm, 0, sag_deck), m_deck, rot=(0, -slope, 0), bevel=0.02)

        for sy in (-1.55, 1.55):
            # Main suspension cable segment
            c_slope = math.atan2(13.6 * tm, half)
            add_cyl(f"Cable_{i}_{sy}", 0.09, seg_len * 1.05, (xm, sy, sag_cable), m_cable, rot=(0, math.pi / 2 - c_slope, 0), verts=8)
            # Side handrail + suspender rod
            h_len = max(0.8, sag_cable - sag_deck)
            add_cyl(f"Susp_{i}_{sy}", 0.04, h_len, (xm, sy, sag_deck + h_len * 0.5), m_cable, verts=6)
            # Nepali prayer flag fluttering on cable!
            add_box(f"PFlag_{i}_{sy}", (0.85, 0.05, 0.55), (xm, sy, sag_cable - 0.35), flags[i % 5], bevel=0.0)

    export_glb("jholunge_bridge.glb")


# =========================================================================
# 4. FORZA-STYLE KATHMANDU HORIZON FESTIVAL ARCH (Illuminated Motorsport Gate)
# =========================================================================
def build_festival_arch():
    clear_scene()
    m_truss = make_mat("TrussDark", (0.08, 0.10, 0.14), roughness=0.32, metallic=0.82)
    m_crimson = make_mat("HorizonCrimson", (0.94, 0.10, 0.32), roughness=0.22, metallic=0.45, emission=(0.95, 0.12, 0.35), emission_strength=2.8)
    m_cyan = make_mat("HorizonCyan", (0.04, 0.80, 0.96), roughness=0.18, metallic=0.4, emission=(0.06, 0.82, 0.98), emission_strength=3.2)
    m_gold = make_mat("HorizonGold", (0.98, 0.74, 0.08), roughness=0.22, metallic=0.6, emission=(0.98, 0.74, 0.10), emission_strength=2.2)

    # Wide 22m road span (completely clear of 14m road + shoulders!)
    for side in (-1, 1):
        add_box(f"ArchLeg_{side}", (1.35, 1.9, 9.6), (side * 10.6, 0, 4.8), m_truss, rot=(0, side * 0.12, 0), bevel=0.06)
        add_box(f"LegLED_{side}", (0.28, 2.02, 8.2), (side * 9.85, 0, 4.7), m_cyan, rot=(0, side * 0.12, 0), bevel=0.02)

    # Sculpted Overhead Motorsport Gantry Span + Glowing Rim Strips
    add_box("TopGantry", (22.6, 2.3, 2.1), (0, 0, 10.1), m_truss, bevel=0.08)
    add_box("TopCrimsonStrip", (22.8, 2.42, 0.34), (0, 0, 11.12), m_crimson, bevel=0.03)
    add_box("BotGoldStrip", (21.6, 2.42, 0.24), (0, 0, 9.08), m_gold, bevel=0.02)

    # Festival Pennant Flags on top of gantry
    for fx in (-7.5, -4.5, -1.5, 1.5, 4.5, 7.5):
        add_cyl(f"Mast_{fx}", 0.06, 3.2, (fx, 0, 12.6), m_truss, verts=8)
        add_box(f"Banner_{fx}", (0.9, 0.08, 1.4), (fx + 0.45, 0, 13.4), m_crimson if int(abs(fx)) % 2 == 1 else m_cyan, bevel=0.01)

    export_glb("nepal_festival_arch.glb")


if __name__ == "__main__":
    if os.path.exists(LOG_PATH):
        os.remove(LOG_PATH)
    log("Building Forza-Grade Nepal Regional Landmarks (Blender 5.3)...")
    try:
        build_tal_barahi()
        build_paraglider()
        build_jholunge_bridge()
        build_festival_arch()
        log("ALL_NEPAL_DETAILS_OK")
    except Exception as e:
        log("ERROR: " + str(e))
        log(traceback.format_exc())
        raise
