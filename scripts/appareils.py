"""MacBook Pro 14" et iPhone 18 Pro, modélisés aux cotes publiées puis calculés en lancer de rayons (Blender, paquet `bpy`).
python scripts/appareils.py -- <large|haut|test> <dossier> <image début> <image fin> <échelle %> <échantillons> [masque]
1 unité = 1 cm. Les écrans restent noirs : `src/js/scene.js` y dessine les mails ; leurs coins sont écrits dans coins-<format>.json."""
import bpy, sys, math, json, os
import numpy as np
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
FORMAT, DOSSIER, DEB, FIN, PCT, SPP = a[0], a[1], int(a[2]), int(a[3]), float(a[4]), int(a[5])
MASQUE, IMAGES = 'masque' in a, 24
rad = math.radians
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def lin(h): return tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))) + (1,)
def mat(nom, col, met=0, rug=.5, vernis=0, spec=.5, carte=None, col2='#000000', rug2=.6):
    """Matière ; `carte` (image noir et blanc) fait passer de col à col2."""
    m = bpy.data.materials.new(nom); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']
    for k, v in (('Base Color', lin(col)), ('Metallic', met), ('Roughness', rug), ('Coat Weight', vernis), ('Coat Roughness', .02), ('Specular IOR Level', spec)): b.inputs[k].default_value = v
    if carte:
        i = t.nodes.new('ShaderNodeTexImage'); i.image = carte; i.extension = 'EXTEND'
        x = t.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = lin(col); x.inputs[7].default_value = lin(col2)
        r = t.nodes.new('ShaderNodeMix'); r.inputs[2].default_value = rug; r.inputs[3].default_value = rug2
        for n in (x, r): t.links.new(i.outputs['Color'], n.inputs[0])
        t.links.new(x.outputs[2], b.inputs['Base Color']); t.links.new(r.outputs[0], b.inputs['Roughness'])
    return m
def image(nom, px):
    h, l = px.shape; im = bpy.data.images.new(nom, l, h, float_buffer=False); im.colorspace_settings.name = 'Non-Color'; q = np.ones((h, l, 4), np.float32); q[..., :3] = px[..., None]; im.pixels.foreach_set(q.ravel()); im.update(); im.pack(); return im

def contour(l, h, r, n=14, e=2.35):
    """Rectangle aux coins continus (superellipse), sens direct."""
    r = max(.0005, min(r, l / 2, h / 2)); p = []
    for q in range(4):
        sx, sy = ((1, 1), (-1, 1), (-1, -1), (1, -1))[q]; cx, cy = sx * (l / 2 - r), sy * (h / 2 - r)
        for i in range(n + 1):
            t = (q + i / n) * math.pi / 2; c, s = math.cos(t), math.sin(t); k = e if r > .3 and r < min(l, h) / 2 - .01 else 2
            p.append((cx + r * math.copysign(abs(c) ** (2 / k), c), cy + r * math.copysign(abs(s) ** (2 / k), s)))
    return p
def loft(nom, l, h, r, profil, m, parent, pos=(0, 0, 0), rot=(0, 0, 0), uv=None, n=14, dessous=True, dessus=True, angle=35):
    """Empile des contours : profil = [(retrait, z)], de bas en haut."""
    vs, fs = [], []; c = 4 * (n + 1)
    for d, z in profil: vs += [(x, y, z) for x, y in contour(l - 2 * d, h - 2 * d, r - d, n)]
    for k in range(len(profil) - 1): fs += [(k * c + i, k * c + (i + 1) % c, (k + 1) * c + (i + 1) % c, (k + 1) * c + i) for i in range(c)]
    if dessous: fs.append(tuple(range(c - 1, -1, -1)))
    if dessus: fs.append(tuple((len(profil) - 1) * c + i for i in range(c)))
    me = bpy.data.meshes.new(nom); me.from_pydata(vs, [], fs); u = me.uv_layers.new().data
    ux, uy, ul, uh = uv or (-l / 2 - pos[0], -h / 2 - pos[1], l, h)
    for lo in me.loops: x, y, _ = vs[lo.vertex_index]; u[lo.index].uv = ((x + pos[0] - ux) / ul if uv else x / l + .5, (y + pos[1] - uy) / uh if uv else y / h + .5)
    me.shade_smooth(); me.polygons.foreach_set('use_smooth', [len(f) == 4 for f in fs]); me.set_sharp_from_angle(angle=math.radians(angle))
    o = bpy.data.objects.new(nom, me); sc.collection.objects.link(o); me.materials.append(m); o.parent = parent; o.location = pos; o.rotation_euler = rot; return o
