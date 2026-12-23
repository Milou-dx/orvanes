// Dessine les 9 affiches de la scène (600 × 800) dans public/affiches/.
import { chromium } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'

const police = () => readFileSync(new URL('../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2', import.meta.url)).toString('base64')

const T = (x, y, t, o = '') => `<text x="${x}" y="${y}" ${o}>${t}</text>`
const petit = (t, c = '#1d1d1f') => T(36, 52, t, `font-size="15" font-weight="600" fill="${c}"`) + T(564, 52, 'Orvanes', `font-size="15" font-weight="600" fill="${c}" text-anchor="end"`)
const titre = (l, y, c, s = 84) => l.map((t, i) => T(34, y + i * s * .92, t, `font-size="${s}" font-weight="650" letter-spacing="-3.5" fill="${c}"`)).join('')
const n = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('')

const affiches = [
  // 1. Tour de PC sur papier blanc
  `<rect width="600" height="800" fill="#efece6"/><rect x="36" y="330" width="260" height="330" fill="#d22a26"/>
   <g transform="translate(250 250)"><path d="M0 40 230 0V500L0 540Z" fill="#17171a"/><path d="M230 0 300 40V530L230 500Z" fill="#2c2c31"/>
   ${n(3, i => `<g transform="translate(112 ${130 + i * 140}) skewY(-9.9)"><circle r="58" fill="#0c0c0e" stroke="#48484f" stroke-width="3"/>${n(9, k => `<path d="M0 0C18-10 30-32 22-52 8-50-2-26 0 0Z" fill="#36363c" transform="rotate(${k * 40})"/>`)}<circle r="13" fill="#d22a26"/></g>`)}</g>
   ${titre(['Ça', 'redémarre'], 150, '#1d1d1f', 92)}${petit('Dépannage')}`,
  // 2. Ventilateur sur fond rouge
  `<rect width="600" height="800" fill="url(#rouge)"/><ellipse cx="300" cy="660" rx="230" ry="34" fill="#3d0506" opacity=".55" filter="url(#flou)"/>
   <g transform="translate(300 430)"><rect x="-215" y="-215" width="430" height="430" rx="46" fill="#141416"/><circle r="196" fill="#060607"/>
   ${n(9, k => `<path d="M0-30C70-60 128-120 104-172 40-190-26-140 0-30Z" fill="url(#pale)" transform="rotate(${k * 40})"/>`)}<circle r="52" fill="url(#acier)"/>
   ${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => `<circle cx="${x * 188}" cy="${y * 188}" r="13" fill="#3a3a40"/>`).join('')}</g>${petit('Nettoyage', '#fff')}`,
  // 3. Barrettes de mémoire sur kraft
  `<rect width="600" height="800" fill="#d3bd95"/>${n(3, i => `<g transform="translate(${-30 + i * 34} ${366 + i * 132}) rotate(-14)"><rect x="4" y="12" width="640" height="112" fill="#5b4a2c" opacity=".35" filter="url(#flou)"/><rect width="640" height="112" rx="5" fill="#1a1c1e"/>
   ${n(8, k => `<rect x="${26 + k * 76}" y="20" width="56" height="56" rx="4" fill="#33363a"/><path d="M${32 + k * 76} 30h30" stroke="#777b80" stroke-width="3"/>`)}${n(52, k => `<rect x="${12 + k * 12}" y="94" width="8" height="18" fill="#d9a441"/>`)}</g>`)}
   ${titre(['Plus de', 'mémoire'], 150, '#1d1d1f', 92)}${petit('Amélioration')}`,
  // 4. Câble réseau sur blanc
  `<rect width="600" height="800" fill="url(#blanc)"/><path d="M-20 640C180 700 90 380 300 420S560 560 420 300" fill="none" stroke="#b9b9be" stroke-width="40" opacity=".5" filter="url(#flou)"/>
   <path d="M-20 620C180 680 90 350 300 390S570 520 418 262" fill="none" stroke="#17171a" stroke-width="32"/><path d="M-20 612C180 672 90 342 292 382" fill="none" stroke="#4b4b52" stroke-width="5"/>
   <g transform="translate(398 236) rotate(-29)"><rect x="-34" y="-20" width="68" height="60" rx="8" fill="#17171a"/><rect x="-42" y="-126" width="84" height="112" rx="7" fill="#dfe3e8" stroke="#a9afb8" stroke-width="3"/>${n(8, k => `<rect x="${-33 + k * 8.6}" y="-124" width="5" height="42" fill="#c99a3c"/>`)}<rect x="-15" y="-60" width="30" height="46" rx="4" fill="#b9c0c9"/></g>${petit('Réseau')}`,
  // 5. Ondes rouges sur noir
  `<rect width="600" height="800" fill="#0a0708"/><g fill="none" stroke-linecap="round" transform="translate(300 610)">${n(6, i => { const r = 90 + i * 82; const q = r * .72; return `<path d="M${-q} ${-q}A${r} ${r} 0 0 1 ${q} ${-q}" stroke="#ff3a1d" stroke-width="${34 - i * 2}" opacity="${.5 - i * .07}" filter="url(#flou)"/><path d="M${-q} ${-q}A${r} ${r} 0 0 1 ${q} ${-q}" stroke="#ff6a3c" stroke-width="${12 - i}" opacity="${1 - i * .15}"/>` })}</g><circle cx="300" cy="610" r="24" fill="#ff7a4c"/><circle cx="300" cy="610" r="60" fill="#ff3a1d" opacity=".4" filter="url(#flou)"/>
   ${T(36, 752, 'Signal', 'font-size="76" font-weight="500" letter-spacing="-3" fill="#f5f5f7"')}${petit('Wi-Fi', '#f5f5f7')}`,
  // 6. Disques empilés sur ciel bleu
  `<rect width="600" height="800" fill="url(#ciel)"/><g transform="translate(300 610)">${n(5, i => `<g transform="translate(${[0, 14, -10, 18, -4][i]} ${-i * 82})"><path d="M-190 0V52A190 58 0 0 0 190 52V0Z" fill="${i % 2 ? '#1b1b1f' : '#e9e7e2'}"/><ellipse rx="190" ry="58" fill="${i % 2 ? '#303036' : '#fbfaf7'}"/><circle cx="-150" cy="50" r="6" fill="#d22a26"/></g>`)}<ellipse cy="-328" cx="-4" rx="60" ry="18" fill="#c9c6bf"/></g>${petit('Sauvegarde', '#fff')}`,
  // 7. Dossiers rouges sur gris
  `<rect width="600" height="800" fill="#c8cdd1"/>${n(4, i => `<g transform="translate(${110 + i * 44} ${470 - i * 100}) rotate(${-16 + i * 5}) skewX(-12)" opacity="${.35 + i * .21}"><path d="M0 26Q0 0 26 0H120L150 34H330Q352 34 352 58V240Q352 262 330 262H24Q0 262 0 240Z" fill="#b51f1c"/><path d="M0 84H352V240Q352 262 330 262H24Q0 262 0 240Z" fill="#e0342e"/></g>`)}
   ${titre(['Vos', 'fichiers'], 668, '#1d1d1f', 92)}${petit('Récupération')}`,
  // 8. Couloir de serveurs
  `<rect width="600" height="800" fill="#160304"/>${n(9, i => { const k = Math.pow(.76, i); const w = 640 * k, h = 860 * k; return `<rect x="${300 - w / 2}" y="${380 - h / 2}" width="${w}" height="${h}" rx="${46 * k}" fill="${i % 2 ? '#2a0506' : '#8f1413'}"/><rect x="${300 - w / 2 + 18 * k}" y="${380 - h / 2}" width="${8 * k}" height="${h}" fill="#ff5a48" opacity=".75"/>` })}<rect width="600" height="800" fill="url(#vignette)"/>
   ${T(36, 752, 'Serveurs', 'font-size="76" font-weight="650" letter-spacing="-3.5" fill="#fff"')}${petit('Entreprises', '#fff')}`,
  // 9. Grand O et circuit
  `<rect width="600" height="800" fill="#eae7e1"/><rect width="372" height="800" fill="#c92c22"/><path d="M186 120C300 120 330 230 330 400S300 680 186 680 42 570 42 400 72 120 186 120ZM186 226C144 226 142 300 142 400S144 574 186 574 230 500 230 400 228 226 186 226Z" fill="#f2efe9"/>
   <g stroke="#1d1d1f" stroke-width="5" fill="none">${n(7, i => `<path d="M${404 + i * 24} 800V${620 - i * 26}l${i % 2 ? 0 : -14} -34V${250 + i * 32}"/><circle cx="${404 + i * 24 + (i % 2 ? 0 : -14)}" cy="${240 + i * 32}" r="9" fill="#eae7e1"/>`)}</g>${petit('Montage').replace('#1d1d1f', '#fff')}`,
]

