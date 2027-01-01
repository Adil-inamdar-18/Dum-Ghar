"""Hero ki angeethi: public/art/angeethi.webp aur angeethi-glow.webp.
Chalane ke liye (bpy, numpy, Pillow chahiye): python3 render/angeethi.py [size] [samples]"""
import math, random, sys
from pathlib import Path
import bpy, bmesh
import numpy as np
from mathutils import Vector, noise
from PIL import Image, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "public" / "art"
SIZE = int(sys.argv[1]) if len(sys.argv) > 1 else 1600
SAMPLES = int(sys.argv[2]) if len(sys.argv) > 2 else 64
R = random.Random(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


class Nodes:
    def __init__(self, name):
        self.m = bpy.data.materials.new(name); self.m.use_nodes = True
        self.t = self.m.node_tree; self.b = self.t.nodes["Principled BSDF"]

    def node(self, kind, inputs=(), **props):
        n = self.t.nodes.new(kind)
        for k, v in props.items():
            setattr(n, k, v)
        for k, v in dict(inputs).items():
            if isinstance(v, bpy.types.NodeSocket):
                self.t.links.new(v, n.inputs[k])
            else:
                n.inputs[k].default_value = v
        return n

    def ramp(self, fac, stops):
        n = self.node("ShaderNodeValToRGB", {"Fac": fac})
        el = n.color_ramp.elements
        while len(el) < len(stops):
            el.new(0.5)
        for e, (pos, col) in zip(el, stops):
            e.position, e.color = pos, (*col, 1)
        return n.outputs["Color"]

    def math(self, op, a, b):
        return self.node("ShaderNodeMath", {0: a, 1: b}, operation=op).outputs[0]

    def noise(self, vec, scale, detail=6):
        return self.node("ShaderNodeTexNoise", {"Vector": vec, "Scale": scale, "Detail": detail, "Roughness": 0.65}).outputs["Fac"]

    def bump(self, height, strength, dist):
        n = self.node("ShaderNodeBump", {"Height": height, "Strength": strength, "Distance": dist})
        self.t.links.new(n.outputs["Normal"], self.b.inputs["Normal"])


def coal(name, heat_bias):
    """Kaala koyla, upar safed raakh, darzon mein aag. Garmi jagah ke hisaab se, taaki angare jhund mein jalein."""
    n = Nodes(name)
    pos = n.node("ShaderNodeNewGeometry").outputs["Position"]
    heat = n.math("ADD", n.noise(pos, 0.85, 2), heat_bias)
    heat = n.ramp(heat, [(0.5, (0, 0, 0)), (0.74, (1, 1, 1))])
    warp = n.node("ShaderNodeVectorMath", {0: pos, 1: n.node("ShaderNodeTexNoise", {"Vector": pos, "Scale": 5.0}).outputs["Color"]}, operation="ADD").outputs[0]
    crack = n.node("ShaderNodeTexVoronoi", {"Vector": warp, "Scale": 6.5}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
    crack = n.ramp(crack, [(0.0, (1, 1, 1)), (0.055, (0, 0, 0))])
    patch = n.ramp(n.noise(pos, 3.4, 4), [(0.58, (0, 0, 0)), (0.76, (1, 1, 1))])
    glow = n.math("MULTIPLY", n.math("MAXIMUM", crack, patch), heat)
    ash = n.math("MULTIPLY", n.ramp(n.noise(pos, 5.5, 9), [(0.5, (0, 0, 0)), (0.66, (1, 1, 1))]), 1.0)
    base = n.ramp(ash, [(0, (0.006, 0.005, 0.0045)), (1, (0.17, 0.155, 0.14))])
    n.t.links.new(base, n.b.inputs["Base Color"])
    n.b.inputs["Roughness"].default_value = 0.72
    flick = n.noise(pos, 9.0, 3)
    col = n.ramp(n.math("MULTIPLY", glow, n.math("ADD", flick, 0.5)), [(0.05, (0.25, 0.004, 0)), (0.45, (1.0, 0.07, 0)), (0.85, (1.0, 0.33, 0.015)), (1.0, (1.0, 0.6, 0.12))])
    n.t.links.new(col, n.b.inputs["Emission Color"])
    n.t.links.new(n.math("MULTIPLY", n.math("POWER", glow, 1.4), 3.2), n.b.inputs["Emission Strength"])
    n.bump(n.noise(pos, 11, 10), 0.8, 0.07)
    return n.m


def chunk(m, seed):
    """Toota hua tukda: gole ko kuch seedhe kaat, phir thoda khurdura."""
    r = random.Random(seed)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1)
    cuts = [(Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))).normalized(), r.uniform(0.45, 0.8)) for _ in range(11)]
    stretch = Vector((r.uniform(0.9, 1.6), r.uniform(0.75, 1.1), r.uniform(0.55, 0.85)))
    for v in bm.verts:
        p = v.co.copy()
        for nrm, d in cuts:
            over = p.dot(nrm) - d
            if over > 0:
                p -= nrm * over
        p *= 1 + 0.16 * noise.fractal(p * 2.6 + Vector((seed, 0, 0)), 0.8, 2, 4)
        v.co = Vector((p.x * stretch.x, p.y * stretch.y, p.z * stretch.z))
    me = bpy.data.meshes.new("chunk"); bm.to_mesh(me); bm.free(); me.materials.append(m)
    return me


def put(me, loc, scale):
    o = bpy.data.objects.new("c", me); sc.collection.objects.link(o)
    o.location, o.scale = loc, (scale,) * 3
    o.rotation_euler = (R.uniform(-0.5, 0.5), R.uniform(-0.5, 0.5), R.uniform(0, 6.283))


