import bpy
import bmesh
import math
import random
import os
import traceback

OUT_DIR = r"C:\Users\om prakash\.gemini\antigravity\scratch\kathmandu-chaos\assets"
os.makedirs(OUT_DIR, exist_ok=True)
LOG_PATH = os.path.join(OUT_DIR, "blender_landmarks_bikes.log")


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


def add_box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.02):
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


def add_cyl(name, r, d, loc, mat, rot=(0, 0, 0), verts=16):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    return obj


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_apply=True)
    log(f"Exported {filename} ({os.path.getsize(path)} bytes)")


# 1. Realistic Organic Branching Tree (Not Cartoon Cones!)
def build_realistic_tree():
    clear_scene()
    random.seed(42)
    m_bark = make_mat("RealisticBark", (0.22, 0.14, 0.08), roughness=0.94)
    leaf_mats = [
        make_mat("LeafDeep", (0.07, 0.22, 0.08), roughness=0.82),
        make_mat("LeafMid", (0.11, 0.29, 0.10), roughness=0.80),
        make_mat("LeafSun", (0.16, 0.34, 0.12), roughness=0.78),
    ]

    # Tapered organic trunk
    bpy.ops.mesh.primitive_cone_add(vertices=9, radius1=0.42, radius2=0.18, depth=4.8, location=(0, 0, 2.4))
    trunk = bpy.context.active_object
    trunk.name = "Trunk"
    bpy.ops.object.shade_smooth()
    trunk.data.materials.append(m_bark)

    # 5 angled woody main branches + organic displaced leaf cluster puffs
    branch_angles = [0.0, 1.25, 2.5, 3.8, 5.1]
    for idx, ang in enumerate(branch_angles):
        bx = math.cos(ang) * 1.15
        by = math.sin(ang) * 1.15
        bz = 4.1 + (idx % 3) * 0.45
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=7, radius=0.12, depth=2.3,
            location=(bx * 0.65, by * 0.65, bz),
            rotation=(math.sin(ang) * 0.65, -math.cos(ang) * 0.65, 0)
        )
        br = bpy.context.active_object
        br.data.materials.append(m_bark)

        # 3 organic leaf clusters per branch
        for c in range(3):
            cx = bx * (0.9 + c * 0.45) + random.uniform(-0.55, 0.55)
            cy = by * (0.9 + c * 0.45) + random.uniform(-0.55, 0.55)
            cz = bz + 0.8 + c * 0.55 + random.uniform(-0.25, 0.35)
            r = random.uniform(1.15, 1.75)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=(cx, cy, cz))
            puff = bpy.context.active_object
            puff.scale = (random.uniform(0.9, 1.25), random.uniform(0.9, 1.25), random.uniform(0.68, 0.92))
            bpy.ops.object.transform_apply(scale=True)
            # Subtle organic vertex jitter for natural leafy silhouette
            for v in puff.data.vertices:
                v.co.x += random.uniform(-0.18, 0.18)
                v.co.y += random.uniform(-0.18, 0.18)
                v.co.z += random.uniform(-0.14, 0.14)
            puff.data.materials.append(leaf_mats[(idx + c) % 3])

    # Top crown canopy
    for k in range(3):
        bpy.ops.mesh.primitive_ico_sphere_add(
            subdivisions=2, radius=random.uniform(1.4, 1.9),
            location=(random.uniform(-0.5, 0.5), random.uniform(-0.5, 0.5), 6.8 + k * 0.65)
        )
        crown = bpy.context.active_object
        crown.scale = (1.15, 1.15, 0.78)
        bpy.ops.object.transform_apply(scale=True)
        for v in crown.data.vertices:
            v.co.x += random.uniform(-0.18, 0.18)
            v.co.y += random.uniform(-0.18, 0.18)
            v.co.z += random.uniform(-0.14, 0.14)
        crown.data.materials.append(leaf_mats[k % 3])

    export_glb("realistic_tree.glb")


