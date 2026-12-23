// Photographie le récit : node scripts/captures.mjs <url> <dossier> <largeur> <hauteur> <instant…> (en hauteurs d'écran)
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { ouvrir } from '../tests/navigateur.mjs'

const [url, sortie, l, h, ...instants] = process.argv.slice(2)
mkdirSync(sortie, { recursive: true })
const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const { page, erreurs } = await ouvrir(nav, url, { width: +l, height: +h })
for (const p of instants) {
  await page.evaluate((p) => window.__aller(p), +p)
  await page.waitForTimeout(2200)
  await page.screenshot({ path: `${sortie}/${l}-${p.padStart(5, '0')}.jpg`, type: 'jpeg', quality: 85 })
}
if (erreurs.length) console.log(erreurs)
await nav.close()
