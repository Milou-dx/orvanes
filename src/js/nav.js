const nav = document.querySelector('.nav')
const bouton = nav.querySelector('.nav__menu')
const menu = nav.querySelector('.menu')

const ouvrir = (oui) => {
  menu.hidden = !oui
  bouton.setAttribute('aria-expanded', String(oui))
}
bouton.addEventListener('click', () => ouvrir(menu.hidden))
menu.addEventListener('click', (e) => e.target.closest('a') && ouvrir(false))
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { ouvrir(false); bouton.focus() } })
addEventListener('pointerdown', (e) => { if (!nav.contains(e.target)) ouvrir(false) })

// La barre se cache en descendant et revient en remontant.
let avant = scrollY
addEventListener('scroll', () => {
  const y = scrollY
  if (Math.abs(y - avant) < 6) return
  nav.classList.toggle('nav--cachee', y > avant && y > 80 && menu.hidden)
  avant = y
}, { passive: true })

// Le bouton s'étire vers la souris.
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  for (const b of document.querySelectorAll('.bouton')) {
    const tirer = (g, d) => { b.style.setProperty('--tire-g', g); b.style.setProperty('--tire-d', d) }
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width - .5) * 16
      tirer(Math.max(0, -x).toFixed(1), Math.max(0, x).toFixed(1))
    })
    b.addEventListener('pointerleave', () => tirer(0, 0))
  }
}
