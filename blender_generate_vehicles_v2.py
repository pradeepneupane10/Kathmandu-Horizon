import bpy
import bmesh
import math
import os
import traceback

OUT_DIR = r"C:\Users\om prakash\.gemini\antigravity\scratch\kathmandu-chaos\assets"
os.makedirs(OUT_DIR, exist_ok=True)
LOG_PATH = os.path.join(OUT_DIR, "blender_vehicles_v2.log")


def log(msg):
    with open(LOG_PATH, "a", encoding="utf-8") as f:
        f.write(msg + "\n")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.35, metallic=0.0, emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*color, 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if "Alpha" in bsdf.inputs and alpha < 1.0:
            bsdf.inputs["Alpha"].default_value = alpha
            mat.blend_method = "BLEND" if hasattr(mat, "blend_method") else "HASHED"
        if emission is not None and emission_strength > 0:
            if "Emission Color" in bsdf.inputs:
                bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.03, segs=2, smooth=False):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        mod = obj.modifiers.new(name="Bevel", type="BEVEL")
        mod.width = bevel
        mod.segments = segs
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if smooth:
        bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def add_cyl(name, radius, depth, loc, mat, rot=(0, 0, 0), verts=16, smooth=True):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    if smooth:
        bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def add_extruded_profile(name, profile_yz, width_x, mat, bevel=0.05, segs=3, smooth=True, taper_top=1.0):
    """
    Create a sculpted vehicle body by extruding a 2D side-profile [(y, z), ...]
    along X with optional upper tumblehome taper for realistic automotive proportions.
    +Y is FORWARD in Blender (-> -Z in Three.js with export_yup=True).
    """
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj

    bm = bmesh.new()
    hw = width_x / 2.0
    zs = [z for (_, z) in profile_yz]
    z_min, z_max = min(zs), max(zs)
    z_span = max(0.001, z_max - z_min)

    left_verts = []
    right_verts = []
    for (y, z) in profile_yz:
        t = (z - z_min) / z_span
        scale_x = 1.0 - (1.0 - taper_top) * (t * t)
        left_verts.append(bm.verts.new((-hw * scale_x, y, z)))
        right_verts.append(bm.verts.new((hw * scale_x, y, z)))

    bm.faces.new(left_verts)
    bm.faces.new(list(reversed(right_verts)))
    n = len(profile_yz)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([left_verts[i], right_verts[i], right_verts[j], left_verts[j]])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    if bevel > 0:
        mod = obj.modifiers.new(name="Bevel", type="BEVEL")
        mod.width = bevel
        mod.segments = segs
        bpy.ops.object.modifier_apply(modifier=mod.name)

    if smooth:
        bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def add_detailed_wheel(name, x, y, z, radius, width, m_tire, m_rim, m_chrome, m_caliper=None, spokes=5, dual=False):
    """Realistic wheel: rounded torus-like rubber tire, recessed alloy dish, 5-spoke rim, brake disc + caliper."""
    offsets = [-width * 0.56, width * 0.56] if dual else [0.0]
    side_sign = 1.0 if x >= 0 else -1.0

    for idx, dx in enumerate(offsets):
        wx = x + dx
        sfx = f"_{idx}" if dual else ""
        # Sculpted Tire
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=24, radius=radius, depth=width, location=(wx, y, z), rotation=(0, math.pi / 2, 0)
        )
        tire = bpy.context.active_object
        tire.name = f"{name}{sfx}_Tire"
        mod = tire.modifiers.new("Bevel", "BEVEL")
        mod.width = min(radius * 0.16, width * 0.28)
        mod.segments = 2
        bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.ops.object.shade_smooth()
        tire.data.materials.append(m_tire)

        # Alloy Rim Barrel
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=20, radius=radius * 0.64, depth=width * 0.88, location=(wx, y, z), rotation=(0, math.pi / 2, 0)
        )
        rim = bpy.context.active_object
        rim.name = f"{name}{sfx}_Rim"
        bpy.ops.object.shade_smooth()
        rim.data.materials.append(m_rim)

        # Outer Rim Lip + Spokes (only on outward wheel)
        if not dual or (side_sign > 0 and idx == 1) or (side_sign < 0 and idx == 0):
            lip_x = wx + side_sign * (width * 0.44)
            for s in range(spokes):
                ang = (2.0 * math.pi * s) / spokes
                sy = y + math.cos(ang) * radius * 0.30
                sz = z + math.sin(ang) * radius * 0.30
                add_box(
                    f"{name}{sfx}_RimSpoke{s}",
                    (0.035, radius * 0.52, radius * 0.11),
                    (lip_x, sy, sz),
                    m_chrome,
                    rot=(ang, 0, 0),
                    bevel=0.008,
                    segs=1,
                    smooth=True,
                )
            # Center Hubcap
            add_cyl(
                f"{name}{sfx}_Hub",
                radius * 0.18,
                0.06,
                (lip_x + side_sign * 0.01, y, z),
                m_chrome,
                rot=(0, math.pi / 2, 0),
                verts=12,
            )
            # Brake Disc + Caliper behind spokes
            add_cyl(
                f"{name}{sfx}_BrakeDisc",
                radius * 0.46,
                0.025,
                (wx + side_sign * (width * 0.22), y, z),
                m_chrome,
                rot=(0, math.pi / 2, 0),
                verts=16,
            )
            if m_caliper is not None:
                add_box(
                    f"{name}{sfx}_Caliper",
                    (0.06, radius * 0.22, radius * 0.32),
                    (wx + side_sign * (width * 0.25), y - radius * 0.28, z + radius * 0.12),
                    m_caliper,
                    bevel=0.01,
                    segs=1,
                )


def add_wheel_arch(name, x, y, z, radius, width, mat):
    """Dark recessed wheel well arch fender flare around each wheel."""
    for i in range(5):
        ang = math.radians(-18 + i * 45)
        ay = y + math.cos(ang) * (radius + 0.06)
        az = z + math.sin(ang) * (radius + 0.06)
        add_box(
            f"{name}_Arch{i}",
            (width, 0.24, 0.06),
            (x, ay, az),
            mat,
            rot=(ang - math.pi / 2, 0, 0),
            bevel=0.01,
            segs=1,
        )


def add_side_mirrors(y_pos, z_pos, half_w, m_body, m_dark, m_glass):
    for side in (-1, 1):
        # Stalk
        add_box(f"MirrorStalk_{side}", (0.14, 0.06, 0.05), (side * (half_w + 0.06), y_pos, z_pos), m_dark, bevel=0.01, segs=1)
        # Mirror housing
        add_box(f"MirrorCap_{side}", (0.16, 0.12, 0.10), (side * (half_w + 0.15), y_pos - 0.02, z_pos + 0.03), m_body, bevel=0.025, segs=2, smooth=True)
        # Mirror glass
        add_box(f"MirrorGlass_{side}", (0.14, 0.02, 0.08), (side * (half_w + 0.15), y_pos - 0.08, z_pos + 0.03), m_glass, bevel=0.0)


