import { WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, ShaderMaterial, Mesh, Vector2, Vector4, CanvasTexture, SRGBColorSpace, Texture, DoubleSide, RepeatWrapping, Group, MeshBasicMaterial, CustomBlending, OneFactor, DirectionalLight, PMREMGenerator, Color, NeutralToneMapping, NoColorSpace } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { N, AFFICHES, pose, mesures } from './poses.js'
import { RYTHME, SCENES, part, doux, mix, borne } from './temps.js'
import { societe, wifi, web } from '../contenu.js'

const RATIOS = [...web.sites, ...web.outils].map((f) => f[1])

const SOMMET = `uniform float uCourbe, uFlou; varying vec2 vUv;
void main(){ float marge = uFlou < .02 ? 1.03 : 1.4; vUv = (uv - .5) * marge + .5; vec3 q = position; q.xy *= marge;
  if (abs(uCourbe) > .001) { float a = q.x * uCourbe; q.z += (1. - cos(a)) / uCourbe; q.x = sin(a) / uCourbe; }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }`

// Coins arrondis, flou directionnel aux franges colorées, découpe à un rectangle de l'écran.
// Le grain décale chaque échantillon : huit suffisent, sans bandes visibles.
const COUPE = `float grain(){ return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); }
uniform vec4 uCoupe; uniform float uRayon; uniform float uDpr;
float coupe(){ vec2 c = (uCoupe.xy + uCoupe.zw) * .5, d = (uCoupe.zw - uCoupe.xy) * .5; vec2 q = abs(gl_FragCoord.xy / uDpr - c) - d + uRayon; return 1. - smoothstep(-.5, .5, length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uRayon); }`
const FRAGMENT = `precision highp float; uniform sampler2D uImage; uniform float uAlpha, uFlou; varying vec2 vUv; ${COUPE}
float bord(vec2 u){ vec2 q = abs(u - .5) * vec2(3., 4.) - vec2(1.5, 2.) + .16; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .16; float w = fwidth(u.x) * 3.; return 1. - smoothstep(-w, w, d); }
void main(){ vec4 s = vec4(0.);
  if (uFlou < .02) { s = vec4(texture2D(uImage, vUv).rgb, 1.) * bord(vUv); }
  else { vec3 poids = vec3(0.); vec3 c = vec3(0.); float a = 0., g = grain();
    for (int i = 0; i < 8; i++) { float t = (float(i) + g) / 8.; vec2 u = vUv + vec2(.04, (t - .5) * .3) * uFlou; vec3 w = vec3(smoothstep(.75, 0., t), 1. - abs(t - .5) * 1.7, smoothstep(.25, 1., t)); float b = bord(u); c += texture2D(uImage, u).rgb * b * w; a += b / 8.; poids += w; }
    s = vec4(c / poids, a); }
  s *= uAlpha * coupe(); if (s.a < .004) discard; gl_FragColor = s; }`

