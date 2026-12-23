import { WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, ShaderMaterial, Mesh, Vector2, Vector4, CanvasTexture, SRGBColorSpace, Texture, DoubleSide, RepeatWrapping, Group, MeshBasicMaterial, CustomBlending, OneFactor, OneMinusSrcAlphaFactor, SrcAlphaFactor, DirectionalLight, PMREMGenerator, Color, NeutralToneMapping, NoColorSpace } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { N, AFFICHES, pose, mesures } from './poses.js'
import { RYTHME, SCENES, part, doux, mix, borne } from './temps.js'
import { societe, wifi, machines } from '../contenu.js'

const RATIOS = machines.map((s) => s.cadre)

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

// Fondu dessiné dans l'ordre voulu (renderOrder), avant les objets opaques et non après.
const calque = (blendSrc) => ({ transparent: false, blending: CustomBlending, blendSrc, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, depthWrite: false })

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

  /* Fond de studio de la scène « à distance » : un mur éclairé qui descend vers le sol. */
  const decor = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ vertexShader: PLEIN, fragmentShader: `precision highp float; varying vec2 vUv; uniform float uAlpha; ${COUPE}
void main(){ vec2 q = vUv - vec2(.52, .74); float halo = exp(-dot(q * vec2(1.5, 2.2), q * vec2(1.5, 2.2)) * 1.6), sol = smoothstep(.46, .0, vUv.y);
  vec3 c = mix(vec3(.60, .625, .68), vec3(.86, .875, .915), halo); c = mix(c, vec3(.655, .675, .725), sol * .75); c *= 1. - .16 * dot(vUv - .5, vUv - .5) * 2.;
  gl_FragColor = vec4(c + (grain() - .5) / 200., 1.) * uAlpha; }`, depthTest: false, ...calque(OneFactor), uniforms: { ...commun, uAlpha: { value: 0 } } }))
  decor.frustumCulled = false
  decor.renderOrder = -10
  decor.visible = false
  scene.add(decor)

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
  /* Le Mac et le téléphone n'arrivent qu'à la fin du récit : ils se chargent une fois le site ouvert, une texture par image. */
  const chargerTelephone = async () => {
    const lire = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const [mac, iphone, ombre] = await Promise.all([lire.loadAsync('/modeles/macbook.glb'), lire.loadAsync('/modeles/iphone18.glb'), charger(`/modeles/ombre-${m.moyen ? 'haut' : 'large'}.webp`)])
    const t = duo(mac.scene, iphone.scene, ombre, m.moyen)
    t.ecran(0)
    const cartesTel = new Set()
    t.groupe.traverse((o) => o.material && Object.values(o.material).forEach((v) => v?.isTexture && cartesTel.add(v)))
    for (const c of cartesTel) { c.anisotropy = 8; rendu.initTexture(c); await new Promise(requestAnimationFrame) }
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
    if (gros) tel.definition(cm() * dpr)
  }
  // Pixels par centimètre : le Mac et le téléphone gardent leurs vraies proportions.
  const cm = () => (m.moyen ? Math.min((vwCadre() * .9) / 43, (m.vh * .5) / 27) : Math.min((m.vw * .84) / 56, (m.vh * .86 - 13.5 * m.rem) / 28.5))
  const vwCadre = () => Math.min(m.vw, m.vh * .75)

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
    dessiner({ p, temps: reel, dt, wifi: w, machines: iMachine, cadreMachine, fin }) {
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
      /* Découpe commune : le mur s'arrête au milieu de l'écran, le cadre machines suit son format. */
      const c = commun.uCoupe.value
      c.set(0, 0, vw, vh)
      commun.uRayon.value = 0
      let cadre = null
      const auMur = doux(part(p, 3, 3.9)) * (1 - doux(part(p, 6.25, 6.7)))
      if (auMur > 0 && p < 8) m.moyen ? (c.y = mix(0, vh * .48, auMur)) : (c.z = mix(vw, 44.375 * m.rem, auMur))
      fond.visible = false
      if (p > 47.6 && p < 51.6 && cadreMachine) {
        ratio += (RATIOS[iMachine] - ratio) * suivre(6)
        const x = cadreMachine.left + cadreMachine.width / 2, y = vh - (cadreMachine.top + cadreMachine.height / 2) + Math.max(0, p - SCENES.duree) * RYTHME * vh // suit la page une fois le récit fini
        let h = cadreMachine.height * Math.min(1, .86 / Math.sqrt(ratio)), l = h * ratio
        if (l > cadreMachine.width) { l = cadreMachine.width; h = l / ratio }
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

      if (tel) tel.groupe.visible = decor.visible = gros
      if (gros) {
        const entre = doux(part(p, 43.4, 44.8)), sort = doux(part(p, 47.2, 47.8)), k = cm()
        decor.material.uniforms.uAlpha.value = doux(part(p, 43.4, 44.1)) * (1 - sort)
        tel.capot.rotation.x = mix(1.5, 0, doux(part(p, 43.8, 45.4)))
        // La caméra tourne un peu autour de la table ; le téléphone vient se poser à côté du Mac.
        tel.groupe.scale.setScalar(k * mix(.9, 1 + .05 * part(p, 45.2, 47.2), entre))
        tel.groupe.rotation.set(mix(.42, .15, entre) + Math.sin(temps * .4) * .006, mix(-.5, .1, entre) - .16 * part(p, 45, 47.2) + Math.sin(temps * .5) * .012, 0)
        tel.groupe.position.set(m.moyen ? -.5 * k : -1.5 * k, mix(-vh * .75, m.moyen ? -vh * .24 : -vh * .355, entre) + sort * vh * 1.1, 0)
        const pose = doux(part(p, 44.4, 45.6))
        tel.iphone.position.y = mix(7, 0, pose)
        tel.iphone.rotation.y = tel.angle + mix(-2.6, 0, pose)
        tel.ombre.material.opacity = .62 * entre * (1 - sort)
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

/* MacBook Pro et iPhone 18 Pro (public/modeles/LICENCE.txt), en centimètres, posés sur un sol dont l'ombre est calculée d'avance.
   Les écrans sont dessinés ici : le mail part du téléphone, arrive sur le Mac, puis la réponse revient. */
function duo(mac, iphone, imOmbre, haut) {
  const L = 402, H = 874, ML = 1512, MH = 978 // définition des écrans, en points
  const toile = (l, h) => {
    const cv = document.createElement('canvas'); cv.width = l; cv.height = h
    const tex = new CanvasTexture(cv); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 16
    return [cv, tex, cv.getContext('2d')]
  }
  const [cv, tex, g] = toile(L * 2, H * 2), [cvMac, texMac, gMac] = toile(ML, MH)
  const groupe = new Group(), carre = new PlaneGeometry(1, 1)
  const ecranMac = mac.getObjectByName('Screen'), capot = mac.getObjectByName('LidPivot')
  ecranMac.material = new MeshBasicMaterial({ map: texMac, toneMapped: false })
  mac.position.set(haut ? 0 : -8, 1.1, haut ? -3.5 : -3.5)
  mac.rotation.y = haut ? .175 : .244
  const tel = new Group(), face = new Mesh(carre, new MeshBasicMaterial({ map: tex, toneMapped: false, alphaTest: .5, alphaToCoverage: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }))
  iphone.scale.setScalar(3.72)
  iphone.traverse((o) => /cadre|corps|dos/.test(o.material?.name) && o.material.color.multiplyScalar(.8))
  face.scale.set(6.645, 14.505, 1)
  face.position.z = .48
  const corps = new Group(); corps.add(iphone, face); corps.position.y = 7.55; corps.rotation.x = -.122
  tel.add(corps)
  const angle = -.28
  tel.position.set(haut ? 10.2 : 16.2, 0, haut ? 13.5 : 10)
  const tOmbre = new Texture(imOmbre); tOmbre.needsUpdate = true
  const ombre = new Mesh(carre, new MeshBasicMaterial({ map: tOmbre, toneMapped: false, ...calque(SrcAlphaFactor) }))
  ombre.rotation.x = -Math.PI / 2
  ombre.scale.set(80, 80, 1)
  ombre.position.set(haut ? 2 : 4, 0, 0)
  ombre.renderOrder = -5
  groupe.add(mac, tel, ombre)
  if (!haut) { // un second téléphone, de dos
    const dos = new Group(), c = iphone.clone()
    c.rotation.x = .087; c.position.y = 7.55
    dos.add(c); dos.position.set(23, 0, 3.5); dos.rotation.y = 2.72
    groupe.add(dos)
  }
  g.scale(2, 2)
  let dernier = '', dernierMac = ''
  /* Boîte de réception d'Orvanes sur le Mac */
  const dessinerMac = (recu, tape, envoye) => {
    const etat = [recu, tape, envoye].join()
    if (etat === dernierMac) return
    dernierMac = etat
    const c = gMac
    const b = (x, y, l, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, l, h, r); c.fill() }
    const e = (t, x, y, taille, poids = 400, col = '#1d1d1f', a = 'left') => { c.font = `${poids} ${taille}px "Inter Tight Variable", Arial, sans-serif`; c.fillStyle = col; c.textAlign = a; c.fillText(t, x, y) }
    b(0, 0, ML, MH, 0, '#000')
    b(0, 37, ML, MH - 37, 0, '#fff')
    b(0, 37, 260, MH - 37, 0, '#ececf0'); b(260, 37, 420, MH - 37, 0, '#f8f8fa'); b(260, 37, 1, MH, 0, '#dcdce1'); b(680, 37, 1, MH, 0, '#dcdce1')
    ;['#ff5f57', '#febc2e', '#28c840'].forEach((x, i) => b(22 + i * 24, 60, 14, 14, 7, x))
    e('Favoris', 26, 126, 14, 600, '#8a8a8e')
    b(14, 142, 232, 40, 9, '#d6d6dc')
    ;['Réception', 'Envoyés', 'Brouillons', 'Archives'].forEach((x, i) => e(x, 30, 169 + i * 44, 18, i ? 400 : 600))
    if (recu) e('1', 230, 169, 17, 600, '#6e6e73', 'right')
    e('Réception', 284, 86, 24, 700)
    e(recu ? '1 message' : 'Aucun nouveau message', 284, 112, 15, 400, '#8a8a8e')
    if (!recu) e('Aucun message sélectionné', 1096, 520, 24, 400, '#b0b0b6', 'center')
    c.save(); c.globalAlpha = recu
    b(272, 136, 396, 122, 12, '#0a7aff')
    e('Client', 292, 168, 19, 700, '#fff'); e('9:41', 650, 168, 15, 400, '#dceaff', 'right'); e('PC très lent', 292, 196, 17, 600, '#fff'); e('Mon PC portable est très lent et des…', 292, 224, 16, 400, '#dceaff')
    e('PC très lent', 722, 112, 34, 700)
    b(722, 146, 46, 46, 23, '#d9dae1'); e('C', 745, 177, 21, 600, '#55555a', 'center'); e('Client', 784, 165, 18, 600); e('À : ' + societe.mail, 784, 188, 15, 400, '#8a8a8e')
    b(722, 214, 750, 1, 0, '#e2e2e6')
    ;['Bonjour,', 'Mon PC portable est très lent et des publicités s’ouvrent toutes seules.', 'Pouvez-vous m’aider ?'].forEach((x, i) => e(x, 722, 256 + i * 34, 21))
    c.globalAlpha = tape ? 1 : 0
    b(722, 384, 750, 330, 16, '#f2f2f6')
    e('Orvanes', 748, 426, 18, 600); e(envoye > .5 ? 'Envoyé' : 'Réponse', 1446, 426, 16, 500, envoye > .5 ? '#1f8a3b' : '#8a8a8e', 'right')
    ;['Bonjour,', 'On peut regarder ça à distance.', 'Ouvrez « Assistance rapide » dans Windows, on vous donne le code.', 'Vous voyez tout ce qu’on fait. Sinon, on passe chez vous.', '', 'Orvanes'].slice(0, Math.ceil(tape * 6)).forEach((x, i) => e(x, 748, 472 + i * 36, 21))
    c.restore()
    texMac.needsUpdate = true
  }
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
    boite(149, 14, 104, 33, 16.5, '#000')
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
    groupe, capot, iphone: tel, angle, ombre,
    // Les écrans sont dessinés à la taille exacte où ils s'affichent : réduits ou agrandis, leur texte baverait.
    definition(k) {
      const caler = (c, t, ctx, l, h, taille) => {
        const net = Math.round(borne(taille / h * 1.05, 1, 4) * 20) / 20
        if (c.width === Math.round(l * net)) return
        c.width = Math.round(l * net); c.height = Math.round(h * net)
        ctx.setTransform(net, 0, 0, net, 0, 0)
        t.dispose()
        dernier = dernierMac = ''
      }
      caler(cv, tex, g, L, H, 14.5 * k)
      caler(cvMac, texMac, gMac, ML, MH, 22.2 * k)
    },
    ecran(temps) {
      const cycle = (temps % 8) / 8, lettres = Math.floor(borne(cycle / .5) * total), parti = cycle > .58, reponse = Math.round(doux(part(cycle, .66, .7)) * 12) / 12
      const recu = Math.round(doux(part(cycle, .6, .63)) * 8) / 8, tape = Math.floor(borne((cycle - .62) / .04) * 6) / 6
      dessinerMac(recu, cycle > .58 ? tape : 0, reponse)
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