def arc(d0, z0, rx, rz, t0, t1, n=8): return [(d0 + rx * (1 - math.cos(math.radians(t0 + (t1 - t0) * i / n))), z0 + rz * math.sin(math.radians(t0 + (t1 - t0) * i / n))) for i in range(n + 1)]
def vide(parent=None):
    o = bpy.data.objects.new('g', None); sc.collection.objects.link(o); o.parent = parent; return o
def percer(o, outil):
    b = o.modifiers.new('b', 'BOOLEAN'); b.object = outil; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; b.material_mode = 'TRANSFER'; outil.hide_render = True; outil.display_type = 'WIRE'
def ecran(nom):
    """Vitre noire pour l'objectif, lumineuse pour le reste de la scène : le clavier et le sol reçoivent la lueur."""
    m = mat(nom, '#000000', 0, .05, 0, 0); t = m.node_tree; s = t.nodes['Material Output']; e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = lin('#eef0f6'); e.inputs[1].default_value = .55
    x = t.nodes.new('ShaderNodeMixShader'); p = t.nodes.new('ShaderNodeLightPath'); t.links.new(p.outputs['Is Camera Ray'], x.inputs[0]); t.links.new(e.outputs[0], x.inputs[1]); t.links.new(t.nodes['Principled BSDF'].outputs[0], x.inputs[2]); t.links.new(x.outputs[0], s.inputs[0]); return m

noir, verre, creux = mat('noir', '#060607', 0, .45), mat('verre', '#010102', 0, .04, 0, .5), mat('creux', '#020203', 0, .8, 0, .1)