def lathe(profile, m, seg=192):
    verts, faces = [], []
    for r, z in profile:
        verts += [(r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z) for i in range(seg)]
    for j in range(len(profile) - 1):
        for i in range(seg):
            a, b = j * seg + i, j * seg + (i + 1) % seg
            faces.append((a, b, b + seg, a + seg))
    me = bpy.data.meshes.new("l"); me.from_pydata(verts, [], faces); me.update()
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.materials.append(m)
    sc.collection.objects.link(bpy.data.objects.new("l", me))


# purana, dhuaan khaya hua hathaude wala tamba
metal = Nodes("copper")
pos = metal.node("ShaderNodeNewGeometry").outputs["Position"]
soot = metal.noise(pos, 1.7, 9)
metal.t.links.new(metal.ramp(soot, [(0.38, (0.055, 0.022, 0.012)), (0.62, (0.5, 0.2, 0.09))]), metal.b.inputs["Base Color"])
metal.t.links.new(metal.ramp(soot, [(0.35, (0.55,) * 3), (0.65, (0.27,) * 3)]), metal.b.inputs["Roughness"])
metal.b.inputs["Metallic"].default_value = 1.0
dent = metal.node("ShaderNodeTexVoronoi", {"Vector": pos, "Scale": 7.0, "Smoothness": 0.3}, feature="SMOOTH_F1").outputs["Distance"]
metal.bump(dent, 0.55, 0.16)
lathe([(4.05, -0.45), (4.17, 0.16), (4.08, 0.27), (3.95, 0.21), (3.84, -0.16), (1.55, -0.16), (1.44, 0.22), (1.33, 0.27), (1.23, 0.17), (1.2, -0.45)], metal.m)
lathe([(3.9, -0.14), (1.5, -0.14)], coal("bed", -0.01))

mats = [coal("cold", -0.16), coal("warm", -0.02), coal("hot", 0.13)]
big = [chunk(mats[i % 3], i) for i in range(15)]
small = [chunk(mats[1 + i % 2], 40 + i) for i in range(8)]


def ring(count, meshes, lo, hi, z0, z1):
    for _ in range(count):
        a, s = R.uniform(0, 6.283), R.uniform(lo, hi)
        d = math.sqrt(R.uniform((1.5 + s) ** 2, (3.88 - s) ** 2))
        put(R.choice(meshes), (d * math.cos(a), d * math.sin(a), R.uniform(z0, z1)), s)


ring(190, big, 0.17, 0.33, -0.08, 0.04)
ring(110, big, 0.12, 0.25, 0.08, 0.2)
ring(520, small, 0.035, 0.09, -0.08, 0.24)  # chhote angare aur tukde


def light(loc, energy, size, color):
    l = bpy.data.lights.new("a", "AREA"); l.energy, l.size, l.color = energy, size, color
    o = bpy.data.objects.new("a", l); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()


# low-key: ek taraf se garm roshni, peeche se halki thandi, baaki andhera
light((-6, 3, 4), 420, 2.5, (1.0, 0.78, 0.55))
light((6, -3, 3), 130, 2, (0.55, 0.7, 1.0))
light((3, 5, 5), 160, 3, (1.0, 0.55, 0.25))
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (0.02, 0.012, 0.01, 1)

cam = bpy.data.cameras.new("c"); cam.lens = 100
c = bpy.data.objects.new("c", cam); sc.collection.objects.link(c); sc.camera = c; c.location = (0, 0, 23.6)
sc.render.engine = "CYCLES"; cy = sc.cycles; cy.samples = SAMPLES; cy.use_denoising = True; cy.max_bounces = 4
sc.render.film_transparent = True
sc.render.resolution_x = sc.render.resolution_y = SIZE
sc.view_settings.view_transform = "Standard"
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
sc.render.filepath = "/tmp/angeethi.png"
bpy.ops.render.render(write_still=True)

# jo hissa jal raha hai uska narm prakash: halki bloom base mein, aur alag glow jo site par dhadakta hai
img = Image.open("/tmp/angeethi.png").convert("RGBA")
a = np.asarray(img, np.float32) / 255
hot = np.clip((a[..., 0] - a[..., 2] - 0.35) * 2.2, 0, 1) * np.clip((a[..., 0] - 0.55) * 2.5, 0, 1) * a[..., 3]
src = Image.fromarray((a[..., :3] * hot[..., None] * 255).astype(np.uint8))
blur = lambda r: np.asarray(src.filter(ImageFilter.GaussianBlur(r * SIZE / 1600)), np.float32) / 255
bloom = np.clip(blur(7) * 0.9 + blur(26) * 1.1, 0, 1)
rgb = 1 - (1 - a[..., :3]) * (1 - bloom * 0.75 * a[..., 3:])
rgb = np.clip(rgb * (1 + hot[..., None] * 0.35), 0, 1)
Image.fromarray((np.dstack([rgb, a[..., 3]]) * 255).astype(np.uint8), "RGBA").save(OUT / "angeethi.webp", quality=86, method=6)
glow = np.clip(blur(2) * 1.1 + bloom * 1.6, 0, 1) * a[..., 3:]
# alpha = chamak, warna kaala hissa bhi canvas par chaukor dhabba banata hai
top = glow.max(axis=2, keepdims=True)
Image.fromarray((np.dstack([glow / np.maximum(top, 1e-4), top]) * 255).astype(np.uint8), "RGBA").resize((768, 768), Image.LANCZOS).save(OUT / "angeethi-glow.webp", quality=82, method=6)