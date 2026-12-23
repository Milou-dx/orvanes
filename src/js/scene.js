import { WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, ShaderMaterial, Mesh, Vector2, Vector4, CanvasTexture, SRGBColorSpace, Texture, DoubleSide, RepeatWrapping, Group, Shape, ExtrudeGeometry, ShapeGeometry, MeshStandardMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, NoColorSpace, LinearFilter } from 'three'
import { N, AFFICHES, pose, mesures } from './poses.js'
import { RYTHME, SCENES, part, doux, mix, borne } from './temps.js'
import { wifi, web } from '../contenu.js'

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
  const contexte = canvas.getContext('webgl2', { alpha: true, antialias: devicePixelRatio < 1.5, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true })
  if (!contexte) throw new Error('pas de WebGL accéléré')
  // Sans carte graphique, la 3D passerait par le processeur et saccaderait : on garde alors la version sans 3D.
  const infos = contexte.getExtension('WEBGL_debug_renderer_info')
  if (infos && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(contexte.getParameter(infos.UNMASKED_RENDERER_WEBGL))) throw new Error('rendu logiciel')
  let faits = 0
  const images = await Promise.all(Array.from({ length: 13 }, (_, i) => charger(`/affiches/${i + 1}.webp`).then((im) => { progres(++faits / 13); return im })))

  const rendu = new WebGLRenderer({ canvas, context: contexte })
  rendu.setClearColor(0, 0)
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, 10, 6000)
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

  const tel = telephone()
  scene.add(tel.groupe, new HemisphereLight(0xffffff, 0xb8b8c0, 2.6))
  const soleil = new DirectionalLight(0xffffff, 2.2)
  soleil.position.set(-400, 600, 900)
  scene.add(soleil)

  /* Tout compiler et tout envoyer à la carte graphique avant d'ouvrir : pas d'accroc à la première apparition. */
  onde.visible = true
  tel.ecran(0)
  for (const t of [...textures, tAtlas, tel.tex]) rendu.initTexture(t)
  await rendu.compileAsync(scene, camera)
  onde.visible = false
  let echelle = 1, lent = 0, vide = false
  const regler = () => { const dpr = Math.min(devicePixelRatio || 1, m.vw < 800 ? 2 : 1.9) * echelle; rendu.setPixelRatio(dpr); rendu.setSize(m.vw, m.vh, false); commun.uDpr.value = dpr }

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
      if (!vide) lent = dt > .022 ? lent + 1 : Math.max(0, lent - .5)
      if (lent > 40) { lent = 0; if (echelle > .5) { echelle -= .2; vide = false; regler() } else if (dt > .05 && !window.__essai) return abandonner() }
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

      tel.groupe.visible = p > 43.3 && p < 47.9
      if (tel.groupe.visible) {
        const entre = doux(part(p, 43.4, 44.3)), sort = doux(part(p, 47.2, 47.8))
        const h = m.etroit ? Math.min(22.5 * m.rem, vh * .52) : m.moyen ? Math.min(38.75 * m.rem, vh * .56) : Math.min(38.5 * m.rem, vh * .8)
        const reunis = doux(part(p, 44.5, 45.1))
        tel.corps.forEach((t, k) => {
          t.visible = k === 1 || reunis < .98
          t.position.x = (k - 1) * mix(.86, 0, reunis) * 616
          t.rotation.y = mix([1.05, .12, 3.6][k], [0, 0, Math.PI * 2][k], reunis) + (k === 1 ? doux(part(p, 45.9, 46.7)) * Math.PI * 2 : 0) + Math.sin(temps * .7) * .08
          t.rotation.x = Math.sin(temps * .5 + k) * .03
        })
        tel.groupe.scale.setScalar(h / 616)
        tel.groupe.position.x = m.moyen ? 0 : 3.5 * m.rem * reunis + Math.max(0, 1200 - vw) * .25
        tel.groupe.position.y = mix(-vh * 1.1, 0, entre) + sort * vh * 1.1 - (m.etroit ? vh * .015 : 0)
        tel.ecran(temps)
      }
      // Rien à montrer (offres, pied de page) : on efface une fois, puis la carte graphique se repose.
      const rien = !fond.visible && !onde.visible && !tel.groupe.visible && !cartes.some((c) => c.visible)
      if (rien && vide) return
      vide = rien
      rendu.render(scene, camera)
    },
  }
}

