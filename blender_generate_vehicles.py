import bpy
import bmesh
import math
import os
import traceback

OUT_DIR = r"C:\Users\om prakash\.gemini\antigravity\scratch\kathmandu-chaos\assets"
os.makedirs(OUT_DIR, exist_ok=True)
LOG_PATH = os.path.join(OUT_DIR, "blender_vehicles.log")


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


def add_box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.04, smooth=False):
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
    if smooth:
        bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def add_extruded_profile(name, profile_yz, width_x, mat, bevel=0.05):
    """
    Create a sleek vehicle body by extruding a 2D side-profile [(y, z), ...]
    symmetrically along X from -width_x/2 to +width_x/2.
    +Y is FORWARD in Blender (-> -Z in Three.js with export_yup=True).
    """
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj

    bm = bmesh.new()
    hw = width_x / 2.0
    left_verts = [bm.verts.new((-hw, y, z)) for (y, z) in profile_yz]
    right_verts = [bm.verts.new((hw, y, z)) for (y, z) in profile_yz]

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
        mod.segments = 3
        bpy.ops.object.modifier_apply(modifier=mod.name)

    obj.data.materials.append(mat)
    return obj


def add_wheel(name, x, y, z, radius, width, m_tire, m_rim, m_hub):
    # Tire cylinder rotated so axle is along X
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=radius, depth=width, location=(x, y, z), rotation=(0, math.pi / 2, 0))
    tire = bpy.context.active_object
    tire.name = name + "_Tire"
    mod = tire.modifiers.new("Bevel", "BEVEL")
    mod.width = radius * 0.14
    mod.segments = 2
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.shade_smooth()
    tire.data.materials.append(m_tire)

    # Alloy Rim
    bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=radius * 0.62, depth=width + 0.03, location=(x, y, z), rotation=(0, math.pi / 2, 0))
    rim = bpy.context.active_object
    rim.name = name + "_Rim"
    rim.data.materials.append(m_rim)

    # Center hubcap
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=radius * 0.22, depth=width + 0.06, location=(x, y, z), rotation=(0, math.pi / 2, 0))
    hub = bpy.context.active_object
    hub.name = name + "_Hub"
    hub.data.materials.append(m_hub)


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
    )
    log(f"Exported {filename} ({os.path.getsize(path)} bytes)")


