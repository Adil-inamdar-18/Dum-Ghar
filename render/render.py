"""Food renders (Blender Cycles). Usage: python render.py <out_dir> <samples> <name...>"""
import math, random, sys
import bpy, bmesh
from mathutils import Vector, Euler, noise

OUT, SAMPLES, NAMES = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
R = random.Random(7)

# ---------- helpers ----------
def mat(name, color, rough=0.5, metal=0.0, bump=0.0, scale=20, var=None, sss=0.0, coat=0.0, trans=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Transmission Weight"].default_value = trans
    if sss:
        b.inputs["Subsurface Weight"].default_value = sss
        b.inputs["Subsurface Scale"].default_value = 0.05
    tc = nt.nodes.new("ShaderNodeTexCoord")
    if var:  # doosra rang, noise se mila hua (charring / masala)
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale / 3; n.inputs["Detail"].default_value = 8
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.42; ramp.color_ramp.elements[1].position = 0.6
        ramp.color_ramp.elements[0].color = (*var, 1); ramp.color_ramp.elements[1].color = (*color, 1)
        nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
        nt.links.new(n.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    if bump:
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 6
        bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = 0.08
        nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
        nt.links.new(n.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m

def hammered(name, color, rough=0.24):
    m = mat(name, color, rough, 1.0)
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    v = nt.nodes.new("ShaderNodeTexVoronoi"); v.inputs["Scale"].default_value = 6.5; v.feature = "SMOOTH_F1"; v.inputs["Smoothness"].default_value = 0.25
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.6; bp.inputs["Distance"].default_value = 0.18
    nt.links.new(tc.outputs["Object"], v.inputs["Vector"]); nt.links.new(v.outputs["Distance"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m

def obj(name, verts, faces, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.materials.append(m)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    return o

def inst(me, loc, rot=(0, 0, 0), scale=(1, 1, 1)):
    o = bpy.data.objects.new("i", me); bpy.context.scene.collection.objects.link(o)
    o.location, o.rotation_euler, o.scale = loc, rot, scale
    return o

def lathe(profile, m, seg=96, name="lathe"):
    verts, faces = [], []
    for r, z in profile:
        verts += [(r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z) for i in range(seg)]
    for j in range(len(profile) - 1):
        for i in range(seg):
            a, b = j * seg + i, j * seg + (i + 1) % seg
            faces.append((a, b, b + seg, a + seg))
    return obj(name, verts, faces, m)

def blob(m, size, lumpy=0.25, freq=2.0, sub=4, seed=0):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    off = Vector((seed * 3.1, seed * 1.7, seed * 2.3))
    for v in bm.verts:
        d = 1 + lumpy * noise.fractal(v.co * freq + off, 1, 2, 4)
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2])) * d
    me = bpy.data.meshes.new("blob"); bm.to_mesh(me); bm.free()
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.materials.append(m)
    return me

def tube(points, radius, m, taper=True):
    cu = bpy.data.curves.new("c", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = radius; cu.bevel_resolution = 3; cu.use_fill_caps = True
    s = cu.splines.new("BEZIER"); s.bezier_points.add(len(points) - 1)
    for i, (p, bp) in enumerate(zip(points, s.bezier_points)):
        bp.co = p; bp.handle_left_type = bp.handle_right_type = "AUTO"
        if taper:
            bp.radius = 0.35 + 0.65 * math.sin(math.pi * (i + 0.5) / len(points))
    cu.materials.append(m)
    o = bpy.data.objects.new("c", cu); bpy.context.scene.collection.objects.link(o)
    return o

def leaf_mesh(m, L=0.34, W=0.19):
    n = 14; verts = []; faces = []
    for i in range(n + 1):
        t = i / n; w = W * math.sin(math.pi * t) ** 0.8 * (1 + 0.08 * (i % 2)); x = (t - 0.5) * L
        z = 0.06 * math.sin(math.pi * t)
        verts += [(x, -w / 2, z + 0.035), (x, 0, z), (x, w / 2, z + 0.035)]
    for i in range(n):
        a = i * 3
        faces += [(a, a + 3, a + 4, a + 1), (a + 1, a + 4, a + 5, a + 2)]
    me = obj("leaf", verts, faces, m).data
    bpy.data.objects.remove(bpy.context.scene.collection.objects[-1])
    return me

# ---------- food ----------
def disc_point(r):
    a = R.random() * 2 * math.pi; d = r * math.sqrt(R.random())
    return d * math.cos(a), d * math.sin(a)

def mound(x, y, r, base, h):
    return base + h * max(0, 1 - (x * x + y * y) / (r * r)) ** 0.7

def rice(r, base, h, count, palette):
    cols = [mat(f"rice{i}", c, 0.38, sss=0.25) for i, c in enumerate(palette)]
    meshes = [blob(c, (0.085, 0.022, 0.02), 0.05, 1, 2, i) for i, c in enumerate(cols)]
    # neeche bhara hua base
    lathe([(r * 0.99, base - 0.35), (r * 0.98, base - 0.05)] + [(r * f, mound(r * f, 0, r, base, h) - 0.07) for f in (0.9, 0.7, 0.5, 0.3, 0.001)], cols[0])
    for _ in range(count):
        x, y = disc_point(r * 0.97)
        patch = noise.noise(Vector((x * 1.7, y * 1.7, 3.3)))
        k = 2 if patch > 0.22 else 1 if patch > -0.02 else 0
        if R.random() < 0.12: k = R.randrange(len(meshes))
        inst(meshes[k], (x, y, mound(x, y, r, base, h) + R.uniform(-0.06, 0.045)), (R.uniform(-0.35, 0.35), R.uniform(-0.35, 0.35), R.uniform(0, 6.28)))

def fried_onions(r, base, h, n):
    ms = [mat("onion%d" % i, c, 0.3, coat=0.3) for i, c in enumerate([(0.16, 0.045, 0.006), (0.34, 0.11, 0.01), (0.07, 0.018, 0.004)])]
    for _ in range(n):
        x, y = disc_point(r * 0.85); z = mound(x, y, r, base, h) + 0.05
        a = R.uniform(0, 6.28); pts = []
        for i in range(5):
            a += R.uniform(-0.9, 0.9)
            x += 0.065 * math.cos(a); y += 0.065 * math.sin(a)
            pts.append((x, y, z + R.uniform(-0.02, 0.05)))
        tube(pts, R.uniform(0.01, 0.017), R.choice(ms))

def scatter(me, r, base, h, n, lift=0.05, tilt=0.4, rr=0.75):
    placed = []
    tries = 0
    while len(placed) < n and tries < 500:
        tries += 1
        x, y = disc_point(r * rr)
        if any((x - a) ** 2 + (y - b) ** 2 < (r * rr / math.sqrt(n)) ** 2 for a, b in placed):
            continue
        placed.append((x, y))
        inst(me, (x, y, mound(x, y, r, base, h) + lift), (R.uniform(-tilt, tilt), R.uniform(-tilt, tilt), R.uniform(0, 6.28)))

def herbs(r, base, h, n=16):
    green = mat("mint", (0.035, 0.19, 0.008), 0.45, bump=0.35, scale=18, sss=0.15)
    scatter(leaf_mesh(green), r, base, h, n, 0.12, 0.6, 0.85)

def saffron(r, base, h, n=70):
    red = mat("saffron", (0.45, 0.012, 0.002), 0.4)
    for _ in range(n):
        x, y = disc_point(r * 0.85); z = mound(x, y, r, base, h) + 0.055; a = R.uniform(0, 6.28)
        tube([(x, y, z), (x + 0.07 * math.cos(a), y + 0.07 * math.sin(a), z + 0.02), (x + 0.13 * math.cos(a + .4), y + 0.13 * math.sin(a + .4), z)], 0.006, red)

def drumstick(loc, rz, m, bone):
    parts = [((0, 0, 0), (0.42, 0.3, 0.24)), ((0.3, 0, -0.01), (0.28, 0.17, 0.15)), ((0.55, 0, 0), (0.22, 0.085, 0.085))]
    rot = Euler((0, -0.15, rz))
    for i, (p, s) in enumerate(parts):
        inst(blob(m, s, 0.14, 2.6, 5, i), Vector(loc) + rot.to_matrix() @ Vector(p), rot)
    inst(blob(bone, (0.11, 0.055, 0.055), 0.1, 3, 3), Vector(loc) + rot.to_matrix() @ Vector((0.77, 0, 0.01)), rot)

def biryani(kind, r, base, h):
    pale = [(0.82, 0.72, 0.5), (0.82, 0.42, 0.035), (0.6, 0.17, 0.008)]
    if kind == "veg": pale = [(0.85, 0.8, 0.62), (0.8, 0.55, 0.07), (0.62, 0.28, 0.02)]
    rice(r, base, h, 9000, pale)
    masala = mat("chicken", (0.42, 0.065, 0.008), 0.27, bump=0.8, scale=9, var=(0.07, 0.012, 0.003), coat=0.45)
    if kind == "chicken":
        bone = mat("bone", (0.75, 0.6, 0.4), 0.4)
        drumstick((-0.3, -0.18, base + h + 0.09), -0.5, masala, bone)
        for i, p in enumerate([(0.55, 0.5), (-0.7, 0.45), (0.6, -0.55)]):
            inst(blob(masala, (0.27, 0.22, 0.16), 0.35, 2, 5, i + 5), (*p, mound(*p, r, base, h) + 0.05), (0, 0, i * 2.1))
    elif kind == "mutton":
        dark = mat("mutton", (0.2, 0.038, 0.008), 0.24, bump=1.0, scale=10, var=(0.04, 0.008, 0.003), coat=0.55)
        for i in range(8):
            scatter(blob(dark, (0.25, 0.2, 0.15), 0.45, 1.8, 5, i), r, base, h, 1, 0.07)
    elif kind == "egg":
        white = mat("white", (0.82, 0.76, 0.6), 0.22, sss=0.2, var=(0.7, 0.3, 0.04), scale=8)
        yolk = mat("yolk", (0.9, 0.42, 0.005), 0.5, bump=0.3, scale=30)
        for i, p in enumerate([(-0.45, -0.3), (0.42, -0.4), (0.5, 0.42), (-0.4, 0.48), (0.02, 0.05)]):
            z = mound(*p, r, base, h) + 0.1
            half = blob(white, (0.29, 0.22, 0.15), 0.0, 1, 5)
            bm = bmesh.new(); bm.from_mesh(half)
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0.02), plane_no=(0, 0, 1), clear_outer=True)
            bmesh.ops.holes_fill(bm, edges=bm.edges[:]); bm.to_mesh(half); bm.free()
            inst(half, (*p, z), (R.uniform(-.2, .2), R.uniform(-.2, .2), i * 1.3))
            inst(blob(yolk, (0.11, 0.1, 0.04), 0.05, 2, 4), (*p, z + 0.025))
    elif kind == "paneer":
        pan = mat("paneer", (0.82, 0.55, 0.17), 0.35, bump=0.3, scale=12, var=(0.25, 0.055, 0.004), sss=0.15)
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=0.3)
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=0.035, segments=3, affect="EDGES")
        cube = bpy.data.meshes.new("cube"); bm.to_mesh(cube); bm.free(); cube.materials.append(pan)
        scatter(cube, r, base, h, 11, 0.09, 0.5)
    elif kind == "veg":
        carrot = mat("carrot", (0.8, 0.16, 0.003), 0.35, sss=0.2); pea = mat("pea", (0.11, 0.33, 0.01), 0.3)
        cauli = mat("cauli", (0.8, 0.62, 0.28), 0.55, bump=1.0, scale=22); bean = mat("bean", (0.06, 0.23, 0.008), 0.35)
        for i in range(12): scatter(blob(carrot, (0.13, 0.11, 0.08), 0.12, 2, 3, i), r, base, h, 1, 0.07)
        scatter(blob(pea, (0.065, 0.065, 0.065), 0.04, 2, 3), r, base, h, 30, 0.06)
        for i in range(7): scatter(blob(cauli, (0.19, 0.18, 0.14), 0.5, 3, 5, i), r, base, h, 1, 0.07)
        for _ in range(14):
            x, y = disc_point(r * .75); a = R.uniform(0, 6.28); z = mound(x, y, r, base, h) + .07
            tube([(x, y, z), (x + .14 * math.cos(a), y + .14 * math.sin(a), z + .02), (x + .27 * math.cos(a + .2), y + .27 * math.sin(a + .2), z)], .032, bean, False)
    fried_onions(r, base, h, 90)
    saffron(r, base, h)
    herbs(r, base, h)