def add_forza_details(front_y, rear_y, plate_z, roof_z, roof_y, m_chrome, m_dark, has_exhaust=True, has_wipers=True, wiper_y=0.95, wiper_z=0.96, has_antenna=True):
    """Add authentic Forza Horizon finishing touches: Nepali red license plates, twin chrome exhaust tips, wipers, roof shark-fin antenna."""
    m_plate_red = make_mat("NepalPlateRed", (0.78, 0.07, 0.09), roughness=0.25, metallic=0.15)
    m_plate_txt = make_mat("NepalPlateWhite", (0.95, 0.96, 0.98), roughness=0.2, emission=(0.95, 0.96, 0.98), emission_strength=0.4)
    # Front & Rear Authentic Nepali Embossed License Plates (BA 99 PA)
    for tag, py, sy in [("FrontPlate", front_y, 0.012), ("RearPlate", rear_y, -0.012)]:
        add_box(tag, (0.44, 0.024, 0.13), (0, py, plate_z), m_plate_red, bevel=0.005, segs=1)
        add_box(f"{tag}_Text", (0.34, 0.012, 0.06), (0, py + sy, plate_z), m_plate_txt, bevel=0.0)
    # Twin Chrome Sports Exhaust Tips
    if has_exhaust:
        for side in (-1, 1):
            add_cyl(f"ExhaustTip_{side}", 0.055, 0.22, (side * 0.56, rear_y - 0.04, 0.28), m_chrome, rot=(math.pi / 2, 0, 0), verts=12)
    # Windshield Wiper Blades
    if has_wipers:
        for wx in (-0.34, 0.34):
            add_box(f"Wiper_{wx}", (0.52, 0.02, 0.022), (wx, wiper_y, wiper_z), m_dark, rot=(0, 0, 0.16), bevel=0.004, segs=1)
    # Aerodynamic Roof Shark-Fin Antenna
    if has_antenna:
        add_box("SharkFinAntenna", (0.045, 0.18, 0.09), (0, roof_y, roof_z + 0.045), m_dark, rot=(-0.28, 0, 0), bevel=0.01, segs=1)


def count_tris():
    total = 0
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            obj.data.calc_loop_triangles()
            total += len(obj.data.loop_triangles)
    return total


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    tris = count_tris()
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_draco_mesh_compression_enable=False,
    )
    log(f"Exported {filename} | {tris} tris | {os.path.getsize(path)} bytes")


# =========================================================================
# 1. TESLA MODEL S PLAID (Sleek Fastback EV Sedan — Sculpted & Realistic)
# =========================================================================
def build_tesla_plaid():
    clear_scene()
    m_paint = make_mat("TeslaCrimsonMetallic", (0.76, 0.04, 0.08), roughness=0.16, metallic=0.72)
    m_glass = make_mat("PanoramicGlass", (0.04, 0.06, 0.10), roughness=0.05, metallic=0.92)
    m_trim = make_mat("CarbonTrim", (0.06, 0.06, 0.07), roughness=0.35, metallic=0.45)
    m_chrome = make_mat("BrushedAlloy", (0.86, 0.88, 0.92), roughness=0.15, metallic=0.95)
    m_rim = make_mat("ArachnidRim", (0.14, 0.15, 0.17), roughness=0.25, metallic=0.88)
    m_tire = make_mat("MichelinTire", (0.04, 0.04, 0.05), roughness=0.86)
    m_caliper = make_mat("PlaidRedCaliper", (0.92, 0.06, 0.06), roughness=0.22, metallic=0.5)
    m_head = make_mat("LEDHeadlight", (0.95, 0.98, 1.0), roughness=0.08, emission=(0.95, 0.98, 1.0), emission_strength=4.5)
    m_tail = make_mat("LEDTaillight", (1.0, 0.06, 0.08), roughness=0.08, emission=(1.0, 0.06, 0.08), emission_strength=3.8)

    # Lower sculpted fastback chassis
    body_profile = [
        (-2.45, 0.34), (-2.38, 0.22), (2.36, 0.22), (2.48, 0.38),
        (2.42, 0.72), (1.35, 0.92), (0.85, 0.95), (-1.92, 0.98),
        (-2.38, 0.90), (-2.46, 0.62),
    ]
    add_extruded_profile("PlaidBody", body_profile, 1.94, m_paint, bevel=0.09, segs=3, taper_top=0.93)

    # Sculpted greenhouse cabin with tumblehome taper
    cabin_profile = [
        (-1.82, 0.92), (1.05, 0.90), (0.38, 1.40), (-0.72, 1.42), (-1.52, 1.12),
    ]
    add_extruded_profile("PlaidCabin", cabin_profile, 1.66, m_paint, bevel=0.06, segs=2, taper_top=0.82)

    # Panoramic Windshield + Roof + Rear Glass
    glass_profile = [
        (-1.74, 0.95), (1.02, 0.92), (0.36, 1.41), (-0.70, 1.43), (-1.48, 1.13),
    ]
    add_extruded_profile("PlaidGlass", glass_profile, 1.54, m_glass, bevel=0.04, segs=2, taper_top=0.84)

    # Side windows flush strip
    add_box("SideGlass", (1.68, 2.05, 0.34), (0, -0.25, 1.13), m_glass, bevel=0.02, segs=1)

    # Front Carbon Splitter + Intake Grille + Rear Diffuser + Carbon Lip Spoiler
    add_box("FrontSplitter", (1.92, 0.38, 0.08), (0, 2.34, 0.22), m_trim, bevel=0.02)
    add_box("FrontLowerGrille", (1.32, 0.14, 0.20), (0, 2.43, 0.38), m_trim, bevel=0.02)
    add_box("RearDiffuser", (1.84, 0.28, 0.18), (0, -2.38, 0.28), m_trim, bevel=0.02)
    add_box("CarbonSpoiler", (1.58, 0.18, 0.05), (0, -2.35, 0.96), m_trim, rot=(-0.18, 0, 0), bevel=0.015)

    # Side skirts & flush door handles
    for side in (-1, 1):
        add_box(f"SideSkirt_{side}", (0.08, 2.65, 0.10), (side * 0.97, 0.0, 0.25), m_trim, bevel=0.015)
        add_box(f"DoorHandleF_{side}", (0.04, 0.16, 0.03), (side * 0.96, 0.32, 0.80), m_trim, bevel=0.005)
        add_box(f"DoorHandleR_{side}", (0.04, 0.16, 0.03), (side * 0.96, -0.55, 0.82), m_trim, bevel=0.005)

    add_side_mirrors(0.68, 0.94, 0.88, m_paint, m_trim, m_glass)
    add_forza_details(2.47, -2.46, 0.44, 1.41, -0.78, m_chrome, m_trim, has_exhaust=False, wiper_y=0.98, wiper_z=0.96)
    # Sculpted Front Fog LEDs & Hood Power Crease
    add_box("HoodPowerDome", (0.86, 1.25, 0.05), (0, 1.62, 0.88), m_paint, rot=(0.12, 0, 0), bevel=0.03, segs=2, smooth=True)
    for side in (-1, 1):
        add_box(f"FogLED_{side}", (0.22, 0.08, 0.045), (side * 0.72, 2.45, 0.38), m_head, bevel=0.01)

    # Sharp Matrix LED Headlights & Wrap-around Taillights
    for side in (-1, 1):
        add_box(f"Headlight_{side}", (0.44, 0.18, 0.10), (side * 0.68, 2.38, 0.66), m_head, rot=(0.1, 0, -side * 0.18), bevel=0.02)
        add_box(f"Taillight_{side}", (0.52, 0.12, 0.11), (side * 0.66, -2.42, 0.78), m_tail, bevel=0.02)
    add_box("TailLightBar", (1.42, 0.06, 0.05), (0, -2.44, 0.78), m_tail, bevel=0.01)

    # Wheels + Arches
    for (wx, wy, nm) in [(-0.94, 1.48, "WheelFL"), (0.94, 1.48, "WheelFR"), (-0.94, -1.48, "WheelRL"), (0.94, -1.48, "WheelRR")]:
        add_detailed_wheel(nm, wx, wy, 0.36, 0.36, 0.28, m_tire, m_rim, m_chrome, m_caliper, spokes=5)
        add_wheel_arch(nm, wx, wy, 0.36, 0.38, 0.16, m_trim)

    export_glb("tesla_plaid.glb")