# 1. Iconic Nepali Tata 1613 Highway Cargo Truck (Decorated wooden body + sloped nose hood)
def build_tata_truck():
    clear_scene()
    m_cab = make_mat("TataOrangeRed", (0.78, 0.14, 0.08), roughness=0.32, metallic=0.35)
    m_wood = make_mat("CargoWood", (0.48, 0.24, 0.08), roughness=0.72)
    m_stripe_y = make_mat("TruckGold", (0.96, 0.74, 0.06), roughness=0.35, metallic=0.2)
    m_stripe_t = make_mat("TruckTeal", (0.06, 0.56, 0.54), roughness=0.4)
    m_chassis = make_mat("ChassisDark", (0.08, 0.09, 0.11), roughness=0.65, metallic=0.4)
    m_chrome = make_mat("Chrome", (0.86, 0.88, 0.92), roughness=0.14, metallic=0.95)
    m_glass = make_mat("Windshield", (0.05, 0.08, 0.14), roughness=0.08, metallic=0.85)
    m_tire = make_mat("Rubber", (0.05, 0.05, 0.06), roughness=0.88)
    m_head = make_mat("Headlight", (1.0, 0.96, 0.8), roughness=0.1, emission=(1.0, 0.95, 0.78), emission_strength=3.5)
    m_tail = make_mat("Taillight", (0.95, 0.05, 0.08), roughness=0.1, emission=(1.0, 0.08, 0.12), emission_strength=3.0)

    # Heavy steel ladder chassis
    add_box("ChassisFrame", (1.8, 6.4, 0.32), (0, -0.1, 0.65), m_chassis, bevel=0.03)

    # Contoured Tata Nose + Cab profile (side profile in Y-Z, +Y = forward)
    cab_profile = [
        (0.75, 0.78),
        (3.25, 0.78),   # front bumper line
        (3.30, 1.52),   # grille top
        (2.25, 1.66),   # sloped hood top
        (1.88, 2.68),   # sloped windshield top
        (0.75, 2.72),   # cab roof rear
    ]
    add_extruded_profile("TataCab", cab_profile, 2.28, m_cab, bevel=0.07)

    # Cab decorative gold visor + roof luggage carrier
    add_box("SunVisor", (2.34, 0.42, 0.1), (0, 2.02, 2.62), m_stripe_y, rot=(0.25, 0, 0), bevel=0.02)
    add_box("CabCrown", (2.1, 1.15, 0.36), (0, 1.32, 2.92), m_stripe_t, bevel=0.04)
    add_box("CabCrownTrim", (2.16, 1.2, 0.1), (0, 1.32, 3.12), m_stripe_y, bevel=0.02)

    # Windshield & Side Windows
    add_box("Windshield", (2.06, 0.12, 0.85), (0, 2.06, 2.15), m_glass, rot=(-0.34, 0, 0), bevel=0.02)
    add_box("SideWin", (2.32, 0.85, 0.75), (0, 1.35, 2.15), m_glass, bevel=0.02)

    # Front Chrome Grille, Bumper & Headlights
    add_box("FrontBumper", (2.42, 0.28, 0.34), (0, 3.38, 0.82), m_chrome, bevel=0.04)
    add_box("Grille", (1.42, 0.1, 0.56), (0, 3.31, 1.28), m_chrome, bevel=0.02)
    for sx in (-0.88, 0.88):
        add_box(f"HL_{sx}", (0.34, 0.1, 0.22), (sx, 3.31, 1.24), m_head, bevel=0.02)
        add_box(f"Mirror_{sx}", (0.14, 0.12, 0.42), (sx * 1.44, 1.82, 2.12), m_chrome, bevel=0.02)

    # Rear Decorated Nepali Wooden Cargo Box
    add_box("CargoBody", (2.42, 4.15, 2.05), (0, -1.42, 1.88), m_wood, bevel=0.05)
    # Colorful Nepali truck art trim bands
    add_box("CargoTrimGold", (2.46, 4.18, 0.26), (0, -1.42, 1.05), m_stripe_y, bevel=0.02)
    add_box("CargoTrimTeal", (2.46, 4.18, 0.22), (0, -1.42, 2.68), m_stripe_t, bevel=0.02)
    # Vertical wooden ribs along cargo sides
    for ry in (-3.2, -2.3, -1.4, -0.5, 0.4):
        add_box(f"Rib_{ry}", (2.48, 0.1, 2.02), (0, ry, 1.88), m_cab, bevel=0.01)

    # Rear Bumper & Taillights
    add_box("RearBumper", (2.38, 0.22, 0.28), (0, -3.52, 0.82), m_chassis, bevel=0.03)
    for sx in (-0.85, 0.85):
        add_box(f"TL_{sx}", (0.44, 0.1, 0.2), (sx, -3.52, 0.84), m_tail, bevel=0.02)

    # 6 Heavy Truck Wheels (Front steer + Dual rear axle)
    add_wheel("FL", -1.16, 2.25, 0.56, 0.56, 0.34, m_tire, m_chrome, m_cab)
    add_wheel("FR", 1.16, 2.25, 0.56, 0.56, 0.34, m_tire, m_chrome, m_cab)
    add_wheel("RL1", -1.14, -1.55, 0.56, 0.56, 0.46, m_tire, m_chrome, m_cab)
    add_wheel("RR1", 1.14, -1.55, 0.56, 0.56, 0.46, m_tire, m_chrome, m_cab)
    add_wheel("RL2", -1.14, -2.75, 0.56, 0.56, 0.46, m_tire, m_chrome, m_cab)
    add_wheel("RR2", 1.14, -2.75, 0.56, 0.56, 0.46, m_tire, m_chrome, m_cab)

    export_glb("tata_truck.glb")


