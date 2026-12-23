// Studio des affiches, exécuté dans le navigateur par affiches.mjs. Unité : à peu près le centimètre.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const ENCRE = '#1d1d1f', ROUGE = '#d22a26'
const rendu = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
rendu.shadowMap.enabled = true
rendu.shadowMap.type = T.PCFSoftShadowMap
rendu.toneMapping = T.NeutralToneMapping
const reflets = new T.PMREMGenerator(rendu).fromScene(new RoomEnvironment(), .03).texture

/* ---- Outils ---- */
const mat = (color, roughness = .5, metalness = 0, o = {}) => new T.MeshPhysicalMaterial({ color, roughness, metalness, ...o })
const lueur = (c, f = 3) => new T.MeshStandardMaterial({ color: '#000', emissive: c, emissiveIntensity: f })
const poser = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o }
const boite = (g, l, h, p, r, m, x, y, z) => poser(g, new RoundedBoxGeometry(l, h, p, 5, Math.min(r, l / 2.01, h / 2.01, p / 2.01)), m, x, y, z)
const rond = (g, r, h, m, x, y, z, face) => { const o = poser(g, new T.CylinderGeometry(r, r, h, 64), m, x, y, z); if (face) o.rotation.x = Math.PI / 2; return o }
const tube = (g, pts, r, m) => poser(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 160, r, 20), m)
const groupe = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Group(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o }
const fois = (n, f) => { for (let i = 0; i < n; i++) f(i) }
// Halo doux autour d'un voyant.
const halo = (g, c, t, x, y, z, o = .8) => {
  const k = document.createElement('canvas'); k.width = k.height = 128
  const d = k.getContext('2d'), r = d.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, c); r.addColorStop(.25, c + '66'); r.addColorStop(1, c + '00'); d.fillStyle = r; d.fillRect(0, 0, 128, 128)
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(k), blending: T.AdditiveBlending, depthWrite: false, opacity: o })); s.scale.setScalar(t); s.position.set(x, y, z); g.add(s)
}
const voyant = (g, c, r, x, y, z) => { rond(g, r, .05, lueur(c, 1.6), x, y, z, true).castShadow = false; halo(g, c, r * 6, x, y, z + .08) }
// Écran : une image dessinée en 2D, éclairée par elle-même.
const ecran = (g, l, h, x, y, z, dessin, k = 90) => {
  const c = document.createElement('canvas'); c.width = l * k; c.height = h * k
  const d = c.getContext('2d'); d.scale(k, k); d.textBaseline = 'middle'; dessin(d, l, h)
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16
  const o = poser(g, new T.PlaneGeometry(l, h), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }), x, y, z); o.castShadow = false; return o
}
const ecrire = (d, t, x, y, s, c = ENCRE, w = 600, a = 'left') => { d.fillStyle = c; d.font = `${w} ${s}px I`; d.textAlign = a; d.fillText(t, x, y) }
const cadre = (d, x, y, l, h, r, c) => { d.fillStyle = c; d.beginPath(); d.roundRect(x, y, l, h, r); d.fill() }
const forme = (pts) => { const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s }
const relief = (g, s, p, m, x, y, z, b = .08) => poser(g, new T.ExtrudeGeometry(s, { depth: p, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 40 }), m, x, y, z)

const noir = () => mat('#17171a', .42, .3), mine = () => mat('#2b2b30', .38, .65), alu = () => mat('#d5d8dd', .28, .95), or = () => mat('#e2ab45', .28, 1), blanc = () => mat('#f3f1ec', .45)

