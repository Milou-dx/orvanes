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

const anneau = (i, t, m, cy = 0, large = 1, haut = .92) => {
  const n = 9
  if (i >= n) return null
  const a = (i / n) * TAU + t * .22, r = (m.etroit ? 150 : 292) * m.u * large
  return [Math.cos(a) * r, Math.sin(a) * r * haut - cy, 0, 0, 0, a + Math.PI / 2 + .25, 132 * m.u, 0, 1, 0]
}

// Petit écran : hauteur libre entre le bloc de texte du haut et celui du bas (en rem, mesurés sur la page), et son centre.
const entre = (m, haut, bas) => ({ h: m.vh - (haut + bas) * m.rem, y: ((bas - haut) / 2) * m.rem })

// L'anneau d'accueil tient entre les deux moitiés du titre, ou sous le titre sur petit écran : jamais sur le texte.
const accueil = (i, t, m) => {
  const b = !m.moyen ? entre(m, 5.2, 9.2) : m.etroit ? entre(m, 20.1, m.vh < 620 ? 5 : 10.6) : entre(m, 27.5, 10.5)
  return anneau(i, t, { ...m, u: Math.min(m.u * (m.moyen ? .8 : .7), b.h / (m.etroit ? 650 : 740)) }, -b.y, m.etroit ? 1.6 : 1)
}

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
// Une disposition par service : les photos ne s'y touchent pas, ou restent toujours dans le même ordre.
const formes = [
  (i, t, m) => { const n = 12, a = (i / n) * TAU + t * .25, r = 236 * m.u; return i < n && [Math.cos(a) * r, -Math.sin(a) * r * .22, Math.sin(a) * r, .2, Math.PI / 2 - a, 0, 112 * m.u, -.55, 1, 0] },
  (i, t, m) => { const n = 14, a = (i / n) * TAU + t * .25, r = 200 * m.u; return i < n && [Math.cos(a) * r, Math.sin(a) * r, 0, 0, 0, a - Math.PI / 2, 66 * m.u, 0, 1, 0] },
  (i, t, m) => { const l = 118 * m.u, c = i % 3, y = Math.floor(i / 3) - 1; return i < 9 && [(c - 1) * l * 1.1, -y * l * 1.42 + Math.sin(t * .8 + c * 1.6) * 16 * m.u, 0, 0, 0, 0, l, 0, 1, 0] },
  (i, t, m) => { const n = 8, a = (i / n) * TAU + t * .4, r = 285 * m.u; return i < n && Math.cos(a) * (m.vh * 1.75 + r * .6) - Math.sin(a) * m.cy > r && [0, Math.sin(a) * r, Math.cos(a) * r - r * .6, -a, 0, 0, 170 * m.u, 0, 1, 0] },
  (i, t, m) => { const l = 118 * m.u, c = i % 3, y = Math.floor(i / 3) - 1; return i < 9 && [(c - 1) * l * 1.35, -y * l * 1.75, Math.sin(t * .9 + i * 2.4) * 60 * m.u, 0, 0, 0, l, 0, 1, 0] },
  (i, t, m) => { const k = i - 4, e = 1 + .25 * Math.sin(t * .7); return i < 9 && [k * 15 * e * m.u, -k * 13 * e * m.u, i * 8 * m.u, 0, 0, -k * .03 * e, 224 * m.u, 0, 1, 0] },
  (i, t, m) => { const a = (i / 12) * 3.4 + t * .35; return i < 13 && [Math.sin(a) * 120 * m.u, mix(235, -235, i / 12) * m.u, i * 8 * m.u, 0, 0, Math.cos(a) * .16, 112 * m.u, 0, 1, 0] },
]
const service = (i, t, ecran, p) => {
  const liste = borne(ecran.vh / ecran.rem - 20.5, 11, 21.875), b = ecran.etroit ? entre(ecran, .5, liste + 6) : entre(ecran, .5, 7.5) // mêmes hauteurs que .services__liste
  const m = { ...ecran, u: ecran.moyen && !ecran.etroit ? Math.min(ecran.u * .7, (ecran.vw - 39 * ecran.rem) / 480) : Math.min(ecran.u, b.h / 650) }
  const x = borne(((p - S.services[0]) / (S.services[1] - S.services[0])) * 7, 0, 6.999), k = Math.floor(x)
  const cx = m.moyen && !m.etroit ? 18.5 * m.rem : m.etroit ? 0 : (m.col7 + m.vw) / 2 - m.vw / 2, cy = m.etroit || !m.moyen ? b.y : 0
  if (m.u < .15) return null // pas de place à côté de la liste
  m.cy = cy // la roue retire ses photos quand on les voit par la tranche
  const pose = (j) => { const q = formes[j](i, t, m); return !q ? null : [q[0] + cx, q[1] + cy, ...q.slice(2)] }
  return k === 6 ? pose(k) : releve(() => pose(k), () => pose(k + 1), part(x - k, .5, 1), m.vh * 1.15, m.vh * 1.15, 1)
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
  return [cadre.x + x * Math.cos(b) - y * Math.sin(b), cadre.y + x * Math.sin(b) + y * Math.cos(b), -Math.sin(a) * r, .36, a - Math.PI / 2, b, 44 * m.u * (m.etroit ? .7 : 1), -.35, 1, 0]
}

// La figure en place sort par le haut, puis la suivante entre d'un bloc : aucune photo n'en croise une autre.
function releve(avant, apres, f, hAvant, hApres, dou) {
  const sort = f < .5, q = sort ? avant() : apres()
  if (!q) return null
  const k = sort ? (f * 2) ** 2 : (2 - f * 2) ** 2
  return q.map((v, j) => (j === 1 ? v + k * (sort ? hAvant : hApres * dou) : v))
}

const DEPART = 1.2
// Montée de l'anneau d'accueil : le titre la suit, l'anneau ne passe donc jamais dessous.
export const montee = (p) => Math.min(1, part(p, PASSAGES[0][0], PASSAGES[0][1]) * 2) ** 2 * DEPART
// Passages d'une figure à la suivante : [début, fin, figure, hauteurs d'écran à parcourir pour la cacher, entrée par le bas -1 ou le haut 1]
const PASSAGES = [
  [.3, 1.25, manege, 1, -1],
  [2, 3.15, mur, 2.2, -1],
  [6.2, 7.4, service, 1.15, -1],
  [16.95, 17.75, pile, 1.2, 1],
  [19.9, 20.85, () => null, 1.2, -1], // la pile s'envole avant que la photo du montage n'arrive
  [47.7, 48.3, couronne, 1, -1],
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
  const figure = (j) => (j < 0 ? accueil(i, t, m) : PASSAGES[j][2](i, t, m, j === 5 ? extra.cadre : p))
  if (k < 0) return figure(-1)
  const [a, b, , trajet, dou] = PASSAGES[k], f = part(p, a, b), sortie = k ? PASSAGES[k - 1][3] : DEPART
  return f >= 1 ? figure(k) : releve(() => figure(k - 1), () => figure(k), f, m.vh * sortie, m.vh * trajet, dou)
}
