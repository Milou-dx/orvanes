// Ouvre la page prête à jouer. Le site refuse le WebGL dessiné par le processeur ; ici, il n'y a que lui.
export async function ouvrir(nav, url, viewport, { gl = true, ...options } = {}) {
  const page = await nav.newPage({ viewport, ...options })
  const erreurs = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()))
  await page.addInitScript(() => { window.__essai = true })
  if (gl) await page.addInitScript(() => {
    const lire = WebGL2RenderingContext.prototype.getParameter
    WebGL2RenderingContext.prototype.getParameter = function (k) { return k === 37446 ? 'essai' : lire.call(this, k) }
    const vrai = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (t, o) { return vrai.call(this, t, o && { ...o, failIfMajorPerformanceCaveat: false }) }
  })
  await page.goto(url)
  await page.waitForFunction(() => !document.documentElement.classList.contains('charge'), null, { timeout: 20000 })
  await page.waitForTimeout(1500)
  return { page, erreurs }
}
