import bpy
import bmesh
import math
import os
import traceback

OUT_DIR = r"C:\Users\om prakash\.gemini\antigravity\scratch\kathmandu-chaos\assets"
os.makedirs(OUT_DIR, exist_ok=True)
LOG_PATH = os.path.join(OUT_DIR, "blender_bikes_v2.log")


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


def add_cyl(name, r, d, loc, mat, rot=(0, 0, 0), verts=16, smooth=True):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    if smooth:
        bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def add_sphere(name, r, loc, scale, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=r, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def add_limb_segment(name, p1, p2, r1, r2, mat):
    """Connects two 3D points p1 -> p2 with a smooth tapered anatomical limb segment + rounded joint caps."""
    v1 = bmesh.ops
    dx, dy, dz = p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]
    length = math.sqrt(dx * dx + dy * dy + dz * dz)
    if length < 1e-4:
        return
    mid = ((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2)

    bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=r1, radius2=r2, depth=length, location=mid)
    obj = bpy.context.active_object
    obj.name = name
    # Align local +Z to vector (dx, dy, dz)
    from mathutils import Vector
    vec = Vector((dx, dy, dz)).normalized()
    quat = Vector((0, 0, 1)).rotation_difference(vec)
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = quat
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)

    # Smooth spherical joint caps at both ends
    add_sphere(name + "_J1", r1 * 0.98, p1, (1, 1, 1), mat)
    add_sphere(name + "_J2", r2 * 0.98, p2, (1, 1, 1), mat)