# =========================================================================
# 2. TESLA CYBERTRUCK (Brushed Stainless Steel Exoskeleton + Tonneau)
# =========================================================================
def build_tesla_cybertruck():
    clear_scene()
    m_steel = make_mat("BrushedSteel", (0.72, 0.75, 0.78), roughness=0.22, metallic=0.94)
    m_steel_dark = make_mat("SteelLower", (0.42, 0.45, 0.48), roughness=0.32, metallic=0.88)
    m_glass = make_mat("ArmorGlass", (0.04, 0.06, 0.10), roughness=0.05, metallic=0.92)
    m_trim = make_mat("CladdingBlack", (0.06, 0.06, 0.07), roughness=0.72, metallic=0.15)
    m_rim = make_mat("AeroRim", (0.10, 0.11, 0.13), roughness=0.35, metallic=0.75)
    m_chrome = make_mat("RimAccent", (0.65, 0.68, 0.72), roughness=0.22, metallic=0.9)
    m_tire = make_mat("AllTerrainTire", (0.04, 0.04, 0.05), roughness=0.88)
    m_head = make_mat("CyberLightBar", (0.95, 0.98, 1.0), roughness=0.05, emission=(0.95, 0.98, 1.0), emission_strength=5.5)
    m_tail = make_mat("CyberTailBar", (1.0, 0.05, 0.06), roughness=0.05, emission=(1.0, 0.05, 0.06), emission_strength=4.5)

    # Iconic sharp geometric Cybertruck silhouette
    ct_profile = [
        (-2.82, 0.48), (2.78, 0.48), (2.86, 1.12),
        (1.62, 1.38), (0.28, 1.88), (-2.80, 1.36), (-2.85, 0.96),
    ]
    add_extruded_profile("CyberBody", ct_profile, 2.08, m_steel, bevel=0.025, segs=1, smooth=False, taper_top=0.90)

    # Lower armored skidplate & bumpers
    add_box("FrontBumper", (2.12, 0.36, 0.34), (0, 2.74, 0.62), m_trim, bevel=0.02)
    add_box("RearBumper", (2.12, 0.32, 0.34), (0, -2.74, 0.62), m_trim, bevel=0.02)
    add_box("UnderSkid", (1.88, 5.2, 0.14), (0, 0, 0.42), m_steel_dark, bevel=0.02)

    # Vault Tonneau Cover + Windshield + Side Windows
    add_box("Windshield", (1.84, 1.48, 0.06), (0, 0.94, 1.63), m_glass, rot=(-0.36, 0, 0), bevel=0.01)
    add_box("VaultCover", (1.82, 2.42, 0.08), (0, -1.52, 1.56), m_trim, rot=(0.17, 0, 0), bevel=0.01)
    add_box("SideWindows", (2.06, 2.05, 0.38), (0, 0.08, 1.46), m_glass, bevel=0.01)

    # Full-width LED Lightbars
    add_box("HeadlightBar", (2.04, 0.08, 0.07), (0, 2.86, 1.10), m_head, bevel=0.01)
    add_box("TaillightBar", (2.04, 0.08, 0.08), (0, -2.84, 1.24), m_tail, bevel=0.01)

    # Triangular side mirrors + Nepali License Plates & Iconic Single Cyber Wiper
    add_side_mirrors(0.95, 1.30, 0.98, m_trim, m_trim, m_glass)
    add_forza_details(2.88, -2.86, 0.62, 1.88, -0.35, m_chrome, m_trim, has_exhaust=False, has_wipers=False, has_antenna=False)
    add_box("CyberMegaWiper", (0.04, 1.25, 0.03), (-0.78, 1.02, 1.56), m_trim, rot=(-0.36, 0, -0.06), bevel=0.005, segs=1)

    # Massive 35-inch All-Terrain Wheels + Trapezoidal Fender Flares
    for (wx, wy, nm) in [(-1.04, 1.78, "WheelFL"), (1.04, 1.78, "WheelFR"), (-1.04, -1.78, "WheelRL"), (1.04, -1.78, "WheelRR")]:
        add_detailed_wheel(nm, wx, wy, 0.46, 0.46, 0.34, m_tire, m_rim, m_chrome, None, spokes=7)
        add_wheel_arch(nm, wx, wy, 0.46, 0.49, 0.22, m_trim)

    export_glb("tesla_cybertruck.glb")