# 2. Iconic Bouddhanath Stupa Landmark (for Chabahil / Bouddha Area!)
def build_bouddha_stupa():
    clear_scene()
    m_white = make_mat("StupaWhite", (0.96, 0.96, 0.94), roughness=0.65)
    m_gold = make_mat("StupaGold", (0.98, 0.78, 0.14), roughness=0.22, metallic=0.92, emission=(0.75, 0.55, 0.08), emission_strength=0.5)
    m_blue = make_mat("EyeBlue", (0.08, 0.25, 0.72), roughness=0.3)
    m_red = make_mat("FlagRed", (0.85, 0.1, 0.2), roughness=0.6)
    m_yellow = make_mat("SaffronLotus", (0.95, 0.65, 0.08), roughness=0.55)

    # 3-tier white Mandala plinth
    add_box("Mandala1", (24, 24, 1.4), (0, 0, 0.7), m_white, bevel=0.1)
    add_box("Mandala2", (19.5, 19.5, 1.4), (0, 0, 2.1), m_white, bevel=0.1)
    add_box("Mandala3", (15.5, 15.5, 1.4), (0, 0, 3.5), m_white, bevel=0.1)

    # Massive whitewashed hemispherical Dome
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=7.8, location=(0, 0, 4.2))
    dome = bpy.context.active_object
    dome.scale = (1.0, 1.0, 0.88)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth()
    dome.data.materials.append(m_white)

    # Saffron lotus garland ring around dome top
    bpy.ops.mesh.primitive_torus_add(major_radius=6.2, minor_radius=0.35, location=(0, 0, 7.2))
    garland = bpy.context.active_object
    garland.data.materials.append(m_yellow)

    # Golden Harmika (square eye tower)
    add_box("Harmika", (3.6, 3.6, 2.8), (0, 0, 11.8), m_gold, bevel=0.06)
    # Buddha Wisdom Eyes accent bars on all 4 sides
    for rot_z in (0, math.pi / 2, math.pi, -math.pi / 2):
        add_box(f"Eyes_{rot_z}", (2.4, 0.15, 0.55), (math.sin(rot_z) * 1.82, math.cos(rot_z) * 1.82, 12.1), m_blue, rot=(0, 0, -rot_z), bevel=0.01)

    # 13-step Golden Spire (Chudamani) + Umbrella Canopy
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=2.1, radius2=0.25, depth=6.2, location=(0, 0, 16.3), rotation=(0, 0, math.pi / 4))
    spire = bpy.context.active_object
    spire.data.materials.append(m_gold)
    add_cyl("Canopy", 1.25, 0.3, (0, 0, 19.6), m_gold, verts=16)
    add_cyl("Pinnacle", 0.25, 1.5, (0, 0, 20.5), m_gold, verts=12)

    # Radiating Prayer Flag ropes from spire down to mandala corners
    for i in range(8):
        ang = (i / 8.0) * math.pi * 2
        px = math.cos(ang) * 5.6
        py = math.sin(ang) * 5.6
        add_box(
            f"PrayerLine_{i}", (12.8, 0.18, 0.42),
            (px, py, 10.6),
            m_red if i % 2 == 0 else m_yellow,
            rot=(0, 0.72, ang),
            bevel=0.0
        )

    export_glb("bouddha_stupa.glb")


