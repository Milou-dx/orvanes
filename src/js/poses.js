// Où se trouve chaque affiche à chaque instant. Fonctions pures, en pixels, origine au centre de l'écran.
// Une pose : [x, y, z, rx, ry, rz, largeur, courbure, opacité, flou]
import { borne, doux, mix, part, S } from './temps.js'

export const N = 48
const TAU = Math.PI * 2
const alea = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x) }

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

const anneau = (i, t, m, cy = 0, large = 1, haut = .92) => {
  const n = 9
  if (i >= n) return null
  const a = (i / n) * TAU + t * .22, r = (m.etroit ? 150 : 292) * m.u * large
  return [Math.cos(a) * r, Math.sin(a) * r * haut - cy, 0, 0, 0, a + Math.PI / 2 + .25, 132 * m.u, 0, 1, 0]
}

// L'anneau d'accueil tient entre les deux moitiés du titre, ou sous le titre sur petit écran : jamais sur le texte.
const accueil = (i, t, m) => m.moyen
  ? anneau(i, t, { ...m, u: Math.min(m.u * .8, m.vh * (m.etroit ? .00046 : 1)) }, m.vh * .1, m.etroit ? 1.6 : 1)
  : anneau(i, t, { ...m, u: m.u * .76 })

const manege = (i, t, m, p) => {
  const n = 36
  if (i >= n) return null
  const a = (i / n) * TAU + t * .12 + p * .9, r = 280 * m.u
  return [Math.cos(a) * r, -Math.sin(a) * r * .2, Math.sin(a) * r, .18, -a, 0, 168 * m.u, .5, 1, .28 * Math.max(0, Math.sin(a))]
}

const mur = (i, t, m, p) => {
  const c = 6, l = (m.etroit ? 105 : 190) * m.u, x = (i % c) - 2.5, y = Math.floor(i / c) - 3.5
  const pasX = l * 1.13, pasY = l * 1.47
  const glisse = (Math.sin(t * .2) * 45 + (p - 4.6) * 70) * m.u + (i % c % 2) * pasY * .5
  const X = x * pasX, Y = y * pasY + glisse, a = -.5
  const x2 = X * Math.cos(a) - Y * Math.sin(a), y2 = X * Math.sin(a) + Y * Math.cos(a), rx = -.62
  const cx = m.moyen ? 0 : 22.2 * m.rem - m.vw / 2, cy = m.moyen ? m.vh * .25 : 0
  return [cx + x2, cy + y2 * Math.cos(rx), y2 * Math.sin(rx), rx, 0, a, l, 0, 1, 0]
}

// Une disposition par service
const formes = [
  (i, t, m) => { const n = 12, a = (i / n) * TAU + t * .25, r = 236 * m.u; return i < n && [Math.cos(a) * r, -Math.sin(a) * r * .22, Math.sin(a) * r, .2, Math.PI / 2 - a, 0, 118 * m.u, -.55, 1, 0] },
  (i, t, m) => { const n = 14, a = (i / n) * TAU + t * .25, r = 190 * m.u; return i < n && [Math.cos(a) * r, Math.sin(a) * r, Math.sin(a) * 60 * m.u, 0, 0, a - Math.PI / 2, 76 * m.u, 0, 1, 0] },
  (i, t, m) => { const l = 118 * m.u, c = i % 3, y = Math.floor(i / 3) - 1; return i < 9 && [(c - 1) * l * 1.1, -y * l * 1.42 + Math.sin(t * .8 + c * 1.6) * 16 * m.u, 0, 0, 0, 0, l, 0, 1, 0] },
  (i, t, m) => { const n = 9, a = (i / n) * TAU + t * .4, r = 250 * m.u; return i < n && [0, Math.sin(a) * r, Math.cos(a) * r - r * .6, -a, 0, 0, 236 * m.u, 0, borne(Math.cos(a) * 3 + .9), 0] },
  (i, t, m) => { const z = ((alea(i, 3) + t * .06) % 1); return i < 16 && [(alea(i, 1) - .5) * 520 * m.u, (alea(i, 2) - .5) * 620 * m.u, mix(-700, 260, z) * m.u, 0, 0, 0, 104 * m.u, 0, borne(Math.min(z * 5, (1 - z) * 6)), 0] },
  (i, t, m) => { const k = ((i / 9 + t * .09) % 1); return i < 9 && [mix(-46, 46, k) * m.u, mix(40, -40, k) * m.u, k * 160 * m.u, 0, 0, mix(-.14, .1, k), 232 * m.u * mix(.86, 1, k), 0, borne(Math.min(k * 8, (1 - k) * 8)), 0] },
  (i, t, m) => { const k = i / 13, a = k * 3.4 + t * .35; return i < 13 && [Math.sin(a) * 190 * m.u, mix(250, -250, k) * m.u, Math.cos(a) * 150 * m.u, -.1, Math.sin(a) * .5, Math.cos(a) * .22, 108 * m.u, .2, 1, 0] },
]
const service = (i, t, ecran, p) => {
  const m = ecran.moyen && !ecran.etroit ? { ...ecran, u: ecran.u * .7 } : ecran
  const x = borne(((p - S.services[0]) / (S.services[1] - S.services[0])) * 7, 0, 6.999), k = Math.floor(x)
  const cx = m.moyen && !m.etroit ? m.vw * .3 : m.etroit ? 0 : (m.col7 + m.vw) / 2 - m.vw / 2, cy = m.etroit ? m.vh * .27 : 0
  const pose = (j) => { const q = formes[j](i, t, m); return !q ? null : [q[0] + cx, q[1] + cy, ...q.slice(2)] }
  const f = doux(part(x - k, .58 + (i % 9) * .008, .92 + (i % 9) * .008))
  if (k === 6 || f <= 0) return pose(k)
  const a = pose(k), b = pose(k + 1), vide = (q) => q.map((v, j) => (j === 6 ? 1 : v))
  return !a && !b ? null : melange(a || vide(b), b || vide(a), f)
}