# =========================================================================
# 3. MAHINDRA SCORPIO S11 4x4 (Iconic Nepal Highway SUV)
# =========================================================================
def build_scorpio_suv():
    clear_scene()
    m_paint = make_mat("ScorpioPearlWhite", (0.92, 0.93, 0.95), roughness=0.18, metallic=0.45)
    m_cladding = make_mat("SUVCladding", (0.10, 0.11, 0.13), roughness=0.65, metallic=0.15)
    m_chrome = make_mat("ChromeGrille", (0.88, 0.90, 0.94), roughness=0.12, metallic=0.96)
    m_glass = make_mat("TintedGlass", (0.04, 0.07, 0.11), roughness=0.06, metallic=0.9)
    m_rim = make_mat("AlloyRim", (0.72, 0.75, 0.78), roughness=0.22, metallic=0.9)
    m_tire = make_mat("OffroadTire", (0.04, 0.04, 0.05), roughness=0.88)
    m_head = make_mat("ProjectorHead", (1.0, 0.97, 0.88), roughness=0.08, emission=(1.0, 0.96, 0.85), emission_strength=4.2)
    m_tail = make_mat("TowerTaillight", (1.0, 0.06, 0.08), roughness=0.08, emission=(1.0, 0.06, 0.08), emission_strength=3.6)

    # Muscular Scorpio SUV lower body
    body_profile = [
        (-2.22, 0.44), (2.22, 0.44), (2.28, 1.12), (1.12, 1.24),
        (-2.18, 1.24), (-2.24, 0.88),
    ]
    add_extruded_profile("ScorpioBody", body_profile, 1.88, m_paint, bevel=0.07, segs=2, taper_top=0.96)

    # Tall SUV Cabin + Hood Scoop
    cabin_profile = [
        (-2.14, 1.20), (1.08, 1.20), (0.64, 1.92), (-2.04, 1.92),
    ]
    add_extruded_profile("ScorpioCabin", cabin_profile, 1.76, m_paint, bevel=0.06, segs=2, taper_top=0.91)
    add_box("HoodScoop", (0.58, 0.56, 0.10), (0, 1.56, 1.24), m_paint, bevel=0.03, smooth=True)

    # Windshield, Rear Glass, Side Windows
    add_box("FrontWindshield", (1.58, 0.08, 0.68), (0, 0.88, 1.56), m_glass, rot=(-0.48, 0, 0), bevel=0.01)
    add_box("RearWindshield", (1.54, 0.08, 0.60), (0, -2.10, 1.56), m_glass, rot=(0.12, 0, 0), bevel=0.01)
    add_box("SideWindows", (1.78, 2.55, 0.54), (0, -0.68, 1.56), m_glass, bevel=0.01)

    # Iconic 7-slot Chrome Grille + Bullbar Bumper + Footsteps + Roof Rails
    add_box("GrilleBack", (1.16, 0.10, 0.34), (0, 2.26, 0.96), m_cladding, bevel=0.01)
    for gx in [-0.45, -0.30, -0.15, 0.0, 0.15, 0.30, 0.45]:
        add_box(f"GrilleSlot_{gx}", (0.06, 0.14, 0.32), (gx, 2.28, 0.96), m_chrome, bevel=0.01)
    add_box("FrontBumper", (1.94, 0.34, 0.32), (0, 2.22, 0.56), m_cladding, bevel=0.04)
    add_box("RearBumper", (1.94, 0.28, 0.30), (0, -2.20, 0.54), m_cladding, bevel=0.04)
    for side in (-1, 1):
        add_box(f"Footstep_{side}", (0.18, 1.95, 0.07), (side * 0.98, -0.1, 0.36), m_cladding, bevel=0.015)
        add_box(f"RoofRail_{side}", (0.06, 2.25, 0.08), (side * 0.72, -0.72, 1.97), m_cladding, bevel=0.015)
        add_box(f"Headlight_{side}", (0.34, 0.14, 0.20), (side * 0.74, 2.25, 0.98), m_head, bevel=0.02)
        # Signature tall vertical Scorpio D-pillar taillights
        add_box(f"Taillight_{side}", (0.16, 0.12, 0.86), (side * 0.84, -2.20, 1.24), m_tail, bevel=0.02)

    # Rear-mounted Spare Tire
    add_cyl("SpareTire", 0.38, 0.22, (0, -2.32, 1.02), m_tire, rot=(math.pi / 2, 0, 0), verts=20)
    add_cyl("SpareCover", 0.26, 0.24, (0, -2.33, 1.02), m_paint, rot=(math.pi / 2, 0, 0), verts=16)

    add_side_mirrors(0.75, 1.28, 0.88, m_paint, m_cladding, m_glass)
    add_forza_details(2.30, -2.28, 0.56, 1.92, -1.65, m_chrome, m_cladding, has_exhaust=True, wiper_y=1.08, wiper_z=1.24)
    for side in (-1, 1):
        add_cyl(f"FogLamp_{side}", 0.07, 0.06, (side * 0.72, 2.34, 0.56), m_head, rot=(math.pi / 2, 0, 0), verts=12)

    for (wx, wy, nm) in [(-0.92, 1.38, "WheelFL"), (0.92, 1.38, "WheelFR"), (-0.92, -1.35, "WheelRL"), (0.92, -1.35, "WheelRR")]:
        add_detailed_wheel(nm, wx, wy, 0.42, 0.42, 0.28, m_tire, m_rim, m_chrome, None, spokes=6)
        add_wheel_arch(nm, wx, wy, 0.42, 0.44, 0.18, m_cladding)

    export_glb("scorpio_suv.glb")


# =========================================================================
# 4. TOYOTA HIACE MICROBUS (Kathmandu / Pokhara Tourist Micro)
# =========================================================================
def build_hiace_micro():
    clear_scene()
    m_paint = make_mat("HiaceWhite", (0.94, 0.95, 0.97), roughness=0.22, metallic=0.28)
    m_stripe = make_mat("NepalBlueStripe", (0.06, 0.36, 0.78), roughness=0.30, metallic=0.25)
    m_bumper = make_mat("BumperDark", (0.12, 0.13, 0.15), roughness=0.62, metallic=0.15)
    m_chrome = make_mat("ChromeTrim", (0.86, 0.88, 0.92), roughness=0.14, metallic=0.94)
    m_glass = make_mat("VanGlass", (0.05, 0.08, 0.13), roughness=0.06, metallic=0.88)
    m_tire = make_mat("VanTire", (0.04, 0.04, 0.05), roughness=0.88)
    m_rim = make_mat("SteelRim", (0.72, 0.74, 0.76), roughness=0.28, metallic=0.85)
    m_head = make_mat("VanHeadlight", (1.0, 0.96, 0.84), roughness=0.08, emission=(1.0, 0.95, 0.82), emission_strength=4.0)
    m_tail = make_mat("VanTaillight", (1.0, 0.06, 0.08), roughness=0.08, emission=(1.0, 0.06, 0.08), emission_strength=3.5)

    # Sloped cab-over Toyota Hiace profile
    van_profile = [
        (-2.45, 0.36), (2.42, 0.36), (2.52, 0.92),
        (2.34, 1.32), (1.88, 2.12), (-2.38, 2.12), (-2.48, 1.48),
    ]
    add_extruded_profile("HiaceBody", van_profile, 1.82, m_paint, bevel=0.08, segs=3, taper_top=0.92)

    # Iconic Nepali Micro blue/gold side stripe + luggage roof rack
    add_box("SideStripe", (1.85, 4.78, 0.22), (0, -0.02, 0.84), m_stripe, bevel=0.01)
    add_box("RoofRackFrame", (1.42, 2.85, 0.08), (0, -0.35, 2.18), m_bumper, bevel=0.015)

    # Front windshield, side passenger windows, rear window
    add_box("Windshield", (1.62, 0.08, 0.74), (0, 2.12, 1.72), m_glass, rot=(-0.48, 0, 0), bevel=0.01)
    add_box("SideWindows", (1.84, 3.85, 0.58), (0, -0.25, 1.62), m_glass, bevel=0.01)
    add_box("RearWindow", (1.52, 0.08, 0.62), (0, -2.44, 1.66), m_glass, bevel=0.01)

    # Chrome Grille + Bumpers + Headlights + Taillights
    add_box("FrontGrille", (1.02, 0.08, 0.26), (0, 2.49, 0.88), m_chrome, bevel=0.015)
    add_box("FrontBumper", (1.88, 0.28, 0.30), (0, 2.44, 0.52), m_bumper, bevel=0.04)
    add_box("RearBumper", (1.88, 0.24, 0.28), (0, -2.42, 0.50), m_bumper, bevel=0.04)
    for side in (-1, 1):
        add_box(f"Headlight_{side}", (0.30, 0.12, 0.22), (side * 0.72, 2.48, 0.90), m_head, bevel=0.02)
        add_box(f"Taillight_{side}", (0.18, 0.10, 0.44), (side * 0.80, -2.45, 0.95), m_tail, bevel=0.02)

    add_side_mirrors(2.05, 1.38, 0.90, m_bumper, m_bumper, m_glass)
    add_forza_details(2.55, -2.49, 0.52, 2.12, -1.85, m_chrome, m_bumper, has_exhaust=True, wiper_y=2.30, wiper_z=1.35)

    for (wx, wy, nm) in [(-0.88, 1.45, "WheelFL"), (0.88, 1.45, "WheelFR"), (-0.88, -1.42, "WheelRL"), (0.88, -1.42, "WheelRR")]:
        add_detailed_wheel(nm, wx, wy, 0.36, 0.36, 0.24, m_tire, m_rim, m_chrome, None, spokes=5)
        add_wheel_arch(nm, wx, wy, 0.36, 0.38, 0.16, m_bumper)

    export_glb("hiace_micro.glb")