# --- iPhone 18 Pro : 71,9 x 150,0 x 8,75 mm. x à droite, y en haut, z vers l'avant.
L, H, E = 7.19, 15.0, .875
yy, xx = np.mgrid[0:1500, 0:719] / 100.; bande = ((np.abs(np.abs(yy - H / 2) - 5.78) < .045) & (np.abs(xx - L / 2) > 3.12)).astype(np.float32)
COL = dict(alu='#dcdcde', dos='#e4e4e5', ligne='#a9aaae')   # finition argent
alu = mat('alu', COL['alu'], .92, .34, carte=image('antennes', bande), col2=COL['ligne'], rug2=.55)
anneau, dosm = mat('anneau', '#d6d6d9', .95, .24), mat('dos', COL['dos'], .55, .42, .12)
joint = mat('joint', '#2a1418', .2, .5)
ecranTel = ecran('ecranTel')
def cote(o, x, y): o.rotation_euler = (math.radians(90), 0, math.radians(90)); return o
def iphone():
    g = vide(); av, ar = E / 2, -E / 2
    corps = [(d, z) for d, z in reversed(arc(0, ar + .23, .23, -.23, 0, 90))] + arc(0, av - .13, .13, .13, 0, 80)
    loft('corps', L, H, 1.32, corps, alu, g, n=28)
    loft('vitre', L - .15, H - .15, 1.25, [(0, av - .05), (0, av - .005)] + arc(0, av - .005, .035, .017, 0, 90, 5), verre, g, n=28)
    loft('ecran', 6.659, 14.476, 1.03, [(0, av + .0125), (0, av + .0135)], ecranTel, g, n=28).name = 'ecranTel'
    loft('ecouteur', 1.5, .05, .025, [(0, av + .006), (0, av + .0145)], creux, g, (0, H / 2 - .135, 0))
    # vitre du dos, posée dans un joint fin
    hv = H - 4.72 - .36; yv = -H / 2 + .36 + hv / 2
    loft('joint', L - .70, hv + .04, 1.02, [(0, ar + .02), (0, ar - .003)][::-1], joint, g, (0, yv, 0), n=24)
    loft('dos', L - .74, hv, 1.0, list(reversed([(0, ar + .02), (0, ar - .004), (.02, ar - .012)])), dosm, g, (0, yv, 0), n=24)
    # bloc photo : le châssis remonte en pente douce, puis une arête nette
    hb = 4.18; yb = H / 2 - .27 - hb / 2; z = ar
    pente = [(.0, z + .12), (.0, z + .02)] + [(.02 + .17 * (i / 8) ** .55, z + .02 - .17 * (i / 8) ** 1.9) for i in range(1, 9)] + [(.19 + .06 * math.sin(t * math.pi / 12), z - .15 - .06 * (1 - math.cos(t * math.pi / 12))) for t in range(1, 7)]
    loft('bloc', L - .30, hb, 1.24, list(reversed(pente)), alu, g, (0, yb, 0), uv=(-9, -9, 1, 1), n=28); zb = z - .21
    X = lambda x: L / 2 - x                                  # vu de dos, la gauche est du côté des x positifs
    Y = lambda y: H / 2 - y
    def disque(nom, d, prof, m, x, y, **k): return loft(nom, d, d, d / 2, prof, m, g, (X(x), Y(y), zb), (0, math.pi, 0), n=20, **k)
    lent = mat('lentille', '#0b0d22', .1, .03, 1, .8); irise = mat('irise', '#2c2360', .5, .06, 1, 1); fut = mat('fut', '#0a0a0c', .3, .32); fut2 = mat('fut2', '#111116', .5, .22)
    couvre = bpy.data.materials.new('couvre'); couvre.use_nodes = True; t = couvre.node_tree; tr = t.nodes.new('ShaderNodeBsdfTransparent'); gl = t.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .02; fr = t.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.45; mx = t.nodes.new('ShaderNodeMixShader')
    for s, e in ((fr.outputs[0], mx.inputs[0]), (tr.outputs[0], mx.inputs[1]), (gl.outputs[0], mx.inputs[2]), (mx.outputs[0], t.nodes['Material Output'].inputs[0])): t.links.new(s, e)
    for x, y, d in ((1.42, 1.44, .50), (1.42, 3.34, .42), (3.10, 2.39, .56)):
        # embase évasée, anneau d'aluminium à deux arêtes, puis fût noir en marches et lentille bombée
        disque('embase', 1.80, [(.0, -.02), (.03, .012), (.07, .03), (.09, .05)], alu, x, y, dessous=False, dessus=False)
        disque('anneau', 1.62, [(0, 0), (0, .115)] + arc(0, .115, .05, .05, 0, 90, 6) + [(.075, .165), (.09, .15), (.105, .15), (.105, .05)], anneau, x, y, dessous=False, dessus=False)
        disque('couronne', 1.41, [(0, .02), (0, .138), (.012, .15), (.19, .15), (.20, .14), (.20, .085)], verre, x, y, dessous=False, dessus=False)
        disque('fut', 1.01, [(0, .085), (.10, .075), (.11, .055), (.5 - d / 2 - .05, .045), (.5 - d / 2 - .04, .03), (.5 - d / 2 + .02, .01)], fut, x, y, dessous=False)
        disque('bague', d + .13, [(0, .01), (.0, .055), (.012, .062), (.045, .062), (.06, .03)], fut2, x, y, dessous=False, dessus=False)
        disque('lentille', d, [(d / 2 * (1 - math.cos(math.radians(t))) if t else 0, .015 + .10 * math.sin(math.radians(t))) for t in range(0, 88, 8)], lent, x, y, dessous=False)
        disque('coeur', d * .42, [(0, .108), (.03, .118), (d * .15, .1215)], irise, x, y, dessous=False)
        disque('couvre', 1.05, [(0, .146), (0, .1465)], couvre, x, y, dessous=False)
    argent = mat('argent', '#e9e7e4', .85, .28); led = mat('led', '#f6ead0', .0, .4, .4)
    disque('flash', .66, [(0, -.01), (0, .012), (.02, .02), (.045, .02), (.05, .008)], argent, 5.86, 1.38, dessous=False, dessus=False)
    disque('flash2', .57, [(0, .0), (.02, .012), (.05, .002), (.08, .013), (.11, .002), (.14, .013), (.17, .003), (.2, .012)], argent, 5.86, 1.38, dessous=False, angle=80)
    disque('led', .17, [(0, .008), (.02, .016)], led, 5.86, 1.38); disque('micro', .085, [(0, -.004), (0, .0015)], creux, 5.86, 2.40); disque('lidar', .60, [(0, -.004), (0, .001), (.01, .004)], verre, 5.86, 3.36)
    for s, y, h, sail in ((-1, 3.28, .86, .045), (-1, 1.72, 1.34, .045), (-1, .05, 1.34, .045), (1, 1.35, 2.05, .045), (1, -2.75, 1.95, .006)):
        # boutons : pilules posées sur la tranche
        o = loft('bouton', .30, h, .15, [(-.018, -.05), (-.018, .0005)], joint, g, (s * L / 2, y, -.02), (0, s * math.pi / 2, 0))
        loft('bouton', .30, h, .15, [(0, -.05), (0, sail - .02), (.012, sail - .005), (.035, sail)], alu, g, (s * L / 2, y, -.02), (0, s * math.pi / 2, 0), uv=(-9, -9, 1, 1))
    return g

