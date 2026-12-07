import bpy
import math
import os
import traceback

OUT_DIR = r"C:\Users\om prakash\.gemini\antigravity\scratch\kathmandu-chaos\assets"
os.makedirs(OUT_DIR, exist_ok=True)
LOG_PATH = os.path.join(OUT_DIR, "blender_chars_v2.log")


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


def add_box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.02, parent=None):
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
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def add_cyl(name, r1, r2, d, loc, mat, verts=16, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=d, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def add_sphere(name, r, loc, scale, mat, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=r, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def make_pivot(name, loc):
    """Creates an Empty pivot strictly at a Hip or Shoulder joint so limbs swing cleanly without crossing!"""
    emp = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(emp)
    emp.location = loc
    return emp


def build_base_human(cfg):
    """
    Anatomical stylized-realistic human base with PROPER HIP & SHOULDER PIVOTS:
    - LegL / LegR pivot at Z = 0.88 (hip joint!)
    - ArmL / ArmR pivot at Z = 1.40 (shoulder joint!)
    """
    m_skin = make_mat("Skin", cfg["skin"], roughness=0.55)
    m_hair = make_mat("Hair", cfg["hair"], roughness=0.72)
    m_top = make_mat("TopCloth", cfg["top"], roughness=0.62, metallic=cfg.get("top_metal", 0.05))
    m_pants = make_mat("Pants", cfg["pants"], roughness=0.82)
    m_boot = make_mat("Boot", cfg["boot"], roughness=0.45, metallic=0.35)
    m_glove = make_mat("Glove", cfg.get("glove", (0.08, 0.08, 0.09)), roughness=0.6)
    m_belt = make_mat("Belt", (0.06, 0.06, 0.07), roughness=0.45, metallic=0.4)
    m_gun = make_mat("Weapon", (0.08, 0.09, 0.11), roughness=0.3, metallic=0.88)

    bw = cfg.get("broad", 1.0)

    # Pelvis & Tactical Belt
    add_sphere("Pelvis", 0.145 * bw, (0, 0, 0.90), (1.18, 0.82, 0.78), m_pants)
    add_cyl("TacticalBelt", 0.175 * bw, 0.17 * bw, 0.08, (0, 0, 0.96), m_belt, 18)

    # Athletic Torso + Chest + Shoulders
    add_cyl("WaistTorso", 0.155 * bw, 0.195 * bw, 0.44, (0, 0, 1.18), m_top, 18)
    add_sphere("UpperChest", 0.19 * bw, (0, 0.01, 1.34), (1.22, 0.76, 0.82), m_top)

    # Neck, Sculpted Head, Jawline & Hair
    add_cyl("Neck", 0.062, 0.056, 0.12, (0, 0, 1.50), m_skin, 14)
    add_sphere("Head", 0.115, (0, 0.01, 1.65), (0.88, 1.0, 1.14), m_skin)
    add_sphere("Hair", 0.118, (0, -0.02, 1.68), (0.93, 0.98, 0.95), m_hair)

    # === PROPER HIP-PIVOTED LEGS (Origin at Hip Z=0.88!) ===
    leg_l = make_pivot("LegL", (-0.11 * bw, 0, 0.88))
    leg_r = make_pivot("LegR", (0.11 * bw, 0, 0.88))
    for piv in (leg_l, leg_r):
        # Local coordinates relative to hip (0, 0, 0)
        add_cyl(piv.name + "_Thigh", 0.072 * bw, 0.088 * bw, 0.40, (0, 0, -0.20), m_pants, 14, parent=piv)
        add_sphere(piv.name + "_Knee", 0.072 * bw, (0, 0.01, -0.40), (1, 1, 1), m_belt, parent=piv)
        add_cyl(piv.name + "_Shin", 0.058 * bw, 0.070 * bw, 0.36, (0, 0, -0.58), m_pants, 14, parent=piv)
        # Heavy Magnetic-Grip / Tactical Boot
        add_box(piv.name + "_Boot", (0.12 * bw, 0.27, 0.14), (0, 0.05, -0.81), m_boot, bevel=0.025, parent=piv)

    # === PROPER SHOULDER-PIVOTED ARMS (Origin at Shoulder Z=1.39!) ===
    arm_l = make_pivot("ArmL", (-0.23 * bw, 0, 1.39))
    arm_r = make_pivot("ArmR", (0.23 * bw, 0, 1.39))
    for piv in (arm_l, arm_r):
        add_sphere(piv.name + "_Deltoid", 0.072 * bw, (0, 0, 0), (1, 1, 1), m_top, parent=piv)
        add_cyl(piv.name + "_Upper", 0.052 * bw, 0.064 * bw, 0.28, (0, 0, -0.15), m_top, 12, parent=piv)
        add_cyl(piv.name + "_Fore", 0.042 * bw, 0.050 * bw, 0.26, (0, 0, -0.40), m_top, 12, parent=piv)
        add_sphere(piv.name + "_Hand", 0.048, (0, 0, -0.55), (0.95, 1.1, 0.9), m_glove, parent=piv)

    # Sidearm pistol mounted cleanly on right hand pivot (for aiming/firing)
    add_box("WeaponMesh", (0.04, 0.25, 0.13), (0, 0.14, -0.53), m_gun, bevel=0.008, parent=arm_r)

    return leg_l, leg_r, arm_l, arm_r


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_apply=True)
    log(f"Exported {filename} ({os.path.getsize(path)} bytes)")


# 1. Kathmandu Youth Tactical Vanguard (Dhaka Topi + Red Bandana + Cargo Jacket + Mag Boots + Riot Shield!)
def build_vanguard():
    clear_scene()
    leg_l, leg_r, arm_l, arm_r = build_base_human({
        "skin": (0.52, 0.34, 0.22),
        "hair": (0.04, 0.03, 0.03),
        "top": (0.16, 0.20, 0.15),    # Heavy Olive Cargo Jacket
        "pants": (0.10, 0.11, 0.13),  # Tactical Cargo Pants
        "boot": (0.09, 0.10, 0.12),   # Magnetic-grip boots
        "broad": 1.04,
    })

    m_dhaka = make_mat("DhakaTopi", (0.76, 0.12, 0.20), roughness=0.72)
    m_dhaka_gold = make_mat("DhakaPattern", (0.94, 0.72, 0.12), roughness=0.65)
    m_bandana = make_mat("RedBandana", (0.88, 0.08, 0.14), roughness=0.7)
    m_mag = make_mat("MagGlow", (0.14, 0.76, 0.98), roughness=0.2, emission=(0.14, 0.76, 0.98), emission_strength=2.2)
    m_shield = make_mat("RiotShield", (0.22, 0.30, 0.38), roughness=0.15, metallic=0.65)
    m_visor_slot = make_mat("ShieldGlass", (0.55, 0.85, 0.98), roughness=0.08, metallic=0.3)

    # Tilted Iconic Dhaka Topi + Tactical Chin Strap!
    add_box("DhakaTopi", (0.19, 0.24, 0.12), (0.02, -0.01, 1.77), m_dhaka, rot=(0.08, -0.18, 0.06), bevel=0.025)
    add_box("DhakaBand", (0.195, 0.245, 0.03), (0.02, -0.01, 1.75), m_dhaka_gold, rot=(0.08, -0.18, 0.06), bevel=0.005)
    # Red Bandana Mask across lower face
    add_sphere("BandanaMask", 0.118, (0, 0.035, 1.61), (0.92, 0.96, 0.56), m_bandana)

    # Cargo Jacket Utility Pockets + Magnetic-Grip Boot Clamps
    for sx in (-0.11, 0.11):
        add_box(f"Pocket_{sx}", (0.09, 0.05, 0.11), (sx, 0.15, 1.24), m_dhaka, bevel=0.01)
    for piv in (leg_l, leg_r):
        add_box(piv.name + "_MagSole", (0.14, 0.29, 0.03), (0, 0.05, -0.87), m_mag, bevel=0.005, parent=piv)

    # Repurposed Riot Shield held on Left Arm with Nepali Crimson/Gold Stickers!
    add_box("RiotShield", (0.05, 0.58, 0.92), (-0.12, 0.18, -0.28), m_shield, rot=(0, 0, 0.35), bevel=0.02, parent=arm_l)
    add_box("ShieldView", (0.06, 0.42, 0.16), (-0.13, 0.18, -0.02), m_visor_slot, rot=(0, 0, 0.35), bevel=0.01, parent=arm_l)
    add_box("NepalSticker1", (0.065, 0.22, 0.12), (-0.13, 0.18, -0.28), m_bandana, rot=(0, 0, 0.35), bevel=0.005, parent=arm_l)
    add_box("NepalSticker2", (0.065, 0.28, 0.06), (-0.13, 0.18, -0.44), m_dhaka_gold, rot=(0, 0, 0.35), bevel=0.005, parent=arm_l)

    export_glb("npc_vanguard.glb")


# 2. The Scout / Rooftop Runner (Agile Female Kathmandu Courier + Glowing Blue Anti-G Thrusters + Visor Goggles!)
def build_scout():
    clear_scene()
    leg_l, leg_r, arm_l, arm_r = build_base_human({
        "skin": (0.56, 0.38, 0.25),
        "hair": (0.04, 0.03, 0.03),
        "top": (0.12, 0.42, 0.58),    # Sleek Cyan/Teal Windbreaker
        "pants": (0.08, 0.09, 0.12),  # Agile Runner Leggings
        "boot": (0.12, 0.14, 0.18),
        "broad": 0.88,
    })

    m_hair = make_mat("Ponytail", (0.04, 0.03, 0.03), roughness=0.7)
    m_thruster = make_mat("ThrusterAlloy", (0.18, 0.20, 0.25), roughness=0.35, metallic=0.8)
    m_blue_glow = make_mat("AntiGBlue", (0.12, 0.82, 1.0), roughness=0.1, emission=(0.12, 0.82, 1.0), emission_strength=3.6)
    m_harness = make_mat("UtilityHarness", (0.08, 0.08, 0.10), roughness=0.5)

    # Ponytail & Futuristic Glowing Cyan Visor Goggles
    add_cyl("Ponytail", 0.035, 0.055, 0.26, (0, -0.14, 1.62), m_hair, 10, rot=(-0.55, 0, 0))
    add_box("VisorGoggles", (0.21, 0.10, 0.075), (0, 0.10, 1.66), m_blue_glow, bevel=0.02)

    # Utility Harness + Glowing Lower-Back Anti-Gravity Thruster Pack!
    add_box("HarnessBack", (0.24, 0.10, 0.22), (0, -0.16, 1.04), m_thruster, bevel=0.02)
    for sx in (-0.08, 0.08):
        add_cyl(f"BackNozzle_{sx}", 0.045, 0.035, 0.12, (sx, -0.20, 0.98), m_thruster, 12, rot=(0.45, 0, 0))
        add_sphere(f"BackGlow_{sx}", 0.042, (sx, -0.22, 0.93), (1, 1, 1.2), m_blue_glow)
        add_box(f"Strap_{sx}", (0.04, 0.24, 0.36), (sx * 1.15, 0, 1.24), m_harness, bevel=0.008)

    # Glowing Blue Anti-Gravity Calf Thrusters on Both Legs!
    for piv in (leg_l, leg_r):
        add_box(piv.name + "_CalfPod", (0.08, 0.10, 0.16), (0, -0.07, -0.58), m_thruster, bevel=0.015, parent=piv)
        add_sphere(piv.name + "_CalfGlow", 0.038, (0, -0.09, -0.66), (1, 1, 1.4), m_blue_glow, parent=piv)

    export_glb("npc_scout.glb")


# 3. The Heavy Support (Older Patan Mechanic + Padded Vest over Daura Suruwal + Gravity-Tether Copper Coil Pack!)
def build_heavy_mechanic():
    clear_scene()
    leg_l, leg_r, arm_l, arm_r = build_base_human({
        "skin": (0.48, 0.31, 0.20),
        "hair": (0.38, 0.38, 0.40),   # Weathered salt-and-pepper hair
        "top": (0.86, 0.84, 0.78),    # Traditional Off-White Daura Suruwal Tunic
        "pants": (0.82, 0.80, 0.74),  # Suruwal Trousers
        "boot": (0.14, 0.12, 0.11),   # Heavy Magnetic Clamp Boots
        "broad": 1.18,
    })

    m_vest = make_mat("PaddedVest", (0.24, 0.18, 0.12), roughness=0.72)
    m_steel = make_mat("IndustrialSteel", (0.26, 0.28, 0.32), roughness=0.4, metallic=0.82)
    m_copper = make_mat("CopperCoil", (0.95, 0.46, 0.14), roughness=0.22, metallic=0.9, emission=(0.95, 0.42, 0.08), emission_strength=2.6)
    m_beard = make_mat("WeatheredBeard", (0.35, 0.34, 0.36), roughness=0.85)

    # Weathered Beard / Mustache
    add_sphere("Beard", 0.105, (0, 0.04, 1.59), (0.88, 0.92, 0.52), m_beard)

    # Heavy Padded Tactical Vest over Daura Suruwal + Daura Skirt Hem
    add_box("PaddedVest", (0.44, 0.30, 0.42), (0, 0.01, 1.22), m_vest, bevel=0.05)
    add_cyl("DauraSkirt", 0.24, 0.21, 0.24, (0, 0, 0.88), make_mat("DauraHem", (0.86, 0.84, 0.78), roughness=0.78), 18)

    # Modified Industrial Gravity-Tether Backpack with Glowing Copper Coils!
    add_box("TetherPack", (0.38, 0.22, 0.48), (0, -0.24, 1.24), m_steel, bevel=0.03)
    for cz in (1.12, 1.24, 1.36):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.14, minor_radius=0.025, location=(0, -0.34, cz), rotation=(math.pi / 2, 0, 0))
        coil = bpy.context.active_object
        coil.data.materials.append(m_copper)
    add_cyl("TetherAntenna", 0.022, 0.014, 0.45, (0.14, -0.24, 1.66), m_copper, 10)

    # Heavy Magnetic Clamp Boots
    for piv in (leg_l, leg_r):
        add_box(piv.name + "_Clamp", (0.17, 0.31, 0.08), (0, 0.05, -0.84), m_steel, bevel=0.02, parent=piv)

    export_glb("npc_heavy.glb")


