import bpy
import bmesh
import math
import os
import traceback

OUT_DIR = r"C:\Users\om prakash\.gemini\antigravity\scratch\kathmandu-chaos\assets"
os.makedirs(OUT_DIR, exist_ok=True)
LOG_PATH = os.path.join(OUT_DIR, "blender_hero_realistic.log")


def log(msg):
    with open(LOG_PATH, "a", encoding="utf-8") as f:
        f.write(msg + "\n")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.45, metallic=0.0, subsurface=0.0, coat=0.0):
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
    return mat


def make_loft(name, rings, mat, parent=None, cap_start=True, cap_end=True, subsurf=1, segs=22):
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


def build_realistic_nepali_hero_v2():
    clear_scene()

    # === Authentic Realistic PBR Materials ===
    m_skin = make_mat("NepaliSkin", (0.50, 0.31, 0.20), roughness=0.46, subsurface=0.24)
    m_lips = make_mat("NaturalLips", (0.42, 0.20, 0.17), roughness=0.40, subsurface=0.16)
    m_stubble = make_mat("BeardStubble", (0.09, 0.06, 0.05), roughness=0.84)
    m_hair = make_mat("NepaliHair", (0.035, 0.03, 0.03), roughness=0.46, coat=0.14)
    m_sclera = make_mat("EyeWhite", (0.93, 0.92, 0.90), roughness=0.08, coat=0.6)
    m_iris = make_mat("EyeIris", (0.07, 0.04, 0.025), roughness=0.05, coat=0.9)

    # Rich layered streetwear palette (looks sharp & lifelike from 3rd-person camera!)
    m_jacket = make_mat("TacticalBikerLeather", (0.09, 0.10, 0.12), roughness=0.38, metallic=0.06, coat=0.16)
    m_jacket_seam = make_mat("JacketPanelDark", (0.05, 0.055, 0.068), roughness=0.58)
    m_tee = make_mat("InnerHenley", (0.78, 0.80, 0.82), roughness=0.80)
    m_dhaka = make_mat("DhakaScarfRed", (0.72, 0.08, 0.14), roughness=0.66)
    m_dhaka_gold = make_mat("DhakaGoldTrim", (0.90, 0.68, 0.14), roughness=0.48, metallic=0.30)
    m_pack = make_mat("SlingPackCanvas", (0.14, 0.16, 0.15), roughness=0.76)
    m_jeans = make_mat("TacticalDenim", (0.10, 0.14, 0.21), roughness=0.84)
    m_jeans_pocket = make_mat("DenimDetail", (0.07, 0.10, 0.16), roughness=0.86)
    m_belt = make_mat("BeltLeather", (0.15, 0.08, 0.05), roughness=0.40)
    m_brass = make_mat("BrushedBrass", (0.84, 0.66, 0.28), roughness=0.22, metallic=0.92)
    m_boot = make_mat("CombatBootLeather", (0.12, 0.075, 0.05), roughness=0.44)
    m_sole = make_mat("BootLugSole", (0.04, 0.04, 0.045), roughness=0.88)
    m_gun = make_mat("GunmetalSlide", (0.12, 0.13, 0.15), roughness=0.25, metallic=0.90)
    m_grip = make_mat("PistolGrip", (0.05, 0.05, 0.06), roughness=0.78)

    # =========================================================================
    # 1. ATHLETIC ANATOMICAL TORSO + NATURAL TRAPEZIUS SHOULDERS + BIKER JACKET
    # =========================================================================
    def athletic_torso(ang, lx, ly):
        s = math.sin(ang)
        if s > 0:
            # Pectoral fullness on chest (+Y)
            ly *= 1.0 + 0.07 * math.cos(2.0 * ang)
        else:
            # Natural spine valley & shoulder blade contour on back (-Y)
            ly *= 1.0 - 0.09 * math.exp(-((ang + math.pi / 2.0) ** 2) * 3.5)
        return lx, ly

    # Muscular Pelvis & Hips (natural glute fullness on -Y back!)
    def pelvis_shape(ang, lx, ly):
        if math.sin(ang) < 0:
            ly *= 1.12  # realistic glutes
        return lx, ly

    pelvis_rings = [
        (0, -0.005, 0.83, 0.175, 0.118, 0.0, pelvis_shape),
        (0, -0.004, 0.90, 0.186, 0.126, 0.0, pelvis_shape),
        (0, 0.004, 0.97, 0.174, 0.118, 0.0, None),
        (0, 0.008, 1.02, 0.166, 0.114, 0.0, None),
    ]
    make_loft("PelvisJeans", pelvis_rings, m_jeans, subsurf=1, segs=22)

    # Back Denim Pockets
    for side in (-1, 1):
        add_box(f"BackPocket_{side}", (0.088, 0.016, 0.105), (side * 0.082, -0.132, 0.90), m_jeans_pocket, rot=(0.08, 0, side * 0.12), bevel=0.006, segs=1)

    # Inner Crew-Neck Henley visible at front chest
    make_loft("InnerChestTee", [
        (0, 0.012, 0.99, 0.154, 0.108, 0.0, athletic_torso),
        (0, 0.020, 1.16, 0.168, 0.120, 0.0, athletic_torso),
        (0, 0.024, 1.32, 0.194, 0.132, 0.0, athletic_torso),
        (0, 0.014, 1.45, 0.198, 0.118, 0.0, athletic_torso),
        (0, 0.004, 1.52, 0.092, 0.082, 0.0, None),
    ], m_tee, subsurf=1, segs=20)

    # Sculpted Biker Street Jacket with NATURAL SLOPED TRAPEZIUS SHOULDERS (zero boxy flat top!)
    def jacket_contour(ang, lx, ly):
        s = math.sin(ang)
        if s > 0.78:
            ly *= 0.91  # front jacket zip opening
        return athletic_torso(ang, lx, ly)

    jacket_rings = [
        (0, 0.004, 0.96, 0.178, 0.126, 0.0, jacket_contour),  # Waist hem
        (0, 0.010, 1.06, 0.174, 0.124, 0.0, jacket_contour),  # Tapered lower torso
        (0, 0.018, 1.20, 0.196, 0.136, 0.0, jacket_contour),  # Ribcage / Lats
        (0, 0.020, 1.34, 0.222, 0.144, 0.0, jacket_contour),  # Broad chest / Upper back
        (0, 0.012, 1.43, 0.226, 0.132, 0.0, jacket_contour),  # Rounded shoulder line
        (0, 0.006, 1.49, 0.165, 0.106, 0.0, jacket_contour),  # Natural Trapezius slope!
        (0, 0.002, 1.535, 0.098, 0.088, 0.0, None),           # Collar base
    ]
    make_loft("BikerJacketBody", jacket_rings, m_jacket, subsurf=2, segs=24)

    # Jacket Back Yoke Seam, Vertical Tailoring Panels, Hem Waistband & Upright Collar
    make_loft("JacketHemRib", [
        (0, 0.004, 0.945, 0.180, 0.128),
        (0, 0.004, 0.985, 0.181, 0.129),
    ], m_jacket_seam, subsurf=0, segs=22)
    make_loft("JacketCollar", [
        (0, 0.000, 1.505, 0.098, 0.090),
        (0, -0.006, 1.565, 0.094, 0.086),
        (0, -0.010, 1.585, 0.088, 0.080),
    ], m_jacket_seam, subsurf=1, segs=20)

    # Subtle Crimson-Gold Dhaka Collar Scarf
    make_loft("DhakaScarf", [
        (0, 0.008, 1.495, 0.086, 0.082),
        (0, 0.012, 1.545, 0.083, 0.079),
    ], m_dhaka, subsurf=1, segs=18)
    make_loft("DhakaGoldBand", [
        (0, 0.012, 1.510, 0.088, 0.084),
        (0, 0.013, 1.525, 0.087, 0.083),
    ], m_dhaka_gold, subsurf=0, segs=18)

    # Back Yoke + Shoulder Pads + Front Pockets + Zippers (Rich 3rd-Person Back Silhouette!)
    add_box("BackYokePanel", (0.34, 0.022, 0.095), (0, -0.138, 1.38), m_jacket_seam, rot=(-0.12, 0, 0), bevel=0.008, segs=1)
    for side in (-1, 1):
        add_box(f"BackTailorSeam_{side}", (0.018, 0.018, 0.36), (side * 0.105, -0.132, 1.18), m_jacket_seam, rot=(0.04, 0, side * 0.06), bevel=0.004, segs=1)
        add_box(f"ZipperRail_{side}", (0.011, 0.014, 0.46), (side * 0.040, 0.134, 1.22), m_brass, rot=(-0.04, 0, 0), bevel=0.003, segs=1)
        add_box(f"ChestPocket_{side}", (0.074, 0.018, 0.080), (side * 0.118, 0.134, 1.30), m_jacket_seam, rot=(-0.06, 0, -side * 0.24), bevel=0.006, segs=1)
        add_box(f"ShoulderPad_{side}", (0.095, 0.075, 0.026), (side * 0.185, -0.005, 1.465), m_jacket_seam, rot=(0, side * 0.34, 0), bevel=0.010, segs=2)

    # Urban Tactical Cross-Body Sling Bag on Back (adds AAA Watch Dogs / GTA depth!)
    add_box("SlingPackMain", (0.19, 0.095, 0.28), (-0.02, -0.168, 1.22), m_pack, rot=(0.08, -0.18, 0), bevel=0.028, segs=2)
    add_box("SlingPackPocket", (0.15, 0.036, 0.15), (-0.03, -0.214, 1.18), m_jacket_seam, rot=(0.08, -0.18, 0), bevel=0.012, segs=2)
    add_box("SlingStrapFront", (0.042, 0.018, 0.48), (0.01, 0.136, 1.24), m_jacket_seam, rot=(0.05, 0.62, 0.06), bevel=0.006, segs=1)
    add_box("SlingStrapBuckle", (0.052, 0.024, 0.044), (0.06, 0.142, 1.30), m_brass, rot=(0.05, 0.62, 0.06), bevel=0.005, segs=1)

    # Leather Belt + Brass Buckle + Side Holster
    make_loft("LeatherBelt", [
        (0, 0.004, 0.942, 0.182, 0.128),
        (0, 0.004, 0.980, 0.182, 0.128),
    ], m_belt, subsurf=0, segs=22)
    add_box("BeltBuckle", (0.056, 0.024, 0.046), (0, 0.130, 0.961), m_brass, bevel=0.005, segs=1)
    add_box("HipHolster", (0.044, 0.092, 0.125), (0.190, 0.015, 0.92), m_belt, bevel=0.010, segs=1)

    # =========================================================================
    # 2. FULL PROPORTIONATE NECK, SCULPTED REALISTIC HEAD & LAYERED BACK HAIR
    # =========================================================================
    make_loft("MuscularNeck", [
        (0, 0.000, 1.50, 0.076, 0.072),
        (0, 0.006, 1.56, 0.066, 0.066),
        (0, 0.010, 1.62, 0.064, 0.066),
    ], m_skin, subsurf=1, segs=18)

    def realistic_head_shape(ang, lx, ly):
        s = math.sin(ang)
        if s > 0:
            lx *= 0.95
        else:
            ly *= 1.04  # natural fuller occiput / back of skull
        return lx, ly

    make_loft("RealisticHead", [
        (0, 0.026, 1.600, 0.036, 0.040, 0.0, realistic_head_shape),
        (0, 0.022, 1.628, 0.062, 0.074, 0.0, realistic_head_shape),
        (0, 0.016, 1.662, 0.078, 0.094, 0.0, realistic_head_shape),
        (0, 0.012, 1.698, 0.085, 0.102, 0.0, realistic_head_shape),
        (0, 0.008, 1.732, 0.086, 0.104, 0.0, realistic_head_shape),
        (0, 0.002, 1.770, 0.086, 0.105, 0.0, None),
        (0, -0.006, 1.808, 0.074, 0.092, 0.0, None),
        (0, -0.010, 1.832, 0.036, 0.046, 0.0, None),
    ], m_skin, subsurf=2, segs=22)

    # Sculpted Nose, Eyes, Eyebrows, Ears, Lips & Beard Stubble
    add_box("NoseBridge", (0.019, 0.028, 0.046), (0, 0.112, 1.702), m_skin, rot=(-0.22, 0, 0), bevel=0.007, segs=2)
    add_sphere("NoseTip", 0.013, (1.15, 1.0, 0.85), (0, 0.125, 1.682), m_skin, segs=12, rings=8)
    for side in (-1, 1):
        ex = side * 0.033
        add_sphere(f"Nostril_{side}", 0.0085, (1.0, 0.9, 0.75), (side * 0.012, 0.118, 1.678), m_skin, segs=10, rings=6)
        add_sphere(f"EyeBall_{side}", 0.012, (1.0, 0.9, 0.95), (ex, 0.103, 1.720), m_sclera, segs=12, rings=8)
        add_sphere(f"EyeIris_{side}", 0.0066, (1.0, 0.45, 1.0), (ex, 0.112, 1.720), m_iris, segs=12, rings=8)
        add_box(f"UpperLid_{side}", (0.026, 0.012, 0.006), (ex, 0.108, 1.728), m_skin, rot=(0.15, 0, -side * 0.08), bevel=0.002, segs=1)
        add_box(f"Eyebrow_{side}", (0.032, 0.010, 0.0075), (ex + side * 0.002, 0.110, 1.738), m_hair, rot=(0.1, 0, -side * 0.10), bevel=0.002, segs=1)
        add_sphere(f"Ear_{side}", 0.023, (0.38, 0.65, 1.25), (side * 0.088, 0.004, 1.700), m_skin, rot=(0.12, 0, -side * 0.22), segs=12, rings=8)

    add_sphere("UpperLip", 0.015, (1.65, 0.55, 0.42), (0, 0.111, 1.656), m_lips, segs=12, rings=8)
    add_sphere("LowerLip", 0.014, (1.45, 0.58, 0.45), (0, 0.110, 1.647), m_lips, segs=12, rings=8)
    add_sphere("ChinBeard", 0.048, (1.15, 0.92, 0.62), (0, 0.060, 1.628), m_stubble, segs=14, rings=10)

    # Full Realistic Layered Nepali Hair (wraps seamlessly down the BACK of skull to nape!)
    make_loft("HairBackFade", [
        (0, -0.040, 1.635, 0.062, 0.056),  # Clean nape fade line
        (0, -0.026, 1.685, 0.084, 0.082),  # Lower back head
        (0, -0.016, 1.740, 0.090, 0.104),  # Mid back + sides
        (0, -0.008, 1.792, 0.088, 0.108),  # Upper crown
        (0, -0.004, 1.832, 0.062, 0.080),  # Top volume
    ], m_hair, subsurf=2, segs=20)
    # Textured swept-back volume locks on top & crown
    for i in range(9):
        t = (i - 4) / 4.0
        add_sphere(
            f"HairLock_{i}",
            0.036,
            (0.95, 2.05, 0.72),
            (t * 0.056, 0.024 - abs(t) * 0.032, 1.822 - abs(t) * 0.020),
            m_hair,
            rot=(-0.20, t * 0.28, -t * 0.18),
            segs=10,
            rings=8,
        )

    # =========================================================================
    # 3. ARTICULATED ATHLETIC ARMS (ArmL, ArmR) + CORRECTLY ALIGNED 9MM PISTOL!
    # =========================================================================
    for side, arm_name in [(-1, "ArmL"), (1, "ArmR")]:
        piv = bpy.data.objects.new(arm_name, None)
        piv.location = (side * 0.232, 0.004, 1.430)
        bpy.context.collection.objects.link(piv)

        # Rounded Deltoid Cap -> Muscular Bicep -> Tapered Elbow -> Forearm -> Cuff
        make_loft(f"{arm_name}_Sleeve", [
            (0.0, 0.000, 0.042, 0.072, 0.074),   # Rounded deltoid cap blending into shoulder
            (0.0, 0.000, -0.050, 0.066, 0.068),  # Upper bicep
            (0.0, -0.006, -0.195, 0.056, 0.058), # Lower bicep
            (0.0, -0.012, -0.305, 0.050, 0.052), # Elbow
            (0.0, 0.006, -0.430, 0.046, 0.048),  # Forearm
            (0.0, 0.018, -0.535, 0.038, 0.038),  # Wrist cuff
        ], m_jacket, parent=piv, subsurf=1, segs=16)

        # Padded leather elbow patch & zippered cuff
        add_sphere(f"{arm_name}_ElbowPad", 0.044, (0.95, 0.65, 1.35), (0.0, -0.040, -0.300), m_jacket_seam, parent=piv, segs=10, rings=8)
        make_loft(f"{arm_name}_Cuff", [
            (0.0, 0.016, -0.520, 0.041, 0.041),
            (0.0, 0.020, -0.558, 0.037, 0.037),
        ], m_jacket_seam, parent=piv, subsurf=0, segs=16)

        # Realistic Sculpted Hand (Wrist + Palm + Thumb + Curved Fingers)
        add_sphere(f"{arm_name}_Palm", 0.038, (0.72, 0.96, 1.18), (0.0, 0.022, -0.598), m_skin, parent=piv, segs=12, rings=8)
        add_cyl(f"{arm_name}_Thumb", 0.0095, 0.044, (-side * 0.026, 0.038, -0.602), m_skin, parent=piv, rot=(0.50, side * 0.45, 0), verts=8)
        for fi in range(4):
            fy = 0.006 + fi * 0.011
            add_cyl(f"{arm_name}_Finger_{fi}", 0.008, 0.048, (side * 0.004, fy + 0.012, -0.646), m_skin, parent=piv, rot=(0.25, 0, 0), verts=8)

        # === MATHEMATICALLY ALIGNED 9MM PISTOL IN RIGHT HAND (WeaponMesh) ===
        # When ArmR rotates +1.45 rad (+83° around +X in Three.js) to aim FORWARD (-Z):
        #   Blender -Z (down along arm) -> Three.js -Z (WORLD FORWARD = Barrel direction!)
        #   Blender +Y (front of arm)   -> Three.js +Y (WORLD UP = Top of slide & sights!)
        #   Blender -Y (back of arm)    -> Three.js -Y (WORLD DOWN = Pistol grip!)
        if side == 1:
            wpn = bpy.data.objects.new("WeaponMesh", None)
            wpn.parent = piv
            wpn.location = (0.0, 0.025, -0.635)
            bpy.context.collection.objects.link(wpn)
            # Pistol Slide pointing along -Z (FORWARD when arm raises!), top along +Y (UP!)
            add_box("PistolSlide", (0.028, 0.036, 0.215), (0.0, 0.038, -0.095), m_gun, parent=wpn, bevel=0.004, segs=1)
            add_cyl("PistolBarrel", 0.009, 0.045, (0.0, 0.038, -0.212), m_gun, parent=wpn, verts=10)
            # Pistol Grip extending along -Y (DOWN into palm when arm raises!)
            add_box("PistolGrip", (0.026, 0.108, 0.046), (0.0, -0.020, -0.012), m_grip, parent=wpn, rot=(-0.22, 0, 0), bevel=0.005, segs=1)
            add_box("TriggerGuard", (0.014, 0.028, 0.048), (0.0, 0.006, -0.064), m_gun, parent=wpn, bevel=0.002, segs=1)

    # =========================================================================
    # 4. ATHLETIC ARTICULATED LEGS, CARGO DENIM & RUGGED HIMALAYAN BOOTS
    # =========================================================================
    for side, leg_name in [(-1, "LegL"), (1, "LegR")]:
        piv = bpy.data.objects.new(leg_name, None)
        piv.location = (side * 0.106, 0.0, 0.900)
        bpy.context.collection.objects.link(piv)

        # Full athletic thigh -> sculpted knee -> muscular calf -> tapered boot-cut hem
        make_loft(f"{leg_name}_Denim", [
            (0.0, -0.004, 0.025, 0.098, 0.104),   # Upper hip/thigh
            (0.0, 0.002, -0.140, 0.092, 0.096),   # Mid thigh
            (0.0, 0.008, -0.335, 0.076, 0.080),   # Above knee
            (0.0, 0.012, -0.435, 0.070, 0.074),   # Knee
            (0.0, -0.008, -0.585, 0.068, 0.074),  # Muscular calf
            (0.0, -0.004, -0.745, 0.056, 0.060),  # Hem over boot collar
        ], m_jeans, parent=piv, subsurf=1, segs=18)

        # Subtle Tactical Thigh Cargo Pocket & Knee Seam
        add_box(f"{leg_name}_CargoPocket", (0.024, 0.105, 0.125), (side * 0.084, -0.004, -0.22), m_jeans_pocket, parent=piv, bevel=0.008, segs=1)

        # Chunky Rugged Himalayan Combat Boot (resting flush at Z = 0 -> local -0.900!)
        make_loft(f"{leg_name}_BootUpper", [
            (0.0, -0.004, -0.720, 0.058, 0.062),
            (0.0, -0.002, -0.820, 0.056, 0.064),
            (0.0, 0.012, -0.862, 0.060, 0.078),
        ], m_boot, parent=piv, subsurf=1, segs=16)
        add_sphere(f"{leg_name}_BootToe", 0.058, (0.98, 1.88, 0.66), (0.0, 0.068, -0.852), m_boot, parent=piv, segs=14, rings=10)
        add_box(f"{leg_name}_BootSole", (0.118, 0.268, 0.036), (0.0, 0.042, -0.882), m_sole, parent=piv, bevel=0.009, segs=1)
        for lz in (-0.755, -0.785, -0.815):
            for es in (-1, 1):
                add_sphere(f"{leg_name}_Eyelet_{lz}_{es}", 0.0055, (1, 1, 1), (es * 0.025, 0.058, lz), m_brass, parent=piv, segs=6, rings=4)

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
    log(f"Exported realistic v2 nepali_character.glb | {total_tris} tris | {os.path.getsize(out_path)} bytes")
    log("HERO_REALISTIC_V2_OK")


if __name__ == "__main__":
    if os.path.exists(LOG_PATH):
        os.remove(LOG_PATH)
    log("Starting AAA Realistic Nepali Hero v2 Generation (Blender 5.3)...")
    try:
        build_realistic_nepali_hero_v2()
    except Exception as e:
        log("ERROR: " + str(e))
        log(traceback.format_exc())
        raise
