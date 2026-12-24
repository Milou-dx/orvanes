// Légendes du clavier AZERTY, gravées sur les touches par appareils.py : node scripts/touches.mjs <image.png>
import { chromium } from 'playwright'
const nav = await chromium.launch(), page = await nav.newPage({ viewport: { width: 4325, height: 1775 } })
await page.goto(new URL('touches.html', import.meta.url).href)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: process.argv[2] })
await nav.close()
