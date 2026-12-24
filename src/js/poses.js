// Où se trouve chaque affiche à chaque instant. Fonctions pures, en pixels, origine au centre de l'écran.
// Une pose : [x, y, z, rx, ry, rz, largeur, courbure, opacité, flou]
import { borne, doux, mix, part, S } from './temps.js'

export const N = 48
const TAU = Math.PI * 2

// Quelle affiche sur quelle carte : jamais deux pareilles côte à côte dans le mur (6 colonnes).
export const AFFICHES = [0, 5, 10, 7, 3, 8, 2, 6, 4]
for (let i = 9; i < N; i++) {
  const voisines = [1, 2, 5, 6, 7].map((d) => AFFICHES[i - d])
  const usage = (k) => AFFICHES.filter((a) => a === k).length
  AFFICHES.push([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((k) => !voisines.includes(k)).sort((a, b) => usage(a) - usage(b))[0])
}

export function mesures(vw, vh) {
  const moyen = vw < 950 || (vw <= 1024 && vh >= vw)
  const rem = moyen ? (vw < 390 ? Math.max(12, vw * .0410256) : 16) : Math.max(12, vw * .0111111)
  const etroit = vw <= 640 && vh >= vw
  const marge = etroit ? rem : moyen ? 2 * rem : 4 * rem, gouttiere = etroit ? .75 * rem : moyen ? rem : 1.25 * rem
  const col7 = marge + ((vw - 2 * marge - 11 * gouttiere) / 12 + gouttiere) * 7
  return { vw, vh, rem, etroit, moyen, marge, col7, u: Math.min(vw / 1440, vh / 900) * (etroit ? 2 : moyen ? 1.35 : 1) }
}

const alea = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x) }

// Blocs de texte à contourner, en rem : [x0, y0, x1, y1] depuis le coin haut gauche, x négatif depuis la droite, y négatif depuis le bas.
const TEXTES = {
  large: [[0, 0, 999, 5], [0, 7.5, 31, 21], [-31, 7.5, 0, 21], [22, -10.5, 69, 0]],
  moyen: [[0, 0, 999, 5], [0, 8, 23, 18.5], [-23, 17, 0, 28], [0, -11, 999, 0]],
  etroit: [[0, 0, 999, 5], [0, 6, 13.6, 13.2], [-13.2, 12.2, 0, 20.3], [0, -10.8, 999, 0]],
}
// Photos dispersées et flottantes, comme à l'accueil et à la fin de la référence : ni sur un texte, ni l'une sur l'autre.
const nuages = new Map()
const semer = (m, fin) => {
  const cle = `${m.vw}x${m.vh}${fin}`
  if (nuages.has(cle)) return nuages.get(cle)
  const { vw, vh, rem } = m, bas = m.vh / rem < 40 && m.etroit && !fin
  const zones = fin
    ? [m.moyen ? [0, vh / 2 - (m.etroit ? 15.6 : 13.5) * rem, vw, vh / 2 + (m.etroit ? 15.6 : 13.5) * rem] : [vw / 2 - 25 * rem, vh / 2 - 13.5 * rem, vw / 2 + 25 * rem, vh / 2 + 13.5 * rem]]
    : TEXTES[m.etroit ? 'etroit' : m.moyen ? 'moyen' : 'large'].map(([a, b, c, d]) => [a < 0 ? vw + a * rem : a * rem, b < 0 ? vh + (bas ? b / 2 : b) * rem : b * rem, a < 0 ? vw : Math.min(vw, c * rem), b < 0 ? vh : d * rem])
  const poses = [], base = (m.etroit ? 74 : m.moyen ? 100 : 118) * Math.min(1, m.etroit ? 1 : vh / 850)
  for (let e = 0; e < 1400 && poses.length < 24; e++) {
    const l = base * (1 - .55 * Math.min(1, e / 900)) * mix(.75, 1, alea(e, 7)), r = l * .92, x = alea(e, 1) * vw, y = alea(e, 2) * vh
    if (zones.some(([a, b, c, d]) => x + r > a && x - r < c && y + r > b && y - r < d)) continue
    if (poses.some((q) => Math.hypot(q.x - x, q.y - y) < r + q.r)) continue
    poses.push({ x, y, l, r, flou: poses.length % 3 === 1 ? .5 : 0, rz: (alea(e, 3) - .5) * 1.1 })
  }
  if (nuages.size > 12) nuages.clear()
  nuages.set(cle, poses)
  return poses
}
const nuage = (i, t, m, fin = false) => {
  const q = semer(m, fin)[i]
  if (!q) return null
  const s = t * .6 + i * 1.7
  return [q.x - m.vw / 2 + Math.sin(s) * q.l * .06, m.vh / 2 - q.y + Math.cos(s * .8) * q.l * .07, 0, Math.sin(s * .9) * .35, Math.cos(s * .7) * .4, q.rz + Math.sin(s * .5) * .12, q.l, 0, 1, q.flou]
}