# =========================================================================
# 5. TATA 1613 NEPALI HIGHWAY CARGO TRUCK (Decorated Wooden Body + Chrome)
# =========================================================================
def build_tata_truck():
    clear_scene()
    m_cab = make_mat("TataCrimson", (0.78, 0.12, 0.07), roughness=0.26, metallic=0.45)
    m_wood = make_mat("CargoTeak", (0.46, 0.23, 0.08), roughness=0.68)
    m_gold = make_mat("TruckGold", (0.96, 0.72, 0.05), roughness=0.28, metallic=0.35)
    m_teal = make_mat("TruckTeal", (0.04, 0.54, 0.52), roughness=0.32, metallic=0.25)
    m_chassis = make_mat("HeavySteel", (0.08, 0.09, 0.11), roughness=0.58, metallic=0.55)
    m_chrome = make_mat("ChromeSteel", (0.88, 0.90, 0.94), roughness=0.14, metallic=0.95)
    m_glass = make_mat("CabGlass", (0.04, 0.07, 0.12), roughness=0.06, metallic=0.88)
    m_tire = make_mat("HeavyTire", (0.04, 0.04, 0.05), roughness=0.88)
    m_rim = make_mat("TruckRim", (0.78, 0.76, 0.70), roughness=0.32, metallic=0.82)
    m_head = make_mat("TruckHeadlight", (1.0, 0.95, 0.76), roughness=0.08, emission=(1.0, 0.94, 0.75), emission_strength=4.2)
    m_tail = make_mat("TruckTaillight", (1.0, 0.05, 0.08), roughness=0.08, emission=(1.0, 0.06, 0.08), emission_strength=3.6)

    # Steel ladder chassis + fuel tank
    add_box("ChassisFrame", (1.84, 6.7, 0.34), (0, -0.05, 0.68), m_chassis, bevel=0.03)
    add_cyl("FuelTank", 0.28, 1.25, (1.02, 0.1, 0.66), m_chassis, rot=(math.pi / 2, 0, 0), verts=14)

    # Classic Tata Nose + Cab
    cab_profile = [
        (0.85, 0.80), (3.35, 0.80), (3.42, 1.56),
        (2.30, 1.72), (1.92, 2.74), (0.85, 2.78),
    ]
    add_extruded_profile("TataCab", cab_profile, 2.26, m_cab, bevel=0.07, segs=2, taper_top=0.95)

    # Decorated Crown + Visor + Chrome Bullbar + Grille
    add_box("SunVisor", (2.34, 0.44, 0.10), (0, 2.08, 2.66), m_gold, rot=(0.24, 0, 0), bevel=0.02)
    add_box("CabCrown", (2.12, 1.18, 0.38), (0, 1.38, 2.96), m_teal, bevel=0.04)
    add_box("CabCrownGold", (2.18, 1.22, 0.10), (0, 1.38, 3.16), m_gold, bevel=0.02)
    add_box("FrontBumper", (2.36, 0.30, 0.32), (0, 3.42, 0.78), m_chrome, bevel=0.03)
    add_box("FrontGrille", (1.58, 0.10, 0.54), (0, 3.39, 1.24), m_chassis, bevel=0.015)
    for gz in [1.08, 1.20, 1.32, 1.44]:
        add_box(f"GrilleBar_{gz}", (1.50, 0.14, 0.04), (0, 3.41, gz), m_chrome, bevel=0.01)

    # Windshield + Cab Door Windows
    add_box("Windshield", (2.02, 0.08, 0.82), (0, 2.12, 2.22), m_glass, rot=(-0.34, 0, 0), bevel=0.01)
    add_box("CabSideGlass", (2.30, 0.88, 0.68), (0, 1.42, 2.24), m_glass, bevel=0.01)

    # Tall Exhaust Stack
    add_cyl("ExhaustStack", 0.06, 2.35, (-1.18, 0.80, 2.0), m_chrome, verts=12)

    # Wooden Cargo Bed with Decorative Bands
    add_box("CargoBox", (2.34, 4.25, 2.25), (0, -1.45, 2.02), m_wood, bevel=0.04)
    add_box("CargoGoldBand", (2.38, 4.28, 0.22), (0, -1.45, 1.28), m_gold, bevel=0.01)
    add_box("CargoTealBand", (2.38, 4.28, 0.22), (0, -1.45, 2.68), m_teal, bevel=0.01)
    for ry in [-3.2, -2.2, -1.2, -0.2, 0.6]:
        add_box(f"CargoRib_{ry}", (2.40, 0.10, 2.22), (0, ry, 2.02), m_chassis, bevel=0.01)

    # Headlights & Taillights
    for side in (-1, 1):
        add_cyl(f"Headlight_{side}", 0.14, 0.10, (side * 0.92, 3.40, 1.16), m_head, rot=(math.pi / 2, 0, 0), verts=14)
        add_box(f"Taillight_{side}", (0.34, 0.10, 0.14), (side * 0.88, -3.58, 0.82), m_tail, bevel=0.015)

    add_side_mirrors(1.92, 2.15, 1.15, m_chassis, m_chrome, m_glass)
    add_forza_details(3.52, -3.60, 0.76, 2.78, 1.10, m_chrome, m_chassis, has_exhaust=False, wiper_y=2.26, wiper_z=1.80, has_antenna=False)

    # Single Front Wheels + Dual Rear Heavy Wheels
    add_detailed_wheel("WheelFL", -1.08, 2.38, 0.52, 0.52, 0.34, m_tire, m_rim, m_chrome, None, spokes=6)
    add_detailed_wheel("WheelFR", 1.08, 2.38, 0.52, 0.52, 0.34, m_tire, m_rim, m_chrome, None, spokes=6)
    add_detailed_wheel("WheelRL", -0.96, -1.95, 0.52, 0.52, 0.32, m_tire, m_rim, m_chrome, None, spokes=6, dual=True)
    add_detailed_wheel("WheelRR", 0.96, -1.95, 0.52, 0.52, 0.32, m_tire, m_rim, m_chrome, None, spokes=6, dual=True)

    export_glb("tata_truck.glb")


