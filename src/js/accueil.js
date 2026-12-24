import Lenis from 'lenis'
import { RYTHME, S, borne, part, doux, mix, etape, milieu } from './temps.js'
import { particuliers, wifi as reglagesWifi, echanges, machines } from '../contenu.js'

const $ = (q, r = document) => r.querySelector(q)
const $$ = (q, r = document) => [...r.querySelectorAll(q)]
const racine = document.documentElement
const vif = racine.classList.contains('vif')

/* ---- Pastilles coulissantes ---- */
const choix = {}
for (const c of $$('[data-choix]')) {
  const boutons = $$('button', c)
  const poser = (i) => {
    boutons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)))
    c.style.setProperty('--x', boutons[i].offsetLeft + 'px')
    c.style.setProperty('--w', boutons[i].offsetWidth + 'px')
    c.dataset.i = i
  }
  choix[c.dataset.choix] = { poser, boutons, el: c }
  poser(0)
  boutons.forEach((b, i) => b.addEventListener('click', () => { poser(i); c.dispatchEvent(new CustomEvent('choix', { detail: i })) }))
}
const reposer = () => Object.values(choix).forEach((c) => c.poser(+c.el.dataset.i))
document.fonts.ready.then(reposer)
addEventListener('resize', reposer)

choix.offres.el.addEventListener('choix', (e) => $$('.tarifs').forEach((p, i) => { p.hidden = i !== e.detail }))

// Les photos de l'autre onglet arrivent avant le clic : sinon, les cadres restent gris un instant.
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); for (const im of $$('.fiche img')) im.loading = 'eager' } }).observe($('.offres'))

/* Fiches des services : <dialog> natif (Échap, focus rendu au bouton) ; un clic à côté ferme aussi. */
for (const b of $$('[data-fiche]')) b.addEventListener('click', () => document.getElementById(b.dataset.fiche).showModal())
for (const d of $$('.fiche dialog')) d.addEventListener('click', (e) => e.target === d && d.close())

const couleurs = $$('[data-couleur]'), photos = $$('.montage__photo')
// Photos du montage : pièces, assemblage, trois éclairages, test.
const montrerPhoto = (n) => photos.forEach((im, k) => im.classList.toggle('oui', k === n))
const peindre = (i) => {
  couleurs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)))
}
let couleurChoisie = -1
couleurs.forEach((b, i) => b.addEventListener('click', () => { couleurChoisie = i; peindre(i); montrerPhoto(2 + i) }))

const signal = $('.wifi__signal')
const montrerWifi = (i) => {
  signal.style.setProperty('--plein', reglagesWifi[i][1] / 100)
  $('output', signal).textContent = reglagesWifi[i][1] + ' %'
}
choix.wifi.el.addEventListener('choix', (e) => montrerWifi(e.detail))

const montrerMachine = (i) => { $('.machines__detail').textContent = machines[i].detail; $('.machines__prix').textContent = `Dès\u00a0${machines[i].des}` }
choix.machines.el.addEventListener('choix', (e) => montrerMachine(e.detail))

if (vif) recit()