const manege = (i, t, m, p) => {
  const n = 36
  if (i >= n) return null
  const a = (i / n) * TAU + Math.sin(t * .3) * .12 + p * .9, r = 280 * m.u
  return [Math.cos(a) * r, -Math.sin(a) * r * .2, Math.sin(a) * r, .18, -a, 0, 168 * m.u, .5, 1, .28 * Math.max(0, Math.sin(a))]
}

// Rotation (ZXY) d'une photo posée dans le plan du mur : tournée de -.5 dans le plan, puis le plan basculé de -.62.
const PLAN = (() => { const a = -.5, r = -.62, x = Math.asin(Math.sin(r) * Math.cos(a)); return [x, Math.asin((-Math.sin(r) * Math.sin(a)) / Math.cos(x)), Math.atan2(Math.sin(a), Math.cos(r) * Math.cos(a))] })()
const mur = (i, t, m, p) => {
  const c = 6, l = (m.etroit ? 105 : 190) * m.u, x = (i % c) - 2.5, y = Math.floor(i / c) - 3.5
  const pasX = l * 1.13, pasY = l * 1.47
  const glisse = (Math.sin(t * .2) * 45 + (p - 4.6) * 70) * m.u + (i % c % 2) * pasY * .5
  const X = x * pasX, Y = y * pasY + glisse, a = -.5
  const x2 = X * Math.cos(a) - Y * Math.sin(a), y2 = X * Math.sin(a) + Y * Math.cos(a), rx = -.62
  const cx = m.moyen ? 0 : 22.2 * m.rem - m.vw / 2, cy = m.moyen ? m.vh * .25 : 0
  return [cx + x2, cy + y2 * Math.cos(rx), y2 * Math.sin(rx), ...PLAN, l, 0, 1, 0]
}

// Une figure par service, dans l'ordre de la référence : manège, anneaux, grille, rouleau, nuée, ouvertures, traînée.
const tour = (x) => x - Math.floor(x)
const formes = [
  (i, t, m) => { const n = 12, a = (i / n) * TAU + t * .25, r = 236 * m.u; return i < n && [Math.cos(a) * r, -Math.sin(a) * r * .36, Math.sin(a) * r, .3, Math.PI / 2 - a, 0, 112 * m.u, -.55, 1, 0] },
  (i, t, m) => {
    const dehors = i < 16, a = dehors ? (i / 16) * TAU + t * .25 : (i / 9) * TAU - t * .35, r = (dehors ? 246 : 124) * m.u
    return i < 25 && [Math.cos(a) * r, Math.sin(a) * r, 0, 0, 0, a - Math.PI / 2, (dehors ? 72 : 54) * m.u, 0, 1, 0]
  },
  (i, t, m) => { const zoom = 1.45 - .75 * Math.cos(t * .55), l = 138 * m.u * zoom, x = (i % 3) - 1 + Math.sin(t * .31) * .5, y = Math.floor(i / 3) - 2 + Math.sin(t * .23) * .6; return i < 15 && [x * l * 1.08, -y * l * 1.42, 0, 0, 0, 0, l, 0, 1, 0] },
  (i, t, m) => {
    const n = 7, v = t * .5, a = ((i - Math.floor(v) - doux(part(tour(v), .4, .95))) / n) * TAU, r = 404 * m.u
    return i < n && Math.cos(a) * (m.vh * 1.75 + r) - Math.sin(a) * m.cy > r && [0, Math.sin(a) * r, Math.cos(a) * r - r, -a, 0, 0, 286 * m.u, 0, 1, 0]
  },
  (i, t, m) => { const k = tour(alea(i, 3) + t * .05); return i < 40 && [(alea(i, 1) - .5) * 620 * m.u, (alea(i, 2) - .5) * 760 * m.u, mix(-1500, 420, k) * m.u, 0, 0, 0, 92 * m.u * borne(Math.min(k * 5, (1 - k) * 7)), 0, 1, 0] },
  (i, t, m) => { const a = tour(t * .17 - i / 4) * 4; return i < 4 && a < 2.3 && [0, 0, -a * 14, 0, 0, 0, 322 * m.u * doux(borne(a / .95)), 0, 1, 0] },
  (i, t, m) => { const s = t * .5 - (11 - i) * .19; return i < 12 && [Math.sin(s * 1.3) * 150 * m.u, Math.cos(s) * 205 * m.u, i * 9, 0, 0, 0, 116 * m.u, 0, 1, 0] },
]
const LISTE = (m) => borne(m.vh / m.rem - 20.5, 11, 21.875) // hauteur de .services__liste sur téléphone
// Colonne des photos, à côté de la liste (au-dessus sur téléphone) : rien n'en sort, la 3D y est découpée. [x0, y0, x1, y1] en pixels, y vers le bas.
export const colonne = (m) => m.etroit ? [0, 0, m.vw, m.vh - (LISTE(m) + 6) * m.rem] : [m.moyen ? 41.5 * m.rem : m.col7, 0, m.vw, m.vh - 7.2 * m.rem]
const service = (i, t, ecran, p) => {
  const [x0, y0, x1, y1] = colonne(ecran), cx = (x0 + x1 - ecran.vw) / 2, cy = (ecran.vh - y0 - y1) / 2
  const m = { ...ecran, cy, u: Math.min((y1 - y0) / 640, (x1 - x0) / 540, 1.15) }
  if (m.u < .15) return null // pas de place à côté de la liste
  const x = borne(((p - S.services[0]) / (S.services[1] - S.services[0])) * 7, 0, 6.999), k = Math.floor(x)
  const pose = (j) => { const q = formes[j](i, t, m); return !q ? null : [q[0] + cx, q[1] + cy, ...q.slice(2)] }
  if (k === 6) return pose(k)
  const f = part(x - k, .55 + (i % 12) * .012, .86 + (i % 12) * .012)
  if (k < 3) return vol(() => pose(k), () => pose(k + 1), f)
  // Rouleau, nuée, ouvertures : les photos s’y empilent, donc une figure s’éteint avant que la suivante ne s’ouvre.
  const q = pose(f < .5 ? k : k + 1)
  if (q) q[6] *= doux(part(Math.abs(f - .5), .12, .5))
  return q
}