# ---------- vessels ----------
def handi():
    copper = hammered("copper", (0.82, 0.32, 0.17))
    brass = mat("brass", (0.83, 0.56, 0.2), 0.2, 1.0, bump=0.08, scale=8)
    lathe([(0.001, -1.5), (0.95, -1.48), (1.42, -1.22), (1.68, -0.78), (1.69, -0.32), (1.52, 0.02), (1.44, 0.18), (1.5, 0.3)], copper)
    lathe([(1.5, 0.3), (1.6, 0.35), (1.6, 0.42), (1.5, 0.45), (1.41, 0.41), (1.38, 0.28), (1.36, -0.1)], brass)
    for s in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.3, minor_radius=0.05, location=(s * 1.73, -0.12, -0.3), rotation=(math.pi / 2, s * 0.12, s * 0.35))
        bpy.context.object.data.materials.append(brass); bpy.ops.object.shade_smooth()

def bowl(kind="copper"):
    m = hammered("cop", (0.82, 0.32, 0.17)) if kind == "copper" else mat("clay", (0.33, 0.085, 0.028), 0.75, bump=0.5, scale=14) if kind == "clay" else hammered("brs", (0.8, 0.55, 0.22))
    lathe([(0.001, -0.9), (0.8, -0.88), (1.25, -0.5), (1.42, 0.2), (1.46, 0.28), (1.38, 0.33), (1.31, 0.25), (1.22, -0.1)], m)