# =========================================================================
# 6. MUGLIN TIPPER TRUCK (Heavy Yellow Construction Dump Truck)
# =========================================================================
def build_tipper_truck():
    clear_scene()
    m_yellow = make_mat("TipperYellow", (0.95, 0.64, 0.04), roughness=0.26, metallic=0.38)
    m_bed = make_mat("TipperSteel", (0.20, 0.22, 0.25), roughness=0.52, metallic=0.65)
    m_gravel = make_mat("GravelLoad", (0.38, 0.36, 0.33), roughness=0.92)
    m_chassis = make_mat("HeavyChassis", (0.08, 0.09, 0.11), roughness=0.62, metallic=0.5)
    m_chrome = make_mat("Chrome", (0.86, 0.88, 0.92), roughness=0.14, metallic=0.95)
    m_glass = make_mat("Glass", (0.04, 0.07, 0.12), roughness=0.06, metallic=0.88)
    m_tire = make_mat("HeavyTire", (0.04, 0.04, 0.05), roughness=0.88)
    m_rim = make_mat("YellowRim", (0.82, 0.58, 0.06), roughness=0.32, metallic=0.72)
    m_head = make_mat("Headlight", (1.0, 0.96, 0.80), roughness=0.08, emission=(1.0, 0.95, 0.78), emission_strength=4.2)
    m_tail = make_mat("Taillight", (1.0, 0.05, 0.08), roughness=0.08, emission=(1.0, 0.06, 0.08), emission_strength=3.6)

    add_box("Chassis", (1.92, 6.4, 0.36), (0, -0.05, 0.70), m_chassis, bevel=0.03)

    # Forward-control heavy tipper cab
    cab_profile = [
        (1.25, 0.82), (3.18, 0.82), (3.24, 1.72), (2.92, 2.78), (1.25, 2.82),
    ]
    add_extruded_profile("TipperCab", cab_profile, 2.36, m_yellow, bevel=0.07, segs=2, taper_top=0.96)
    add_box("Windshield", (2.10, 0.08, 0.82), (0, 3.06, 2.26), m_glass, rot=(-0.22, 0, 0), bevel=0.01)
    add_box("SideGlass", (2.40, 1.15, 0.68), (0, 2.15, 2.28), m_glass, bevel=0.01)
    add_box("FrontGrille", (1.84, 0.10, 0.58), (0, 3.22, 1.34), m_chassis, bevel=0.02)
    add_box("FrontBumper", (2.42, 0.34, 0.36), (0, 3.24, 0.78), m_chassis, bevel=0.03)

    # Ribbed steel hydraulic dump bed + gravel mound + cab guard canopy
    add_box("DumpBed", (2.36, 4.15, 1.72), (0, -1.25, 1.82), m_bed, bevel=0.04)
    add_box("CabCanopy", (2.34, 0.95, 0.14), (0, 1.15, 2.95), m_bed, rot=(0.12, 0, 0), bevel=0.02)
    add_box("GravelMound", (2.10, 3.75, 0.52), (0, -1.25, 2.82), m_gravel, bevel=0.18, segs=2, smooth=True)
    for ry in [-2.9, -2.0, -1.1, -0.2, 0.6]:
        add_box(f"BedRib_{ry}", (2.44, 0.12, 1.70), (0, ry, 1.82), m_yellow, bevel=0.015)

    for side in (-1, 1):
        add_box(f"Headlight_{side}", (0.34, 0.12, 0.18), (side * 0.92, 3.24, 1.02), m_head, bevel=0.02)
        add_box(f"Taillight_{side}", (0.36, 0.10, 0.14), (side * 0.88, -3.32, 0.84), m_tail, bevel=0.015)

    add_side_mirrors(2.82, 2.18, 1.20, m_chassis, m_chrome, m_glass)
    add_forza_details(3.36, -3.34, 0.76, 2.82, 1.60, m_chrome, m_chassis, has_exhaust=False, wiper_y=3.16, wiper_z=1.82, has_antenna=False)

    add_detailed_wheel("WheelFL", -1.10, 2.25, 0.54, 0.54, 0.36, m_tire, m_rim, m_chrome, None, spokes=6)
    add_detailed_wheel("WheelFR", 1.10, 2.25, 0.54, 0.54, 0.36, m_tire, m_rim, m_chrome, None, spokes=6)
    add_detailed_wheel("WheelRL", -0.98, -1.85, 0.54, 0.54, 0.34, m_tire, m_rim, m_chrome, None, spokes=6, dual=True)
    add_detailed_wheel("WheelRR", 0.98, -1.85, 0.54, 0.54, 0.34, m_tire, m_rim, m_chrome, None, spokes=6, dual=True)

    export_glb("tipper_truck.glb")