# 2. Heavy Ring Road / Muglin Tipper Dump Truck
def build_tipper_truck():
    clear_scene()
    m_yellow = make_mat("TipperYellow", (0.92, 0.56, 0.04), roughness=0.36, metallic=0.25)
    m_bed = make_mat("SteelBed", (0.28, 0.29, 0.32), roughness=0.58, metallic=0.55)
    m_gravel = make_mat("GravelLoad", (0.36, 0.33, 0.29), roughness=0.95)
    m_dark = make_mat("ChassisDark", (0.08, 0.09, 0.11), roughness=0.65, metallic=0.4)
    m_chrome = make_mat("Chrome", (0.85, 0.87, 0.9), roughness=0.16, metallic=0.92)
    m_glass = make_mat("Glass", (0.05, 0.08, 0.14), roughness=0.08, metallic=0.85)
    m_tire = make_mat("Rubber", (0.05, 0.05, 0.06), roughness=0.88)
    m_head = make_mat("Headlight", (1.0, 0.96, 0.8), roughness=0.1, emission=(1.0, 0.95, 0.78), emission_strength=3.5)
    m_tail = make_mat("Taillight", (0.95, 0.05, 0.08), roughness=0.1, emission=(1.0, 0.08, 0.12), emission_strength=3.0)

    add_box("Chassis", (1.85, 6.2, 0.36), (0, -0.1, 0.68), m_dark, bevel=0.03)

    # Modern Flat-Front Tipper Cab
    cab_profile = [
        (1.05, 0.82),
        (3.15, 0.82),
        (3.22, 1.65),
        (2.82, 2.75),
        (1.05, 2.78),
    ]
    add_extruded_profile("TipperCab", cab_profile, 2.34, m_yellow, bevel=0.08)
    add_box("Windshield", (2.12, 0.12, 0.92), (0, 3.0, 2.18), m_glass, rot=(-0.32, 0, 0), bevel=0.02)
    add_box("SideGlass", (2.38, 1.15, 0.8), (0, 1.9, 2.15), m_glass, bevel=0.02)
    add_box("Bumper", (2.42, 0.3, 0.38), (0, 3.24, 0.82), m_dark, bevel=0.04)
    add_box("Grille", (1.65, 0.1, 0.48), (0, 3.21, 1.32), m_dark, bevel=0.02)
    for sx in (-0.9, 0.9):
        add_box(f"HL_{sx}", (0.36, 0.1, 0.22), (sx, 3.22, 1.22), m_head, bevel=0.02)

    # Heavy Angled Steel Dump Bed + Gravel Mound
    bed_profile = [
        (-3.25, 1.05),
        (0.85, 0.95),
        (0.85, 2.62),
        (1.55, 2.88),  # cab protector canopy
        (0.85, 2.95),
        (-3.05, 2.45),
    ]
    add_extruded_profile("DumpBed", bed_profile, 2.42, m_bed, bevel=0.05)
    add_box("GravelMound", (2.1, 3.5, 0.65), (0, -1.1, 2.52), m_gravel, bevel=0.25, smooth=True)

    for sx in (-0.88, 0.88):
        add_box(f"TL_{sx}", (0.44, 0.1, 0.2), (sx, -3.26, 0.92), m_tail, bevel=0.02)

    add_wheel("FL", -1.18, 2.15, 0.58, 0.58, 0.36, m_tire, m_chrome, m_yellow)
    add_wheel("FR", 1.18, 2.15, 0.58, 0.58, 0.36, m_tire, m_chrome, m_yellow)
    add_wheel("RL1", -1.16, -1.35, 0.58, 0.58, 0.48, m_tire, m_chrome, m_yellow)
    add_wheel("RR1", 1.16, -1.35, 0.58, 0.58, 0.48, m_tire, m_chrome, m_yellow)
    add_wheel("RL2", -1.16, -2.55, 0.58, 0.58, 0.48, m_tire, m_chrome, m_yellow)
    add_wheel("RR2", 1.16, -2.55, 0.58, 0.58, 0.48, m_tire, m_chrome, m_yellow)

    export_glb("tipper_truck.glb")