def surface(m, z, r=1.3):
    lathe([(r, z - 0.1), (r * .98, z), (r * .6, z + 0.015), (0.001, z + 0.02)], m)

def side(kind):
    if kind == "raita":
        bowl("brass"); surface(mat("curd", (0.82, 0.78, 0.66), 0.22, bump=0.35, scale=3, sss=0.3), 0.08)
        boondi = mat("boondi", (0.78, 0.42, 0.04), 0.35, bump=0.3, scale=20)
        scatter(blob(boondi, (0.085, 0.085, 0.07), 0.1, 3, 3), 1.2, 0.1, 0.02, 55, 0.02, 0.4, 0.85)
        chilli = mat("powder", (0.4, 0.02, 0.003), 0.8)
        for _ in range(260):
            x, y = disc_point(0.95); inst(blob(chilli, (0.012, 0.012, 0.007), 0, 1, 1), (x, y * 0.6, 0.115))
        herbs(1.0, 0.1, 0.02, 4)
    elif kind == "salan":
        bowl("copper"); surface(mat("gravy", (0.3, 0.07, 0.006), 0.14, bump=0.3, scale=5, var=(0.45, 0.16, 0.012), coat=0.4), 0.08)
        chilli = mat("gchilli", (0.045, 0.14, 0.006), 0.3, var=(0.09, 0.06, 0.004), scale=10, coat=0.5)
        for i in range(5):
            a = i * 1.26 + 0.3; x, y = 0.55 * math.cos(a), 0.55 * math.sin(a); b = a + 2
            tube([(x + .42 * math.cos(b) * k, y + .42 * math.sin(b) * k, 0.15 + 0.04 * (1 - k * k)) for k in (-1, -0.5, 0, 0.5, 1)], 0.1, chilli)
        herbs(1.0, 0.11, 0.02, 7)
        seed = mat("sesame", (0.8, 0.66, 0.36), 0.4)
        for _ in range(120):
            x, y = disc_point(1.05); inst(blob(seed, (0.028, 0.016, 0.01), 0, 1, 2), (x, y, 0.11), (0, 0, R.uniform(0, 6)))
    elif kind in ("phirni", "chaas"):
        if kind == "phirni":
            bowl("clay"); surface(mat("phirni", (0.82, 0.62, 0.24), 0.3, bump=0.2, scale=8, sss=0.3), 0.08)
        else:
            steel = hammered("steel", (0.62, 0.62, 0.6), 0.2)
            lathe([(0.001, -2.0), (0.75, -1.98), (0.82, -1.5), (1.0, 0.3), (1.05, 0.36), (0.97, 0.38), (0.93, 0.28), (0.9, -0.2)], steel)
            surface(mat("chaas", (0.78, 0.76, 0.62), 0.25, bump=0.25, scale=12), 0.12, 0.93)
        rr = 1.0 if kind == "phirni" else 0.65
        nut = mat("pista", (0.2, 0.3, 0.02), 0.5, var=(0.3, 0.12, 0.04), scale=14)
        cumin = mat("cumin", (0.09, 0.035, 0.006), 0.6)
        if kind == "phirni":
            scatter(blob(nut, (0.11, 0.045, 0.02), 0.2, 2, 3), rr, 0.1, 0.02, 34, 0.015, 0.2, 0.75)
            saffron(rr * .8, 0.07, 0.02, 30)
        else:
            for _ in range(130):
                x, y = disc_point(0.8); inst(blob(cumin, (0.032, 0.009, 0.009), 0, 1, 2), (x, y, 0.145), (0, 0, R.uniform(0, 6)))
            herbs(rr, 0.13, 0.02, 3)
    elif kind in ("kebab", "tukda"):
        plate = hammered("plate", (0.6, 0.6, 0.58), 0.26) if kind == "kebab" else hammered("plate", (0.8, 0.55, 0.22))
        lathe([(0.001, -0.12), (1.9, -0.08), (2.15, 0.1), (2.2, 0.08), (1.95, -0.16), (0.001, -0.22)], plate)
        if kind == "kebab":
            meat = mat("keema", (0.22, 0.05, 0.008), 0.32, bump=1.0, scale=10, var=(0.03, 0.008, 0.003), coat=0.35)
            stick = mat("skewer", (0.55, 0.55, 0.55), 0.25, 1.0)
            for j, y in enumerate((-0.55, 0.05, 0.65)):
                for i in range(15):
                    x = -1.15 + i * 0.165
                    inst(blob(meat, (0.15, 0.19, 0.17), 0.22, 3, 4, i + j * 20), (x, y + 0.02 * math.sin(i), 0.12))
                tube([(-1.75, y, 0.12), (0, y, 0.12), (1.75, y, 0.12)], 0.028, stick, False)
            onion = mat("ring", (0.45, 0.14, 0.22), 0.3, sss=0.3)
            for x, y in ((-1.2, -1.15), (-0.85, -1.25), (-1.5, 1.0)):
                bpy.ops.mesh.primitive_torus_add(major_radius=0.33, minor_radius=0.035, location=(x, y, 0.05), rotation=(R.uniform(-.2, .2), R.uniform(-.2, .2), 0))
                bpy.context.object.data.materials.append(onion); bpy.ops.object.shade_smooth()
            lemon = mat("lemon", (0.85, 0.62, 0.02), 0.35, bump=0.4, scale=18)
            inst(blob(lemon, (0.3, 0.19, 0.17), 0.04, 2, 4), (1.25, -1.05, 0.12), (0, 0, 0.6))
            herbs(1.7, 0.05, 0, 8)
        else:
            bread = mat("bread", (0.45, 0.14, 0.008), 0.3, bump=0.9, scale=14, var=(0.16, 0.035, 0.003), coat=0.4)
            rabri = mat("rabri", (0.84, 0.68, 0.38), 0.28, bump=0.8, scale=6, sss=0.35)
            nut = mat("pista", (0.19, 0.3, 0.02), 0.5); alm = mat("alm", (0.62, 0.34, 0.12), 0.45)
            for x, y, a in ((-0.72, 0.0, 0.25), (0.7, -0.45, -0.5), (0.45, 0.8, 1.3)):
                rot = Euler((0, 0, a)).to_matrix()
                pts = [rot @ Vector(p) for p in ((-0.75, -0.5, 0), (0.75, -0.5, 0), (0, 0.65, 0))]
                v = [(p.x + x, p.y + y, z) for z in (-0.02, 0.28) for p in pts]
                o = obj("bread", v, [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], bread, False)
                bv = o.modifiers.new("b", "BEVEL"); bv.width = 0.08; bv.segments = 3
                inst(blob(rabri, (0.42, 0.34, 0.1), 0.45, 2, 5), (x, y, 0.3), (0, 0, a))
                for m, n in ((nut, 14), (alm, 8)):
                    me = blob(m, (0.085, 0.035, 0.018), 0.1, 2, 2)
                    for _ in range(n):
                        dx, dy = disc_point(0.3); inst(me, (x + dx, y + dy, 0.405), (0, 0, R.uniform(0, 6)))

