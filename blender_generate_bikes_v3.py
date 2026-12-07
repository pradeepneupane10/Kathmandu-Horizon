import bpy
import math
import os
import traceback
from mathutils import Vector

OUT_DIR = r"C:\Users\om prakash\.gemini\antigravity\scratch\kathmandu-chaos\assets"
os.makedirs(OUT_DIR, exist_ok=True)
LOG_PATH = os.path.join(OUT_DIR, "blender_bikes_v3.log")


def log(msg):
    with open(LOG_PATH, "a", encoding="utf-8") as f:
        f.write(msg + "\n")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.4, metallic=0.0, emission=None, emission_strength=0.0):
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


def add_box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.02, smooth=False):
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


def add_cyl(name, r, d, loc, mat, rot=(0, 0, 0), verts=16):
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


def add_tube(name, p1, p2, r1, r2, mat, cap=True):
    dx, dy, dz = p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]
    length = math.sqrt(dx * dx + dy * dy + dz * dz)
    if length < 1e-4:
        return None
    mid = ((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2)
    bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=r1, radius2=r2, depth=length, location=mid)
    obj = bpy.context.active_object
    obj.name = name
    vec = Vector((dx, dy, dz)).normalized()
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(vec)
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    if cap:
        add_sphere(name + "_J1", r1 * 0.96, p1, (1, 1, 1), mat)
        add_sphere(name + "_J2", r2 * 0.96, p2, (1, 1, 1), mat)
    return obj


def add_realistic_bike_wheel(prefix, y_pos, major_r, tube_r, m_tire, m_rim, m_disc, m_caliper):
    """Builds a true pneumatic torus tire + 5-spoke alloy rim + stainless brake disc + caliper."""
    z_center = major_r + tube_r
    # 1. Rounded pneumatic motorcycle tire (Torus rotated to YZ plane!)
    bpy.ops.mesh.primitive_torus_add(
        major_segments=32, minor_segments=14,
        major_radius=major_r, minor_radius=tube_r,
        location=(0, y_pos, z_center),
        rotation=(0, math.pi / 2, 0)
    )
    tire = bpy.context.active_object
    tire.name = prefix + "_Tire"
    bpy.ops.object.shade_smooth()
    tire.data.materials.append(m_tire)

    # 2. Inner Alloy Rim Barrel
    bpy.ops.mesh.primitive_torus_add(
        major_segments=28, minor_segments=10,
        major_radius=major_r - tube_r * 0.68, minor_radius=tube_r * 0.34,
        location=(0, y_pos, z_center),
        rotation=(0, math.pi / 2, 0)
    )
    rim = bpy.context.active_object
    rim.name = prefix + "_Rim"
    bpy.ops.object.shade_smooth()
    rim.data.materials.append(m_rim)

    # 3. 5 Alloy Spokes + Center Axle Hub
    spoke_len = (major_r - tube_r * 0.65) * 1.9
    for i in range(5):
        ang = (i / 5.0) * math.pi
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, y_pos, z_center), rotation=(ang, 0, 0))
        sp = bpy.context.active_object
        sp.name = f"{prefix}_Rim_S{i}"
        sp.scale = (0.032, spoke_len, 0.026)
        bpy.ops.object.transform_apply(scale=True)
        sp.data.materials.append(m_rim)

    hub = add_cyl(prefix + "_Hub", 0.055, tube_r * 1.75, (0, y_pos, z_center), m_rim, rot=(0, math.pi / 2, 0), verts=16)

    # 4. Gleaming Stainless Brake Rotor Disc + Brake Caliper!
    disc = add_cyl(prefix + "_Rim_Disc", major_r * 0.64, 0.014, (tube_r * 0.85, y_pos, z_center), m_disc, rot=(0, math.pi / 2, 0), verts=24)
    add_box(prefix + "_Caliper", (0.045, 0.09, 0.07), (tube_r * 0.9, y_pos - 0.14, z_center + 0.05), m_caliper, bevel=0.01, smooth=True)
    return z_center