# 3. Tribhuvan International Airport Landmark (Terminal + ATC Tower + Jet Plane!)
def build_airport_landmark():
    clear_scene()
    m_brick = make_mat("TIABrick", (0.56, 0.18, 0.12), roughness=0.82)
    m_conc = make_mat("Concrete", (0.68, 0.69, 0.71), roughness=0.78)
    m_glass = make_mat("ATCGlass", (0.14, 0.45, 0.72), roughness=0.1, metallic=0.75, emission=(0.1, 0.35, 0.6), emission_strength=1.2)
    m_runway = make_mat("RunwayAsphalt", (0.16, 0.17, 0.20), roughness=0.85)
    m_white = make_mat("PlaneWhite", (0.95, 0.96, 0.98), roughness=0.22, metallic=0.3)
    m_crimson = make_mat("NepalAirRed", (0.86, 0.08, 0.22), roughness=0.28, metallic=0.3)
    m_blue = make_mat("NepalAirBlue", (0.02, 0.22, 0.58), roughness=0.28, metallic=0.3)

    # Traditional Red-Brick Tribhuvan Airport Terminal Building
    add_box("TerminalMain", (12, 30, 8.5), (0, 0, 4.25), m_brick, bevel=0.08)
    add_box("TerminalRoof", (13.4, 31.4, 0.8), (0, 0, 8.8), m_conc, bevel=0.05)
    add_box("TerminalGlass", (12.2, 24, 3.6), (0, 0, 4.4), m_glass, bevel=0.02)

    # Iconic Tall Air Traffic Control (ATC) Tower
    add_cyl("ATCS haft", 2.2, 18.0, (0, -21, 9.0), m_conc, verts=12)
    add_cyl("ATCCab", 3.6, 3.2, (0, -21, 19.2), m_glass, verts=12)
    add_cyl("ATCRoof", 4.0, 0.8, (0, -21, 21.1), m_conc, verts=12)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1.2, location=(0, -21, 22.4))
    radar = bpy.context.active_object
    radar.data.materials.append(m_white)

    # Tarmac Apron + Parked 3D Nepal Airlines Passenger Jet!
    add_box("Tarmac", (26, 56, 0.2), (-20, -4, 0.1), m_runway, bevel=0.0)
    # Fuselage
    add_cyl("JetBody", 1.85, 22.0, (-20, -2, 3.2), m_white, rot=(math.pi / 2, 0, 0), verts=18)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1.85, location=(-20, 9.0, 3.2))
    nose = bpy.context.active_object
    nose.scale = (1.0, 1.8, 0.95)
    bpy.ops.object.transform_apply(scale=True)
    nose.data.materials.append(m_white)
    # Swept Wings
    add_box("Wings", (22.0, 4.4, 0.35), (-20, -1, 2.7), m_conc, bevel=0.05)
    # Vertical Tail Fin in Nepal Airlines Crimson & Blue!
    add_box("TailFin", (0.35, 3.6, 5.2), (-20, -11.5, 6.2), m_crimson, rot=(-0.28, 0, 0), bevel=0.04)
    add_box("TailStripe", (0.4, 1.8, 3.4), (-20, -11.2, 5.4), m_blue, rot=(-0.28, 0, 0), bevel=0.02)
    # Twin Jet Engines under wings
    for ex in (-25.5, -14.5):
        add_cyl(f"Engine_{ex}", 0.78, 2.8, (ex, 0.2, 1.9), m_blue, rot=(math.pi / 2, 0, 0), verts=14)

    export_glb("airport_terminal.glb")