const defs = `<defs><radialGradient id="rouge" cx=".5" cy=".42" r=".8"><stop stop-color="#e23430"/><stop offset=".6" stop-color="#b01519"/><stop offset="1" stop-color="#5c0609"/></radialGradient>
<linearGradient id="pale" x2="1" y2="1"><stop stop-color="#54545b"/><stop offset="1" stop-color="#17171a"/></linearGradient>
<radialGradient id="acier" cx=".35" cy=".3"><stop stop-color="#fff"/><stop offset=".35" stop-color="#9a9aa2"/><stop offset="1" stop-color="#1d1d20"/></radialGradient>
<linearGradient id="blanc" x2="0" y2="1"><stop stop-color="#fafafa"/><stop offset="1" stop-color="#dcdce0"/></linearGradient>
<linearGradient id="ciel" x2="0" y2="1"><stop stop-color="#1c5f95"/><stop offset="1" stop-color="#7fb8dc"/></linearGradient>
<radialGradient id="vignette" cy=".47"><stop offset=".3" stop-color="#160304" stop-opacity="0"/><stop offset="1" stop-color="#160304" stop-opacity=".8"/></radialGradient>
<filter id="flou" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .9 0"/></filter></defs>`

const nav = await chromium.launch()
const page = await nav.newPage({ viewport: { width: 600, height: 800 } })
for (const [i, corps] of affiches.entries()) {
  await page.setContent(`<style>@font-face{font-family:I;src:url(data:font/woff2;base64,${police()}) format('woff2');font-weight:100 900}body{margin:0;font-family:I}svg{display:block}</style><svg width="600" height="800" font-family="I">${defs}${corps}<rect width="600" height="800" filter="url(#grain)" opacity=".16" style="mix-blend-mode:overlay"/></svg>`)
  await page.evaluate(() => document.fonts.ready)
  // Chromium encode lui-même le WebP : pas de dépendance d'image.
  const png = (await page.screenshot()).toString('base64')
  const webp = await page.evaluate(async d => { const im = new Image(); im.src = 'data:image/png;base64,' + d; await im.decode(); const c = document.createElement('canvas'); c.width = 600; c.height = 800; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/webp', .86).split(',')[1] }, png)
  writeFileSync(new URL(`../public/affiches/${i + 1}.webp`, import.meta.url), Buffer.from(webp, 'base64'))
}
await nav.close()
