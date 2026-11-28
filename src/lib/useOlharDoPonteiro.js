import { useEffect } from 'react'
import { gsap } from './gsap'

// Olhos do Perdidinho que seguem o ponteiro. Escreve só em .pa-mira (transform)
// e lê o olhar do roteiro em .pa-olhar, para que o total (olhar + mira) aponte
// para o ponteiro enquanto ele está recente. Sem state, sem re-render.
// mouse/pen: seguem pelo pointermove. touch: só olham o ponto tocado (pointerdown).
const RECENTE = 900 // ms
const ALCANCE = 280 // px até a força máxima
const TAU_SEGUE = 90
const TAU_VOLTA = 200
const ESCALA_X = 3.2
const ESCALA_Y = 2.6
const ORBITA_Y = 0.85

export function useOlharDoPonteiro(svgRef, { ativo = true } = {}) {
  useEffect(() => {
    const svg = svgRef.current
    if (!ativo || !svg) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const mira = svg.querySelector('.pa-mira')
    const olhar = svg.querySelector('.pa-olhar')
    if (!mira || !olhar) return

    const ponteiro = { x: 0, y: 0, quando: -Infinity }
    const atual = { x: 0, y: 0 }
    let rodando = false

    const tick = (_t, dt) => {
      const segue = performance.now() - ponteiro.quando < RECENTE
      let alvoX = 0
      let alvoY = 0
      if (segue) {
        const r = svg.getBoundingClientRect()
        const dx = ponteiro.x - (r.left + 0.44 * r.width)
        const dy = ponteiro.y - (r.top + 0.55 * r.height)
        const dist = Math.hypot(dx, dy)
        if (dist > 0.5) {
          const forca = Math.min(1, dist / ALCANCE)
          const ux = (dx / dist) * forca
          const uy = (dy / dist) * forca * ORBITA_Y
          // Total desejado menos o roteiro atual.
          alvoX = ux * ESCALA_X - gsap.getProperty(olhar, 'x')
          alvoY = uy * ESCALA_Y - gsap.getProperty(olhar, 'y')
        }
      }
      const k = 1 - Math.exp(-dt / (segue ? TAU_SEGUE : TAU_VOLTA))
      atual.x += (alvoX - atual.x) * k
      atual.y += (alvoY - atual.y) * k
      if (!segue && Math.abs(atual.x) < 0.01 && Math.abs(atual.y) < 0.01) {
        atual.x = atual.y = 0
        gsap.set(mira, { x: 0, y: 0 })
        parar()
        return
      }
      gsap.set(mira, { x: atual.x, y: atual.y })
    }
    function parar() {
      if (rodando) gsap.ticker.remove(tick)
      rodando = false
    }
    const marcar = (e) => {
      ponteiro.x = e.clientX
      ponteiro.y = e.clientY
      ponteiro.quando = performance.now()
      if (!rodando) {
        rodando = true
        gsap.ticker.add(tick)
      }
    }
    const aoMover = (e) => {
      if (e.pointerType === 'touch' || svg.contains(e.target)) return
      marcar(e)
    }
    const aoTocar = (e) => {
      if (e.pointerType === 'touch' && !svg.contains(e.target)) marcar(e)
    }

    window.addEventListener('pointermove', aoMover, { passive: true })
    window.addEventListener('pointerdown', aoTocar, { passive: true })
    return () => {
      window.removeEventListener('pointermove', aoMover)
      window.removeEventListener('pointerdown', aoTocar)
      parar()
      gsap.set(mira, { clearProps: 'transform' })
    }
  }, [svgRef, ativo])
}