def ingredient(kind):
    # handi mein girne wale tukde
    if kind == "gosht":
        m = mat("chicken", (0.42, 0.065, 0.008), 0.25, bump=0.8, scale=5, var=(0.07, 0.012, 0.003), coat=0.55)
        inst(blob(m, (1.35, 1.1, 0.8), 0.38, 1.4, 5, 3), (0, 0, 0))
    elif kind == "pyaaz":
        ms = [mat("o%d" % i, c, 0.3, coat=0.3) for i, c in enumerate([(0.2, 0.055, 0.006), (0.42, 0.14, 0.012), (0.09, 0.022, 0.004)])]
        for _ in range(22):
            x, y = disc_point(0.8); a = R.uniform(0, 6.28); pts = []
            for i in range(5):
                a += R.uniform(-0.9, 0.9); x += 0.32 * math.cos(a); y += 0.32 * math.sin(a)
                pts.append((x * 0.8, y * 0.8, R.uniform(-0.15, 0.2)))
            tube(pts, R.uniform(0.055, 0.085), R.choice(ms))
    elif kind == "chawal":
        g = blob(mat("grain", (0.84, 0.77, 0.58), 0.38, sss=0.25), (0.3, 0.078, 0.07), 0.05, 1, 3)
        for _ in range(55):
            x, y = disc_point(1.5); inst(g, (x, y, R.uniform(-0.3, 0.3)), (R.uniform(-.6, .6), R.uniform(-.6, .6), R.uniform(0, 6.28)))
    elif kind == "kesar":
        m = mat("strand", (0.55, 0.014, 0.002), 0.4)
        for _ in range(16):
            x, y = disc_point(1.1); a = R.uniform(0, 6.28)
            tube([(x, y, 0), (x + 0.55 * math.cos(a), y + 0.55 * math.sin(a), 0.1), (x + 1.0 * math.cos(a + .4), y + 1.0 * math.sin(a + .4), 0)], 0.05, m)
    elif kind == "mint":
        green = mat("mint", (0.035, 0.2, 0.008), 0.4, bump=0.5, scale=10, sss=0.15)
        inst(leaf_mesh(green, 3.0, 1.8), (0, 0, 0), (0.25, -0.2, 0.5))
    elif kind == "anise":
        m = mat("anise", (0.14, 0.04, 0.012), 0.55, bump=1.0, scale=7)
        for i in range(8):
            a = i * math.pi / 4
            inst(blob(m, (0.8, 0.26, 0.22), 0.12, 2, 4, i), (0.72 * math.cos(a), 0.72 * math.sin(a), 0), (0, -0.1, a))
        inst(blob(mat("seed", (0.45, 0.17, 0.03), 0.2), (0.24, 0.24, 0.2), 0.1, 2, 4), (0, 0, 0.16))
    elif kind == "chilli":
        m = mat("rchilli", (0.5, 0.012, 0.002), 0.22, bump=0.25, scale=5, coat=0.6)
        tube([(-1.5, -0.3, 0), (-0.7, 0.15, 0), (0.2, 0.2, 0), (1.0, -0.05, 0), (1.55, -0.55, 0)], 0.3, m)
        tube([(-1.45, -0.3, 0), (-1.75, -0.45, 0), (-1.95, -0.3, 0)], 0.07, mat("stem", (0.09, 0.16, 0.01), 0.6), False)