# =========================================================================
# 7. NEW: SAJHA YATAYAT CITY BUS (Iconic Green Kathmandu Bus)
# =========================================================================
def build_sajha_bus():
    clear_scene()
    m_green = make_mat("SajhaGreen", (0.04, 0.48, 0.24), roughness=0.24, metallic=0.32)
    m_white = make_mat("SajhaWhite", (0.94, 0.96, 0.95), roughness=0.22, metallic=0.2)
    m_trim = make_mat("BusTrim", (0.09, 0.10, 0.12), roughness=0.58, metallic=0.25)
    m_glass = make_mat("BusGlass", (0.04, 0.08, 0.12), roughness=0.05, metallic=0.9)
    m_chrome = make_mat("Chrome", (0.86, 0.88, 0.92), roughness=0.14, metallic=0.95)
    m_tire = make_mat("BusTire", (0.04, 0.04, 0.05), roughness=0.88)
    m_rim = make_mat("BusRim", (0.76, 0.78, 0.80), roughness=0.26, metallic=0.88)
    m_head = make_mat("BusHeadlight", (1.0, 0.96, 0.84), roughness=0.08, emission=(1.0, 0.95, 0.82), emission_strength=4.2)
    m_tail = make_mat("BusTaillight", (1.0, 0.05, 0.08), roughness=0.08, emission=(1.0, 0.06, 0.08), emission_strength=3.6)
    m_led = make_mat("DestBoardLED", (1.0, 0.62, 0.08), roughness=0.1, emission=(1.0, 0.62, 0.08), emission_strength=3.2)

    # Full-length modern city bus silhouette
    bus_profile = [
        (-4.35, 0.44), (4.25, 0.44), (4.42, 0.96),
        (4.32, 2.86), (4.05, 3.12), (-4.18, 3.12), (-4.40, 2.82),
    ]
    add_extruded_profile("SajhaBody", bus_profile, 2.44, m_green, bevel=0.10, segs=3, taper_top=0.96)

    # White upper roof band + AC Roof Pod + LED Destination Display
    add_box("WhiteStripe", (2.47, 8.55, 0.34), (0, -0.02, 1.38), m_white, bevel=0.01)
    add_box("RoofACPod", (1.68, 2.85, 0.28), (0, 0.25, 3.24), m_white, bevel=0.08, segs=2, smooth=True)
    add_box("DestBoard", (1.65, 0.08, 0.28), (0, 4.35, 2.74), m_led, bevel=0.01)

    # Large Panoramic Front Windshield, Side Passenger Windows + Pillars, Rear Window
    add_box("Windshield", (2.22, 0.10, 1.24), (0, 4.34, 1.96), m_glass, rot=(-0.08, 0, 0), bevel=0.02)
    add_box("SideWindows", (2.46, 7.65, 1.05), (0, -0.05, 2.15), m_glass, bevel=0.01)
    for py in [-3.2, -1.9, -0.6, 0.7, 2.0, 3.2]:
        add_box(f"WindowPillar_{py}", (2.48, 0.12, 1.08), (0, py, 2.15), m_trim, bevel=0.01)
    add_box("RearWindow", (2.05, 0.08, 0.92), (0, -4.38, 2.15), m_glass, bevel=0.01)

    # Bumpers, Headlights, Taillights, Long Bus Mirrors
    add_box("FrontBumper", (2.50, 0.30, 0.34), (0, 4.34, 0.62), m_trim, bevel=0.04)
    add_box("RearBumper", (2.50, 0.28, 0.34), (0, -4.34, 0.62), m_trim, bevel=0.04)
    for side in (-1, 1):
        add_box(f"Headlight_{side}", (0.38, 0.12, 0.20), (side * 0.92, 4.40, 0.96), m_head, bevel=0.02)
        add_box(f"Taillight_{side}", (0.24, 0.10, 0.56), (side * 0.98, -4.38, 1.06), m_tail, bevel=0.02)

    add_side_mirrors(4.28, 2.38, 1.22, m_trim, m_chrome, m_glass)
    add_forza_details(4.46, -4.44, 0.62, 3.12, -3.6, m_chrome, m_trim, has_exhaust=True, wiper_y=4.38, wiper_z=1.36, has_antenna=False)

    # Front Steer Wheels + Heavy Dual Rear Wheels
    add_detailed_wheel("WheelFL", -1.14, 2.55, 0.48, 0.48, 0.32, m_tire, m_rim, m_chrome, None, spokes=6)
    add_detailed_wheel("WheelFR", 1.14, 2.55, 0.48, 0.48, 0.32, m_tire, m_rim, m_chrome, None, spokes=6)
    add_detailed_wheel("WheelRL", -1.02, -2.35, 0.48, 0.48, 0.30, m_tire, m_rim, m_chrome, None, spokes=6, dual=True)
    add_detailed_wheel("WheelRR", 1.02, -2.35, 0.48, 0.48, 0.30, m_tire, m_rim, m_chrome, None, spokes=6, dual=True)

    export_glb("sajha_bus.glb")


# =========================================================================
# 8. NEW: KATHMANDU TAXI (Classic White-Body Black-Roof Maruti/Suzuki Taxi)
# =========================================================================
def build_ktm_taxi():
    clear_scene()
    m_white = make_mat("TaxiWhite", (0.94, 0.94, 0.92), roughness=0.20, metallic=0.25)
    m_black = make_mat("TaxiBlack", (0.06, 0.06, 0.07), roughness=0.28, metallic=0.35)
    m_yellow = make_mat("TaxiSignYellow", (0.98, 0.78, 0.04), roughness=0.18, emission=(0.98, 0.76, 0.06), emission_strength=1.8)
    m_trim = make_mat("TaxiTrim", (0.10, 0.10, 0.12), roughness=0.68)
    m_glass = make_mat("TaxiGlass", (0.04, 0.07, 0.11), roughness=0.06, metallic=0.88)
    m_chrome = make_mat("Chrome", (0.86, 0.88, 0.92), roughness=0.14, metallic=0.95)
    m_tire = make_mat("CarTire", (0.04, 0.04, 0.05), roughness=0.88)
    m_rim = make_mat("CarRim", (0.76, 0.78, 0.80), roughness=0.28, metallic=0.85)
    m_head = make_mat("CarHeadlight", (1.0, 0.96, 0.84), roughness=0.08, emission=(1.0, 0.95, 0.82), emission_strength=4.0)
    m_tail = make_mat("CarTaillight", (1.0, 0.06, 0.08), roughness=0.08, emission=(1.0, 0.06, 0.08), emission_strength=3.4)

    # Compact Kathmandu hatchback/sedan body
    body_profile = [
        (-1.82, 0.30), (1.84, 0.30), (1.90, 0.78), (1.02, 0.92), (-1.78, 0.94), (-1.86, 0.65),
    ]
    add_extruded_profile("TaxiBody", body_profile, 1.58, m_white, bevel=0.07, segs=2, taper_top=0.95)

    # Iconic Kathmandu Black-Top Cabin + Glowing Yellow TAXI Roof Sign
    cabin_profile = [
        (-1.58, 0.90), (0.92, 0.90), (0.48, 1.46), (-1.18, 1.46),
    ]
    add_extruded_profile("TaxiCabin", cabin_profile, 1.44, m_black, bevel=0.06, segs=2, taper_top=0.86)
    add_box("TaxiRoofSign", (0.56, 0.22, 0.16), (0, -0.15, 1.54), m_yellow, bevel=0.03)

    # Windows, Bumpers, Grille, Lights
    add_box("Windshield", (1.28, 0.07, 0.56), (0, 0.70, 1.18), m_glass, rot=(-0.56, 0, 0), bevel=0.01)
    add_box("RearGlass", (1.24, 0.07, 0.52), (0, -1.38, 1.18), m_glass, rot=(0.48, 0, 0), bevel=0.01)
    add_box("SideGlass", (1.46, 1.65, 0.42), (0, -0.32, 1.18), m_glass, bevel=0.01)
    add_box("FrontBumper", (1.62, 0.24, 0.24), (0, 1.84, 0.42), m_black, bevel=0.03)
    add_box("RearBumper", (1.62, 0.22, 0.24), (0, -1.80, 0.42), m_black, bevel=0.03)
    add_box("FrontGrille", (0.86, 0.08, 0.18), (0, 1.89, 0.64), m_trim, bevel=0.015)

    for side in (-1, 1):
        add_box(f"Headlight_{side}", (0.28, 0.12, 0.16), (side * 0.58, 1.86, 0.68), m_head, bevel=0.02)
        add_box(f"Taillight_{side}", (0.24, 0.10, 0.20), (side * 0.62, -1.82, 0.72), m_tail, bevel=0.02)

    add_side_mirrors(0.62, 0.96, 0.74, m_black, m_trim, m_glass)
    add_forza_details(1.92, -1.88, 0.42, 1.46, -0.95, m_chrome, m_trim, has_exhaust=True, wiper_y=0.92, wiper_z=0.92)

    for (wx, wy, nm) in [(-0.76, 1.16, "WheelFL"), (0.76, 1.16, "WheelFR"), (-0.76, -1.16, "WheelRL"), (0.76, -1.16, "WheelRR")]:
        add_detailed_wheel(nm, wx, wy, 0.30, 0.30, 0.20, m_tire, m_rim, m_chrome, None, spokes=4)
        add_wheel_arch(nm, wx, wy, 0.30, 0.32, 0.14, m_trim)

    export_glb("ktm_taxi.glb")