# 3. Sculpted Scorpio S11 4x4 Nepali Highway SUV
def build_scorpio_suv():
    clear_scene()
    m_paint = make_mat("ScorpioObsidian", (0.07, 0.08, 0.11), roughness=0.18, metallic=0.82)
    m_trim = make_mat("DarkTrim", (0.05, 0.05, 0.06), roughness=0.55)
    m_chrome = make_mat("Chrome", (0.88, 0.90, 0.94), roughness=0.12, metallic=0.96)
    m_glass = make_mat("TintedGlass", (0.04, 0.06, 0.10), roughness=0.06, metallic=0.9)
    m_tire = make_mat("OffroadTire", (0.05, 0.05, 0.06), roughness=0.88)
    m_head = make_mat("LEDHead", (0.95, 0.98, 1.0), roughness=0.08, emission=(0.95, 0.98, 1.0), emission_strength=4.0)
    m_tail = make_mat("LEDTail", (0.98, 0.05, 0.1), roughness=0.1, emission=(1.0, 0.08, 0.14), emission_strength=3.5)

    # Sculpted SUV Side Profile
    suv_profile = [
        (-2.15, 0.52),
        (2.22, 0.52),   # front lower bumper
        (2.26, 1.18),   # front hood nose
        (1.05, 1.32),   # hood base
        (0.55, 1.98),   # windshield top
        (-1.82, 1.98),  # roof rear
        (-2.18, 1.35),  # rear hatch slope
    ]
    add_extruded_profile("ScorpioBody", suv_profile, 2.02, m_paint, bevel=0.09)

    # Flared Wheel Arches & Side Steps
    for sx in (-1.04, 1.04):
        add_box(f"Step_{sx}", (0.18, 2.15, 0.08), (sx, 0.0, 0.44), m_chrome, bevel=0.02)
        add_box(f"Mirror_{sx}", (0.22, 0.16, 0.16), (sx * 1.1, 0.72, 1.42), m_paint, bevel=0.03)
        add_box(f"RoofRail_{sx}", (0.07, 2.1, 0.09), (sx * 0.78, -0.62, 2.05), m_chrome, bevel=0.02)

    # Windows
    add_box("FrontGlass", (1.76, 0.12, 0.68), (0, 0.8, 1.62), m_glass, rot=(-0.62, 0, 0), bevel=0.02)
    add_box("SideGlass", (2.06, 2.25, 0.56), (0, -0.62, 1.62), m_glass, bevel=0.02)
    add_box("RearGlass", (1.68, 0.12, 0.56), (0, -2.02, 1.62), m_glass, rot=(0.45, 0, 0), bevel=0.02)

    # Iconic 7-Slot Chrome Grille + Bullbar + LED Headlights
    add_box("FrontGrille", (1.18, 0.1, 0.42), (0, 2.24, 0.96), m_chrome, bevel=0.02)
    add_box("Bullbar", (1.65, 0.16, 0.32), (0, 2.34, 0.68), m_chrome, bevel=0.04)
    for sx in (-0.78, 0.78):
        add_box(f"HL_{sx}", (0.38, 0.1, 0.2), (sx, 2.24, 0.98), m_head, bevel=0.02)
        add_box(f"TL_{sx}", (0.22, 0.12, 0.68), (sx * 1.12, -2.14, 1.18), m_tail, bevel=0.02)

    # Rear-mounted Spare Tire on Tailgate
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.42, depth=0.26, location=(0, -2.28, 1.08), rotation=(math.pi / 2, 0, 0))
    spare = bpy.context.active_object
    spare.data.materials.append(m_tire)

    # 4 Chunky Off-Road SUV Wheels
    add_wheel("FL", -1.02, 1.38, 0.48, 0.48, 0.34, m_tire, m_chrome, m_trim)
    add_wheel("FR", 1.02, 1.38, 0.48, 0.48, 0.34, m_tire, m_chrome, m_trim)
    add_wheel("RL", -1.02, -1.32, 0.48, 0.48, 0.34, m_tire, m_chrome, m_trim)
    add_wheel("RR", 1.02, -1.32, 0.48, 0.48, 0.34, m_tire, m_chrome, m_trim)

    export_glb("scorpio_suv.glb")


