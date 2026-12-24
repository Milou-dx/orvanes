import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { N, pose, mesures } from '../src/js/poses.js'
import { offres, echanges, entreprises } from '../src/contenu.js'
import { etape, milieu, part, S } from '../src/js/temps.js'

let echecs = 0
const t = (nom, fn) => { try { fn(); console.log('ok', nom) } catch (e) { echecs++; console.log('KO', nom, '\n  ', e.message) } }

const ecrans = [[1440, 900], [1024, 768], [960, 600], [820, 1180], [390, 844]]
const cadre = { x: 200, y: 0 }

t('chaque affiche a une pose finie ou aucune, sur tout le récit et tous les écrans', () => {
  for (const [l, h] of ecrans) for (let p = -.5; p < 53; p += .05) for (let i = 0; i < N; i++) {
    const q = pose(i, p, 3, mesures(l, h), { cadre })
    assert(q === null || (q.length === 10 && q.every(Number.isFinite)), `affiche ${i} à ${p.toFixed(2)} en ${l}`)
  }
})

// 0,004 écran = 3,6 px de défilement : aucune affiche visible ne doit bondir.
t("aucune affiche ne saute d'une image à l'autre", () => {
  const m = mesures(1440, 900), pas = .004, sauts = []
  for (let i = 0; i < N; i++) {
    let avant = pose(i, 0, 3, m, { cadre })
    for (let p = pas; p < 51.2; p += pas) {
      const q = pose(i, p, 3, m, { cadre })
      const vue = (a) => a && a[8] > .05 && a[6] > 8 && Math.abs(a[0]) < 900 && Math.abs(a[1]) < 640
      if (vue(q) && vue(avant)) { const d = Math.hypot(q[0] - avant[0], q[1] - avant[1]); if (d > 45) sauts.push(`${i} à ${p.toFixed(3)} : ${Math.round(d)} px`) }
      else if (vue(q) !== vue(avant) && vue(q || avant)) { const a = vue(q) ? q : avant, b = vue(q) ? avant : q; if (!b || (Math.abs(a[0]) < 800 && Math.abs(a[1]) < 500 && a[8] > .3 && a[6] > 40)) sauts.push(`${i} apparaît à ${p.toFixed(3)}`) }
      avant = q
    }
  }
  assert.equal(sauts.length, 0, `${sauts.length} sauts, dont ${sauts.slice(0, 8).join(' | ')}`)
})

t('le milieu de chaque étape tombe bien dans cette étape', () => {
  for (const [nom, n] of [['services', 7], ['montage', 4], ['wifi', 4], ['machines', 5]]) for (let i = 0; i < n; i++) assert.equal(etape(milieu(S[nom], n, i), ...S[nom], n), i, nom)
  assert.equal(part(-5, 0, 1), 0)
})

t('chaque service a un prix sur chaque ligne, et son prix d’entrée existe', () => {
  for (const [type, services] of Object.entries(offres)) for (const s of services) {
    assert(s.tarifs.length && s.quand && s.fait && existsSync(new URL(`../public/services/${s.photo}.webp`, import.meta.url)), s.nom)
    for (const [quoi, prix] of s.tarifs) assert.match(prix, /^(dès )?\d+\u00a0€/, `${type}, ${s.nom}, ${quoi}`)
    assert(s.tarifs.some(([, prix]) => prix.replace('dès ', '').startsWith(s.des)), `${type}, ${s.nom} : ${s.des}`)
    const montants = s.tarifs.map(([, prix]) => parseInt(prix.replace('dès ', '')))
    assert.equal(parseInt(s.des), Math.min(...montants), `${type}, ${s.nom}`)
  }
})

t('chaque exemple de mail renvoie à un service qui existe', () => { for (const e of echanges) assert(entreprises.some((s) => s.nom === e.service), e.service) })

process.exit(echecs ? 1 : 0)