/* Téléphone générique : 303 × 616 comme sur la référence, écran d'assistance à distance dessiné ici. */
function telephone() {
  const contour = (l, h, r) => { const s = new Shape(), x = -l / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + l - r, y); s.absarc(x + l - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + l, y + h - r); s.absarc(x + l - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s }
  const coque = new ExtrudeGeometry(contour(295, 608, 46), { depth: 24, bevelEnabled: true, bevelThickness: 4, bevelSize: 4, bevelSegments: 4, curveSegments: 20 })
  coque.translate(0, 0, -12)
  const vitre = new ShapeGeometry(contour(293, 606, 45), 20), dalle = new ShapeGeometry(contour(279, 592, 39), 20), bloc = new ExtrudeGeometry(contour(74, 154, 37), { depth: 5, bevelEnabled: true, bevelThickness: 2, bevelSize: 2, curveSegments: 20 }), lentille = new ShapeGeometry(contour(46, 46, 23), 20)
  const uv = dalle.attributes.uv, pos = dalle.attributes.position
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 279 + .5, pos.getY(i) / 592 + .5)
  const cv = document.createElement('canvas')
  cv.width = 558; cv.height = 1184
  const tex = new CanvasTexture(cv)
  tex.colorSpace = SRGBColorSpace
  tex.generateMipmaps = false
  tex.minFilter = LinearFilter
  const alu = new MeshStandardMaterial({ color: 0xd9d9dd, roughness: .55, metalness: .1 }), noir = new MeshBasicMaterial({ color: 0x050506 }), ecran = new MeshBasicMaterial({ map: tex, toneMapped: false }), verre = new MeshStandardMaterial({ color: 0x16161a, roughness: .2 })
  const groupe = new Group()
  const corps = [0, 1, 2].map(() => {
    const t = new Group(), pose = (geo, mat, x, y, z, ry = 0) => { const o = new Mesh(geo, mat); o.position.set(x, y, z); o.rotation.y = ry; t.add(o) }
    pose(coque, alu, 0, 0, 0)
    pose(vitre, noir, 0, 0, 16.3)
    pose(dalle, ecran, 0, 0, 16.8)
    pose(bloc, alu, 84, 206, -17, Math.PI)
    pose(lentille, verre, 84, 242, -24.6, Math.PI)
    pose(lentille, verre, 84, 170, -24.6, Math.PI)
    groupe.add(t)
    return t
  })
  const g = cv.getContext('2d')
  let dernier = -1
  const police = (t, w = 500) => { g.font = `${w} ${t}px "Inter Tight Variable", Arial, sans-serif` }
  const boite = (x, y, l, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, l, h, r); g.fill() }
  const mot = (t, x, y, c = '#1d1d1f', a = 'left') => { g.fillStyle = c; g.textAlign = a; g.fillText(t, x, y) }
  return {
    groupe, corps, tex,
    ecran(temps) {
      const pas = Math.floor(temps * 20)
      if (pas === dernier) return
      dernier = pas
      const cycle = (temps % 8) / 8
      boite(0, 0, 558, 1184, 0, '#f5f5f7')
      police(26, 600); mot('9:41', 56, 62); boite(209, 32, 140, 40, 20, '#000')
      police(46); mot('Assistance', 40, 176); police(26); mot('Partage d’écran en cours', 40, 218, '#6e6e73')
      boite(40, 260, 478, 330, 28, '#1d1d1f'); boite(62, 282, 434, 252, 10, '#e9e9ee'); boite(62, 282, 434, 34, 10, '#fff')
      ;['Démarrage', 'Antivirus', 'Disque'].forEach((t, i) => { const fait = cycle > .2 + i * .22; boite(84, 334 + i * 62, 390, 50, 12, '#fff'); police(22); mot(t, 104, 366 + i * 62); mot(fait ? 'Réparé' : 'Analyse', 454, 366 + i * 62, fait ? '#1d1d1f' : '#98989d', 'right') })
      const x = 300 + Math.sin(temps) * 90, y = 420 + Math.cos(temps * 1.3) * 60
      g.fillStyle = '#1d1d1f'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 34); g.lineTo(x + 10, y + 25); g.lineTo(x + 24, y + 25); g.closePath(); g.fill(); g.stroke()
      boite(40, 622, 478, 14, 7, '#e5e5ea'); boite(40, 622, Math.max(14, 478 * borne(cycle * 1.25)), 14, 7, '#1d1d1f')
      boite(150, 680, 368, 72, 36, '#1d1d1f'); police(26); mot('Il ne démarrait plus ce matin', 334, 725, '#fff', 'center')
      boite(40, 772, 330, 72, 36, '#fff'); mot('Je regarde avec vous', 205, 817, '#1d1d1f', 'center')
      if (cycle > .8) { boite(40, 864, 300, 72, 36, '#fff'); mot('C’est reparti !', 190, 909, '#1d1d1f', 'center') }
      boite(40, 1030, 478, 84, 42, '#d22a26'); police(28, 600); mot('Couper le partage', 279, 1082, '#fff', 'center')
      tex.needsUpdate = true
    },
  }
}