/* ---- Pièces communes ---- */
function ventilateur(g, t, c = ROUGE, pales = mat('#3a3a41', .3, .2)) {
  const s = new T.Shape(), a = t / 2, r = t * .09
  s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a); s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a)
  s.holes.push(new T.Path().absarc(0, 0, t * .455, 0, Math.PI * 2))
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.holes.push(new T.Path().absarc(x * t * .43, y * t * .43, t * .022, 0, Math.PI * 2))
  relief(g, s, t * .2, noir(), 0, 0, -t * .1, t * .008)
  if (c) { const o = poser(g, new T.TorusGeometry(t * .448, t * .011, 16, 120), lueur(c, 2.6), 0, 0, t * .1); o.castShadow = false }
  fois(9, (i) => {
    const p = groupe(g, 0, 0, 0, 0, 0, (i / 9) * Math.PI * 2)
    const f = new T.Shape(); f.moveTo(-t * .02, t * .1); f.bezierCurveTo(-t * .02, t * .25, t * .02, t * .36, t * .1, t * .425); f.bezierCurveTo(t * .17, t * .41, t * .22, t * .37, t * .25, t * .33); f.bezierCurveTo(t * .16, t * .26, t * .1, t * .18, t * .09, t * .08)
    const o = relief(p, f, t * .012, pales, 0, 0, 0, t * .004); o.rotation.y = -.5; o.position.z = t * .02
  })
  rond(g, t * .125, t * .15, noir(), 0, 0, t * .02, true); rond(g, t * .095, t * .01, alu(), 0, 0, t * .1, true); rond(g, t * .035, t * .012, mat(ROUGE, .4), 0, 0, t * .105, true)
}
function barrette(g, c) {
  boite(g, 13.3, 3, .16, .04, mat('#101a16', .5))
  const s = forme([[-6.6, -.95], [6.6, -.95], [6.6, 1.5], [5.4, 2.05], [2.4, 2.05], [1.8, 1.7], [-1.8, 1.7], [-2.4, 2.05], [-5.4, 2.05], [-6.6, 1.5]])
  relief(g, s, .22, c, 0, 0, .06, .05); relief(g, s, .22, c, 0, 0, -.28, .05)
  fois(5, (i) => { const o = boite(g, .22, 1.7, .08, .03, mat('#0b0b0d', .6), -5.2 + i * .52, .35, .34); o.rotation.z = -.35 })
  boite(g, 3.4, .95, .06, .1, mat('#f2efe9', .5), 2.9, .45, .34)
  fois(56, (i) => { if (i !== 30 && i !== 31) boite(g, .15, .42, .2, .01, or(), -6.32 + i * .23, -1.27, 0) })
}
function fiche(g, c, m) { // RJ45, câble vers +z
  boite(g, 1.05, .8, 1.5, .06, mat('#e8edf2', .12, 0, { transmission: .55, thickness: 1, transparent: true, opacity: .85 }), 0, 0, 0)
  fois(8, (i) => boite(g, .06, .05, .7, .01, or(), -.35 + i * .1, .39, -.35))
  boite(g, 1.12, .86, 1.3, .2, m, 0, 0, 1.2)
}
function tour(g) {
  const v = mat('#c9d6de', .04, 0, { transparent: true, opacity: .1 })
  boite(g, 21, .8, 40, .3, noir(), 0, 22, 0); boite(g, 21, .8, 40, .3, noir(), 0, -22, 0); boite(g, .6, 44, 40, .2, noir(), -10.2, 0, 0); boite(g, 21, 44, .6, .2, noir(), 0, 0, -19.7)
  for (const z of [-19.6, 19.6]) boite(g, .8, 44, .8, .2, noir(), 10.1, 0, z)
  for (const [x, z] of [[-8, -16], [8, -16], [-8, 16], [8, 16]]) boite(g, 3, 1.4, 5, .4, mat('#0b0b0d', .8), x, -23, z)
  // Carte mère au fond, face à la vitre (+x)
  const c = groupe(g, -9.4, 2, -3, 0, Math.PI / 2, 0)
  boite(c, 26, 32, .3, .2, mat('#14181d', .55)); fois(9, (i) => boite(c, 24 - i, .06, .05, .01, mat('#3c4a55', .5, .5), 0, -14 + i * .5, .2))
  boite(c, 6, 15, 2.6, .5, mine(), -9.6, 6, 1.4); boite(c, 11, 4, 2.4, .5, mine(), -2, 13.6, 1.3); boite(c, 9, 8, 1, .5, mine(), 6, -11, .7)
  fois(4, (i) => { const b = groupe(c, 7 + i * 1.5, 6.5, 2.3, 0, Math.PI / 2, 0); boite(b, 3.6, 13.6, .55, .15, mat(i % 2 ? '#e9e6df' : ROUGE, .35, .2), 0, 0, 0); boite(b, .3, 13.6, .6, .1, lueur('#ff5a45', 2), 1.8, 0, 0) })
  const w = groupe(c, -.5, 6, 3.4); rond(w, 4, 4.6, noir(), 0, 0, 0, true); rond(w, 3.5, .2, mat('#050506', .15), 0, 0, 2.4, true); const an = poser(w, new T.TorusGeometry(3.6, .16, 16, 90), lueur('#ff4a36', 3), 0, 0, 2.4); an.castShadow = false
  tube(c, [[2.5, 8, 4], [8, 13, 8], [3, 19, 9], [-4, 20, 6]], .75, mat('#0f0f11', .7)); tube(c, [[2.5, 5, 4], [10, 11, 10], [5, 19, 11], [-1, 20, 7]], .75, mat('#0f0f11', .7))
  // Carte graphique
  const u = groupe(g, -1.5, -5.5, -3); boite(u, 13, 5.2, 29, .9, mat('#26262b', .32, .6), 0, 0, 0); boite(u, 13.1, .5, 29.1, .2, mat(ROUGE, .35, .3), 0, 1.6, 0)
  for (const z of [-9.4, 0, 9.4]) { const f = groupe(u, 6.65, -.5, z, 0, Math.PI / 2, 0); rond(f, 2.2, .3, mat('#08080a', .6), 0, 0, 0, true); fois(9, (i) => { const p = groupe(f, 0, 0, .2, 0, 0, (i / 9) * Math.PI * 2); boite(p, .5, 1.6, .08, .04, mat('#5a5a63', .3, .3), 0, 1.15, 0).rotation.y = .5 }); rond(f, .6, .3, alu(), 0, 0, .2, true) }
  boite(g, 19.5, 9, 38, .4, mat('#1f1f23', .5, .3), 0, -17, 0)
  // Façade : trois ventilateurs éclairés
  for (const y of [-14, 0, 14]) { const f = groupe(g, 0, y, 20.2); ventilateur(f, 13.2, '#ff4a36') }
  for (const x of [-9.4, 9.4]) boite(g, 2, 44.6, 2.6, .5, noir(), x, 0, 20.6)
  poser(g, new T.BoxGeometry(.15, 42.6, 38.4), v, 10.5, 0, 0).castShadow = false
  const lampe = new T.PointLight('#ff8c70', 900, 60); lampe.position.set(5, 8, 6); g.add(lampe)
  const jour = new T.PointLight('#ffffff', 2600, 90); jour.position.set(9, 18, 10); g.add(jour)
}
const fenetre = (g, l, h, dessin, c = '#ffffff', x = 0, y = 0, z = 0) => { const f = groupe(g, x, y, z); boite(f, l, h, .5, .24, mat(c, .4)); ecran(f, l - .2, h - .2, 0, 0, .262, (d) => { d.beginPath(); d.roundRect(0, 0, l - .2, h - .2, .45); d.clip(); dessin(d, l - .2, h - .2) }); return f }
const boutons = (d, y = .62) => ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { d.fillStyle = c; d.beginPath(); d.arc(.7 + i * .56, y, .17, 0, 7); d.fill() })

