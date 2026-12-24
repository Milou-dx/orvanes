import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { N, colonne, pose, mesures } from '../src/js/poses.js'
import { chromium } from 'playwright'
import { ouvrir } from './navigateur.mjs'
import { milieu, S } from '../src/js/temps.js'

// Sert dist/ (npm run build d'abord).
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' }
const serveur = createServer(async (q, r) => {
  const chemin = new URL(q.url, 'http://x').pathname
  const fichier = extname(chemin) ? chemin : chemin.replace(/\/?$/, '/index.html')
  try { const d = await readFile(new URL('../dist' + fichier, import.meta.url)); r.writeHead(200, { 'content-type': TYPES[extname(fichier)] ?? '' }).end(d) } catch { r.writeHead(404).end() }
})
await new Promise((ok) => serveur.listen(0, ok))
const url = `http://localhost:${serveur.address().port}/`
const nav = await chromium.launch()
let echecs = 0
const t = async (nom, fn) => { try { await fn(); console.log('ok', nom) } catch (e) { echecs++; console.log('KO', nom, '\n  ', e.message.split('\n')[0]) } }
const bureau = { width: 1440, height: 900 }, mobile = { width: 390, height: 844 }
const sansScene = { gl: false }
const pret = (page, ms = 900) => page.waitForTimeout(ms)