# 4. Sculpted Kathmandu Hiace Microbus GT
def build_hiace_micro():
    clear_scene()
    m_white = make_mat("HiacePearl", (0.95, 0.96, 0.98), roughness=0.22, metallic=0.28)
    m_crimson = make_mat("NepalCrimson", (0.86, 0.08, 0.22), roughness=0.28, metallic=0.3)
    m_navy = make_mat("NepalNavy", (0.0, 0.22, 0.58), roughness=0.28, metallic=0.3)
    m_dark = make_mat("BumperDark", (0.08, 0.09, 0.11), roughness=0.5)
    m_chrome = make_mat("Chrome", (0.88, 0.90, 0.94), roughness=0.14, metallic=0.95)
    m_glass = make_mat("Glass", (0.05, 0.08, 0.14), roughness=0.06, metallic=0.88)
    m_tire = make_mat("Tire", (0.05, 0.05, 0.06), roughness=0.88)
    m_head = make_mat("Headlight", (1.0, 0.97, 0.85), roughness=0.08, emission=(1.0, 0.96, 0.82), emission_strength=3.8)
    m_tail = make_mat("Taillight", (0.98, 0.05, 0.1), roughness=0.1, emission=(1.0, 0.08, 0.14), emission_strength=3.4)

    # Rounded Aerodynamic Hiace Van Profile
    van_profile = [
        (-2.22, 0.45),
        (2.26, 0.45),   # front bumper
        (2.30, 1.08),   # front nose
        (1.82, 1.32),   # sloped hood
        (1.32, 2.08),   # sloped windshield
        (-2.08, 2.08),  # long roof
        (-2.26, 1.25),  # rear hatch
    ]
    add_extruded_profile("HiaceBody", van_profile, 1.98, m_white, bevel=0.09)

    # Nepal Crimson & Navy Racing Livery Stripes
    add_box("StripeCrimson", (2.02, 4.35, 0.2), (0, 0.0, 0.88), m_crimson, bevel=0.02)
    add_box("StripeNavy", (2.02, 4.35, 0.12), (0, 0.0, 0.7), m_navy, bevel=0.02)

    # Windows
    add_box("FrontGlass", (1.76, 0.12, 0.78), (0, 1.56, 1.66), m_glass, rot=(-0.56, 0, 0), bevel=0.02)
    add_box("SideGlass", (2.02, 3.25, 0.58), (0, -0.35, 1.56), m_glass, bevel=0.02)

    # Roof Rack + Carbon GT Rear Wing
    add_box("RoofRack", (1.68, 2.2, 0.12), (0, -0.25, 2.16), m_dark, bevel=0.02)
    add_box("GTWing", (2.18, 0.42, 0.09), (0, -2.05, 2.38), m_dark, bevel=0.02)
    for sx in (-0.72, 0.72):
        add_box(f"WingStrut_{sx}", (0.09, 0.24, 0.32), (sx, -2.02, 2.2), m_crimson, bevel=0.01)

    # Grille, Bumpers, Headlights, Taillights
    add_box("FrontBumper", (2.04, 0.24, 0.34), (0, 2.32, 0.62), m_dark, bevel=0.04)
    add_box("Grille", (1.05, 0.1, 0.26), (0, 2.28, 0.94), m_chrome, bevel=0.02)
    for sx in (-0.76, 0.76):
        add_box(f"HL_{sx}", (0.36, 0.1, 0.2), (sx, 2.28, 0.96), m_head, bevel=0.02)
        add_box(f"TL_{sx}", (0.24, 0.1, 0.56), (sx * 1.1, -2.22, 1.05), m_tail, bevel=0.02)

    add_wheel("FL", -0.96, 1.38, 0.42, 0.42, 0.30, m_tire, m_chrome, m_crimson)
    add_wheel("FR", 0.96, 1.38, 0.42, 0.42, 0.30, m_tire, m_chrome, m_crimson)
    add_wheel("RL", -0.96, -1.38, 0.42, 0.42, 0.30, m_tire, m_chrome, m_crimson)
    add_wheel("RR", 0.96, -1.38, 0.42, 0.42, 0.30, m_tire, m_chrome, m_crimson)

    export_glb("hiace_micro.glb")


if __name__ == "__main__":
    try:
        if os.path.exists(LOG_PATH):
            os.remove(LOG_PATH)
        log("Starting Blender Vehicle Generation...")
        build_tata_truck()
        build_tipper_truck()
        build_scorpio_suv()
        build_hiace_micro()
        log("ALL_VEHICLES_OK")
    except Exception:
        log("ERROR:\n" + traceback.format_exc())
        raise