# --- MacBook Pro 14", noir sidéral : 312,6 x 221,2 x 15,5 mm. Mesures reprises d'une vue de dessus à 31 px par cm.
ML, MP = 31.26, 22.12
def macbook():
    g = vide(); ep = 31.0; X = lambda x: (x - 598.5) / ep; Y = lambda y: MP / 2 - (y - 25) / ep
    q = 60; yy, xx = np.mgrid[0:int(MP * q), 0:int(ML * q)] / q; pas = .098
    grille = np.zeros_like(xx, np.float32); dedans = (yy > MP - 12.75) & (yy < MP - 2.05) & (((xx > .17) & (xx < 1.55)) | ((xx > ML - 1.55) & (xx < ML - .17)))
    grille[dedans & (np.hypot((xx % pas) - pas / 2, (yy % pas) - pas / 2) < .031)] = 1
    acier = mat('acier', '#575655', .92, .36, carte=image('grille', grille), col2='#050506', rug2=.9); acier2 = mat('acier2', '#575655', .92, .33); pave = mat('pave', '#535251', .88, .34); trait = mat('trait', '#121214', .3, .5)
    pied, haut = .12, 1.13
    base = loft('base', ML, MP, 1.08, list(reversed(arc(0, pied + .42, .55, -.42, 0, 90))) + [(0, haut - .035), (.010, haut - .010), (.035, haut)], acier, g, n=24)
    # cuvette du clavier et encoche du pouce
    kx, ky, kl, kh = X(598.5), Y(254.5), 865 / ep, 355 / ep
    outil = loft('cuvette', kl, kh, .40, [(0, haut - .135), (0, haut + .3)], noir, g, (kx, ky, 0)); percer(base, outil)
    outil = loft('encoche', 5.5, 1.0, .20, [(.22, haut - .33), (.15, haut - .27), (.05, haut - .12), (0, haut + .02), (0, haut + .3)], acier2, g, (0, -MP / 2 - .22, 0)); percer(base, outil)
    # perçages figés, puis faces planes remises à plat : sinon le dessus paraît bombé
    me = bpy.data.meshes.new_from_object(base.evaluated_get(bpy.context.evaluated_depsgraph_get())); base.modifiers.clear(); base.data = me
    me.polygons.foreach_set('use_smooth', [p.area < 1.5 for p in me.polygons]); me.set_sharp_from_angle(angle=rad(24))
    for x in (-12.6, 12.6):
        for y in (-8.3, 8.3): loft('patin', 2.0, 2.0, 1.0, [(.1, 0), (0, .05), (0, .2)], noir, g, (x, y, 0))
    loft('rainure', 12.99, 8.13, .47, [(0, haut - .01), (0, haut + .0008)], trait, g, (0, Y(567.5), 0), n=20)
    loft('pave', 12.93, 8.07, .44, [(0, haut - .01), (0, haut - .001), (.012, haut + .002)], pave, g, (0, Y(567.5), 0), n=20)
    for i, (y, l) in enumerate(((7.6, 1.75), (5.0, .9), (3.4, .9), (1.6, .38))): loft('prise', l, .34, .17, [(0, -.05), (0, .004)], creux, g, (-ML / 2, y, .66), (math.pi / 2, 0, -math.pi / 2))
    leg = bpy.data.images.load(os.path.join(DOSSIER, 'touches.png')); leg.colorspace_settings.name = 'Non-Color'
    touche = mat('touche', '#070708', 0, .42, 0, .25, carte=leg, col2='#e6e7ea', rug2=.5)
    t = touche.node_tree; b = t.nodes['Principled BSDF']; im = [n for n in t.nodes if n.type == 'TEX_IMAGE'][0]; t.links.new(im.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .35   # rétroéclairage
    uv = (X(166), Y(432), kl, kh); z = haut - .02
    def cle(x0, x1, y0, y1): loft('t', (x1 - x0) / ep, (y1 - y0) / ep, .13, [(0, z - .11), (0, z - .03), (.012, z - .009), (.035, z)], touche, g, (X((x0 + x1) / 2), Y((y0 + y1) / 2), 0), uv=uv, n=6)
    for x0, x1, y0, y1 in TOUCHES: cle(x0, x1, y0, y1)
    loft('empreinte', .92, .92, .46, [(0, z - .01), (0, z + .001), (.02, z + .001), (.03, z - .006)], trait, g, (X(996.5), Y(110.5), 0)); loft('empreinte', .84, .84, .42, [(0, z - .01), (.01, z + .0015)], verre, g, (X(996.5), Y(110.5), 0))
    # écran : charnière à l'arrière, y vers le haut une fois ouvert
    c = vide(g); c.location = (0, MP / 2 - .42, haut + .06); hc = 21.72; ev = .40
    loft('charniere', 23.6, .56, .28, [(0, -.28), (0, .28)], noir, c, (0, .05, -.20), (0, 0, 0))
    loft('capot', ML, hc, 1.08, list(reversed(arc(0, -ev + .22, .28, -.22, 0, 90))) + [(0, -.02), (.02, 0)], acier2, c, (0, hc / 2 + .10, 0), n=24)
    loft('dalle', ML - .15, hc - .15, 1.01, [(0, -.02), (0, .006), (.02, .012)], verre, c, (0, hc / 2 + .10, 0), n=24)
    # rectangle visible exact : 3024 x 1964 points à 254 par pouce
    ec = loft('ecranMac', 30.24, 19.64, .03, [(0, .0125), (0, .0135)], ecran('ecranMac'), c, (0, hc + .10 - .47 - 19.64 / 2, 0))
    return g, c, ec

R = [(85, 136), (142, 194), (200, 251), (257, 309), (315, 366), (372, 424)]
suite = lambda x, n, r: [(x + 59 * i, x + 59 * i + 52, *R[r]) for i in range(n)]
TOUCHES = [(175, 257, *R[0])] + suite(263, 12, 0) + [(970, 1023, *R[0])] + suite(175, 13, 1) + [(941, 1023, *R[1])] + [(175, 257, *R[2])] + suite(263, 12, 2) + [(970, 1023, 200, 309)] + [(175, 272, *R[3])] + suite(278, 11, 3) + [(927, 964, *R[3])] \
    + [(175, 242, *R[4])] + suite(248, 11, 4) + [(897, 1023, *R[4])] + [(175, 228, *R[5]), (234, 287, *R[5]), (293, 346, *R[5]), (352, 419, *R[5]), (425, 714, *R[5]), (720, 787, *R[5]), (793, 846, *R[5]), (852, 905, 399, 424), (911, 964, 372, 397), (911, 964, 399, 424), (970, 1023, 399, 424)]
if FORMAT == 'touches': print(json.dumps(TOUCHES)); sys.exit()

def debout(g, x, y, lacet, penche):
    """Pose un téléphone sur sa tranche ; `penche` vers l'arrière."""
    s = vide(); g.parent = s; g.rotation_euler = (rad(90 - penche), 0, 0); s.rotation_euler = (0, 0, rad(lacet)); s.location = (x, y, H / 2 * math.cos(rad(penche)) - .02); return s
def lampe(pos, cible, l, h, w, col=(1, 1, 1)):
    d = bpy.data.lights.new('l', 'AREA'); d.shape = 'RECTANGLE'; d.size = l; d.size_y = h; d.energy = w * 100; d.color = col; o = bpy.data.objects.new('l', d); o.location = pos; o.rotation_euler = (Vector(cible) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); o.visible_camera = False

cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.clip_end = 2000
capot = None
if FORMAT == 'test':       # contrôle face aux photos de référence
    A = debout(iphone(), -5.2, 0, 180 + 28, 0); B = debout(iphone(), 5.2, 0, -14, 0); vise, co.location = Vector((0, 0, 8)), (0, -62, 11); cam.lens = 80; sc.render.resolution_x, sc.render.resolution_y = 1600, 1100
elif FORMAT == 'large':
    mac, capot, ecr = macbook(); mac.location = (-7.5, 3, 0); mac.rotation_euler = (0, 0, rad(13)); tel = iphone(); debout(tel, 15.4, -7.5, -15, 7); debout(iphone(), 20.9, -1.2, 180 - 22, -6)
    vise, co.location = Vector((1.5, 0, 9.4)), (4, -114, 40); cam.lens = 71; sc.render.resolution_x, sc.render.resolution_y = 2880, 1620
else:
    mac, capot, ecr = macbook(); mac.location = (-1.2, 3, 0); mac.rotation_euler = (0, 0, rad(11)); tel = iphone(); debout(tel, 11.4, -12, -15, 7)
    vise, co.location = Vector((.6, 0, 9.4)), (3, -114, 40); cam.lens = 88; sc.render.resolution_x, sc.render.resolution_y = 1600, 1200
co.rotation_euler = (vise - Vector(co.location)).to_track_quat('-Z', 'Y').to_euler()

sol = bpy.data.meshes.new('sol'); sol.from_pydata([(-200, -120, 0), (200, -120, 0), (200, 160, 0), (-200, 160, 0)], [], [(0, 1, 2, 3)]); so = bpy.data.objects.new('sol', sol); sc.collection.objects.link(so); so.is_shadow_catcher = True; sol.materials.append(mat('sol', '#a4a9b4', 0, .6))
# grande boîte à lumière au-dessus, deux bandes sur les côtés, un liseré à l'arrière
lampe((-8, 6, 62), (0, 0, 0), 70, 34, 260); lampe((-58, -22, 30), (0, 0, 8), 12, 56, 95, (1, .975, .95)); lampe((62, -12, 28), (6, 0, 8), 14, 56, 150, (.95, .975, 1)); lampe((10, 60, 34), (2, 0, 10), 60, 10, 90); lampe((6, -95, 60), (4, 0, 8), 60, 24, 70)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.78, .81, .87, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .34

sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .012; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 7; c.sample_clamp_indirect = 5; c.transparent_max_bounces = 12
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.resolution_percentage = 100
if PCT != 100: sc.render.resolution_x, sc.render.resolution_y = round(sc.render.resolution_x * PCT / 100), round(sc.render.resolution_y * PCT / 100)
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.use_persistent_data = True

if MASQUE:   # silhouette du téléphone de face : la page n'y dessine pas l'écran du Mac
    blanc = bpy.data.materials.new('blanc'); blanc.use_nodes = True; e = blanc.node_tree.nodes.new('ShaderNodeEmission'); blanc.node_tree.links.new(e.outputs[0], blanc.node_tree.nodes['Material Output'].inputs[0])
    for o in list(sc.objects):
        if o.type == 'MESH':
            o.hide_render = o.parent is not tel
            for i in range(len(o.data.materials)): o.data.materials[i] = blanc
    so.hide_render = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0; c.use_denoising = False; c.samples = 32

from bpy_extras.object_utils import world_to_camera_view as projeter
def coins(o, l, h):
    r = [projeter(sc, co, o.matrix_world @ Vector((x * l / 2, y * h / 2, .0135 if o.name.startswith('ecranMac') else E / 2 + .0135))) for x, y in ((-1, 1), (1, 1), (1, -1), (-1, -1))]; return [[round(p.x, 5), round(1 - p.y, 5)] for p in r]
sortie = []
for f in range(DEB, FIN + 1):
    if capot:
        t = f / (IMAGES - 1); t = 1 - (1 - t) ** 2.2; capot.rotation_euler = (rad(168 + (71 - 168) * t), 0, 0); bpy.context.view_layer.update()
        ph = [o for o in tel.children if o.name.startswith('ecranTel')][0]
        sortie.append({'mac': coins(ecr, 30.24, 19.64), 'tel': coins(ph, 6.659, 14.476)})
    if SPP: sc.render.filepath = os.path.join(DOSSIER, f'{FORMAT}{"-masque" if MASQUE else ""}-{f:02d}.png'); bpy.ops.render.render(write_still=True)
if sortie and not SPP: json.dump(sortie, open(os.path.join(DOSSIER, f'coins-{FORMAT}.json'), 'w'))