await Promise.all([
  t('sans carte graphique, le site bascule sur les images et reste complet', async () => {
    const { page, erreurs } = await ouvrir(nav, url, bureau, sansScene)
    assert(await page.evaluate(() => document.documentElement.classList.contains('sans-3d')))
    await page.evaluate(() => window.__aller(4.6)); await pret(page)
    assert(await page.locator('.mur__fixe').isVisible())
    assert.deepEqual(erreurs, [])
  }),
  t('la 3D démarre sans erreur', async () => {
    const { page, erreurs } = await ouvrir(nav, url, { width: 960, height: 520 })
    assert(!(await page.evaluate(() => document.documentElement.classList.contains('sans-3d'))))
    await page.evaluate(() => window.__aller(31.5)); await pret(page)
    // Ce navigateur sans carte graphique est lent : la définition baisse, mais jamais sous celle de l'écran.
    const largeur = () => page.locator('.scene').evaluate((c) => c.width)
    assert(await largeur() >= 960)
    await page.evaluate(() => window.__aller(45)); await pret(page)
    assert(await largeur() >= 960)
    assert.deepEqual(erreurs, [])
  }),
  t('un clic sur un service y amène le récit', async () => {
    const { page } = await ouvrir(nav, url, bureau, sansScene)
    await page.evaluate((p) => window.__aller(p), milieu(S.services, 7, 0)); await pret(page, 1500)
    await page.locator('.services li button').nth(4).click(); await pret(page, 2600)
    assert.equal(await page.locator('.services li.oui .sr').innerText().then((s) => s.trim()), 'Wi-Fi maison')
    assert.match(await page.locator('.services__detail').innerText(), /répéteur/)
  }),
  t('le menu mène à une scène épinglée', async () => {
    const { page } = await ouvrir(nav, url, bureau, sansScene)
    await page.locator('.nav__liens a').nth(2).click(); await pret(page, 3000)
    assert(await page.locator('#entreprises').evaluate((e) => e.classList.contains('joue')))
  }),
  t('aux hauteurs réelles des écrans, aucune photo ne passe sur un texte', async () => {
    for (const [width, height] of [[390, 664], [375, 553], [390, 844], [820, 1180], [1366, 625], [1536, 730]]) {
      const { page } = await ouvrir(nav, url, { width, height }, sansScene), m = mesures(width, height), oeil = height * 1.75
      // Cadre à l'écran de toutes les photos à l'instant p, comparé aux textes visibles.
      for (const [p, textes] of [[0, '.hero__titre .mot, .hero__textes p'], [9.2, null], [10.2, null], [11.4, null], [12.4, null], [13.7, null], [14.9, null], [16.2, null], [51.05, '.machines__mots .mot, .machines__mots p']]) {
        await page.evaluate((p) => window.__aller(p), p); await pret(page, 700)
        const c = await page.evaluate(() => { const r = document.querySelector('.machines__formes').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }), cadre = { x: c.x - width / 2, y: height / 2 - c.y }
        const zones = await page.evaluate((s) => [...document.querySelectorAll(s ?? '.services__detail, .services li button')].flatMap((e) => { const r = document.createRange(); r.selectNodeContents(e); const haut = e.closest('.services__liste')?.getBoundingClientRect().top ?? 0; return [...r.getClientRects()].filter((b) => b.top >= haut - 4).map((b) => [b.left, b.top, b.right, b.bottom]) }).filter((b) => b[3] > b[1] && b[1] < innerHeight), textes)
        for (let i = 0; i < N; i++) {
          const q = pose(i, p, 3, m, { cadre }); if (!q || q[8] < .05) continue
          const k = oeil / (oeil - q[2]), x = width / 2 + q[0] * k, y = height / 2 - q[1] * k, r = q[6] * k * .45 // disque inscrit dans la photo
          const [x0, y0, x1, y1] = p > 8.15 && p < 16.95 ? colonne(m) : [0, 0, width, height] // la scène coupe les photos des services au bord de leur colonne
          const [g, h, dr, ba] = [Math.max(x - r, x0), Math.max(y - r, y0), Math.min(x + r, x1), Math.min(y + r, y1)]
          const touche = g < dr && h < ba ? zones.find(([a, b, c, d]) => dr > a && g < c && ba > b && h < d) : null
          assert(!touche, `${width}×${height}, position ${p} : photo ${i} (${Math.round(x)}, ${Math.round(y)}) sur le texte ${touche?.map(Math.round)}`)
        }
      }
      await page.close()
    }
  }),
  t('en remontant, la barre de menu ne recouvre aucun titre', async () => {
    for (const ecran of [bureau, { width: 390, height: 844 }]) {
      const { page } = await ouvrir(nav, url, ecran, sansScene)
      for (const p of [49.5, 46.5, 36.5, 33]) {
        await page.evaluate((p) => window.__aller(p + .1), p); await pret(page, 300)
        await page.evaluate((p) => window.__aller(p), p); await pret(page, 900)
        const [bas, haut] = await page.evaluate(() => [document.querySelector('.nav__barre').getBoundingClientRect().bottom, document.querySelector('.joue h2').getBoundingClientRect().top])
        assert(bas <= haut, `${ecran.width} px, position ${p} : barre ${bas}, titre ${haut}`)
      }
    }
  }),
  t("revenir d'un bond en haut réaffiche les textes de l'accueil", async () => {
    const { page } = await ouvrir(nav, url, bureau, sansScene)
    await page.evaluate(() => window.__aller(46)); await pret(page)
    await page.evaluate(() => window.__aller(0)); await pret(page, 2500)
    assert.equal(await page.locator('.hero__textes p').first().evaluate((e) => getComputedStyle(e).opacity), '1')
  }),
  t('une adresse avec ancre ouvre la bonne scène', async () => {
    const { page } = await ouvrir(nav, url + '#montage', bureau, sansScene)
    assert(await page.locator('#montage').evaluate((e) => e.classList.contains('joue')))
  }),
  t("le réglage Wi-Fi et l'éclairage du PC répondent au clic", async () => {
    const { page } = await ouvrir(nav, url, bureau, sansScene)
    await page.evaluate(() => window.__aller(31.8)); await pret(page)
    await page.getByRole('button', { name: 'Câble', exact: true }).click()
    assert.equal(await page.locator('.wifi output').innerText(), '100 %')
    await page.evaluate(() => window.__aller(25)); await pret(page)
    await page.getByRole('button', { name: 'Multicolore' }).click()
    assert.match(await page.locator('.montage__photo.oui').getAttribute('src'), /montage\/5/)
  }),
  t('les offres changent entre particuliers et entreprises', async () => {
    const { page } = await ouvrir(nav, url, bureau, sansScene)
    await page.locator('[data-choix=offres] button').nth(1).evaluate((b) => b.click())
    assert.equal(await page.locator('.tarifs:not([hidden]) .fiche > h3').first().innerText(), 'Forfait maintenance')
    for (const f of await page.locator('.fiche > b').all()) assert.match(await f.textContent(), /€/)
    const fiche = page.locator('.tarifs:not([hidden]) .fiche', { hasText: 'Wi-Fi des clients' }).first()
    await fiche.locator('[data-fiche]').evaluate((b) => b.click())
    assert(await fiche.locator('dialog').getByText('QR code').first().isVisible())
    await page.keyboard.press('Escape')
    assert(!(await fiche.locator('dialog').evaluate((d) => d.open)))
  }),
  t('mouvement réduit : tout se lit sans animation ni scène', async () => {
    const { page, erreurs } = await ouvrir(nav, url, bureau, { gl: false, reducedMotion: 'reduce' })
    assert(!(await page.evaluate(() => document.documentElement.classList.contains('vif'))))
    for (const q of ['.hero h1', '.services li:last-child button', '.montage__suite', '.pro__services', '.machines h2']) assert(await page.locator(q).isVisible(), q)
    assert.deepEqual(erreurs, [])
  }),
  t('mobile : menu, Échap, et rien ne déborde en largeur', async () => {
    const { page } = await ouvrir(nav, url, mobile, sansScene)
    await page.locator('.nav__menu').click()
    assert(await page.locator('#menu').isVisible())
    await page.keyboard.press('Escape')
    assert(!(await page.locator('#menu').isVisible()))
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
  }),
  t('téléphone couché : page simple, rien ne déborde', async () => {
    const { page } = await ouvrir(nav, url, { width: 844, height: 390 }, sansScene)
    assert(!(await page.evaluate(() => document.documentElement.classList.contains('vif'))))
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 844)
  }),
  t('chaque lien interne existe', async () => {
    const { page } = await ouvrir(nav, url, bureau, sansScene)
    const liens = await page.$$eval('a[href]', (a) => [...new Set(a.map((x) => x.getAttribute('href')))])
    for (const l of liens) {
      if (l.startsWith('#')) assert(await page.locator(l).count(), l)
      else if (l.startsWith('/')) assert.equal((await fetch(new URL(l, url))).status, 200, l)
    }
  }),
])
await nav.close()
serveur.close()
process.exit(echecs ? 1 : 0)