def build_realistic_nepali_rider(style):
    """
    Anatomically proportioned, realistic Nepali motorcycle rider:
    - Tapered athletic torso with leather/denim jacket, collar & subtle Nepali backpack
    - 2-segment articulated arms (shoulder -> elbow -> gloved hand gripping handlebar)
    - 2-segment articulated legs (hip -> knee hugging tank -> boot on footpeg)
    - Realistic South-Asian/Nepali skin tone neck & jaw, dark hair, sculpted aerodynamic helmet
      (or classic open-face helmet + goggles + muffler for Bullet 350!)
    """
    m_skin = make_mat("NepaliSkin", (0.52, 0.34, 0.22), roughness=0.58)
    m_hair = make_mat("DarkHair", (0.04, 0.03, 0.03), roughness=0.72)
    m_jacket = make_mat("RidingJacket", style["jacket"], roughness=0.55, metallic=0.05)
    m_jacket_trim = make_mat("JacketTrim", style["trim"], roughness=0.45)
    m_jeans = make_mat("DenimJeans", (0.09, 0.13, 0.22), roughness=0.84)
    m_boot = make_mat("RidingBoot", (0.06, 0.05, 0.05), roughness=0.62)
    m_glove = make_mat("Glove", (0.05, 0.05, 0.06), roughness=0.65)
    m_bag = make_mat("NepaliBackpack", (0.14, 0.16, 0.18), roughness=0.78)
    m_nepal_red = make_mat("NepalPatch", (0.86, 0.08, 0.22), roughness=0.5)
    m_helmet = make_mat("HelmetShell", style["helmet"], roughness=0.14, metallic=0.45)
    m_visor = make_mat("TintedVisor", (0.03, 0.04, 0.07), roughness=0.05, metallic=0.92)

    classic = style["classic"]
    # Posture coordinates (+Y is forward, +Z is up)
    pelvis_y = -0.34 if classic else -0.32
    pelvis_z = 0.90 if classic else 0.92
    chest_y = -0.24 if classic else -0.06
    chest_z = 1.32 if classic else 1.28
    head_y = -0.18 if classic else 0.06
    head_z = 1.62 if classic else 1.56
    lean_rad = -0.14 if classic else -0.46

    # 1. Pelvis / Hips seated naturally on the bike saddle
    add_sphere("RiderPelvis", 0.16, (0, pelvis_y, pelvis_z), (1.18, 0.88, 0.78), m_jeans)

    # 2. Tapered Athletic Torso (Waist -> Ribcage -> Broad Shoulders)
    add_limb_segment("RiderSpine", (0, pelvis_y, pelvis_z + 0.04), (0, chest_y, chest_z), 0.145, 0.185, m_jacket)
    # Sculpted Chest & Shoulder Pads (gives realistic human V-taper silhouette!)
    add_sphere("RiderChest", 0.18, (0, chest_y, chest_z - 0.02), (1.28, 0.78, 1.05), m_jacket, rot=(lean_rad, 0, 0))
    # Jacket collar
    add_cyl("JacketCollar", 0.095, 0.08, (0, (chest_y + head_y) * 0.5, chest_z + 0.14), m_jacket_trim, rot=(lean_rad, 0, 0), verts=14)

    # 3. Stylish Compact Nepali Rider Backpack + Subtle Crimson Flag Patch on Back
    bag_y = chest_y - 0.17 if classic else chest_y - 0.16
    bag_z = chest_z - 0.03 if classic else chest_z + 0.04
    add_box("Backpack", (0.28, 0.13, 0.36), (0, bag_y, bag_z), m_bag, rot=(lean_rad, 0, 0), bevel=0.05, smooth=True)
    add_box("NepalFlagPatch", (0.09, 0.02, 0.07), (0, bag_y - 0.07, bag_z + 0.05), m_nepal_red, rot=(lean_rad, 0, 0), bevel=0.005)
    # Shoulder straps
    for sx in (-0.12, 0.12):
        add_box(f"Strap_{sx}", (0.04, 0.24, 0.03), (sx, chest_y - 0.02, chest_z + 0.11), m_bag, rot=(lean_rad, 0, 0), bevel=0.01)

    # 4. Realistic Neck & Sculpted Head (Nepali Skin Tone + Dark Hair + Helmet)
    add_limb_segment("RiderNeck", (0, chest_y + 0.03, chest_z + 0.11), (0, head_y, head_z - 0.07), 0.068, 0.062, m_skin)
    # Human head & jaw
    add_sphere("RiderHead", 0.115, (0, head_y, head_z), (0.88, 1.02, 1.12), m_skin)
    add_sphere("RiderHairBack", 0.112, (0, head_y - 0.025, head_z + 0.01), (0.90, 0.95, 1.0), m_hair)

    if classic:
        # Classic Royal Enfield Open-Face Retro Helmet + Aviator Goggles + Warm Muffler!
        add_sphere("RetroHelmet", 0.148, (0, head_y - 0.01, head_z + 0.035), (0.96, 1.06, 0.96), m_helmet)
        # Retro goggles strap & twin lenses
        add_box("GoggleBand", (0.29, 0.26, 0.045), (0, head_y - 0.01, head_z + 0.04), m_glove, bevel=0.01)
        for sx in (-0.055, 0.055):
            add_cyl(f"GoggleLens_{sx}", 0.042, 0.03, (sx, head_y + 0.125, head_z + 0.03), m_visor, rot=(math.pi / 2, 0, 0), verts=14)
        # Nepali warm scarf/muffler around neck
        add_cyl("Muffler", 0.105, 0.07, (0, (chest_y + head_y) * 0.5 + 0.01, chest_z + 0.15), m_nepal_red, rot=(lean_rad, 0, 0), verts=16)
    else:
        # Modern Contoured Aerodynamic Full-Face Helmet (Sleek Chin Bar + Visor + Rear Spoiler)
        add_sphere("AeroHelmet", 0.158, (0, head_y + 0.005, head_z + 0.02), (0.94, 1.16, 1.02), m_helmet)
        # Chin bar
        add_box("HelmetChin", (0.21, 0.14, 0.10), (0, head_y + 0.11, head_z - 0.05), m_helmet, rot=(0.2, 0, 0), bevel=0.04, smooth=True)
        # Curved Tinted Visor
        add_sphere("AeroVisor", 0.142, (0, head_y + 0.045, head_z + 0.025), (0.95, 1.02, 0.62), m_visor)
        # Rear aero spoiler
        add_box("HelmetSpoiler", (0.14, 0.09, 0.05), (0, head_y - 0.15, head_z + 0.04), m_jacket_trim, rot=(-0.3, 0, 0), bevel=0.015)

    # 5. Articulated 2-Segment Arms (Shoulder -> Elbow -> Gloved Hand on Handlebar!)
    for side in (-1, 1):
        shoulder = (side * 0.21, chest_y + 0.02, chest_z + 0.06)
        elbow = (side * 0.29, (chest_y + 0.42) * 0.45, chest_z - 0.14)
        hand = (side * 0.34, 0.44, 1.02)
        add_limb_segment(f"UpperArm_{side}", shoulder, elbow, 0.068, 0.056, m_jacket)
        add_limb_segment(f"ForeArm_{side}", elbow, hand, 0.055, 0.044, m_jacket)
        add_sphere(f"Glove_{side}", 0.052, hand, (1.0, 1.15, 0.9), m_glove)

    # 6. Articulated 2-Segment Legs (Hip -> Knee hugging tank -> Boot on footpeg!)
    for side in (-1, 1):
        hip = (side * 0.14, pelvis_y + 0.02, pelvis_z - 0.02)
        knee = (side * 0.22, 0.10, 0.72)
        ankle = (side * 0.20, -0.14 if not classic else 0.02, 0.36)
        add_limb_segment(f"Thigh_{side}", hip, knee, 0.092, 0.072, m_jeans)
        add_limb_segment(f"Shin_{side}", knee, ankle, 0.068, 0.052, m_jeans)
        # Riding Boot resting on footpeg
        add_box(f"Boot_{side}", (0.10, 0.24, 0.10), (side * 0.20, ankle[1] + 0.06, 0.33), m_boot, bevel=0.03, smooth=True)


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_apply=True)
    log(f"Exported {filename} ({os.path.getsize(path)} bytes)")