# ---------- layers, tray, table ----------
def layer(step):
    handi()
    lathe([(1.36, -0.1), (1.32, -0.6), (1.1, -0.95), (0.001, -1.05)], mat("inside", (0.09, 0.035, 0.015), 0.4, 0.8))
    if step in (1, 2):
        meat = mat("chicken", (0.42, 0.065, 0.008), 0.22, bump=0.8, scale=9, var=(0.07, 0.012, 0.003), coat=0.55)
        surface(mat("marinade", (0.38, 0.09, 0.008), 0.18, bump=0.6, scale=5, coat=0.5), -0.2, 1.34)
        scatter(blob(meat, (0.34, 0.27, 0.19), 0.38, 2, 5, 3), 1.3, -0.12, 0.0, 13, 0.03, 0.4, 0.9)
        if step == 2:
            fried_onions(1.3, 0.08, 0.05, 260)
        else:
            herbs(1.2, 0.02, 0.02, 6)
    elif step in (3, 4):
        pale = [(0.84, 0.77, 0.58)] * 3 if step == 3 else [(0.82, 0.72, 0.5), (0.85, 0.45, 0.02), (0.7, 0.2, 0.005)]
        rice(1.37, 0.14, 0.3, 9500, pale)
        if step == 4:
            saffron(1.37, 0.14, 0.3, 240); fried_onions(1.37, 0.14, 0.3, 40); herbs(1.37, 0.14, 0.3, 9)
    elif step == 5:
        lid()