# 4. Sculpted Nepali Motorcycles (+Y = forward in Blender -> -Z in Three.js!)
def build_motorcycle(filename, style):
    clear_scene()
    m_tire = make_mat("BikeTire", (0.04, 0.04, 0.05), roughness=0.88)
    m_rim = make_mat("BikeRim", style["rim"], roughness=0.25, metallic=0.8)
    m_frame = make_mat("BikeFrame", style["frame"], roughness=0.35, metallic=0.6)
    m_tank = make_mat("BikeTank", style["tank"], roughness=0.18, metallic=0.72)
    m_seat = make_mat("BikeSeat", (0.07, 0.07, 0.08), roughness=0.8)
    m_chrome = make_mat("Chrome", (0.88, 0.9, 0.94), roughness=0.14, metallic=0.95)
    m_head = make_mat("Headlight", (0.96, 0.99, 1.0), roughness=0.06, emission=(0.96, 0.99, 1.0), emission_strength=4.5)
    m_tail = make_mat("Taillight", (1.0, 0.06, 0.1), roughness=0.08, emission=(1.0, 0.08, 0.12), emission_strength=3.8)
    m_jacket = make_mat("RiderJacket", style["jacket"], roughness=0.65)
    m_helmet = make_mat("RiderHelmet", style["helmet"], roughness=0.16, metallic=0.5)
    m_visor = make_mat("Visor", (0.03, 0.04, 0.07), roughness=0.06, metallic=0.9)

    # Wheels (Front & Rear)
    for wname, wy, ww in (("FL", 0.78, 0.15), ("RL", -0.76, 0.19)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=22, radius=0.34, depth=ww, location=(0, wy, 0.34), rotation=(0, math.pi / 2, 0))
        t = bpy.context.active_object
        t.name = wname + "_Tire"
        t.data.materials.append(m_tire)
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.22, depth=ww + 0.02, location=(0, wy, 0.34), rotation=(0, math.pi / 2, 0))
        r = bpy.context.active_object
        r.name = wname + "_Rim"
        r.data.materials.append(m_rim)

    # Front Forks & Handlebars
    for sx in (-0.12, 0.12):
        add_cyl(f"Fork_{sx}", 0.032, 0.82, (sx, 0.62, 0.68), m_chrome, rot=(0.35, 0, 0), verts=10)
    add_cyl("Handlebar", 0.024, 0.76, (0, 0.44, 1.02), m_frame, rot=(0, math.pi / 2, 0), verts=10)

    # Engine Block + Frame
    add_box("Engine", (0.34, 0.52, 0.42), (0, 0.02, 0.48), m_frame, bevel=0.03)
    add_box("Chassis", (0.28, 1.18, 0.24), (0, -0.02, 0.72), m_frame, bevel=0.03)

    # Sculpted Fuel Tank
    add_box("FuelTank", (style["tank_w"], 0.62, 0.32), (0, 0.26, 0.92), m_tank, rot=(-0.12, 0, 0), bevel=0.07)

    # Seat & Tail Section
    add_box("Seat", (0.3, 0.72, 0.14), (0, -0.36, 0.84), m_seat, rot=(0.06, 0, 0), bevel=0.03)
    add_box("TailCowl", (0.26, 0.48, 0.18), (0, -0.78, 0.92), m_tank, rot=(0.2, 0, 0), bevel=0.04)

    # Exhaust Pipe (Classic Chrome Peashooter for Bullet, Upswept Sport for others!)
    if style["classic"]:
        add_cyl("BulletExhaust", 0.055, 1.18, (0.21, -0.42, 0.36), m_chrome, rot=(math.pi / 2, 0, 0), verts=12)
        # Iconic Round Chrome Headlight
        add_cyl("RoundHL", 0.13, 0.16, (0, 0.68, 0.95), m_chrome, rot=(math.pi / 2, 0, 0), verts=16)
        add_cyl("RoundHLLens", 0.11, 0.04, (0, 0.77, 0.95), m_head, rot=(math.pi / 2, 0, 0), verts=16)
    else:
        add_cyl("SportExhaust", 0.065, 0.72, (0.21, -0.45, 0.52), m_frame, rot=(1.15, 0, 0), verts=12)
        if style["faired"]:
            # Pulsar 220F Semi-Fairing Front Cowl!
            add_box("Fairing", (0.44, 0.52, 0.46), (0, 0.62, 0.95), m_tank, rot=(-0.28, 0, 0), bevel=0.06)
            add_box("Windscreen", (0.34, 0.32, 0.24), (0, 0.55, 1.2), m_visor, rot=(-0.6, 0, 0), bevel=0.02)
            add_box("ProjectorHL", (0.22, 0.08, 0.22), (0, 0.88, 0.92), m_head, bevel=0.02)
        else:
            # Aggressive Streetfighter Headlight (FZ V3 / Duke 390 / MT-15)
            add_box("StreetCowl", (0.3, 0.24, 0.28), (0, 0.68, 0.94), m_tank, rot=(-0.22, 0, 0), bevel=0.04)
            add_box("LEDHead", (0.24, 0.08, 0.16), (0, 0.79, 0.93), m_head, bevel=0.02)

    add_box("TailLight", (0.18, 0.06, 0.09), (0, -1.0, 0.94), m_tail, bevel=0.01)

    # Realistic Seated Rider (Torso, Arms to Handlebars, Full-Face Helmet)
    lean = 0.12 if style["classic"] else 0.42
    add_box("RiderTorso", (0.44, 0.28, 0.58), (0, -0.18, 1.24), m_jacket, rot=(-lean, 0, 0), bevel=0.06)
    for sx in (-0.26, 0.26):
        add_cyl(f"Arm_{sx}", 0.065, 0.56, (sx * 1.05, 0.12, 1.2), m_jacket, rot=(1.25, 0, sx * 0.3), verts=10)
        add_cyl(f"Leg_{sx}", 0.08, 0.58, (sx * 0.95, -0.1, 0.66), m_seat, rot=(0.45, 0, 0), verts=10)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.19, location=(0, -0.04 if style["classic"] else 0.06, 1.66))
    helm = bpy.context.active_object
    helm.data.materials.append(m_helmet)
    add_box("HelmetVisor", (0.28, 0.12, 0.11), (0, 0.14 if style["classic"] else 0.23, 1.66), m_visor, bevel=0.02)

    export_glb(filename)