/* ---- Les 12 sujets : fond, petit titre, grand titre, prise de vue, objet ---- */
const SUJETS = [
  { petit: 'Dépannage', titre: ['Ça', 'redémarre'], fond: ['#f3f0ea', '#dcd7cd'], vue: [-13, 15, 46], vise: [1.2, 13.6, 0], recul: 2.08, f(g) {
    const m = mat('#c4c7cd', .32, .9)
    boite(g, 31, 1.1, 21.5, .5, m, 0, .55, 0); boite(g, 27, .12, 10.4, .05, mat('#1a1a1d', .6), 0, 1.1, -3.6); boite(g, 9.6, .06, 6.2, .02, mat('#b4b7bd', .25, .8), 0, 1.11, 6)
    fois(5, (r) => fois(14, (k) => { if (r < 4 || k < 3 || k > 10) boite(g, 1.62, .34, 1.6, .16, mat(r === 0 && k === 13 ? ROUGE : '#2c2c31', .55), -12.4 + k * 1.908, 1.24, -7.5 + r * 1.95) })); boite(g, 13, .34, 1.6, .16, mat('#2c2c31', .55), -.2, 1.24, .3)
    const e = groupe(g, 0, 1.2, -10.4, -.2); boite(e, 31, 20.4, .7, .5, m, 0, 10.2, 0); boite(e, 30.2, 19.6, .2, .3, mat('#070708', .2), 0, 10.2, .32)
    ecran(e, 29, 18.2, 0, 10.3, .44, (d, l, h) => { const k = d.createLinearGradient(0, 0, l, h); k.addColorStop(0, '#1b63b8'); k.addColorStop(1, '#0d3f86'); d.fillStyle = k; d.fillRect(0, 0, l, h); ecrire(d, ':(', 2.2, 4, 4.6, '#fff', 400); ecrire(d, 'Votre PC a rencontré un problème.', 2.2, 8, 1.35, '#fff', 500); ecrire(d, 'On s’en occupe, il redémarre.', 2.2, 9.9, 1.35, '#ffffffcc', 400); cadre(d, 2.2, 12.6, 24, .5, .25, '#ffffff33'); cadre(d, 2.2, 12.6, 17.4, .5, .25, '#fff'); ecrire(d, '72 %', 2.2, 14.8, 1.35, '#fff', 600) })
  } },
  { petit: 'Nettoyage', blanc: 1, fond: ['#e23a33', '#8d0f13'], vue: [-14, 9, 46], vise: [0, 0, 0], recul: 1.6, sol: -12.2, f(g) { const v = groupe(g, 0, 0, 0, 0, .12, 0); ventilateur(v, 24, '#ff8a70', mat('#4a4a52', .25, .25)); tube(g, [[-10, -11, -1], [-16, -11.8, 2], [-22, -11.8, -4], [-32, -11.8, 4]], .32, noir()) } },
  { petit: 'Amélioration', titre: ['Plus de', 'mémoire'], fond: ['#dcc8a2', '#bfa577'], vue: [-9, 21, 26], vise: [.6, 1.6, -1.6], recul: 1.42, sol: -1.6, f(g) {
    [[ROUGE, -5.2], ['#1b1b1f', -.6], ['#ece8e0', 4]].forEach(([c, z], i) => barrette(groupe(g, -.6 + i * .9, .2, z, -.32, .3, 0), mat(c, .32, .45)))
    const s = groupe(g, 1, -1.45, 8.2, 0, .3, 0); boite(s, 8, .16, 2.2, .04, mat('#12261c', .5)); boite(s, 2, .2, 1.7, .05, mat('#0c0c0e', .35), -2.2, .16, 0); boite(s, 2, .2, 1.7, .05, mat('#0c0c0e', .35), .2, .16, 0); boite(s, 1.2, .18, 1.2, .05, alu(), 2.3, .16, 0); fois(14, (i) => boite(s, .5, .18, .1, .01, or(), 3.8, .01, -.9 + i * .138))
  } },
  { petit: 'Réseau', fond: ['#fbfbfc', '#d9dade'], vue: [-15, 14, 30], vise: [0, 1.4, 3], recul: 1.3, f(g) {
    boite(g, 26, 5.4, 15, .4, mat('#2a2b30', .38, .6), 0, 2.7, -7.5); boite(g, 25.4, 4.8, .2, .1, mat('#121215', .5), 0, 2.7, .05)
    const cs = [ROUGE, '#1c74c4', null, '#f1c232', '#17171a', null, ROUGE, '#1c74c4']
    fois(2, (r) => fois(8, (k) => { const x = -10.4 + k * 2.1, y = 3.8 - r * 2.1; boite(g, 1.72, 1.6, .3, .08, alu(), x, y, .15); boite(g, 1.3, 1.1, .3, .03, mat('#020203', .9), x, y, .2); voyant(g, (k + r) % 3 ? '#3dff7a' : '#ffb13d', .1, x - .5, y + .98 - (r ? 0 : 0), .22) }))
    cs.forEach((c, k) => { if (!c) return; const x = -10.4 + k * 2.1, m = mat(c, .45), y = k % 2 ? 1.7 : 3.8; fiche(groupe(g, x, y, .9), c, m); tube(g, [[x, y, 2.6], [x, y - .3, 5], [x + (k - 3) * .35, .5, 8.5], [x + (k - 3.5) * 1.1, .42, 15], [x + (k - 3.5) * 2.6 - 3, .42, 30]], .36, m) })
    fois(3, (k) => voyant(g, '#3dff7a', .13, 8.4 + k * .9, 4.2, .2)); ecran(g, 4, 1.2, 9.6, 2, .17, (d) => ecrire(d, 'orvanes', .1, .6, .9, '#f5f5f7', 650))
  } },
  { petit: 'Wi-Fi', titreBas: 'Signal', blanc: 1, fond: ['#1a0c0c', '#060405'], vue: [0, 11, 50], vise: [0, 12.4, 0], recul: 1.62, sombre: 1, f(g) {
    boite(g, 24, 3.6, 15, 1.2, mat('#1b1b1f', .3, .4), 0, 2, 0); boite(g, 21, .2, 12, .1, mat('#0c0c0e', .2, .2), 0, 3.8, 0); fois(5, (i) => voyant(g, i === 3 ? '#ffb13d' : '#ff5a3c', .16, -4 + i * 2, 2, 7.5))
    for (const [x, r] of [[-10.6, .16], [-4, .05], [4, -.05], [10.6, -.16]]) { const a = groupe(g, x, 3.4, -6.4, 0, 0, r); rond(a, .8, 1.6, noir(), 0, .4, 0); boite(a, 1.5, 14, .8, .4, mat('#202024', .35, .3), 0, 7.6, 0) }
    fois(5, (i) => { const o = poser(g, new T.TorusGeometry(5 + i * 3.7, .3 - i * .025, 20, 120, Math.PI * .56), lueur('#ff4022', 1.7 - i * .26), 0, 12.5, -3); o.rotation.z = Math.PI * .22; o.castShadow = false })
    rond(g, .9, .5, lueur('#ff6a45', 1.5), 0, 12.5, -3, true); halo(g, '#ff3a1d', 44, 0, 16, -5, .55); const l = new T.PointLight('#ff3a1d', 1500, 80); l.position.set(0, 15, 4); g.add(l)
  } },
  { petit: 'Sauvegarde', blanc: 1, fond: ['#1f6ba8', '#8cc2e4'], vue: [-19, 14, 46], vise: [1, 9.4, 0], recul: 1.6, f(g) {
    boite(g, 21, 18.6, 21, 1, mat('#f1efea', .4), 0, 9.6, -2); boite(g, 19, 14, .4, .3, mat('#19191c', .5), 0, 8.6, 8.4)
    fois(4, (i) => { const x = -6.9 + i * 4.6, z = i === 2 ? 17 : 8.7; if (i === 2) { boite(g, 3.7, 12, 9, .1, alu(), x, 8.6, 12.4); ecran(groupe(g, x - 1.88, 8.6, 13.4, 0, -Math.PI / 2, 0), 6, 9, 0, 0, 0, (d, l, h) => { cadre(d, 0, 0, l, h, .3, '#f7f6f2'); ecrire(d, '4 To', .5, 1.4, 1.5, ENCRE, 700); ecrire(d, 'Copie', .5, 3, .9, '#6d6d72', 500); cadre(d, .5, 6.8, 5, 1.4, .1, ROUGE) }) }
      boite(g, 4.2, 13, .9, .25, mat('#2b2b30', .35, .5), x, 8.6, z); fois(9, (k) => boite(g, 2.8, .22, .1, .05, mat('#0a0a0b', .7), x, 5 + k * .62, z + .46)); boite(g, 2.6, .7, .3, .12, alu(), x, 12.4, z + .5); voyant(g, i === 2 ? '#ffb13d' : '#3dff7a', .2, x + 1.2, 14.2, z + .46) })
    voyant(g, '#54b7ff', .28, 8, 17.2, 8.5); ecran(g, 7, 1.8, -5.6, 17.2, 8.53, (d) => ecrire(d, 'orvanes', .1, .9, 1.35, ENCRE, 650)); for (const x of [-8, 8]) boite(g, 3, .8, 3, .3, noir(), x, .2, 6)
  } },
  { petit: 'Récupération', titreBas: ['Vos', 'fichiers'], fond: ['#dfe3e6', '#b4bbc1'], vue: [-13, 9, 46], vise: [0, -2.6, 0], recul: 1.6, sol: -200, f(g) {
    const d1 = new T.Shape(); d1.moveTo(-10, -7); d1.lineTo(10, -7); d1.quadraticCurveTo(11, -7, 11, -6); d1.lineTo(11, 6); d1.quadraticCurveTo(11, 7, 10, 7); d1.lineTo(-1, 7); d1.lineTo(-3, 9); d1.lineTo(-10, 9); d1.quadraticCurveTo(-11, 9, -11, 8); d1.lineTo(-11, -6); d1.quadraticCurveTo(-11, -7, -10, -7)
    relief(g, d1, .5, mat('#a81a18', .45), 0, 0, -3, .2)
    const page = (x, y, z, r, f) => { const p = groupe(g, x, y, z, 0, 0, r); boite(p, 11, 14, .16, .07, mat('#fff', .7)); ecran(p, 10.8, 13.8, 0, 0, .09, f) }
    page(-4, 5.2, -1.9, .16, (d) => { cadre(d, .8, .8, 4.2, 1.7, .35, ROUGE); ecrire(d, 'PDF', 1.3, 1.7, 1.25, '#fff', 700); fois(7, (i) => cadre(d, .8, 3.4 + i * .9, i % 3 === 2 ? 5.6 : 9, .34, .17, '#c9ccd0')) })
    page(4.2, 6, -1.4, -.12, (d, l) => { const k = d.createLinearGradient(0, 0, 0, 8); k.addColorStop(0, '#2f86c9'); k.addColorStop(1, '#f6c9a0'); d.fillStyle = k; d.fillRect(.6, .6, l - 1.2, 7.6); d.fillStyle = '#fff3d6'; d.beginPath(); d.arc(7.6, 2.8, 1.1, 0, 7); d.fill(); d.fillStyle = '#1d4e3a'; d.beginPath(); d.moveTo(.6, 8.2); d.lineTo(3.8, 4); d.lineTo(6, 6.6); d.lineTo(7.4, 5.2); d.lineTo(l - .6, 8.2); d.fill() })
    page(0, 3.6, -.8, .02, (d) => { cadre(d, .8, .8, 4.2, 1.7, .35, '#1f8a4c'); ecrire(d, 'XLS', 1.3, 1.7, 1.25, '#fff', 700); fois(6, (r) => fois(4, (c) => cadre(d, .8 + c * 2.35, 3.2 + r * 1.1, 2.15, .9, .1, r ? '#eceef0' : '#cfe8d8'))) })
    const d2 = new T.Shape(); d2.moveTo(-10.4, -7); d2.lineTo(10.4, -7); d2.quadraticCurveTo(11.3, -7, 11.5, -6); d2.lineTo(12.6, 4); d2.quadraticCurveTo(12.6, 5, 11.6, 5); d2.lineTo(-11.6, 5); d2.quadraticCurveTo(-12.6, 5, -12.6, 4); d2.lineTo(-11.5, -6); d2.quadraticCurveTo(-11.3, -7, -10.4, -7)
    relief(g, d2, .5, mat('#c41f1b', .5), 0, -.1, .4, .22).rotation.x = .1
  } },
  { petit: 'Entreprises', titreBas: 'Serveurs', blanc: 1, fond: ['#3a0a0b', '#120304'], vue: [-20, 6, 58], vise: [0, 2, 0], recul: 1.4, sol: -40, sombre: 1, f(g) {
    for (const x of [-15.4, 15.4]) boite(g, 1.6, 60, 24, .3, mat('#26262b', .4, .6), x, 0, -12)
    fois(9, (r) => { const u = groupe(g, 0, 22 - r * 5.4, r % 4 === 2 ? 1.6 : 0); boite(u, 29, 4.9, 22, .25, mat(r % 3 === 1 ? '#3a3a41' : '#202024', .36, .65), 0, 0, -11)
      if (r % 3 === 1) { fois(6, (i) => { const x = -10.6 + i * 3.7; boite(u, 3.4, 3.8, .4, .12, mat('#111114', .4, .4), x, 0, .1); fois(5, (k) => boite(u, 2.2, .18, .1, .04, mat('#4d4d55', .4, .6), x - .2, 1 - k * .5, .32)); voyant(u, '#3dff7a', .13, x + 1.25, -1.35, .34) }) }
      else if (r % 3 === 0) { fois(10, (i) => fois(5, (k) => { rond(u, .27, .2, mat('#040405', .9), -11.6 + i * .95 + (k % 2) * .45, 1.4 - k * .7, .02, true) })); fois(4, (i) => { boite(u, 3, 1.5, .3, .1, mat('#0d0d10', .5), 1.8 + (i % 2) * 3.4, i < 2 ? .95 : -.95, .1); voyant(u, '#54b7ff', .12, 3 + (i % 2) * 3.4, i < 2 ? .95 : -.95, .28) }) }
      else fois(12, (i) => { boite(u, 1.4, 1.3, .25, .06, alu(), -11.4 + i * 1.62, -.3, .08); boite(u, 1.05, .9, .25, .03, mat('#020203', .9), -11.4 + i * 1.62, -.3, .12); voyant(u, i % 4 ? '#3dff7a' : '#ffb13d', .1, -11.4 + i * 1.62, .9, .12) })
      voyant(u, r === 4 ? '#ffb13d' : '#ff4a36', .22, 12.6, 1.2, .1); boite(u, .5, 3, 1, .2, alu(), -13.7, 0, .4); boite(u, .5, 3, 1, .2, alu(), 13.8, -.4, .4) })
    const l = new T.PointLight('#ff3a2a', 5000, 120); l.position.set(24, 6, 22); g.add(l)
  } },
  { petit: 'Montage PC', fond: ['#efece6', '#d3cdc2'], bloc: 1, vue: [74, 26, 92], vise: [0, -1, 0], recul: 1.06, sol: -23.7, f: tour },
  { petit: 'Comptes et droits', fond: ['#e9b949', '#cf8f22'], vue: [-15, 7, 46], vise: [0, -.4, 0], recul: 1.42, sol: -200, f(g) {
    const a = (d, x, y, c, t) => { d.fillStyle = c; d.beginPath(); d.arc(x, y, 1, 0, 7); d.fill(); ecrire(d, t, x, y + .06, .85, '#fff', 650, 'center') }
    fenetre(g, 19, 17, (d, l, h) => { cadre(d, 0, 0, l, h, 0, '#fff'); ecrire(d, 'Équipe', 1.2, 1.7, 1.35, ENCRE, 650); [['#d22a26', 'LM', 'Compta', 1], ['#1c74c4', 'JB', 'Accueil', 1], ['#1f8a4c', 'SR', 'Direction', 0], ['#7a4bc2', 'AK', 'Stagiaire', 0]].forEach(([c, t, r, o], i) => { const y = 4.7 + i * 3.1; cadre(d, .7, y - 1.35, l - 1.4, 2.7, .6, '#f4f4f6'); a(d, 2.3, y, c, t); ecrire(d, r, 4, y, 1.05, ENCRE, 550); cadre(d, l - 4.5, y - .75, 3, 1.5, .75, o ? '#28b35b' : '#c9c9ce'); d.fillStyle = '#fff'; d.beginPath(); d.arc(o ? l - 2.25 : l - 3.75, y, .56, 0, 7); d.fill() }) }, '#fff', 0, 4.6, 0)
    fenetre(g, 15, 8.4, (d, l, h) => { cadre(d, 0, 0, l, h, 0, ENCRE); ecrire(d, 'Connexion', 1.1, 1.5, 1.15, '#fff', 650); cadre(d, 1.1, 2.9, l - 2.2, 2, .5, '#38383d'); fois(8, (i) => { d.fillStyle = '#fff'; d.beginPath(); d.arc(2.1 + i * .85, 3.9, .24, 0, 7); d.fill() }); cadre(d, 1.1, 5.5, l - 2.2, 1.8, .5, ROUGE); ecrire(d, 'Code reçu : validé', l / 2, 6.45, .9, '#fff', 600, 'center') }, ENCRE, 3.6, -8, 4.6)
    const k = groupe(g, -8, -9.4, 6, .1, .35, .7), m = mat('#f4d27a', .22, 1); const an = poser(k, new T.TorusGeometry(2.3, .62, 24, 80), m); an.position.y = 3.2; rond(k, .55, 8.4, m, 0, -3, 0); boite(k, 2, .8, .7, .15, m, 1, -6.6, 0); boite(k, 1.5, .8, .7, .15, m, .8, -5, 0)
  } },
  { petit: 'Sécurité', blanc: 1, fond: ['#3d4046', '#141518'], vue: [-15, 7, 46], vise: [0, 5.4, 0], recul: 1.65, sol: -9.1, sombre: 1, f(g) {
    const c = groupe(g, 0, 0, 0, 0, .1, 0); boite(c, 19, 17, 7, 2, mat('#d22a26', .28, .35, { clearcoat: 1, clearcoatRoughness: .12 }), 0, 0, 0)
    tube(c, [[-6, 6, 0], [-6, 13, 0], [-5, 16.6, 0], [-2.4, 18.8, 0], [0, 19.4, 0], [2.4, 18.8, 0], [5, 16.6, 0], [6, 13, 0], [6, 6, 0]], 1.35, mat('#e3e6ea', .14, 1)); for (const x of [-6, 6]) rond(c, 1.9, .7, mine(), x, 8.6, 0)
    boite(c, 14.4, 5, .5, 1, mat('#121214', .3, .3), 0, 1.7, 3.5); fois(5, (i) => { if (i < 4) voyant(c, '#ffffff', .5, -4.9 + i * 2.45, 1.7, 3.8); else voyant(c, '#3dff7a', .5, 4.9, 1.7, 3.8) }); ecran(c, 11, 2, 0, -4.2, 3.53, (d, l) => ecrire(d, 'Accès protégé', l / 2, 1, 1.35, '#fff', 600, 'center'))
  } },
  { petit: 'Sites et outils', fond: ['#cfe0ee', '#93b6d3'], vue: [-15, 7, 46], vise: [0, -.6, 0], recul: 1.48, sol: -200, f(g) {
    fenetre(g, 23, 16.5, (d, l, h) => { cadre(d, 0, 0, l, h, 0, '#fff'); cadre(d, 0, 0, l, 1.25, 0, '#ececef'); boutons(d); cadre(d, 5, .28, 12, .7, .35, '#fff'); ecrire(d, 'votre-commerce.fr', 11, .64, .46, '#6d6d72', 500, 'center'); ecrire(d, 'Le pain,', 1.4, 4.2, 2, ENCRE, 650); ecrire(d, 'chaque matin', 1.4, 6.3, 2, ENCRE, 650); cadre(d, 1.4, 8.4, 5, 1.4, .7, ROUGE); ecrire(d, 'Commander', 3.9, 9.12, .68, '#fff', 600, 'center'); cadre(d, 14.4, 2.4, 7.2, 7.6, .6, '#f2c57c'); d.fillStyle = '#b8742c'; d.beginPath(); d.ellipse(18, 6.4, 2.9, 1.9, -.3, 0, 7); d.fill(); d.strokeStyle = '#f6dcae'; d.lineWidth = .32; fois(3, (i) => { d.beginPath(); d.moveTo(16.5 + i * 1.3, 7.2 - i * .3); d.lineTo(17.2 + i * 1.3, 5.3 - i * .3); d.stroke() }); fois(3, (i) => cadre(d, 1.4 + i * 6.8, 11.4, 6.4, 3.8, .5, '#f2f2f4')) }, '#fff', 0, 5, 0)
    fenetre(g, 17, 13, (d, l, h) => { cadre(d, 0, 0, l, h, 0, '#17181c'); boutons(d, .8); const C = ['#ff7a66', '#7cc4ff', '#f5f5f7', '#ffd479', '#7ee2a0']; [[[0, 2.4, 0], [2.8, 4, 2]], [[1, 2, 1], [3.4, 5, 3]], [[1, 3, 1], [4.4, 3, 4], [7.8, 2.2, 2]], [[2, 5, 2], [7.4, 2.6, 0]], [[2, 2.2, 0], [4.6, 5.6, 3]], [[1, 1.4, 2]], [[1, 3.4, 1], [4.8, 4, 4]], [[0, 1, 2]]].forEach((r, i) => { ecrire(d, String(i + 1), .9, 2.6 + i * 1.22, .62, '#5c5e66', 500); r.forEach(([x, w, c]) => cadre(d, 2 + x, 2.38 + i * 1.22, w, .46, .23, C[c])) }) }, '#17181c', 4.4, -7.4, 5)
    const s = forme([[0, 0], [0, -6.4], [1.6, -5], [2.7, -7.5], [3.9, -7], [2.8, -4.5], [5, -4.4]]); relief(g, s, .7, mat('#fff', .3, 0, { clearcoat: 1 }), -10, -5, 6.4, .24); 
  } },
]