def lid():
    copper = hammered("lid", (0.82, 0.32, 0.17))
    lathe([(1.55, 0.44), (1.5, 0.55), (1.15, 0.78), (0.6, 0.95), (0.001, 1.0)], copper)
    brass = mat("knob", (0.83, 0.56, 0.2), 0.2, 1.0)
    lathe([(0.12, 0.98), (0.09, 1.12), (0.22, 1.24), (0.16, 1.36), (0.001, 1.4)], brass)
    dough = mat("dough", (0.6, 0.38, 0.17), 0.7, bump=1.0, scale=9, var=(0.28, 0.13, 0.04))
    ring = blob(dough, (0.14, 0.11, 0.08), 0.35, 2, 3)
    for i in range(70):
        a = i / 70 * 6.283; inst(ring, (1.55 * math.cos(a), 1.55 * math.sin(a), 0.45), (0, 0, a + 1.57))

def part(kind):
    # exploded view: handi ke bina sirf ek parat
    meat = mat("chicken", (0.42, 0.065, 0.008), 0.22, bump=0.8, scale=9, var=(0.07, 0.012, 0.003), coat=0.55)
    if kind == "gosht":
        surface(mat("marinade", (0.38, 0.09, 0.008), 0.18, bump=0.6, scale=5, coat=0.5), -0.2, 1.34)
        scatter(blob(meat, (0.34, 0.27, 0.19), 0.38, 2, 5, 3), 1.3, -0.12, 0.0, 13, 0.03, 0.4, 0.9)
        herbs(1.2, 0.02, 0.02, 6)
    elif kind == "pyaaz":
        fried_onions(1.27, 0.05, 0.12, 620)
    elif kind == "chawal":
        rice(1.37, 0.14, 0.3, 9500, [(0.84, 0.77, 0.58)] * 3)
    elif kind == "kesar":
        rice(1.37, 0.14, 0.2, 9500, [(0.82, 0.72, 0.5), (0.85, 0.45, 0.02), (0.7, 0.2, 0.005)])
        saffron(1.37, 0.14, 0.2, 260); herbs(1.37, 0.14, 0.2, 9)