if __name__ == "__main__":
    try:
        if os.path.exists(LOG_PATH):
            os.remove(LOG_PATH)
        log("Starting Blender Landmarks + Realistic Tree + 5 Bikes Generation...")
        build_realistic_tree()
        build_bouddha_stupa()
        build_airport_landmark()

        # 5 Iconic Nepali Bikes!
        build_motorcycle("bike_fz.glb", {
            "tank": (0.06, 0.16, 0.46), "frame": (0.12, 0.13, 0.16), "rim": (0.14, 0.16, 0.2),
            "jacket": (0.12, 0.14, 0.18), "helmet": (0.08, 0.22, 0.58),
            "tank_w": 0.44, "classic": False, "faired": False,
        })
        build_motorcycle("bike_pulsar220.glb", {
            "tank": (0.06, 0.06, 0.08), "frame": (0.72, 0.06, 0.1), "rim": (0.18, 0.18, 0.2),
            "jacket": (0.15, 0.12, 0.14), "helmet": (0.8, 0.08, 0.12),
            "tank_w": 0.42, "classic": False, "faired": True,
        })
        build_motorcycle("bike_bullet.glb", {
            "tank": (0.05, 0.05, 0.06), "frame": (0.1, 0.1, 0.12), "rim": (0.85, 0.87, 0.9),
            "jacket": (0.28, 0.18, 0.1), "helmet": (0.12, 0.12, 0.14),
            "tank_w": 0.36, "classic": True, "faired": False,
        })
        build_motorcycle("bike_duke390.glb", {
            "tank": (0.96, 0.36, 0.02), "frame": (0.98, 0.38, 0.02), "rim": (0.96, 0.36, 0.02),
            "jacket": (0.1, 0.1, 0.12), "helmet": (0.96, 0.38, 0.02),
            "tank_w": 0.42, "classic": False, "faired": False,
        })
        build_motorcycle("bike_mt15.glb", {
            "tank": (0.14, 0.16, 0.2), "frame": (0.08, 0.1, 0.12), "rim": (0.04, 0.82, 0.88),
            "jacket": (0.1, 0.14, 0.18), "helmet": (0.04, 0.78, 0.85),
            "tank_w": 0.40, "classic": False, "faired": False,
        })

        log("ALL_LANDMARKS_BIKES_OK")
    except Exception:
        log("ERROR:\n" + traceback.format_exc())
        raise