const dessinerImage = (svg) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/svg+xml,' + encodeURIComponent(svg) })
await document.fonts.load('600 20px I')

window.photographier = async (n, l, h) => {
  const s = SUJETS[n - 1], scene = new T.Scene(), g = groupe(scene)
  s.f(g)
  scene.environment = reflets
  scene.environmentIntensity = s.sombre ? .5 : .85
  const cam = new T.PerspectiveCamera(30, l / h, 1, 500); const vise = new T.Vector3(...s.vise); cam.position.set(...s.vue).sub(vise).multiplyScalar(s.recul ?? 1).add(vise); cam.lookAt(vise)
  // Trois lumières de studio : principale avec ombre, contour, remplissage.
  const cle = new T.DirectionalLight('#fff6ea', s.sombre ? 1.9 : 3); cle.position.set(-26, 48, 34); cle.castShadow = true; cle.shadow.mapSize.set(4096, 4096); cle.shadow.radius = 7; cle.shadow.bias = -.0004; cle.shadow.normalBias = .04
  Object.assign(cle.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 160 })
  const contour = new T.DirectionalLight('#cfe2ff', 1.5); contour.position.set(30, 20, -26)
  scene.add(cle, contour)
  const sol = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ opacity: s.sombre ? .5 : .28 })); sol.rotation.x = -Math.PI / 2; sol.position.y = s.sol ?? 0; sol.receiveShadow = true; scene.add(sol)
  // Deux fois trop grand, puis réduit : contours lisses.
  rendu.setSize(l * 2, h * 2, false); rendu.setClearColor(0, 0); rendu.render(scene, cam)

  const c = document.createElement('canvas'); c.width = l; c.height = h
  const d = c.getContext('2d'); d.imageSmoothingQuality = 'high'
  const k = d.createRadialGradient(l * .42, h * .4, 0, l * .5, h * .5, h * .78); k.addColorStop(0, s.fond[0]); k.addColorStop(1, s.fond[1]); d.fillStyle = k; d.fillRect(0, 0, l, h)
  if (s.bloc) { d.fillStyle = ROUGE; d.fillRect(0, h * .36, l * .56, h * .64) }
  d.drawImage(rendu.domElement, 0, 0, l, h)
  if (s.titreBas && s.blanc) { const v = d.createLinearGradient(0, h * .62, 0, h); v.addColorStop(0, s.fond[1] + '00'); v.addColorStop(1, s.fond[1] + 'f2'); d.fillStyle = v; d.fillRect(0, 0, l, h) }
  d.textBaseline = 'alphabetic'
  const encre = s.blanc ? '#ffffff' : ENCRE
  ecrire(d, s.petit, 52, 80, 30, encre, 600); ecrire(d, 'Orvanes', l - 52, 80, 30, encre, 600, 'right')
  d.letterSpacing = '-5px'
  if (s.titre) s.titre.forEach((t, i) => ecrire(d, t, 48, 218 + i * 122, 136, encre, 640))
  if (s.titreBas) [].concat(s.titreBas).reverse().forEach((t, i) => ecrire(d, t, 48, h - 62 - i * 122, 136, encre, 640))
  d.letterSpacing = '0px'
  const grain = await dessinerImage(`<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${h}"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .9 0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>`)
  d.globalCompositeOperation = 'overlay'; d.globalAlpha = .07; d.drawImage(grain, 0, 0)
  scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.() })
  return c.toDataURL('image/webp', .86).split(',')[1]
}