def coal_meshes():
    hot = mat("ember", (0.35, 0.04, 0.0), 0.8, bump=1.0, scale=6)
    b = hot.node_tree.nodes["Principled BSDF"]
    b.inputs["Emission Color"].default_value = (1.0, 0.09, 0.0, 1); b.inputs["Emission Strength"].default_value = 1.4
    black = mat("coal", (0.012, 0.009, 0.008), 0.62, bump=1.0, scale=7)
    return [blob(black, (0.2, 0.17, 0.13), 0.55, 2.2, 3, i) for i in range(6)], [blob(hot, (0.15, 0.13, 0.08), 0.5, 2, 3, i) for i in range(4)]

def tray():
    cold, hot = coal_meshes()
    copper = hammered("tray", (0.82, 0.32, 0.17))
    lathe([(4.05, -0.3), (4.15, 0.15), (3.98, 0.2), (3.86, -0.1), (1.55, -0.1), (1.42, 0.2), (1.25, 0.15), (1.2, -0.3)], copper, 160)
    lathe([(3.9, -0.12), (1.5, -0.12)], mat("ash", (0.3, 0.025, 0.0), 0.9, bump=1, scale=3, var=(0.01, 0.006, 0.005)), 160)
    for i in range(1100):
        a = R.uniform(0, 6.283); d = math.sqrt(R.uniform(1.6 ** 2, 3.8 ** 2))
        inst(R.choice(hot if R.random() < 0.2 else cold), (d * math.cos(a), d * math.sin(a), R.uniform(-0.05, 0.12)), (R.uniform(0, 6), R.uniform(0, 6), R.uniform(0, 6)))