# =========================================================================
# 9. NEW: HONDA DIO / NTORQ NEPALI SCOOTER + RIDER
# =========================================================================
def build_dio_scooter():
    clear_scene()
    m_paint = make_mat("DioMatteCyan", (0.04, 0.56, 0.78), roughness=0.22, metallic=0.58)
    m_trim = make_mat("ScooterBlack", (0.07, 0.07, 0.08), roughness=0.62, metallic=0.15)
    m_seat = make_mat("ScooterSeat", (0.08, 0.08, 0.09), roughness=0.78)
    m_chrome = make_mat("Chrome", (0.86, 0.88, 0.92), roughness=0.14, metallic=0.95)
    m_tire = make_mat("ScooterTire", (0.04, 0.04, 0.05), roughness=0.88)
    m_rim = make_mat("ScooterRim", (0.14, 0.15, 0.17), roughness=0.28, metallic=0.82)
    m_head = make_mat("ScooterLED", (0.95, 0.98, 1.0), roughness=0.06, emission=(0.95, 0.98, 1.0), emission_strength=4.5)
    m_tail = make_mat("ScooterTail", (1.0, 0.06, 0.08), roughness=0.08, emission=(1.0, 0.06, 0.08), emission_strength=3.6)

    # Rider Materials
    m_skin = make_mat("RiderSkin", (0.68, 0.46, 0.32), roughness=0.65)
    m_helmet = make_mat("RiderHelmet", (0.94, 0.95, 0.96), roughness=0.16, metallic=0.35)
    m_visor = make_mat("RiderVisor", (0.04, 0.06, 0.10), roughness=0.05, metallic=0.92)
    m_jacket = make_mat("RiderJacket", (0.14, 0.18, 0.24), roughness=0.68)
    m_jeans = make_mat("RiderJeans", (0.12, 0.18, 0.32), roughness=0.78)

    # Front Apron + Floorboard + Rear Body Panel
    add_box("FrontApron", (0.44, 0.26, 0.62), (0, 0.52, 0.62), m_paint, rot=(-0.22, 0, 0), bevel=0.06, smooth=True)
    add_box("Floorboard", (0.42, 0.56, 0.10), (0, 0.08, 0.30), m_trim, bevel=0.02)
    add_box("RearBody", (0.46, 0.82, 0.38), (0, -0.44, 0.54), m_paint, bevel=0.07, smooth=True)
    add_box("Seat", (0.34, 0.72, 0.14), (0, -0.36, 0.78), m_seat, bevel=0.05, smooth=True)
    add_box("GrabRail", (0.38, 0.16, 0.05), (0, -0.78, 0.80), m_chrome, bevel=0.015)

    # Handlebar Cowl + Bars + Mirrors + Headlight + Taillight + Exhaust
    add_box("HandleCowl", (0.34, 0.22, 0.18), (0, 0.44, 1.02), m_paint, bevel=0.04, smooth=True)
    add_cyl("Handlebar", 0.02, 0.66, (0, 0.40, 1.02), m_trim, rot=(0, math.pi / 2, 0), verts=10)
    add_box("FrontHeadlight", (0.28, 0.08, 0.14), (0, 0.64, 0.76), m_head, rot=(-0.22, 0, 0), bevel=0.02)
    add_box("RearTaillight", (0.22, 0.08, 0.12), (0, -0.84, 0.66), m_tail, bevel=0.02)
    add_cyl("Exhaust", 0.055, 0.46, (0.22, -0.52, 0.30), m_trim, rot=(math.pi / 2 - 0.15, 0, 0), verts=12)
    add_cyl("FrontFork", 0.028, 0.48, (0, 0.58, 0.42), m_chrome, rot=(-0.26, 0, 0), verts=10)

    for side in (-1, 1):
        add_cyl(f"MirrorStalk_{side}", 0.008, 0.18, (side * 0.26, 0.42, 1.14), m_chrome, rot=(0, -side * 0.25, 0), verts=8)
        add_box(f"Mirror_{side}", (0.11, 0.04, 0.07), (side * 0.30, 0.42, 1.24), m_trim, bevel=0.015)

    # 10-inch Scooter Wheels (Z = 0 ground contact)
    add_detailed_wheel("WheelF", 0.0, 0.64, 0.24, 0.24, 0.12, m_tire, m_rim, m_chrome, None, spokes=5)
    add_detailed_wheel("WheelR", 0.0, -0.56, 0.24, 0.24, 0.13, m_tire, m_rim, m_chrome, None, spokes=5)

    # Seated Upright Nepali Scooter Rider (Rider_ prefix so parked scooters hide rider!)
    add_box("Rider_Torso", (0.34, 0.22, 0.46), (0, -0.24, 1.14), m_jacket, rot=(-0.08, 0, 0), bevel=0.06, smooth=True)
    add_cyl("Rider_Head", 0.12, 0.22, (0, -0.20, 1.50), m_helmet, verts=16)
    add_box("Rider_Visor", (0.20, 0.12, 0.09), (0, -0.10, 1.51), m_visor, bevel=0.02, smooth=True)
    for side in (-1, 1):
        add_cyl(f"Rider_Arm_{side}", 0.045, 0.56, (side * 0.22, 0.08, 1.14), m_jacket, rot=(1.32, 0, -side * 0.18), verts=10)
        add_cyl(f"Rider_Thigh_{side}", 0.065, 0.42, (side * 0.12, -0.08, 0.82), m_jeans, rot=(1.42, 0, 0), verts=10)
        add_cyl(f"Rider_Shin_{side}", 0.052, 0.44, (side * 0.13, 0.12, 0.56), m_jeans, rot=(0.12, 0, 0), verts=10)

    export_glb("dio_scooter.glb")


if __name__ == "__main__":
    if os.path.exists(LOG_PATH):
        os.remove(LOG_PATH)
    log("Starting Realistic v2 Vehicle & Nepal Traffic Generation (Blender 5.3)...")
    try:
        build_tesla_plaid()
        build_tesla_cybertruck()
        build_scorpio_suv()
        build_hiace_micro()
        build_tata_truck()
        build_tipper_truck()
        build_sajha_bus()
        build_ktm_taxi()
        build_dio_scooter()
        log("ALL_VEHICLES_V2_OK")
    except Exception as e:
        log("ERROR: " + str(e))
        log(traceback.format_exc())
        raise