def build_realistic_nepali_rider(style):
    m_skin = make_mat("NepaliSkin", (0.52, 0.34, 0.22), roughness=0.58)
    m_hair = make_mat("DarkHair", (0.04, 0.03, 0.03), roughness=0.72)
    m_jacket = make_mat("RidingJacket", style["jacket"], roughness=0.52, metallic=0.06)
    m_trim = make_mat("JacketTrim", style["trim"], roughness=0.4)
    m_jeans = make_mat("DenimJeans", (0.08, 0.12, 0.20), roughness=0.84)
    m_boot = make_mat("RidingBoot", (0.06, 0.05, 0.05), roughness=0.6)
    m_glove = make_mat("Glove", (0.05, 0.05, 0.06), roughness=0.65)
    m_bag = make_mat("NepaliBackpack", (0.14, 0.16, 0.19), roughness=0.76)
    m_red = make_mat("NepalPatch", (0.86, 0.08, 0.22), roughness=0.45)
    m_helmet = make_mat("HelmetShell", style["helmet"], roughness=0.12, metallic=0.48)
    m_visor = make_mat("TintedVisor", (0.03, 0.04, 0.07), roughness=0.04, metallic=0.94)

    classic = style["classic"]
    pelvis_y = -0.30 if classic else -0.28
    pelvis_z = 0.88 if classic else 0.90
    chest_y = -0.20 if classic else -0.04
    chest_z = 1.30 if classic else 1.26
    head_y = -0.14 if classic else 0.08
    head_z = 1.60 if classic else 1.54
    lean_rad = -0.14 if classic else -0.45

    add_sphere("RiderPelvis", 0.155, (0, pelvis_y, pelvis_z), (1.16, 0.88, 0.78), m_jeans)
    add_tube("RiderSpine", (0, pelvis_y, pelvis_z + 0.04), (0, chest_y, chest_z), 0.14, 0.18, m_jacket)
    add_sphere("RiderChest", 0.175, (0, chest_y, chest_z - 0.02), (1.26, 0.78, 1.04), m_jacket, rot=(lean_rad, 0, 0))
    add_cyl("Collar", 0.092, 0.075, (0, (chest_y + head_y) * 0.5, chest_z + 0.13), m_trim, rot=(lean_rad, 0, 0), verts=14)

    # Compact Nepali Backpack + Nepal Crimson Patch
    bag_y = chest_y - 0.16
    bag_z = chest_z + (0.03 if not classic else -0.03)
    add_box("Backpack", (0.27, 0.12, 0.35), (0, bag_y, bag_z), m_bag, rot=(lean_rad, 0, 0), bevel=0.045, smooth=True)
    add_box("FlagPatch", (0.08, 0.02, 0.065), (0, bag_y - 0.065, bag_z + 0.05), m_red, rot=(lean_rad, 0, 0), bevel=0.005)

    # Sculpted Head & Helmet
    add_tube("Neck", (0, chest_y + 0.03, chest_z + 0.10), (0, head_y, head_z - 0.07), 0.065, 0.06, m_skin)
    add_sphere("Head", 0.112, (0, head_y, head_z), (0.88, 1.0, 1.12), m_skin)
    add_sphere("Hair", 0.11, (0, head_y - 0.022, head_z + 0.01), (0.90, 0.94, 1.0), m_hair)

    if classic:
        add_sphere("RetroHelmet", 0.145, (0, head_y - 0.01, head_z + 0.035), (0.96, 1.06, 0.96), m_helmet)
        add_box("GoggleBand", (0.28, 0.25, 0.042), (0, head_y - 0.01, head_z + 0.04), m_glove, bevel=0.01)
        for sx in (-0.055, 0.055):
            add_cyl(f"Goggle_{sx}", 0.04, 0.03, (sx, head_y + 0.122, head_z + 0.03), m_visor, rot=(math.pi / 2, 0, 0), verts=14)
        add_cyl("Muffler", 0.10, 0.07, (0, (chest_y + head_y) * 0.5 + 0.01, chest_z + 0.14), m_red, rot=(lean_rad, 0, 0), verts=16)
    else:
        add_sphere("AeroHelmet", 0.154, (0, head_y + 0.005, head_z + 0.02), (0.94, 1.16, 1.02), m_helmet)
        add_box("HelmetChin", (0.20, 0.14, 0.095), (0, head_y + 0.11, head_z - 0.05), m_helmet, rot=(0.2, 0, 0), bevel=0.04, smooth=True)
        add_sphere("AeroVisor", 0.138, (0, head_y + 0.045, head_z + 0.025), (0.95, 1.02, 0.62), m_visor)
        add_box("Spoiler", (0.14, 0.08, 0.045), (0, head_y - 0.145, head_z + 0.04), m_trim, rot=(-0.3, 0, 0), bevel=0.015)

    # Articulated Arms gripping handlebars at y = 0.45, z = 1.02
    for side in (-1, 1):
        sh = (side * 0.205, chest_y + 0.02, chest_z + 0.06)
        el = (side * 0.28, (chest_y + 0.44) * 0.46, chest_z - 0.14)
        ha = (side * 0.34, 0.45, 1.02)
        add_tube(f"UA_{side}", sh, el, 0.066, 0.054, m_jacket)
        add_tube(f"FA_{side}", el, ha, 0.053, 0.042, m_jacket)
        add_sphere(f"Glv_{side}", 0.05, ha, (1.0, 1.12, 0.88), m_glove)

    # Articulated Legs hugging fuel tank -> boots on footpegs
    for side in (-1, 1):
        hp = (side * 0.135, pelvis_y + 0.02, pelvis_z - 0.02)
        kn = (side * 0.215, 0.11, 0.70)
        an = (side * 0.19, -0.14 if not classic else 0.02, 0.36)
        add_tube(f"Th_{side}", hp, kn, 0.088, 0.07, m_jeans)
        add_tube(f"Sh_{side}", kn, an, 0.066, 0.05, m_jeans)
        add_box(f"Bt_{side}", (0.095, 0.24, 0.095), (side * 0.19, an[1] + 0.06, 0.33), m_boot, bevel=0.03, smooth=True)


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_apply=True)
    log(f"Exported {filename} ({os.path.getsize(path)} bytes)")


