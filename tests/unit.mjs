import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { N, PASSAGES, pose, mesures, ranger } from '../src/js/poses.js'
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

// Deux photos qui se recouvrent à l'écran : jamais l'une à travers l'autre, ni vue par transparence, ni passée devant d'un coup.
const produit = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const plaque = ([x, y, z, rx, ry, rz, l, , o]) => { // rotation ZXY, comme dans scene.js
  const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)]
  const u = [c * e - b * d * f, c * f + b * d * e, -a * d], v = [-a * f, a * e, b]
  return { c: [x, y, z], u, v, n: [d * e + b * c * f, d * f - b * c * e, a * c], l: l / 2, h: (l * 2) / 3, o }
}
const recouvre = (A, B, oeil) => { // B vue depuis A : { devant, derriere } selon les points de A
  let devant = 0, derriere = 0
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
    const P = [0, 1, 2].map((k) => A.c[k] + (i / 3.2) * A.l * A.u[k] + (j / 3.2) * A.h * A.v[k]), r = [P[0], P[1], P[2] - oeil], k = produit(B.n, r)
    if (Math.abs(k) < 1e-6) continue
    const s = produit(B.n, [B.c[0], B.c[1], B.c[2] - oeil]) / k, q = [r[0] * s - B.c[0], r[1] * s - B.c[1], oeil + r[2] * s - B.c[2]]
    if (s > 0 && Math.abs(produit(q, B.u)) < B.l * .97 && Math.abs(produit(q, B.v)) < B.h * .97) s < 1 ? devant++ : derriere++
  }
  return { devant, derriere }
}
const enVol = (p) => PASSAGES.some(([a, b]) => p > a && p < b + .04) || (p > S.services[0] && p < S.services[1] && (((p - S.services[0]) / (S.services[1] - S.services[0])) * 7) % 1 > .53)
t('aucune photo ne traverse une autre, sur tout le récit', () => {
  const fautes = new Map(), noter = (quoi, l, p) => { const k = `${quoi} ${l}px p${p.toFixed(1)}`; fautes.set(k, (fautes.get(k) ?? 0) + 1) }
  for (const [l, h] of [[1536, 730], [390, 664], [390, 844], [820, 1180]]) for (const sens of [1, -1]) {
    const m = mesures(l, h), oeil = h * 1.75, rang = [], ordre = Array.from({ length: N }, (_, i) => i)
    let avant = new Map()
    for (let n = 0, temps = 3; n < 1285; n++, temps += .045) {
      const p = sens > 0 ? n * .04 : 51.4 - n * .04, poses = Array.from({ length: N }, (_, i) => pose(i, p, temps, m, { cadre, montage: { x: -l / 4, y: -100 } }) || null)
      ranger(ordre, poses, h, n === 0).forEach((i, r) => (rang[i] = r))
      const q = poses.map((v) => v && v[8] > .02 && v[6] > 2 && Math.abs(v[1]) < h * .5 + v[6] ? plaque(v) : null), dessus = new Map()
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const A = q[i], B = q[j]
        if (!A || !B || Math.hypot(A.c[0] - B.c[0], A.c[1] - B.c[1]) > (A.h + B.h) * 1.8) continue
        const { devant, derriere } = recouvre(A, B, oeil)
        if (devant + derriere < 2) continue
        const s = rang[i] > rang[j], cle = i * N + j // s : la photo i est dessinée par-dessus j
        if ((s ? A : B).o < .97) noter('transparente', l, p)
        if (avant.has(cle) && avant.get(cle) !== s) noter('passe devant', l, p)
        dessus.set(cle, s)
        // En vol, une photo est dessinée d'un bloc : seul le changement de plan se verrait. Au repos, l'empilement doit être le vrai.
        if (!enVol(p) && devant > 1 && derriere > 1) noter('coupe', l, p)
        if (!enVol(p) && (s ? devant : derriere) > 1) noter('mal empilée', l, p)
      }
      avant = dessus
    }
  }
  assert.equal(fautes.size, 0, `${fautes.size} endroits : ${[...fautes.keys()].filter((_, i, a) => i % Math.ceil(a.length / 24) === 0).join(' | ')}`)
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