# 4. Tactical Nepal Police Officer (Responds to Wanted Stars!)
def build_nepal_police():
    clear_scene()
    leg_l, leg_r, arm_l, arm_r = build_base_human({
        "skin": (0.50, 0.33, 0.22),
        "hair": (0.04, 0.03, 0.03),
        "top": (0.07, 0.16, 0.38),    # Nepal Police Navy Blue Tactical Uniform
        "pants": (0.06, 0.12, 0.28),
        "boot": (0.05, 0.05, 0.06),
        "broad": 1.06,
    })

    m_armor = make_mat("PoliceArmor", (0.05, 0.08, 0.16), roughness=0.45, metallic=0.3)
    m_cap = make_mat("PoliceCap", (0.08, 0.18, 0.44), roughness=0.5)
    m_white = make_mat("TrafficWhite", (0.95, 0.96, 0.98), roughness=0.4)
    m_badge = make_mat("PoliceGold", (0.96, 0.78, 0.14), roughness=0.25, metallic=0.9)

    add_box("TacticalVest", (0.38, 0.26, 0.38), (0, 0.01, 1.24), m_armor, bevel=0.04)
    add_box("WhiteBelt", (0.39, 0.27, 0.06), (0, 0, 0.96), m_white, bevel=0.01)
    add_box("GoldBadge", (0.06, 0.03, 0.07), (0.10, 0.14, 1.32), m_badge, bevel=0.005)
    # Nepal Police Peaked Cap
    add_cyl("CapCrown", 0.125, 0.115, 0.09, (0, 0, 1.76), m_cap, 18)
    add_box("CapVisor", (0.18, 0.12, 0.025), (0, 0.11, 1.72), m_armor, rot=(0.15, 0, 0), bevel=0.008)
    add_cyl("CapBand", 0.122, 0.122, 0.025, (0, 0, 1.73), m_white, 18)

    export_glb("npc_police.glb")


# 5. Upgraded Playable Nepali Character (Also with Proper Hip/Shoulder Pivots!)
def build_playable_char():
    clear_scene()
    build_base_human({
        "skin": (0.52, 0.34, 0.22),
        "hair": (0.04, 0.03, 0.03),
        "top": (0.11, 0.14, 0.20),
        "pants": (0.08, 0.12, 0.20),
        "boot": (0.90, 0.90, 0.92),
        "broad": 1.02,
    })
    export_glb("nepali_character.glb")


if __name__ == "__main__":
    try:
        if os.path.exists(LOG_PATH):
            os.remove(LOG_PATH)
        log("Starting Tactical Nepali Character Generation (v2 with Hip/Shoulder Pivots)...")
        build_vanguard()
        build_scout()
        build_heavy_mechanic()
        build_nepal_police()
        build_playable_char()
        log("ALL_CHARS_V2_OK")
    except Exception:
        log("ERROR:\n" + traceback.format_exc())
        raise