def build_motorcycle(filename, style):
    clear_scene()
    m_tire = make_mat("BikeTire", (0.04, 0.04, 0.05), roughness=0.88)
    m_rim = make_mat("BikeRim", style["rim"], roughness=0.25, metallic=0.82)
    m_frame = make_mat("BikeFrame", style["frame"], roughness=0.35, metallic=0.62)
    m_tank = make_mat("BikeTank", style["tank"], roughness=0.16, metallic=0.75)
    m_seat = make_mat("BikeSeat", (0.06, 0.06, 0.07), roughness=0.82)
    m_chrome = make_mat("Chrome", (0.88, 0.90, 0.94), roughness=0.14, metallic=0.95)
    m_head = make_mat("Headlight", (0.96, 0.99, 1.0), roughness=0.06, emission=(0.96, 0.99, 1.0), emission_strength=4.5)
    m_tail = make_mat("Taillight", (1.0, 0.06, 0.1), roughness=0.08, emission=(1.0, 0.08, 0.12), emission_strength=3.8)
    m_visor = make_mat("Screen", (0.03, 0.04, 0.07), roughness=0.06, metallic=0.9)

    # Front & Rear Wheels
    for wname, wy, ww in (("FL", 0.78, 0.15), ("RL", -0.76, 0.20)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.34, depth=ww, location=(0, wy, 0.34), rotation=(0, math.pi / 2, 0))
        t = bpy.context.active_object
        t.name = wname + "_Tire"
        bpy.ops.object.shade_smooth()
        t.data.materials.append(m_tire)
        bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.22, depth=ww + 0.02, location=(0, wy, 0.34), rotation=(0, math.pi / 2, 0))
        r = bpy.context.active_object
        r.name = wname + "_Rim"
        r.data.materials.append(m_rim)

    # Front Forks, Mudguard & Handlebars
    for sx in (-0.12, 0.12):
        add_cyl(f"Fork_{sx}", 0.032, 0.82, (sx, 0.62, 0.68), m_chrome, rot=(0.35, 0, 0), verts=10)
    add_cyl("Handlebar", 0.022, 0.76, (0, 0.44, 1.02), m_frame, rot=(0, math.pi / 2, 0), verts=10)
    add_box("FrontFender", (0.16, 0.42, 0.06), (0, 0.78, 0.68), m_tank, rot=(-0.2, 0, 0), bevel=0.02, smooth=True)

    # Engine Block, Radiator, Frame & Sculpted Tank
    add_box("Engine", (0.34, 0.52, 0.42), (0, 0.02, 0.48), m_frame, bevel=0.03)
    add_box("Chassis", (0.28, 1.22, 0.24), (0, -0.02, 0.72), m_frame, bevel=0.03)
    add_box("FuelTank", (style["tank_w"], 0.64, 0.32), (0, 0.26, 0.92), m_tank, rot=(-0.12, 0, 0), bevel=0.08, smooth=True)
    add_box("Seat", (0.30, 0.72, 0.14), (0, -0.36, 0.84), m_seat, rot=(0.06, 0, 0), bevel=0.04, smooth=True)
    add_box("TailCowl", (0.26, 0.48, 0.18), (0, -0.78, 0.92), m_tank, rot=(0.2, 0, 0), bevel=0.04, smooth=True)

    if style["classic"]:
        add_cyl("BulletExhaust", 0.055, 1.2, (0.21, -0.42, 0.36), m_chrome, rot=(math.pi / 2, 0, 0), verts=14)
        add_cyl("RoundHL", 0.13, 0.16, (0, 0.68, 0.95), m_chrome, rot=(math.pi / 2, 0, 0), verts=16)
        add_cyl("RoundHLLens", 0.11, 0.04, (0, 0.77, 0.95), m_head, rot=(math.pi / 2, 0, 0), verts=16)
    else:
        add_cyl("SportExhaust", 0.065, 0.74, (0.21, -0.45, 0.52), m_frame, rot=(1.15, 0, 0), verts=12)
        if style["faired"]:
            add_box("Fairing", (0.44, 0.52, 0.46), (0, 0.62, 0.95), m_tank, rot=(-0.28, 0, 0), bevel=0.07, smooth=True)
            add_box("Windscreen", (0.34, 0.32, 0.24), (0, 0.55, 1.2), m_visor, rot=(-0.6, 0, 0), bevel=0.02)
            add_box("ProjectorHL", (0.22, 0.08, 0.22), (0, 0.88, 0.92), m_head, bevel=0.02)
        else:
            add_box("StreetCowl", (0.30, 0.24, 0.28), (0, 0.68, 0.94), m_tank, rot=(-0.22, 0, 0), bevel=0.04, smooth=True)
            add_box("LEDHead", (0.24, 0.08, 0.16), (0, 0.79, 0.93), m_head, bevel=0.02)

    add_box("TailLight", (0.18, 0.06, 0.09), (0, -1.0, 0.94), m_tail, bevel=0.01)

    # Mount the realistic anatomical Nepali Rider!
    build_realistic_nepali_rider(style)
    export_glb(filename)