def build_realistic_motorcycle(filename, style):
    clear_scene()
    m_tire = make_mat("BikeTire", (0.035, 0.035, 0.04), roughness=0.86)
    m_rim = make_mat("BikeRim", style["rim"], roughness=0.22, metallic=0.86)
    m_disc = make_mat("BrakeDisc", (0.82, 0.84, 0.88), roughness=0.2, metallic=0.95)
    m_caliper = make_mat("Caliper", (0.88, 0.12, 0.12), roughness=0.28, metallic=0.6)
    m_frame = make_mat("BikeFrame", style["frame"], roughness=0.3, metallic=0.7)
    m_engine = make_mat("EngineAlloy", (0.16, 0.17, 0.20), roughness=0.4, metallic=0.82)
    m_tank = make_mat("BikeTank", style["tank"], roughness=0.14, metallic=0.78)
    m_seat = make_mat("BikeSeat", (0.06, 0.06, 0.07), roughness=0.82)
    m_chrome = make_mat("Chrome", (0.90, 0.92, 0.95), roughness=0.12, metallic=0.96)
    m_fork = make_mat("USDFork", style.get("fork", (0.86, 0.72, 0.26)), roughness=0.18, metallic=0.92)
    m_shock = make_mat("MonoShock", (0.92, 0.14, 0.12), roughness=0.35, metallic=0.4)
    m_head = make_mat("Headlight", (0.96, 0.99, 1.0), roughness=0.05, emission=(0.96, 0.99, 1.0), emission_strength=4.8)
    m_tail = make_mat("Taillight", (1.0, 0.06, 0.1), roughness=0.08, emission=(1.0, 0.08, 0.12), emission_strength=4.0)
    m_screen = make_mat("TFTDisplay", (0.08, 0.72, 0.95), roughness=0.1, emission=(0.08, 0.65, 0.9), emission_strength=2.2)
    m_visor = make_mat("Windscreen", (0.03, 0.04, 0.07), roughness=0.06, metallic=0.9)

    # 1. Realistic Pneumatic Torus Wheels + 5-Spoke Rims + Brake Discs + Calipers
    z_f = add_realistic_bike_wheel("FL", 0.76, 0.255, 0.085, m_tire, m_rim, m_disc, m_caliper)
    z_r = add_realistic_bike_wheel("RL", -0.74, 0.25, 0.105, m_tire, m_rim, m_disc, m_caliper)

    # 2. Dual Aluminum Swingarm + Visible Red Monoshock Spring!
    for sx in (-0.14, 0.14):
        add_tube(f"Swingarm_{sx}", (sx, -0.74, z_r), (sx * 0.85, -0.14, 0.44), 0.028, 0.036, m_engine, cap=False)
    add_tube("Monoshock", (0, -0.34, 0.48), (0, -0.18, 0.76), 0.038, 0.038, m_shock, cap=False)

    # 3. Exposed Trellis / Perimeter Frame + Finned Engine Block + Radiator + Belly Pan!
    for sx in (-0.14, 0.14):
        add_tube(f"FrameTop_{sx}", (sx, -0.18, 0.74), (sx * 0.7, 0.50, 0.92), 0.024, 0.024, m_frame, cap=False)
        add_tube(f"FrameBot_{sx}", (sx, -0.14, 0.44), (sx * 0.85, 0.36, 0.56), 0.022, 0.022, m_frame, cap=False)
    # Finned Engine Cylinder + Crankcase
    add_box("Crankcase", (0.28, 0.44, 0.26), (0, 0.04, 0.42), m_engine, bevel=0.04, smooth=True)
    add_cyl("CylinderHead", 0.11, 0.26, (0, 0.18, 0.62), m_engine, rot=(-0.25, 0, 0), verts=14)
    add_box("Radiator", (0.30, 0.06, 0.26), (0, 0.44, 0.58), m_seat, rot=(-0.22, 0, 0), bevel=0.01)
    if not style["classic"]:
        add_box("BellyPan", (0.26, 0.52, 0.14), (0, 0.12, 0.26), m_tank, rot=(-0.1, 0, 0), bevel=0.03, smooth=True)

    # 4. Inverted USD Front Forks + Triple Clamps + Handlebars + Mirrors + TFT Meter!
    for sx in (-0.11, 0.11):
        add_tube(f"ForkUpper_{sx}", (sx, 0.54, 0.98), (sx, 0.68, 0.62), 0.026, 0.024, m_fork, cap=False)
        add_tube(f"ForkLower_{sx}", (sx, 0.68, 0.62), (sx, 0.76, z_f), 0.021, 0.021, m_chrome, cap=False)
        # Side Rear-View Mirrors on stalks!
        add_tube(f"MirrorStalk_{sx}", (sx * 2.1, 0.46, 1.03), (sx * 3.0, 0.48, 1.18), 0.008, 0.008, m_seat, cap=False)
        add_box(f"MirrorHead_{sx}", (0.11, 0.03, 0.065), (sx * 3.2, 0.48, 1.19), m_seat, bevel=0.01, smooth=True)

    add_box("TripleClamp", (0.26, 0.08, 0.04), (0, 0.54, 0.98), m_engine, bevel=0.01)
    add_cyl("Handlebar", 0.018, 0.74, (0, 0.46, 1.02), m_engine, rot=(0, math.pi / 2, 0), verts=12)
    add_box("TFTMeter", (0.14, 0.08, 0.03), (0, 0.58, 1.05), m_screen, rot=(0.5, 0, 0), bevel=0.008)
    # Front Mudguard hugging the torus tire
    add_sphere("FrontFender", 0.24, (0, 0.74, 0.58), (0.34, 0.95, 0.36), m_tank)

    # 5. Sculpted Contoured Fuel Tank + Muscular Tank Shrouds!
    add_sphere("FuelTankCore", 0.26, (0, 0.24, 0.89), (0.82 if not style["classic"] else 0.68, 1.38, 0.68), m_tank, rot=(-0.12, 0, 0))
    if not style["classic"]:
        for sx in (-0.19, 0.19):
            add_box(f"TankShroud_{sx}", (0.06, 0.38, 0.24), (sx, 0.36, 0.82), m_tank, rot=(-0.32, 0, sx * 0.4), bevel=0.02, smooth=True)

    # 6. Stepped Sport Seat + Tail Section + Rear Mudguard / License Plate!
    add_box("RiderSeat", (0.28, 0.44, 0.10), (0, -0.26, 0.82), m_seat, rot=(0.06, 0, 0), bevel=0.04, smooth=True)
    add_box("PillionSeat", (0.22, 0.34, 0.09), (0, -0.62, 0.90), m_seat, rot=(0.14, 0, 0), bevel=0.03, smooth=True)
    add_box("TailFairing", (0.24, 0.48, 0.14), (0, -0.68, 0.86), m_tank, rot=(0.24, 0, 0), bevel=0.04, smooth=True)
    add_box("TailTidy", (0.12, 0.24, 0.04), (0, -0.96, 0.74), m_seat, rot=(0.85, 0, 0), bevel=0.01)
    add_box("NumberPlate", (0.16, 0.02, 0.10), (0, -1.03, 0.66), m_chrome, rot=(0.35, 0, 0), bevel=0.004)
    add_box("TailLight", (0.16, 0.05, 0.07), (0, -0.94, 0.92), m_tail, bevel=0.01)

    # 7. Exhaust Header Pipe + Realistic Silencer Can + Chrome Heat Shield
    add_tube("ExhaustHeader", (0.11, 0.24, 0.56), (0.16, 0.05, 0.30), 0.024, 0.024, m_chrome, cap=False)
    if style["classic"]:
        add_cyl("BulletPeashooter", 0.048, 1.15, (0.20, -0.42, 0.36), m_chrome, rot=(math.pi / 2, 0, 0), verts=16)
        add_cyl("RoundHLHousing", 0.12, 0.14, (0, 0.66, 0.94), m_chrome, rot=(math.pi / 2, 0, 0), verts=18)
        add_cyl("RoundHLLens", 0.105, 0.03, (0, 0.74, 0.94), m_head, rot=(math.pi / 2, 0, 0), verts=18)
    else:
        add_cyl("SportMuffler", 0.058, 0.64, (0.21, -0.46, 0.52), m_seat, rot=(1.18, 0, 0), verts=16)
        add_cyl("HeatShield", 0.062, 0.36, (0.22, -0.42, 0.50), m_chrome, rot=(1.18, 0, 0), verts=12)
        if style["faired"]:
            add_box("PulsarFairing", (0.40, 0.50, 0.44), (0, 0.60, 0.94), m_tank, rot=(-0.28, 0, 0), bevel=0.07, smooth=True)
            add_box("Windscreen", (0.32, 0.30, 0.22), (0, 0.54, 1.18), m_visor, rot=(-0.58, 0, 0), bevel=0.02)
            add_box("ProjectorHL", (0.20, 0.07, 0.20), (0, 0.85, 0.91), m_head, bevel=0.02)
        else:
            add_box("HeadCowl", (0.28, 0.22, 0.26), (0, 0.66, 0.92), m_tank, rot=(-0.24, 0, 0), bevel=0.05, smooth=True)
            add_box("LEDHead", (0.22, 0.07, 0.15), (0, 0.77, 0.91), m_head, bevel=0.02)

    # 8. Mount Realistic Sculpted Nepali Rider!
    build_realistic_nepali_rider(style)
    export_glb(filename)


