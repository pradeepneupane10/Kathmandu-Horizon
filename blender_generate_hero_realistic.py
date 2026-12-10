import bpy
import bmesh
import math
import os
import traceback
from mathutils import Vector, Matrix

OUT_DIR = r"C:\Users\om prakash\.gemini\antigravity\scratch\kathmandu-chaos\assets"
os.makedirs(OUT_DIR, exist_ok=True)
LOG_PATH = os.path.join(OUT_DIR, "blender_hero_realistic.log")


def log(msg):
    with open(LOG_PATH, "a", encoding="utf-8") as f:
        f.write(msg + "\n")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.45, metallic=0.0, subsurface=0.0, coat=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*color, 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if subsurface > 0 and "Subsurface Weight" in bsdf.inputs:
            bsdf.inputs["Subsurface Weight"].default_value = subsurface
        if coat > 0 and "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = coat
        if emission is not None and emission_strength > 0:
            if "Emission Color" in bsdf.inputs:
                bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def make_loft(name, rings, mat, parent=None, cap_start=True, cap_end=True, subsurf=1, segs=20):
    """
    Build a smooth organic anatomical mesh by lofting elliptical/sculpted cross-section rings.
    Each ring is (cx, cy, cz, rx, ry, rot_x, crease_fn_or_None).
    """
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()

    ring_verts = []
    for r in rings:
        cx, cy, cz, rx, ry = r[0], r[1], r[2], r[3], r[4]
        rot_x = r[5] if len(r) > 5 else 0.0
        shape_fn = r[6] if len(r) > 6 else None
        verts = []
        cos_r, sin_r = math.cos(rot_x), math.sin(rot_x)
        for i in range(segs):
            ang = (2.0 * math.pi * i) / segs
            lx = math.cos(ang) * rx
            ly = math.sin(ang) * ry
            if shape_fn is not None:
                lx, ly = shape_fn(ang, lx, ly)
            # Rotate local (ly, 0) by rot_x around X axis
            wy = cy + ly * cos_r
            wz = cz + ly * sin_r
            verts.append(bm.verts.new((cx + lx, wy, wz)))
        ring_verts.append(verts)

    for r_idx in range(len(ring_verts) - 1):
        v1 = ring_verts[r_idx]
        v2 = ring_verts[r_idx + 1]
        for i in range(segs):
            j = (i + 1) % segs
            bm.faces.new([v1[i], v1[j], v2[j], v2[i]])

    if cap_start and len(ring_verts) > 0:
        bm.faces.new(list(reversed(ring_verts[0])))
    if cap_end and len(ring_verts) > 0:
        bm.faces.new(ring_verts[-1])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    bpy.context.view_layer.objects.active = obj
    if subsurf > 0:
        mod = obj.modifiers.new(name="Subsurf", type="SUBSURF")
        mod.levels = subsurf
        mod.render_levels = subsurf
        bpy.ops.object.modifier_apply(modifier=mod.name)

    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    if parent is not None:
        obj.parent = parent
    return obj