function recit() {
  history.scrollRestoration = 'manual'
  const lenis = new Lenis({ autoRaf: false, lerp: .075 })
  const sections = $$('[data-scene]').map((el) => {
    const [a, b] = el.dataset.scene.split(',').map(Number)
    return { el, a, b, cible: el.dataset.cible ? +el.dataset.cible : Math.max(0, a + .6), revele: $$('[data-titre], [data-texte], [data-bloc]', el) }
  })
  for (const t of $$('[data-titre]')) $$('.l', t).forEach((l, i) => l.style.setProperty('--i', i))
  for (const s of sections) $$('[data-texte], [data-bloc]', s.el).forEach((t, i) => t.style.setProperty('--rang', i % 7))
  for (const b of $$('.services li')) $$('.l', b).forEach((l, i, { length }) => { l.style.setProperty('--i', i); l.style.setProperty('--j', length - 1 - i) })

  let vh = innerHeight, vw = innerWidth, haut = $('.recit').offsetTop
  const horloge = () => (scrollY - haut) / (vh * RYTHME)
  const aller = (p, direct) => lenis.scrollTo(haut + p * vh * RYTHME + 1, direct ? { immediate: true, force: true } : { duration: 2.4 })

  /* Ancres : une scène épinglée n'a pas de position dans la page, on vise son instant. */
  const vers = (hash, direct) => {
    const s = sections.find((x) => x.el.id && '#' + x.el.id === hash)
    if (s) aller(s.cible, direct)
    else { const el = hash.length > 1 && document.getElementById(hash.slice(1)); if (el) lenis.scrollTo(el.id === 'contenu' ? 0 : el, direct ? { immediate: true, force: true } : { duration: 2.4 }) }
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]')
    if (!a || e.metaKey || e.ctrlKey) return
    e.preventDefault()
    history.replaceState(null, '', a.hash)
    vers(a.hash)
  })
  /* Au clavier, prendre le focus dans une scène l'amène à l'écran. */
  document.addEventListener('focusin', (e) => {
    const s = sections.find((x) => x.el.contains(e.target))
    if (s && !s.el.classList.contains('joue')) aller(s.cible)
  })

  /* Boutons qui déplacent le récit à leur étape */
  const services = $$('.services li'), fleche = $('.services__fleche'), detail = $('.services__detail')
  services.forEach((li, i) => $('button', li).addEventListener('click', () => aller(milieu(S.services, services.length, i))))
  const pas = $$('.montage li')
  pas.forEach((li, i) => $('button', li).addEventListener('click', () => aller(milieu(S.montage, pas.length, i))))
  let wifiForce = -1, machineForce = -1
  choix.wifi.el.addEventListener('choix', (e) => { wifiForce = e.detail })
  choix.machines.el.addEventListener('choix', (e) => { machineForce = e.detail })

  const etat = { p: 0, dt: .016, temps: 0, vh, vw, service: 0, wifi: 0, machines: 0, fin: null, prete: false, panneau: { left: 0, right: 0, top: 0, bottom: 0 }, parc: null, montage: null }
  const memo = {}
  // N'écrit dans le DOM que si la valeur change : chaque écriture inutile coûte un recalcul de style.
  const css = (el, prop, v) => { const w = typeof v === 'number' ? +v.toFixed(4) : v, m = (el.memo ??= {}); if (m[prop] !== w) { m[prop] = w; el.style.setProperty(prop, w) } }
  const change = (cle, v, f) => { if (memo[cle] !== v) { memo[cle] = v; f(v) } }

  /* ---- Règles graduées ---- */
  const dpr = Math.min(2, devicePixelRatio || 1)
  const tailles = new Map()
  const graduer = (c, t, droite) => {
    if (!tailles.has(c)) { tailles.set(c, { l: c.clientWidth, h: c.clientHeight }); c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr }
    const m = tailles.get(c), { l, h } = m
    if (!l || Math.abs(m.t - t) * h < .2) return
    m.t = t
    const g = c.getContext('2d')
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, l, h)
    const n = Math.round(h / 10), y0 = t * h
    for (let i = 0; i <= n; i++) {
      const y = (i / n) * (h - 1), d = Math.abs(y - y0), f = Math.exp(-(d * d) / 5000)
      const large = mix(.2, 1, f) * l
      g.fillStyle = `rgba(29,29,31,${mix(.18, .62, f)})`
      g.fillRect(droite ? l - large : 0, Math.round(y), large, 1)
    }
  }
  const regle = $('.regle'), [rServices, rMontage] = [$('.services .reglette canvas'), $('.montage .reglette canvas')]
  const tirer = (e) => lenis.scrollTo((e.clientY / vh) * lenis.limit, { immediate: true })
  regle.addEventListener('pointerdown', (e) => { regle.setPointerCapture(e.pointerId); tirer(e) })
  regle.addEventListener('pointermove', (e) => regle.hasPointerCapture(e.pointerId) && tirer(e))

  /* ---- Une image ---- */
  const slogan = $('.slogan p'), distance = $('.distance'), panneau = $('.montage__panneau'), etapes = $('.montage__etapes'), suite = $('.montage__suite'), vue = $('.montage__vue'), liste = $('.montage ol')
  const mots = $('.pro__mots'), bulles = $('.pro__bulles'), fil = $('.fil'), tours = $$('.fil li'), parc = $('.parc'), vues = $$('.parc > div')
  const saisie = $('.fil__saisie span'), invite = $('.fil__saisie em'), formes = $('.machines__formes'), fin = $('.fin'), ulServices = $('.services ul')
  const dansOffres = $$('[data-vue]')

  function jouer(p) {
    const montrer = (el, oui) => change(el.dataset.k ??= Math.random(), oui, () => el.classList.toggle('vu', oui))
    for (const s of sections) {
      const joue = p >= s.a && p < s.b
      change(s.a, joue, () => { s.el.classList.toggle('joue', joue); if (!joue) s.revele.forEach((r) => montrer(r, false)) })
    }
    for (const s of sections) {
      if (p < s.a - .1 || p > s.b + .1) continue
      let a = s.a + .05, b = s.b - .45
      if (s.el.id === 'entreprises') b = 39
      for (const r of s.revele) if (r !== suite) montrer(r, p >= a && p < b && etat.prete)
    }

    if (p > 8 && p < 17.6) {
      const i = etape(p, ...S.services, services.length)
      etat.service = i
      montrer(fleche, p > 8.4 && p < 16.7)
      change('service', i + ':' + vw + ':' + vh, () => {
        services.forEach((li, k) => {
          li.classList.toggle('oui', k === i)
          li.style.setProperty('--o', k === i ? 1 : Math.max(.12, .72 - Math.abs(k - i) * .1))
          k === i ? $('button', li).setAttribute('aria-current', 'true') : $('button', li).removeAttribute('aria-current')
        })
        const etroit = vw <= 640 && vh >= vw, y = services[i].offsetTop
        const decale = etroit ? Math.max(0, y - services[1].offsetTop) : 0
        ulServices.style.transform = `translateY(${-decale}px)`
        // La flèche disparaît, puis revient une fois la place faite : elle ne traverse jamais les lettres.
        fleche.style.transform = `translateY(${y - decale}px)`
        fleche.firstChild.getAnimations().forEach((a) => a.cancel())
        fleche.firstChild.animate([{ transform: 'translateX(-.35em)', opacity: 0 }, { transform: 'translateX(-.35em)', opacity: 0, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 950, easing: 'ease-out' })
        detail.style.opacity = 0
        clearTimeout(memo.minuteur)
        memo.minuteur = setTimeout(() => { detail.textContent = `${particuliers[i].detail} Dès\u00a0${particuliers[i].des}.`; detail.style.opacity = 1 }, 220)
      })
      graduer(rServices, part(p, ...S.services))
    }

    if (p > 17.4 && p < 20.4) {
      const l = (memo.slogan ??= slogan.offsetWidth)
      css(slogan, 'transform', `translateX(${mix(vw * 1.02, -l - vw * .05, part(p, 17.65, 20.25))}px)`)
    }

    // Centre de la photo du montage, une fois en place : la pile y plonge.
    if (p > 20 && p < 21.2) etat.montage = memo.montage ??= { x: panneau.offsetLeft + (panneau.offsetWidth - vw) / 2, y: vh / 2 - panneau.offsetTop - panneau.offsetHeight / 2 }
    if (p > 20.2 && p < 31) {
      const entre = doux(part(p, 20.45, 21.1)), sort = doux(part(p, 30.35, 30.65))
      css(panneau, 'transform', `translateY(${(1 - entre) * vh}px)`)
      css(panneau, 'clip-path', sort ? `inset(0 0 ${sort * 100}% 0 round 1.25rem)` : 'none')
      if (entre === 1) etat.panneau = memo.panneau ??= panneau.getBoundingClientRect()
      const i = etape(p, ...S.montage, 4)
      const test = part(p, 25.7, 26) * (1 - part(p, 27.4, 27.8))
      css(panneau, '--test', test)
      montrer(etapes, p > 21 && p < 27.6)
      montrer(suite, p > 27.9 && p < 29.9)
      change('pas', i + ':' + vh, () => {
        pas.forEach((li, k) => li.classList.toggle('oui', k === i))
        const max = Math.max(0, liste.offsetHeight - vue.clientHeight)
        liste.style.transform = `translateY(${-borne(pas[i].offsetTop - vue.clientHeight * .28, 0, max)}px)`
      })
      // L'éclairage suit le défilement tant que la personne n'en a pas choisi un.
      const k = couleurChoisie >= 0 ? couleurChoisie : etape(p, 24.2, 25.7, 3)
      change('couleur', k, peindre)
      change('photo', i === 2 ? 2 + k : [0, 1, 0, 5][i], montrerPhoto)
      graduer(rMontage, part(p, ...S.montage))
    }

    if (p > 30.5 && p < 35.2) change('wifi', etape(p, ...S.wifi, 4), (i) => { wifiForce = -1; choix.wifi.poser(i); montrerWifi(i) })
    etat.wifi = wifiForce >= 0 ? wifiForce : memo.wifi ?? 0

    if (p > 34.5 && p < 43.6) {
      const vient = doux(part(p, 36.2, 36.7)), ouvre = doux(part(p, 37.7, 38.5)), tard = doux(part(p, 38.4, 39)), depart = part(p, 42.9, 43.3)
      css(mots, '--ouvre', ouvre); css(bulles, '--vient', vient);
      css(fil, '--vient', vient)
      for (const el of [fil, parc]) { css(el, '--ouvre', ouvre); css(el, '--tard', tard); css(el, '--part', depart) }
      // Le Wi-Fi se referme en une fenêtre, et la fiche du parc prend sa place.
      const devoile = doux(part(p, 35.5, 36.05))
      css(parc, '--vient', 1); css(parc, 'clip-path', devoile < 1 ? `inset(0 0 ${(1 - devoile) * 100}% 0 round 1.25rem)` : 'none')
      if (!ouvre) etat.parc = memo.parc ??= parc.getBoundingClientRect()
      const x = part(p, ...S.echanges) * echanges.length, i = Math.min(echanges.length - 1, Math.floor(x)), dans = x - i
      const commence = p > 38.1, repond = dans > .4
      change('tour', `${i}${commence}${repond}`, () => {
        tours.forEach((t, k) => {
          t.classList.toggle('oui', commence && k === i)
          t.classList.toggle('vieux', k < i)
          t.classList.toggle('loin', k < i - 1)
          t.classList.toggle('repondu', k < i || (k === i && repond))
        })
        vues.forEach((v, k) => v.classList.toggle('oui', k === i))
      })
      // La question suivante se tape à la fin de chaque échange.
      const suivant = echanges[i + 1]?.dit ?? ''
      const tape = suivant.slice(0, Math.round(part(dans, .68, .98) * suivant.length))
      change('tape', tape, () => { saisie.textContent = tape; invite.hidden = !!tape })
    }

    // Le titre part vers le haut avec le Mac, qui ne lui passe plus dessus.
    if (p > 44.8 && p < 48.4) css(distance, 'transform', `translateY(${-doux(part(p, 47.2, 47.8)) * vh * 1.1}px)`)

    if (p > 47.4 && p < 52) {
      montrer(formes, p > 47.9 && p < 51.4)
      change('machines', etape(p, ...S.machines, 5), (i) => { machineForce = -1; choix.machines.poser(i); montrerMachine(i) })
      etat.machines = machineForce >= 0 ? machineForce : memo.machines ?? 0
      etat.cadreMachine = memo.cadreMachine ??= formes.getBoundingClientRect()
    }
    if (p > 50) {
      for (const d of dansOffres) { const r = d.getBoundingClientRect(); montrer(d, r.top < vh * .88 && r.bottom > 0) }
      const r = fin.getBoundingClientRect()
      etat.fin = r.top < vh && r.bottom > 0 ? r.top + r.height / 2 : null
    } else etat.fin = null
  }

  /* ---- Scène 3D, chargée après le premier affichage ---- */
  let scene = null
  const compteur = $('.chargeur span')
  const fini = () => {
    if (etat.prete) return
    racine.classList.remove('charge')
    lenis.start()
    etat.prete = true
    for (const c in memo) if (c !== 'minuteur') delete memo[c]
    if (location.hash) vers(location.hash, true)
  }
  lenis.stop()
  scrollTo(0, 0)
  // Le site ne reste jamais bloqué sur le chargeur.
  const secours = setTimeout(fini, 6000)
  import('./scene.js')
    .then((m) => m.creer($('.scene'), (t) => { compteur.textContent = Math.round(t * 100) }, () => { scene = null; racine.classList.add('sans-3d') }))
    .then((s) => { scene = s; scene.taille(vw, vh) })
    .catch((e) => { racine.classList.add('sans-3d'); console.info('Scène 3D désactivée :', e.message) })
    .finally(() => { clearTimeout(secours); fini() })

  addEventListener('resize', () => {
    const p = horloge()
    // Sur mobile, la barre d'adresse change la hauteur sans changer la largeur : on ne recale pas.
    const large = innerWidth !== vw
    tailles.clear()
    delete memo.slogan
    delete memo.cadreMachine
    delete memo.panneau
    delete memo.montage
    delete memo.parc
    vw = innerWidth; vh = $('.recit__plateau').offsetHeight; haut = $('.recit').offsetTop
    etat.vw = vw; etat.vh = vh
    scene?.taille(vw, vh)
    if (large) aller(p, true)
  })
  vh = etat.vh = $('.recit__plateau').offsetHeight

  requestAnimationFrame(function image(t) {
    requestAnimationFrame(image)
    lenis.raf(t)
    etat.p = horloge()
    etat.dt = Math.min(.1, t / 1000 - etat.temps)
    etat.temps = t / 1000
    jouer(etat.p)
    graduer($('canvas', regle), borne(scrollY / Math.max(1, lenis.limit)), true)
    scene?.dessiner(etat)
  })
  // Prise de test (tests/navigateur.mjs) : position exacte, sans inertie.
  if (window.__essai) window.__aller = (p) => aller(p, true)
}