if __name__ == "__main__":
    try:
        if os.path.exists(LOG_PATH):
            os.remove(LOG_PATH)
        log("Generating Realistic Nepali Rider + 5 Motorcycles...")
        build_motorcycle("bike_fz.glb", {
            "tank": (0.06, 0.16, 0.46), "frame": (0.12, 0.13, 0.16), "rim": (0.14, 0.16, 0.20),
            "jacket": (0.10, 0.13, 0.18), "trim": (0.16, 0.46, 0.85), "helmet": (0.08, 0.22, 0.58),
            "tank_w": 0.44, "classic": False, "faired": False,
        })
        build_motorcycle("bike_pulsar220.glb", {
            "tank": (0.06, 0.06, 0.08), "frame": (0.72, 0.06, 0.10), "rim": (0.18, 0.18, 0.20),
            "jacket": (0.12, 0.10, 0.12), "trim": (0.82, 0.08, 0.14), "helmet": (0.78, 0.08, 0.12),
            "tank_w": 0.42, "classic": False, "faired": True,
        })
        build_motorcycle("bike_bullet.glb", {
            "tank": (0.05, 0.05, 0.06), "frame": (0.10, 0.10, 0.12), "rim": (0.85, 0.87, 0.90),
            "jacket": (0.28, 0.17, 0.09), "trim": (0.86, 0.66, 0.12), "helmet": (0.12, 0.10, 0.09),
            "tank_w": 0.36, "classic": True, "faired": False,
        })
        build_motorcycle("bike_duke390.glb", {
            "tank": (0.96, 0.36, 0.02), "frame": (0.98, 0.38, 0.02), "rim": (0.96, 0.36, 0.02),
            "jacket": (0.09, 0.10, 0.12), "trim": (0.96, 0.38, 0.02), "helmet": (0.96, 0.38, 0.02),
            "tank_w": 0.42, "classic": False, "faired": False,
        })
        build_motorcycle("bike_mt15.glb", {
            "tank": (0.14, 0.16, 0.20), "frame": (0.08, 0.10, 0.12), "rim": (0.04, 0.82, 0.88),
            "jacket": (0.09, 0.12, 0.15), "trim": (0.04, 0.82, 0.88), "helmet": (0.05, 0.75, 0.82),
            "tank_w": 0.40, "classic": False, "faired": False,
        })
        log("ALL_BIKES_V2_OK")
    except Exception:
        log("ERROR:\n" + traceback.format_exc())
        raise