const pile = (i, t, m) => {
  if (i >= 9) return null
  const k = i - 4
  return [k * 13 * m.u, k * 3 * m.u + m.vh * .09, i * 6, 0, 0, -k * .045 + .06, 262 * m.u, 0, 1, 0]
}

const couronne = (i, t, m, { cadre } = {}, p) => {
  const n = 24
  if (i >= n || !cadre) return null
  const nait = doux(part(p, 47.95, 48.35)), ouvre = doux(part(p, 50.95, 51.45)) // à la fin, la couronne s'ouvre autour du cadre et s'éteint
  const a = (i / n) * TAU + t * .3, r = 185 * m.u * (m.etroit ? .62 : 1) * (1 + ouvre * (m.etroit ? .45 : .9)), y = Math.sin(a) * r * .38, x = Math.cos(a) * r, b = -.28
  return [cadre.x + x * Math.cos(b) - y * Math.sin(b), cadre.y + x * Math.sin(b) + y * Math.cos(b), -Math.sin(a) * r, .36, a - Math.PI / 2, b, 44 * m.u * (m.etroit ? .7 : 1) * (1 - doux(part(p, 51.15, 51.45))) * nait, -.35, 1, 0]
}
// La pile plonge dans la photo du montage qui monte.
const plongee = (i, t, m, { montage } = {}) => (i < 9 ? [montage?.x ?? 0, montage?.y ?? 0, i * 6, 0, 0, 0, 0, 0, 1, 0] : null)

function melange(a, b, t) {
  const q = a.map((v, i) => mix(v, b[i], t))
  // Rotations par le plus court chemin.
  for (const i of [3, 4, 5]) q[i] = a[i] + (((b[i] - a[i] + Math.PI) % TAU + TAU) % TAU - Math.PI) * t
  return q
}

// Par où une photo quitte ou rejoint sa figure sans toucher ses voisines : vers l'extérieur du manège, de face pour une surface plate.
const ouvert = (q, x, y, k) => [(q[0] - x) * k, (q[1] - y) * k, q[2] * k]
const FACE = (q, m) => [0, 0, 260 * m.u], MUR = (q, m) => [0, 174 * m.u, 243 * m.u]
const MANEGE = (q, m) => ouvert(q, 0, 0, 2.6)
const TOUR = (q, m) => { const [x0, y0, x1, y1] = colonne(m); return ouvert(q, (x0 + x1 - m.vw) / 2, (m.vh - y0 - y1) / 2, 1.7) }