if __name__ == "__main__":
    try:
        if os.path.exists(LOG_PATH):
            os.remove(LOG_PATH)
        log("Starting Ultra-Detailed Blender Motorcycle Generation (v3)...")
        build_realistic_motorcycle("bike_fz.glb", {
            "tank": (0.05, 0.16, 0.48), "frame": (0.12, 0.13, 0.16), "rim": (0.14, 0.16, 0.20),
            "fork": (0.22, 0.24, 0.28), "jacket": (0.10, 0.13, 0.18), "trim": (0.16, 0.46, 0.85),
            "helmet": (0.08, 0.22, 0.58), "classic": False, "faired": False,
        })
        build_realistic_motorcycle("bike_pulsar220.glb", {
            "tank": (0.05, 0.05, 0.07), "frame": (0.76, 0.06, 0.10), "rim": (0.18, 0.18, 0.20),
            "fork": (0.25, 0.26, 0.28), "jacket": (0.12, 0.10, 0.12), "trim": (0.82, 0.08, 0.14),
            "helmet": (0.78, 0.08, 0.12), "classic": False, "faired": True,
        })
        build_realistic_motorcycle("bike_bullet.glb", {
            "tank": (0.04, 0.04, 0.05), "frame": (0.08, 0.08, 0.10), "rim": (0.88, 0.90, 0.94),
            "fork": (0.86, 0.88, 0.92), "jacket": (0.28, 0.17, 0.09), "trim": (0.86, 0.66, 0.12),
            "helmet": (0.12, 0.10, 0.09), "classic": True, "faired": False,
        })
        build_realistic_motorcycle("bike_duke390.glb", {
            "tank": (0.96, 0.36, 0.02), "frame": (0.98, 0.38, 0.02), "rim": (0.96, 0.36, 0.02),
            "fork": (0.88, 0.72, 0.22), "jacket": (0.09, 0.10, 0.12), "trim": (0.96, 0.38, 0.02),
            "helmet": (0.96, 0.38, 0.02), "classic": False, "faired": False,
        })
        build_realistic_motorcycle("bike_mt15.glb", {
            "tank": (0.14, 0.16, 0.20), "frame": (0.08, 0.10, 0.12), "rim": (0.04, 0.82, 0.88),
            "fork": (0.88, 0.72, 0.22), "jacket": (0.09, 0.12, 0.15), "trim": (0.04, 0.82, 0.88),
            "helmet": (0.05, 0.75, 0.82), "classic": False, "faired": False,
        })
        log("ALL_BIKES_V3_OK")
    except Exception:
        log("ERROR:\n" + traceback.format_exc())
        raise
