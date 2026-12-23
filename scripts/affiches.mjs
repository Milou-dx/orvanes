// Modélise et photographie les 12 affiches de la scène dans public/affiches/ : npm run affiches [-- 3 7]
// Tout est construit ici (formes simples, lumières de studio) : aucune image extérieure.
import { chromium } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'

const L = 900, H = 1200
const seules = process.argv.slice(2).map(Number)
const racine = new URL('../node_modules/', import.meta.url)
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await nav.newPage({ viewport: { width: L, height: H } })
page.on('pageerror', (e) => { console.error(e.message); process.exitCode = 1 })
await page.route('http://atelier.local/**', (r) => {
  const p = new URL(r.request().url()).pathname
  if (p === '/') return r.fulfill({ contentType: 'text/html', body: `<!doctype html><style>@font-face{font-family:I;src:url(/n/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2);font-weight:100 900}</style><script type="importmap">{"imports":{"three":"/n/three/build/three.module.js","three/addons/":"/n/three/examples/jsm/"}}</script><script type="module" src="/atelier.js"></script>` })
  if (p === '/atelier.js') return r.fulfill({ contentType: 'text/javascript', body: readFileSync(new URL('./atelier.js', import.meta.url)) })
  return r.fulfill({ contentType: p.endsWith('.js') ? 'text/javascript' : 'font/woff2', body: readFileSync(new URL('.' + p.slice(2), racine)) })
})
await page.goto('http://atelier.local/')
await page.waitForFunction(() => window.photographier)
for (let i = 1; i <= 12; i++) {
  if (seules.length && !seules.includes(i)) continue
  const webp = await page.evaluate(([i, l, h]) => window.photographier(i, l, h), [i, L, H])
  writeFileSync(new URL(`../public/affiches/${i}.webp`, import.meta.url), Buffer.from(webp, 'base64'))
}
await nav.close()