def wood():
    m = mat("wood", (0.16, 0.058, 0.018), 0.33, coat=0.25)
    nt = m.node_tree; tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (0.35, 5, 5)
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 1.3; n.inputs["Detail"].default_value = 9
    ramp = nt.nodes.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].position = 0.38; ramp.color_ramp.elements[1].position = 0.64
    ramp.color_ramp.elements[0].color = (0.045, 0.014, 0.005, 1); ramp.color_ramp.elements[1].color = (0.22, 0.085, 0.025, 1)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], n.inputs["Vector"])
    nt.links.new(n.outputs["Fac"], ramp.inputs["Fac"]); nt.links.new(ramp.outputs["Color"], nt.nodes["Principled BSDF"].inputs["Base Color"])
    lathe([(4.0, -0.3), (4.1, -0.05), (4.0, 0), (0.001, 0)], m, 160)

# ---------- scene ----------
def look(o, target):
    o.rotation_euler = (Vector(target) - o.location).to_track_quat("-Z", "Y").to_euler()

def light(loc, energy, size, color):
    l = bpy.data.lights.new("a", "AREA"); l.energy, l.size, l.color = energy, size, color
    o = bpy.data.objects.new("a", l); bpy.context.scene.collection.objects.link(o); o.location = loc; look(o, (0, 0, 0))

def render(name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    R.seed(sum(map(ord, name)))
    sc = bpy.context.scene
    W, H, dist, elev, target = 1200, 960, 10.5, 38, (0, 0, -0.35)
    if name in ("chicken", "mutton", "egg", "paneer", "veg"):
        handi(); biryani(name, 1.37, 0.24, 0.42); dist = 12.2
    elif name in ("raita", "salan", "phirni"):
        side(name); dist, target = 9.5, (0, 0, -0.2)
    elif name == "chaas":
        side(name); dist, elev, target = 10.5, 30, (0, 0, -0.75)
    elif name in ("kebab", "tukda"):
        side(name); dist, elev, target = 12.5, 46, (0, 0, 0)
    elif name.startswith("layer"):
        layer(int(name[5])); dist, elev, target = 12.5, 40, (0, 0, -0.15)
    elif name == "lid":  # layer wale camera se, taaki handi par theek baithe
        lid(); dist, elev, target = 12.5, 40, (0, 0, -0.15)
    elif name.startswith("part-"):
        part(name[5:]); dist, elev, target = 12.5, 40, (0, 0, -0.15)
    elif name in ("tray", "wood"):
        (tray if name == "tray" else wood)(); W, H, dist, elev, target = 1100, 1100, 23.6, 90, (0, 0, 0)
    else:
        ingredient(name); W, H, dist, elev, target = 400, 400, 12, 70, (0, 0, 0)
    cam = bpy.data.cameras.new("c"); cam.lens = 100
    c = bpy.data.objects.new("c", cam); sc.collection.objects.link(c); sc.camera = c
    e = math.radians(elev); c.location = Vector((0, -dist * math.cos(e), dist * math.sin(e))) + Vector(target); look(c, target)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (0.09, 0.055, 0.04, 1); bg.inputs["Strength"].default_value = 1.0
    light((-5, -2, 5), 480, 3, (1.0, 0.86, 0.68))   # key
    light((6, -4, 2), 130, 5, (0.85, 0.9, 1.0))     # fill
    light((2, 5, 3.5), 520, 2, (1.0, 0.6, 0.3))     # rim
    light((0, -1, 7), 130, 4, (1.0, 0.95, 0.88))    # top
    sc.render.engine = "CYCLES"; cy = sc.cycles; cy.samples = SAMPLES; cy.use_denoising = True; cy.max_bounces = 6
    sc.render.film_transparent = True
    sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
    sc.render.filepath = f"{OUT}/{name}.png"
    bpy.ops.render.render(write_still=True)

for n in NAMES:
    render(n)
    print("DONE", n, flush=True)