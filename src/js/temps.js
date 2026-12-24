// Horloge du récit, en hauteurs d'écran (relevé de la référence à 1440 × 900).
// Une unité d'horloge vaut RYTHME écrans de défilement : plus grand, plus lent.
export const RYTHME = 1.3
export const SCENES = {
  duree: 51.226,
  hero: '-1,.6', mur: '3.4,6.4', services: '8.2,17.2', slogan: '17.5,20.3', montage: '20.4,30.85',
  wifi: '30.7,34.9', pro: '35.2,43.4', distance: '44.9,48.25', machines: '47.7,51.8',
  ancres: { services: 8.9, montage: 21.5, wifi: 31.8, pro: 36.9, machines: 48.6 },
}

export const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
// Avancement 0 → 1 de p entre a et b.
export const part = (p, a, b) => borne((p - a) / (b - a))
export const doux = (t) => t * t * (3 - 2 * t)
export const mix = (a, b, t) => a + (b - a) * t
// Étape active parmi n, répartie entre a et b.
export const etape = (p, a, b, n) => borne(Math.floor(((p - a) / (b - a)) * n), 0, n - 1)
export const S = { services: [8.6, 16.9], montage: [21.2, 27.2], wifi: [31.2, 34.6], echanges: [38.8, 43], machines: [48.2, 51.2] }
// Position au milieu de l'étape i.
export const milieu = ([a, b], n, i) => a + ((i + .5) / n) * (b - a)