const pile = (i, t, m) => {
  if (i >= 9) return null
  const k = i - 4
  return [k * 13 * m.u, k * 3 * m.u + m.vh * .09, i * 6, 0, 0, -k * .045 + .06, 262 * m.u, 0, 1, 0]
}
const parties = () => null // la pile s'envole avant que la photo du montage n'arrive

const couronne = (i, t, m, cadre) => {
  const n = 24
  if (i >= n || !cadre) return null
  const a = (i / n) * TAU + t * .3, r = 185 * m.u * (m.etroit ? .62 : 1), y = Math.sin(a) * r * .38, x = Math.cos(a) * r, b = -.28
  return [cadre.x + x * Math.cos(b) - y * Math.sin(b), cadre.y + x * Math.sin(b) + y * Math.cos(b), Math.sin(a) * -r * .5, .3, Math.PI / 2 - a, b, 54 * m.u * (m.etroit ? .7 : 1), -.35, 1, 0]
}

export function melange(a, b, t) {
  const q = a.map((v, i) => mix(v, b[i], t))
  // Rotations par le plus court chemin.
  for (const i of [3, 4, 5]) q[i] = a[i] + (((b[i] - a[i] + Math.PI) % TAU + TAU) % TAU - Math.PI) * t
  return q
}

// Passages d'une figure à la suivante : [début, fin, décalage entre affiches, figure]
const PASSAGES = [
  [.35, 1.1, .012, manege],
  [2.2, 3.1, .016, mur],
  [6.3, 7.5, .016, service],
  [17, 17.7, .02, pile],
  [20.2, 20.75, .012, parties],
  [47.8, 48.1, .004, couronne],
]

export function pose(i, p, t, m, extra = {}) {
  if (extra.fin != null) {
    const q = anneau(i, t, m, extra.fin - m.vh / 2, m.etroit ? 2.3 : m.moyen ? 1.32 : 1.75, m.etroit ? 1.85 : m.moyen ? 1.05 : .69)
    // Écran étroit : pas de place à côté du texte, les photos s'effacent en passant à sa hauteur.
    if (q && m.moyen) q[8] = borne((Math.abs(q[1] + extra.fin - m.vh / 2) / m.rem - (m.etroit ? 15.2 : 13)) / 2)
    return q
  }
  if (p > 51.5) return null
  let k = -1
  while (k + 1 < PASSAGES.length && p > PASSAGES[k + 1][0]) k++
  const figure = (j) => (j < 0 ? accueil(i, t, m) : PASSAGES[j][3](i, t, m, j === 5 ? extra.cadre : p))
  if (k < 0) return figure(-1)
  const [a, b, d] = PASSAGES[k], f = doux(part(p, a + (i % 24) * d, b + (i % 24) * d))
  if (f >= 1) return figure(k)
  const avant = figure(k - 1), apres = figure(k)
  if (!avant && !apres) return null
  if (!apres) return avant.map((v, j) => (j === 1 ? v + f * m.vh * 2.2 : v))
  if (!avant) return apres.map((v, j) => (j === 1 ? v - (1 - f) * m.vh * 2.2 : v))
  const q = melange(avant, apres, f), arc = Math.sin(f * Math.PI)
  q[2] += arc * 160 * m.u
  q[3] += arc * .5
  q[7] += arc * .7
  q[9] += arc * .15
  return q
}