def add_sphere(name, radius, scale, loc, mat, parent=None, rot=(0, 0, 0), segs=16, rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=radius, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    if parent is not None:
        obj.parent = parent
    return obj


def add_box(name, size, loc, mat, parent=None, rot=(0, 0, 0), bevel=0.008, segs=2, smooth=True):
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
    if parent is not None:
        obj.parent = parent
    return obj


def add_cyl(name, radius, depth, loc, mat, parent=None, rot=(0, 0, 0), verts=14):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    if parent is not None:
        obj.parent = parent
    return obj


def build_realistic_nepali_hero():
    clear_scene()

    # === Rich Photorealistic PBR Materials ===
    m_skin = make_mat("NepaliSkin", (0.58, 0.37, 0.25), roughness=0.44, subsurface=0.22)
    m_lips = make_mat("NaturalLips", (0.46, 0.23, 0.19), roughness=0.38, subsurface=0.18)
    m_stubble = make_mat("BeardStubble", (0.12, 0.08, 0.06), roughness=0.82)
    m_hair = make_mat("NepaliHair", (0.04, 0.035, 0.035), roughness=0.48, coat=0.15)
    m_sclera = make_mat("EyeWhite", (0.94, 0.93, 0.91), roughness=0.08, coat=0.6)
    m_iris = make_mat("EyeIrisBrown", (0.09, 0.05, 0.03), roughness=0.05, coat=0.9)
    m_jacket = make_mat("LeatherStreetJacket", (0.10, 0.11, 0.13), roughness=0.36, metallic=0.08, coat=0.2)
    m_jacket_trim = make_mat("JacketRibbing", (0.06, 0.07, 0.08), roughness=0.72)
    m_tee = make_mat("InnerTee", (0.82, 0.83, 0.85), roughness=0.78)
    m_dhaka = make_mat("DhakaCrimsonScarf", (0.68, 0.09, 0.14), roughness=0.68)
    m_dhaka_gold = make_mat("DhakaGoldWeave", (0.88, 0.66, 0.14), roughness=0.55, metallic=0.25)
    m_jeans = make_mat("IndigoDenim", (0.10, 0.15, 0.24), roughness=0.82)
    m_belt = make_mat("BeltLeather", (0.18, 0.10, 0.06), roughness=0.42)
    m_brass = make_mat("BrushedBrass", (0.82, 0.65, 0.28), roughness=0.22, metallic=0.92)
    m_boot = make_mat("HimalayanBoot", (0.14, 0.09, 0.06), roughness=0.48)
    m_sole = make_mat("BootSole", (0.05, 0.05, 0.055), roughness=0.88)
    m_gun = make_mat("GunmetalSteel", (0.14, 0.15, 0.17), roughness=0.26, metallic=0.88)
    m_grip = make_mat("PistolGrip", (0.06, 0.06, 0.07), roughness=0.78)

    # =========================================================================
    # 1. SCULPTED ANATOMICAL TORSO + LAYERED KATHMANDU STREET JACKET
    # =========================================================================
    def torso_shape(ang, lx, ly):
        # Natural chest contour (+Y front) & shoulder blade spine dip (-Y back)
        if math.sin(ang) > 0:
            ly *= 1.0 + 0.08 * math.cos(2 * ang)  # pectoral definition
        else:
            ly *= 1.0 - 0.08 * math.exp(-((ang + math.pi / 2) ** 2) * 3.0)  # spine groove
        return lx, ly

    # Pelvis & Waist (inside jeans waistband)
    pelvis_rings = [
        (0, 0.00, 0.84, 0.155, 0.105, 0.0, None),
        (0, 0.00, 0.90, 0.172, 0.118, 0.0, None),
        (0, 0.01, 0.96, 0.168, 0.114, 0.0, None),
        (0, 0.01, 1.00, 0.158, 0.108, 0.0, None),
    ]
    make_loft("PelvisDenim", pelvis_rings, m_jeans, subsurf=1, segs=18)

    # Inner fitted tee visible down center chest
    tee_rings = [
        (0, 0.01, 0.98, 0.152, 0.104, 0.0, torso_shape),
        (0, 0.02, 1.12, 0.160, 0.112, 0.0, torso_shape),
        (0, 0.025, 1.28, 0.185, 0.125, 0.0, torso_shape),
        (0, 0.015, 1.43, 0.205, 0.115, 0.0, torso_shape),
        (0, 0.005, 1.50, 0.088, 0.078, 0.0, None),
    ]
    make_loft("InnerChestTee", tee_rings, m_tee, subsurf=1, segs=18)

    # Sculpted Open Leather Bomber Jacket (Left & Right halves + Back + Collar + Pockets)
    def jacket_shape(ang, lx, ly):
        # Slightly open V-front seam at ang ~ pi/2 (+Y)
        s = math.sin(ang)
        if s > 0.72:
            ly *= 0.91
        return torso_shape(ang, lx, ly)

    jacket_rings = [
        (0, 0.005, 0.97, 0.168, 0.118, 0.0, jacket_shape),
        (0, 0.012, 1.06, 0.172, 0.122, 0.0, jacket_shape),
        (0, 0.020, 1.20, 0.192, 0.132, 0.0, jacket_shape),
        (0, 0.022, 1.34, 0.218, 0.138, 0.0, jacket_shape),
        (0, 0.012, 1.46, 0.232, 0.126, 0.0, jacket_shape),
        (0, 0.004, 1.51, 0.112, 0.095, 0.0, None),
    ]
    make_loft("StreetJacketTorso", jacket_rings, m_jacket, subsurf=1, segs=22)

    # Jacket Collar + Brass Zipper Strips + Chest Pockets + Belt + Dhaka Collar Scarf
    collar_rings = [
        (0, 0.002, 1.48, 0.105, 0.092),
        (0, -0.004, 1.55, 0.098, 0.088),
        (0, -0.008, 1.57, 0.092, 0.082),
    ]
    make_loft("JacketCollar", collar_rings, m_jacket_trim, subsurf=1, segs=18)
    make_loft("DhakaScarf", [
        (0, 0.010, 1.47, 0.088, 0.082),
        (0, 0.015, 1.52, 0.085, 0.079),
    ], m_dhaka, subsurf=1, segs=16)
    make_loft("DhakaScarfTrim", [
        (0, 0.014, 1.485, 0.090, 0.084),
        (0, 0.016, 1.500, 0.089, 0.083),
    ], m_dhaka_gold, subsurf=0, segs=16)

    for side in (-1, 1):
        # Vertical brass zipper rail along front jacket opening
        add_box(f"ZipperRail_{side}", (0.012, 0.014, 0.44), (side * 0.042, 0.122, 1.21), m_brass, rot=(-0.05, 0, 0), bevel=0.003, segs=1)
        # Sculpted chest pocket + flap
        add_box(f"ChestPocket_{side}", (0.072, 0.018, 0.082), (side * 0.115, 0.125, 1.30), m_jacket, rot=(-0.06, 0, -side * 0.25), bevel=0.006, segs=1)
        add_box(f"PocketFlap_{side}", (0.076, 0.022, 0.022), (side * 0.115, 0.128, 1.335), m_jacket_trim, rot=(-0.06, 0, -side * 0.25), bevel=0.004, segs=1)
        # Shoulder epaulette seam
        add_box(f"ShoulderSeam_{side}", (0.11, 0.036, 0.014), (side * 0.165, 0.005, 1.485), m_jacket_trim, rot=(0, side * 0.22, 0), bevel=0.004, segs=1)

    # Leather Belt + Brass Buckle + Tactical Holster Pouch
    make_loft("LeatherBelt", [
        (0, 0.008, 0.945, 0.174, 0.120),
        (0, 0.008, 0.985, 0.174, 0.120),
    ], m_belt, subsurf=0, segs=20)
    add_box("BeltBuckle", (0.056, 0.024, 0.048), (0, 0.122, 0.965), m_brass, bevel=0.005, segs=1)
    add_box("SidePouch", (0.042, 0.095, 0.11), (-0.185, 0.01, 0.93), m_belt, bevel=0.01, segs=1)

    # =========================================================================
    # 2. REALISTIC ANATOMICAL NECK, HEAD, FACIAL FEATURES & STYLED NEPALI HAIR
    # =========================================================================
    neck_rings = [
        (0, 0.005, 1.48, 0.066, 0.064),
        (0, 0.010, 1.54, 0.056, 0.056),
        (0, 0.014, 1.60, 0.055, 0.058),
    ]
    make_loft("AnatomicalNeck", neck_rings, m_skin, subsurf=1, segs=16)

    # Sculpted Human Head with Jawline, Cheekbones, Brow Ridge & Cranium
    def head_shape(ang, lx, ly):
        # Slightly narrower chin/jaw at front (+Y), fuller cranium at back (-Y)
        s = math.sin(ang)
        if s > 0:
            lx *= 0.94
        return lx, ly

    head_rings = [
        (0, 0.026, 1.590, 0.032, 0.036, 0.0, head_shape),  # Chin tip
        (0, 0.024, 1.615, 0.056, 0.068, 0.0, head_shape),  # Lower jaw
        (0, 0.018, 1.650, 0.072, 0.088, 0.0, head_shape),  # Mouth / mid jaw
        (0, 0.014, 1.685, 0.078, 0.095, 0.0, head_shape),  # Cheekbones
        (0, 0.010, 1.718, 0.077, 0.096, 0.0, head_shape),  # Eyes / Brow
        (0, 0.004, 1.755, 0.078, 0.097, 0.0, None),        # Forehead
        (0, -0.004, 1.792, 0.066, 0.084, 0.0, None),       # Upper cranium
        (0, -0.008, 1.812, 0.032, 0.042, 0.0, None),       # Crown
    ]
    make_loft("RealisticHead", head_rings, m_skin, subsurf=2, segs=20)

    # Sculpted Nose (Bridge + Tip + Nostrils)
    add_box("NoseBridge", (0.018, 0.026, 0.044), (0, 0.106, 1.688), m_skin, rot=(-0.22, 0, 0), bevel=0.007, segs=2)
    add_sphere("NoseTip", 0.012, (1.15, 1.0, 0.85), (0, 0.118, 1.670), m_skin, segs=12, rings=8)
    for side in (-1, 1):
        add_sphere(f"Nostril_{side}", 0.008, (1.0, 0.9, 0.75), (side * 0.011, 0.111, 1.666), m_skin, segs=10, rings=6)

    # Realistic Eyes (Sclera + Brown Iris + Eyelids + Sculpted Eyebrows)
    for side in (-1, 1):
        ex = side * 0.030
        add_sphere(f"EyeBall_{side}", 0.0115, (1.0, 0.9, 0.95), (ex, 0.096, 1.706), m_sclera, segs=12, rings=8)
        add_sphere(f"EyeIris_{side}", 0.0062, (1.0, 0.45, 1.0), (ex, 0.105, 1.706), m_iris, segs=12, rings=8)
        add_box(f"UpperLid_{side}", (0.024, 0.012, 0.006), (ex, 0.101, 1.714), m_skin, rot=(0.15, 0, -side * 0.08), bevel=0.002, segs=1)
        add_box(f"Eyebrow_{side}", (0.030, 0.010, 0.007), (ex + side * 0.002, 0.103, 1.724), m_hair, rot=(0.1, 0, -side * 0.10), bevel=0.002, segs=1)
        # Sculpted Ears
        add_sphere(f"Ear_{side}", 0.022, (0.38, 0.65, 1.25), (side * 0.080, 0.006, 1.688), m_skin, rot=(0.12, 0, -side * 0.22), segs=12, rings=8)

    # Sculpted Upper & Lower Lips + Subtle Chin/Jaw Stubble
    add_sphere("UpperLip", 0.014, (1.65, 0.55, 0.42), (0, 0.104, 1.644), m_lips, segs=12, rings=8)
    add_sphere("LowerLip", 0.013, (1.45, 0.58, 0.45), (0, 0.103, 1.636), m_lips, segs=12, rings=8)
    add_sphere("ChinBeard", 0.044, (1.15, 0.92, 0.62), (0, 0.056, 1.616), m_stubble, segs=14, rings=10)

    # Volumetric Modern Nepali Styled Hair (Fade sides + Swept Textured Top Locks)
    hair_cap_rings = [
        (0, -0.018, 1.695, 0.079, 0.088),
        (0, -0.012, 1.745, 0.083, 0.098),
        (0, -0.006, 1.788, 0.078, 0.096),
        (0, -0.002, 1.816, 0.052, 0.068),
    ]
    make_loft("HairBaseCap", hair_cap_rings, m_hair, subsurf=1, segs=18)
    # Sculpted swept hair locks along forehead & crown for realistic silhouette
    for i in range(7):
        t = (i - 3) / 3.0
        add_sphere(
            f"HairLock_{i}",
            0.032,
            (0.95, 1.95, 0.72),
            (t * 0.048, 0.032 - abs(t) * 0.025, 1.805 - abs(t) * 0.016),
            m_hair,
            rot=(-0.22, t * 0.25, -t * 0.2),
            segs=10,
            rings=8,
        )

    # =========================================================================
    # 3. ARTICULATED ANATOMICAL ARMS (ArmL, ArmR pivoted at shoulders!)
    # =========================================================================
    for side, arm_name in [(-1, "ArmL"), (1, "ArmR")]:
        piv = bpy.data.objects.new(arm_name, None)
        piv.location = (side * 0.232, 0.008, 1.435)
        bpy.context.collection.objects.link(piv)

        # Sculpted sleeve + forearm + elbow taper (local coords relative to shoulder pivot!)
        arm_rings = [
            (0.0, 0.00, 0.03, 0.062, 0.064),   # Deltoid cap
            (0.0, 0.00, -0.08, 0.056, 0.058),  # Bicep
            (0.0, -0.01, -0.22, 0.048, 0.050), # Mid upper arm
            (0.0, -0.015, -0.32, 0.044, 0.046),# Elbow
            (0.0, 0.005, -0.44, 0.040, 0.042), # Forearm
            (0.0, 0.020, -0.54, 0.034, 0.034), # Jacket Cuff
        ]
        make_loft(f"{arm_name}_Sleeve", arm_rings, m_jacket, parent=piv, subsurf=1, segs=14)
        make_loft(f"{arm_name}_Cuff", [
            (0.0, 0.018, -0.525, 0.036, 0.036),
            (0.0, 0.022, -0.560, 0.033, 0.033),
        ], m_jacket_trim, parent=piv, subsurf=0, segs=14)

        # Sculpted Wrist + Palm + Thumb + Fingers
        add_sphere(f"{arm_name}_Palm", 0.036, (0.68, 0.95, 1.15), (0.0, 0.026, -0.600), m_skin, parent=piv, segs=12, rings=8)
        add_cyl(f"{arm_name}_Thumb", 0.009, 0.042, (-side * 0.024, 0.044, -0.605), m_skin, parent=piv, rot=(0.55, side * 0.45, 0), verts=8)
        for fi in range(4):
            fy = 0.008 + fi * 0.012
            add_cyl(f"{arm_name}_Finger_{fi}", 0.0075, 0.048, (side * 0.004, fy + 0.014, -0.648), m_skin, parent=piv, rot=(0.25, 0, 0), verts=8)

        # Realistic 9mm Tactical Pistol in Right Hand (WeaponMesh!)
        if side == 1:
            wpn = bpy.data.objects.new("WeaponMesh", None)
            wpn.parent = piv
            wpn.location = (0.0, 0.035, -0.635)
            bpy.context.collection.objects.link(wpn)
            # Pistol Slide + Barrel + Grip + Trigger Guard
            add_box("PistolSlide", (0.028, 0.195, 0.034), (0.0, 0.072, -0.015), m_gun, parent=wpn, bevel=0.004, segs=1)
            add_cyl("PistolBarrel", 0.009, 0.04, (0.0, 0.175, -0.014), m_gun, parent=wpn, rot=(math.pi / 2, 0, 0), verts=10)
            add_box("PistolGrip", (0.026, 0.046, 0.105), (0.0, 0.005, 0.038), m_grip, parent=wpn, rot=(0.24, 0, 0), bevel=0.005, segs=1)
            add_box("TriggerGuard", (0.014, 0.048, 0.024), (0.0, 0.048, 0.014), m_gun, parent=wpn, bevel=0.002, segs=1)

    # =========================================================================
    # 4. ARTICULATED ANATOMICAL LEGS & HIMALAYAN BOOTS (LegL, LegR at hips!)
    # =========================================================================
    for side, leg_name in [(-1, "LegL"), (1, "LegR")]:
        piv = bpy.data.objects.new(leg_name, None)
        piv.location = (side * 0.102, 0.0, 0.900)
        bpy.context.collection.objects.link(piv)

        # Sculpted slim-fit denim jeans (Z=0.900 down to Z=0.140 -> local 0.0 down to -0.760)
        leg_rings = [
            (0.0, 0.00, 0.02, 0.088, 0.092),    # Hip / upper thigh
            (0.0, 0.005, -0.14, 0.082, 0.086),  # Mid thigh
            (0.0, 0.010, -0.34, 0.068, 0.072),  # Above knee
            (0.0, 0.014, -0.43, 0.062, 0.066),  # Knee cap
            (0.0, -0.006, -0.58, 0.060, 0.065), # Calf muscle
            (0.0, -0.004, -0.75, 0.048, 0.052), # Jean cuff
        ]
        make_loft(f"{leg_name}_Jeans", leg_rings, m_jeans, parent=piv, subsurf=1, segs=16)

        # Rugged Himalayan Leather Lace-Up Boot (resting EXACTLY at Z = 0 -> local -0.900!)
        boot_shaft = [
            (0.0, -0.004, -0.72, 0.050, 0.054),
            (0.0, -0.002, -0.82, 0.048, 0.056),
            (0.0, 0.010, -0.865, 0.052, 0.072),
        ]
        make_loft(f"{leg_name}_BootUpper", boot_shaft, m_boot, parent=piv, subsurf=1, segs=14)
        # Sculpted toe box + heel + thick rubber lug sole resting cleanly at local Z = -0.900
        add_sphere(f"{leg_name}_BootToe", 0.052, (0.98, 1.85, 0.65), (0.0, 0.062, -0.855), m_boot, parent=piv, segs=14, rings=10)
        add_box(f"{leg_name}_BootSole", (0.104, 0.245, 0.032), (0.0, 0.038, -0.884), m_sole, parent=piv, bevel=0.008, segs=1)
        # Brass boot lace eyelets
        for lz in (-0.755, -0.785, -0.815):
            for es in (-1, 1):
                add_sphere(f"{leg_name}_Eyelet_{lz}_{es}", 0.005, (1, 1, 1), (es * 0.022, 0.052, lz), m_brass, parent=piv, segs=6, rings=4)

    # Count tris & Export GLB
    total_tris = 0
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            obj.data.calc_loop_triangles()
            total_tris += len(obj.data.loop_triangles)

    out_path = os.path.join(OUT_DIR, "nepali_character.glb")
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
    )
    log(f"Exported nepali_character.glb | {total_tris} tris | {os.path.getsize(out_path)} bytes")
    log("HERO_REALISTIC_OK")


if __name__ == "__main__":
    if os.path.exists(LOG_PATH):
        os.remove(LOG_PATH)
    log("Starting Ultra-Realistic Sculpted Nepali Hero Character Generation (Blender 5.3)...")
    try:
        build_realistic_nepali_hero()
    except Exception as e:
        log("ERROR: " + str(e))
        log(traceback.format_exc())
        raise