// Vol d'une photo d'une figure à l'autre : elle s'écarte, voyage, puis se pose. Absente d'une figure, elle naît ou s'éteint en taille.
function vol(avant, apres, f, m = null, part1 = null, part2 = null, serre = 0) {
  if (f <= 0) return avant()
  if (f >= 1) return apres()
  let a = avant(), b = apres()
  if (!a && !b) return null
  const vide = (q) => q.map((v, j) => (j === 6 ? 0 : v))
  a ||= vide(b); b ||= vide(a)
  const e = doux(f), q = melange(a, b, m ? doux(part(f, .22, .78)) : e)
  if (m) {
    const u = part1(a, m), v = part2(b, m), o = 1 - e, k1 = 3 * o * o * e, k2 = 3 * o * e * e
    for (const j of [0, 1, 2]) q[j] = a[j] * (o ** 3 + k1) + b[j] * (e ** 3 + k2) + u[j] * k1 + v[j] * k2
  }
  q[6] *= 1 - serre * Math.sin(f * Math.PI) // plus petite en vol, pour ne pas toucher sa voisine
  return q
}

// Passages d'une figure à la suivante : [début, fin, figure, durée d'un vol (part du passage), rang de départ de chaque photo 0 → 1, départ, arrivée, rétrécissement en vol]
const PASSAGES = [
  [.3, 1.5, manege, .7, (i) => ((i + 34) % 36) / 36, FACE, MANEGE, .75],
  [1.95, 3.35, mur, .7, (i) => 1 - (i % 36) / 36, MANEGE, MUR, .8],
  [6.3, 8.05, service, .3, (i) => i / N, MUR, TOUR, .45],
  [17.2, 18, pile, .5, (i) => i / N, FACE, FACE, 0],
  [20.05, 21.05, plongee, .5, (i) => i / 9, FACE, FACE, 0],
  [47.95, 48.35, couronne],
]

export function pose(i, p, t, m, extra = {}) {
  if (extra.fin != null) {
    const q = nuage(i, t, m, true)
    if (q) q[1] += m.vh / 2 - extra.fin
    return q
  }
  if (p > 51.5) return null
  let k = -1
  while (k + 1 < PASSAGES.length && p > PASSAGES[k + 1][0]) k++
  const figure = (j) => (j < 0 ? nuage(i, t, m) : j > 3 ? PASSAGES[j][2](i, t, m, extra, p) : PASSAGES[j][2](i, t, m, p))
  if (k < 0) return figure(-1)
  if (k === 5) return figure(5)
  const [a, b, , duree, rang, depart, arrivee, serre] = PASSAGES[k], x = part(p, a, b), r = rang(i) * (1 - duree)
  if (k === 4 && x >= 1) return null
  return vol(() => figure(k - 1), () => figure(k), part(x, r, r + duree), m, depart, arrivee, serre)
}
export { PASSAGES }

/* Ordre de dessin des photos, de la plus lointaine à la plus proche. Deux photos ne changent de plan que lorsqu'elles
   ne se touchent pas à l'écran : jamais l'une ne surgit à travers l'autre pendant un vol. */
const contour = ([x, y, z, rx, ry, rz, l], oeil) => { // coins projetés, rotation ZXY comme dans scene.js
  const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz), L = l / 2, H = (l * 2) / 3
  return [[-L, -H], [L, -H], [L, H], [-L, H]].map(([u, v]) => {
    const Z = z - a * d * u + b * v, k = oeil / Math.max(1, oeil - Z)
    return [(x + (c * e - b * d * f) * u - a * f * v) * k, (y + (c * f + b * d * e) * u + a * e * v) * k]
  })
}
const separes = (A, B) => A.some(([x, y], i) => {
  const [X, Y] = A[(i + 1) % 4], nx = Y - y, ny = x - X, cote = ([u, v]) => (u - x) * nx + (v - y) * ny, s = Math.sign(cote(A[(i + 2) % 4]))
  return s !== 0 && B.every((q) => cote(q) * s <= 0)
})
const vue = (q) => q && q[6] > 2
export function ranger(ordre, poses, vh, saut = false) {
  const contours = [], de = (i) => (contours[i] ??= contour(poses[i], vh * 1.75)), z = (i) => (poses[i] ? poses[i][2] : -1e9)
  if (saut) return ordre.sort((a, b) => z(a) - z(b) || a - b)
  for (let n = 1; n < ordre.length; n++) for (let j = n; j > 0; j--) {
    const a = ordre[j - 1], b = ordre[j]
    if (z(a) <= z(b) || (vue(poses[a]) && vue(poses[b]) && !separes(de(a), de(b)) && !separes(de(b), de(a)))) break
    ordre[j - 1] = b; ordre[j] = a
  }
  return ordre
}