const PLEIN = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2., .999, 1.); }`
// Mur d'affiches en plein écran : la déformation, les franges et la traînée disent la qualité du signal.
const ONDE = `precision highp float; uniform sampler2D uAtlas; uniform vec3 uEffet; uniform vec2 uEcran; uniform float uTemps, uAlpha; varying vec2 vUv; ${COUPE}
vec2 lieu(vec2 u, float k){ vec2 q = u - .5; q.x *= uEcran.x / uEcran.y; float r = dot(q, q); q *= 1. - uEffet.x * .75 * r + k; q.x += sin(q.y * 9. + uTemps * 1.3) * uEffet.x * .025; return vec2(q.x / .75, q.y) * .5 + vec2(.5 + uTemps * .012, .5); }
void main(){ vec3 c = vec3(0.); vec3 p = vec3(0.); float bord = length(vUv - .5);
  if (uEffet.y + uEffet.z < .02) { c = texture2D(uAtlas, lieu(vUv, 0.)).rgb; p = vec3(1.); }
  else for (int i = 0; i < 8; i++) { float t = (float(i) + grain()) / 8.; vec3 w = vec3(smoothstep(.8, 0., t), 1. - abs(t - .5) * 1.7, smoothstep(.2, 1., t)); float k = (t - .5) * bord * (uEffet.y * .3 + uEffet.z * .1); c += texture2D(uAtlas, lieu(vUv, k)).rgb * w; p += w; }
  float a = uAlpha * coupe(); gl_FragColor = vec4(c / p * mix(.4, .92, min(1., smoothstep(.0, .3, vUv.y) * smoothstep(1.05, .68, vUv.y) + smoothstep(.45, .8, vUv.x))), 1.) * a; }`

const charger = (src) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('image ' + src)); i.src = src })

export async function creer(canvas, progres, abandonner) {
  const contexte = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true })
  if (!contexte) throw new Error('pas de WebGL accéléré')
  // Sans carte graphique, la 3D passerait par le processeur et saccaderait : on garde alors la version sans 3D.
  const infos = contexte.getExtension('WEBGL_debug_renderer_info')
  if (infos && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(contexte.getParameter(infos.UNMASKED_RENDERER_WEBGL))) throw new Error('rendu logiciel')
  let faits = 0
  const images = await Promise.all(Array.from({ length: 13 }, (_, i) => charger(`/affiches/${i + 1}.webp`).then((im) => { progres(++faits / 13); return im })))

  const rendu = new WebGLRenderer({ canvas, context: contexte })
  rendu.setClearColor(0, 0)
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, 100, 6000)
  const commun = { uCoupe: { value: new Vector4() }, uRayon: { value: 0 }, uDpr: { value: 1 } }
  const melangeur = { transparent: true, premultipliedAlpha: true, depthWrite: false }

  const textures = images.map((im) => { const t = new Texture(im); t.colorSpace = NoColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t })
  const plan = new PlaneGeometry(1, 4 / 3, 20, 1)
  const cartes = Array.from({ length: N }, (_, i) => {
    const mat = new ShaderMaterial({ vertexShader: SOMMET, fragmentShader: FRAGMENT, side: DoubleSide, ...melangeur, uniforms: { ...commun, uImage: { value: textures[AFFICHES[i]] }, uAlpha: { value: 1 }, uFlou: { value: 0 }, uCourbe: { value: 0 } } })
    const c = new Mesh(plan, mat)
    c.frustumCulled = false
    c.rotation.order = 'ZXY'
    scene.add(c)
    return c
  })

  /* Fond plein écran du Wi-Fi */
  const atlas = document.createElement('canvas')
  const k = innerWidth > 800 ? 1.5 : 1
  atlas.width = 1536 * k; atlas.height = 2048 * k
  const g = atlas.getContext('2d')
  g.scale(k, k)
  g.imageSmoothingQuality = 'high'
  g.fillRect(0, 0, 1536, 2048)
  images.slice(0, 9).forEach((im, i) => { const x = (i % 3) * 512, y = Math.floor(i / 3) * 682.66; g.beginPath(); g.roundRect(x + 10, y + 10, 492, 662, 24); g.save(); g.clip(); g.drawImage(im, x + 10, y + 10, 492, 662); g.restore() })
  const tAtlas = new CanvasTexture(atlas)
  tAtlas.colorSpace = NoColorSpace
  tAtlas.wrapS = tAtlas.wrapT = RepeatWrapping
  const coupeOnde = new Vector4(), rayonOnde = { value: 0 }
  const onde = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ vertexShader: PLEIN, fragmentShader: ONDE, depthTest: false, ...melangeur, uniforms: { uAtlas: { value: tAtlas }, uEffet: { value: { x: 1, y: 0, z: 0 } }, uEcran: { value: new Vector2() }, uTemps: { value: 0 }, uAlpha: { value: 1 }, uCoupe: { value: coupeOnde }, uRayon: rayonOnde, uDpr: commun.uDpr } }))
  onde.frustumCulled = false
  onde.visible = false
  scene.add(onde)

  /* Fond noir du cadre « site » */
  const fond = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ vertexShader: PLEIN, fragmentShader: `precision highp float; uniform float uAlpha; ${COUPE} void main(){ gl_FragColor = vec4(0., 0., 0., 1.) * uAlpha * coupe(); }`, depthTest: false, ...melangeur, uniforms: { ...commun, uAlpha: { value: 1 } } }))
  fond.frustumCulled = false
  fond.renderOrder = -1
  scene.add(fond)

  let tel = null
  const studio = new PMREMGenerator(rendu)
  // Studio photo : fond gris et grands panneaux lumineux, dont les reflets dessinent le métal.
  const plateau = new Scene()
  plateau.background = new Color(.16, .17, .2)
  for (const [x, y, z, l, h, force] of [[-6, 1, 1, 2, 9, 14], [6, 0, 1.5, 1.4, 9, 12], [0, 7, 1, 8, 2.5, 9], [-3.2, 3.6, 7, 2.6, 2.6, 7], [3.4, -1, 7, .7, 5, 5], [0, -6, 3, 7, 2, 2], [4, 1, -5, 3, 7, 3], [-4, 1, -5, 3, 7, 3]]) {
    const panneau = new Mesh(new PlaneGeometry(l, h), new MeshBasicMaterial({ color: new Color(force, force, force), side: DoubleSide }))
    panneau.position.set(x, y, z)
    panneau.lookAt(0, 0, 0)
    plateau.add(panneau)
  }
  scene.environment = studio.fromScene(plateau, .008).texture
  studio.dispose()
  rendu.toneMapping = NeutralToneMapping // garde le relief dans les reflets au lieu de les brûler
  const soleil = new DirectionalLight(0xffffff, 1.8)
  soleil.position.set(-400, 600, 900)
  scene.add(soleil)

  /* Tout compiler et tout envoyer à la carte graphique avant d'ouvrir : pas d'accroc à la première apparition. */
  onde.visible = true
  for (const t of [...textures, tAtlas]) rendu.initTexture(t)
  await rendu.compileAsync(scene, camera)
  onde.visible = false
  /* Le téléphone n'arrive qu'à la fin du récit : il se charge une fois le site ouvert, une texture par image. */
  const chargerTelephone = async () => {
    const t = telephone((await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/modeles/iphone.glb')).scene)
    t.ecran(0)
    const cartesTel = new Set([t.tex])
    t.groupe.traverse((o) => o.material && Object.values(o.material).forEach((v) => v?.isTexture && cartesTel.add(v)))
    for (const c of cartesTel) { rendu.initTexture(c); await new Promise(requestAnimationFrame) }
    await rendu.compileAsync(t.groupe, camera, scene)
    t.groupe.visible = false
    scene.add(t.groupe)
    tel = t
  }
  setTimeout(() => chargerTelephone().catch((e) => console.info('Téléphone non chargé :', e.message)), 1500)
  let echelle = 1, lent = 0, vide = false, gros = false, fin3d = true
  const natif = () => Math.min(devicePixelRatio || 1, m.vw < 800 ? 2 : 1.9)
  // Jamais sous la définition de l'écran : étiré, tout devient flou. Le téléphone, léger, est dessiné deux fois plus fin.
  const regler = () => {
    const dpr = gros ? Math.max(natif(), Math.min(3, Math.max(2, devicePixelRatio || 1), Math.sqrt(9e6 / (m.vw * m.vh))) * (fin3d ? 1 : .75)) : Math.max(1, natif() * echelle)
    rendu.setPixelRatio(dpr); rendu.setSize(m.vw, m.vh, false); commun.uDpr.value = dpr
    if (gros) tel.definition(hauteurTel() * dpr)
  }
  const hauteurTel = () => (m.etroit ? Math.min(22.5 * m.rem, m.vh * .52) : m.moyen ? Math.min(38.75 * m.rem, m.vh * .56) : Math.min(42 * m.rem, m.vh * .84))

  let m = mesures(innerWidth, innerHeight), ratio = RATIOS[0]
  const effet = onde.material.uniforms.uEffet.value

  return {
    taille(vw, vh) {
      m = mesures(vw, vh)
      vide = false
      regler()
      onde.material.uniforms.uEcran.value.set(vw, vh)
      // À z = 0, une unité vaut un pixel CSS.
      const d = vh * 1.75
      camera.position.z = d
      camera.aspect = vw / vh
      camera.fov = (2 * Math.atan(vh / 2 / d) * 180) / Math.PI
      camera.updateProjectionMatrix()
    },
    dessiner({ p, temps: reel, dt, wifi: w, web: iWeb, cadreWeb, fin }) {
      const temps = reel * .62 // vitesse des mouvements continus
      const { vw, vh } = m, suivre = (v) => 1 - Math.exp(-v * dt)
      // Machine trop juste : on baisse la définition de la 3D plutôt que la fluidité.
      // Toujours avant le dessin : redimensionner un canevas le vide, et ferait un éclair.
      if (!vide) lent = dt > (gros ? .04 : .022) ? lent + 1 : Math.max(0, lent - .5)
      if (lent > 40) {
        lent = 0
        if (gros ? fin3d : natif() * echelle > 1) { if (gros) fin3d = false; else echelle -= .2; regler() }
        else if (dt > .05 && !window.__essai) return abandonner()
      }
      if (gros !== (!!tel && p > 43.3 && p < 47.9)) { gros = !gros; lent = 0; regler() }
      /* Découpe commune : le mur s'arrête au milieu de l'écran, le cadre web suit son format. */
      const c = commun.uCoupe.value
      c.set(0, 0, vw, vh)
      commun.uRayon.value = 0
      let cadre = null
      const auMur = doux(part(p, 3, 3.9)) * (1 - doux(part(p, 6.25, 6.7)))
      if (auMur > 0 && p < 8) m.moyen ? (c.y = mix(0, vh * .48, auMur)) : (c.z = mix(vw, 44.375 * m.rem, auMur))
      fond.visible = false
      if (p > 47.6 && p < 51.6 && cadreWeb) {
        ratio += (RATIOS[iWeb] - ratio) * suivre(6)
        const x = cadreWeb.left + cadreWeb.width / 2, y = vh - (cadreWeb.top + cadreWeb.height / 2) + Math.max(0, p - SCENES.duree) * RYTHME * vh // suit la page une fois le récit fini
        let h = cadreWeb.height * Math.min(1, .86 / Math.sqrt(ratio)), l = h * ratio
        if (l > cadreWeb.width) { l = cadreWeb.width; h = l / ratio }
        const k = doux(part(p, 47.8, 48.3)) * (1 - doux(part(p, 51.2, 51.5)))
        l *= mix(.8, 1, k); h *= mix(.8, 1, k)
        c.set(x - l / 2, y - h / 2, x + l / 2, y + h / 2)
        commun.uRayon.value = 1.25 * m.rem
        cadre = { x: x - vw / 2, y: y - vh / 2 }
        fond.visible = true
        fond.material.uniforms.uAlpha.value = k
      }

      const voile = fond.visible ? fond.material.uniforms.uAlpha.value : 1
      const cartesVisibles = p < 22 || fond.visible || fin != null
      cartes.forEach((carte, i) => {
        carte.visible = false
        if (!cartesVisibles) return
        const q = pose(i, p, temps, m, { cadre, fin })
        const a = q ? q[8] * voile : 0
        if (a < .01) return
        carte.visible = true
        carte.position.set(q[0], q[1], q[2])
        carte.rotation.set(q[3], q[4], q[5])
        carte.scale.setScalar(q[6])
        const u = carte.material.uniforms
        u.uCourbe.value = q[7]; u.uAlpha.value = a; u.uFlou.value = q[9]
      })

      onde.visible = p > 30.4 && p < 35.4
      if (onde.visible) {
        const [, , a, b, d] = wifi[w]
        const s = suivre(3); effet.x += (a - effet.x) * s; effet.y += (b - effet.y) * s; effet.z += (d - effet.z) * s
        const k = doux(part(p, 30.5, 31.1)), l0 = m.marge, r0 = m.moyen ? vw - m.marge : m.col7 - m.rem * 1.25, h0 = (r0 - l0) * 698 / 755
        coupeOnde.set(mix(l0, 0, k), mix(vh / 2 - h0 / 2, 0, k), mix(r0, vw, k), mix(vh / 2 + h0 / 2, vh, k))
        rayonOnde.value = mix(1.25 * m.rem, 0, k)
        onde.material.uniforms.uTemps.value = temps
        onde.material.uniforms.uAlpha.value = part(p, 30.45, 30.75) * (1 - part(p, 34.85, 35.25))
      }

      if (tel) tel.groupe.visible = gros
      if (gros) {
        const entre = doux(part(p, 43.4, 44.3)), sort = doux(part(p, 47.2, 47.8))
        const h = hauteurTel()
        const reunis = doux(part(p, 44.5, 45.1))
        tel.corps.forEach((t, k) => {
          t.visible = k === 1 || reunis < .98
          t.position.x = (k - 1) * mix(.86, 0, reunis) * 616
          t.rotation.y = mix([1.05, .12, 3.6][k], [0, 0, Math.PI * 2][k], reunis) + (k === 1 ? doux(part(p, 45.9, 46.7)) * Math.PI * 2 : 0) + Math.sin(temps * .7) * .08
          t.rotation.x = Math.sin(temps * .5 + k) * .03
          const o = tel.ombres[k]
          o.visible = t.visible && (k === 1 || reunis < .5)
          o.position.x = t.position.x
          o.scale.set((Math.abs(Math.cos(t.rotation.y)) * .85 + .15) * 640, 860, 1)
        })
        tel.groupe.scale.setScalar(h / 616)
        tel.groupe.position.x = m.moyen ? 0 : 3.5 * m.rem * reunis + Math.max(0, 1200 - vw) * .25
        tel.groupe.position.y = mix(-vh * 1.1, 0, entre) + sort * vh * 1.1 - (m.etroit ? vh * .015 : 0)
        tel.ecran(temps)
      }
      // Rien à montrer (offres, pied de page) : on efface une fois, puis la carte graphique se repose.
      const rien = !fond.visible && !onde.visible && !gros && !cartes.some((c) => c.visible)
      if (rien && vide) return
      vide = rien
      rendu.render(scene, camera)
    },
  }
}

/* iPhone 15 Pro (public/modeles/LICENCE.txt), 616 de haut comme sur la référence. L'écran est dessiné ici : un mail qui s'écrit, puis la réponse. */
function telephone(modele) {
  const L = 402, H = 874 // définition de l'écran, en points
  const cv = document.createElement('canvas')
  cv.width = L * 2; cv.height = H * 2
  const tex = new CanvasTexture(cv)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 16
  // Sans test de profondeur : rien n'est devant l'écran, et les pièces internes vues par la tranche le piquaient de points noirs.
  const ecran = new MeshBasicMaterial({ map: tex, toneMapped: false, alphaTest: .5, alphaToCoverage: true, depthTest: false }), carre = new PlaneGeometry(1, 1)
  // Transparences dessinées dans l'ordre voulu (renderOrder) et non après tout le reste.
  const calque = { transparent: false, blending: CustomBlending, blendSrcAlpha: OneFactor }
  // Ombre douce derrière l'appareil, pour le poser dans la page.
  const co = document.createElement('canvas'); co.width = 256; co.height = 384
  const o = co.getContext('2d'); o.shadowColor = '#fff'; o.shadowBlur = 44; o.shadowOffsetX = 512; o.beginPath(); o.roundRect(66 - 512, 66, 124, 252, 24); o.fill() // tracé hors champ : seule l'ombre se voit (Safari ignore filter)
  const ombre = new MeshBasicMaterial({ map: new CanvasTexture(co), color: 0x141828, opacity: .26, depthWrite: false, toneMapped: false, ...calque })
  modele.traverse((o) => o.material?.transparent && Object.assign(o.material, calque))
  const groupe = new Group(), ombres = []
  // Un téléphone après l'autre, celui du centre en dernier : à la réunion, les autres glissent derrière lui sans le traverser.
  const corps = [10, 30, 20].map((rang) => {
    const t = new Group(), face = new Mesh(carre, ecran), sol = new Mesh(carre, ombre)
    face.position.z = 17.8
    face.scale.set(274.4, 592.6, 1)
    face.renderOrder = rang + 3
    sol.renderOrder = -1
    sol.position.set(0, -34, -200)
    ombres.push(sol)
    groupe.add(sol)
    const coque = modele.clone()
    let premier = true
    coque.traverse((o) => {
      if (!o.isMesh) return
      o.renderOrder = rang + (o.material.blending === CustomBlending ? 2 : premier ? 0 : 1)
      if (o.renderOrder === rang) { premier = false; o.frustumCulled = false; o.onBeforeRender = (rendu) => rendu.clearDepth() }
    })
    t.add(coque, face)
    groupe.add(t)
    return t
  })
  const g = cv.getContext('2d')
  g.scale(2, 2)
  let dernier = ''
  const police = (t, w = 400) => { g.font = `${w} ${t}px "Inter Tight Variable", Arial, sans-serif` }
  const boite = (x, y, l, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, l, h, r); g.fill() }
  const mot = (t, x, y, c = '#1d1d1f', a = 'left') => { g.fillStyle = c; g.textAlign = a; g.fillText(t, x, y) }
  const trait = (y) => boite(20, y, L - 20, .5, 0, '#c6c6c8')
  const lignes = ['Bonjour,', 'Mon PC portable est très lent et des', 'publicités s’ouvrent toutes seules.', 'Pouvez-vous m’aider ?'], total = lignes.join('').length
  const barre = () => {
    police(17, 600); mot('9:41', 62, 40, '#000', 'center')
    for (let i = 0; i < 4; i++) boite(308 + i * 5, 36 - i * 2.6, 3.2, 4 + i * 2.6, 1, '#000')
    g.strokeStyle = '#000'; g.lineWidth = 2.2
    for (const r of [4.5, 9]) { g.beginPath(); g.arc(340, 39, r, -Math.PI * .75, -Math.PI * .25); g.stroke() }
    g.fillStyle = '#000'; g.beginPath(); g.arc(340, 38, 1.7, 0, 7); g.fill()
    g.strokeStyle = '#0006'; g.lineWidth = 1; g.beginPath(); g.roundRect(355.5, 28.5, 24, 12, 3.8); g.stroke()
    boite(357.5, 30.5, 20, 8, 2.2, '#000'); boite(381, 32.5, 1.4, 4, .7, '#0006')
    boite(139, 13, 124, 36, 18, '#000')
  }
  const clavier = () => {
    boite(0, 584, L, 290, 0, '#d1d3d9')
    const touche = (t, x, y, l, c = '#fff') => { boite(x, y + 1, l, 43, 5.5, '#898a8d'); boite(x, y, l, 43, 5.5, c); if (t) { police(t.length > 1 ? 16 : 23); mot(t, x + l / 2, y + (t.length > 1 ? 27 : 29), '#000', 'center') } }
    ;['azertyuiop', 'qsdfghjklm', 'wxcvbn'].forEach((rang, j) => { const l = j === 2 ? 43 : 33.4, x0 = j === 2 ? 57 : 6; [...rang].forEach((t, i) => touche(t, x0 + i * (l + (j === 2 ? 6 : 6.2)), 594 + j * 55, l)) })
    touche('', 6, 704, 43, '#abafb8'); touche('', 353, 704, 43, '#abafb8')
    g.strokeStyle = '#000'; g.lineWidth = 1.7; g.lineJoin = 'round'
    g.beginPath(); g.moveTo(27.5, 717); g.lineTo(36, 726); g.lineTo(31.5, 726); g.lineTo(31.5, 733); g.lineTo(23.5, 733); g.lineTo(23.5, 726); g.lineTo(19, 726); g.closePath(); g.stroke()
    g.beginPath(); g.moveTo(364, 725); g.lineTo(370, 718); g.lineTo(385, 718); g.lineTo(385, 732); g.lineTo(370, 732); g.closePath(); g.moveTo(374, 722); g.lineTo(380, 728); g.moveTo(380, 722); g.lineTo(374, 728); g.stroke()
    touche('123', 6, 759, 92, '#abafb8'); touche('espace', 104, 759, 194); touche('retour', 304, 759, 92, '#abafb8')
  }
  return {
    groupe, corps, ombres, tex,
    // L'écran est dessiné à la taille exacte où il s'affiche : réduit ou agrandi, son texte baverait.
    definition(h) {
      const net = Math.round(borne(h / 616 * 592.6 / H * 1.05, 1, 4) * 20) / 20
      if (cv.width === Math.round(L * net)) return
      cv.width = Math.round(L * net); cv.height = Math.round(H * net)
      g.setTransform(net, 0, 0, net, 0, 0)
      dernier = ''
      tex.dispose()
    },
    ecran(temps) {
      const cycle = (temps % 8) / 8, lettres = Math.floor(borne(cycle / .5) * total), parti = cycle > .58, reponse = Math.round(doux(part(cycle, .66, .7)) * 12) / 12
      const etat = [lettres, parti, reponse].join()
      if (etat === dernier) return // rien de neuf : pas de renvoi à la carte graphique
      dernier = etat
      g.save(); g.clearRect(0, 0, L, H); g.beginPath(); g.roundRect(0, 0, L, H, 56); g.clip()
      boite(0, 0, L, H, 0, parti ? '#f2f2f7' : '#fff')
      barre()
      if (!parti) {
        police(17); mot('Annuler', 20, 92, '#0a7aff')
        police(32, 700); mot('PC très lent', 20, 146, '#000')
        boite(L - 54, 118, 34, 34, 17, '#0a7aff')
        g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(L - 37, 143); g.lineTo(L - 37, 127); g.moveTo(L - 43.5, 133.5); g.lineTo(L - 37, 127); g.lineTo(L - 30.5, 133.5); g.stroke()
        police(17); mot('À :', 20, 190, '#8a8a8e'); mot(societe.mail, 46, 190, '#0a7aff'); trait(206)
        mot('Objet :', 20, 234, '#8a8a8e'); mot('PC très lent', 78, 234, '#000'); trait(250)
        let reste = lettres
        lignes.forEach((t, i) => {
          const y = 286 + i * 26 + (i ? 12 : 0), vu = t.slice(0, Math.max(0, reste))
          mot(vu, 20, y, '#000')
          if (reste >= 0 && (reste < t.length || i === lignes.length - 1)) boite(21 + g.measureText(vu).width, y - 16, 2, 21, 1, '#0a7aff')
          reste -= t.length
          if (reste === 0 && i < lignes.length - 1) reste = -1
        })
        clavier()
      } else {
        police(17); mot('‹  Boîtes', 16, 84, '#0a7aff'); mot('Modifier', L - 20, 84, '#0a7aff', 'right')
        police(34, 700); mot('Réception', 20, 130, '#000')
        boite(16, 146, L - 32, 38, 11, '#e3e3e9'); police(17); mot('Rechercher', 50, 171, '#8a8a8e')
        g.strokeStyle = '#8a8a8e'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.arc(33, 163.5, 5.5, 0, 7); g.moveTo(37.5, 168); g.lineTo(41.5, 172); g.stroke()
        const message = (y, h, qui, heure, objet, corps, neuf) => {
          boite(16, y, L - 32, h, 20, '#fff')
          if (neuf) boite(27, y + 21, 10, 10, 5, '#0a7aff')
          police(18, 650); mot(qui, 46, y + 33, '#000'); police(15); mot(heure, L - 32, y + 33, '#8a8a8e', 'right'); police(16, 550); mot(objet, 46, y + 57, '#000')
          police(16); corps.forEach((t, i) => mot(t, 46, y + 82 + i * 22, '#55555a'))
        }
        g.save(); g.beginPath(); g.rect(0, 190, L, H); g.clip()
        if (reponse) { g.globalAlpha = reponse; message(200, 246, 'Orvanes', '9:52', 'Re : PC très lent', ['Bonjour,', 'On peut regarder ça à distance.', 'Ouvrez « Assistance rapide » dans', 'Windows, on vous donne le code.', 'Vous voyez tout ce qu’on fait.', 'Sinon, on passe chez vous.', 'Orvanes'], true); g.globalAlpha = 1 }
        const bas = 200 + reponse * 258
        message(bas, 160, 'Vous', '9:41', 'PC très lent', ['Bonjour,', 'Mon PC portable est très lent et', 'des publicités s’ouvrent toutes…'], false)
        g.restore()
        boite(0, H - 82, L, 82, 0, '#f9f9fb'); boite(0, H - 82, L, .5, 0, '#c6c6c8')
        police(12); mot(reponse > .5 ? '1 message non lu' : 'Mis à jour à l’instant', L / 2, H - 48, '#3c3c43', 'center')
        g.strokeStyle = '#0a7aff'; g.lineWidth = 1.8; g.lineJoin = 'round'
        g.beginPath(); g.roundRect(L - 44, H - 64, 20, 20, 4); g.moveTo(L - 36, H - 52); g.lineTo(L - 22, H - 66); g.stroke()
      }
      boite(L / 2 - 69, H - 13, 138, 5, 2.5, '#000')
      g.restore()
      tex.needsUpdate = true
    },
  }
}
