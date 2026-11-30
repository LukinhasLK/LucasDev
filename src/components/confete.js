import { reduzMovimento } from '../lib/gsap'

// Confete (porte do Confetti.tsx do pacote): estoura para cima a partir do
// elemento e cai. Propósito: feedback de conquista (copiou o e-mail).
// Só transform/opacity (WAAPI), ~1,7–2,3 s, some sozinho e remove o nó.
// Nunca roda com movimento reduzido nem no modo estático. pointer-events: none.
const CORES = ['#0071e3', '#4ea3f5', '#00468f', '#f6d58a', '#ffd2c4', '#cfe0ff', '#141413']

export function confete(origem) {
  if (reduzMovimento || !origem?.getBoundingClientRect || typeof Element.prototype.animate !== 'function') return
  const r = origem.getBoundingClientRect()
  if (!r.width && !r.height) return
  const ox = r.left + r.width / 2
  const oy = r.top + r.height / 2
  const n = matchMedia('(max-width: 760px)').matches ? 28 : 48
  const caixa = document.createElement('div')
  caixa.className = 'pa-confete'
  caixa.setAttribute('aria-hidden', 'true')
  const corridas = []
  for (let i = 0; i < n; i += 1) {
    const el = document.createElement('i')
    const redondo = i % 3 === 0
    el.style.cssText = `width:${redondo ? 7 : 9}px;height:${redondo ? 7 : 5}px;border-radius:${redondo ? 9999 : 2}px;background:${CORES[i % CORES.length]}`
    caixa.appendChild(el)
    const ang = Math.PI + Math.random() * Math.PI
    const forca = 120 + Math.random() * Math.min(320, innerWidth * 0.35)
    const vx = Math.cos(ang) * forca
    const vy = Math.sin(ang) * forca
    const r0 = Math.random() * 360
    const r1 = r0 + Math.random() * 540 - 270
    const r2 = r1 + Math.random() * 360
    const s = (0.6 + Math.random() * 0.7).toFixed(2)
    const queda = innerHeight * (0.35 + Math.random() * 0.3)
    const deriva = Math.random() * 120 - 60
    const t1 = 550
    const T = t1 + 1200 + Math.random() * 500
    const tf = (x, y, rot) => `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(0)}deg) scale(${s})`
    corridas.push(
      el.animate(
        [
          { transform: tf(ox, oy, r0), easing: 'cubic-bezier(.215,.61,.355,1)' },
          { transform: tf(ox + vx, oy + vy, r1), offset: t1 / T, easing: 'cubic-bezier(.55,.085,.68,.53)' },
          { transform: tf(ox + vx + deriva, oy + vy + queda, r2) },
        ],
        { duration: T, fill: 'forwards' },
      ),
      el.animate([{ opacity: 1 }, { opacity: 1, offset: (T - 300) / T }, { opacity: 0 }], { duration: T, fill: 'forwards' }),
    )
  }
  document.body.appendChild(caixa)
  Promise.all(corridas.map((a) => a.finished.catch(() => null))).then(() => caixa.remove())
}
