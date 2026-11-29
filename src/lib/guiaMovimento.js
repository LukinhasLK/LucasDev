import { gsap, ScrollTrigger } from './gsap'
import { REACOES, olharPara, reagir } from '../components/perdidinhoGestos'
import '../guia-movimento.css'

// Movimento do Perdidinho guia (só no chunk lazy). Camadas do <svg> do dock:
//   .pa-entrada  voo/pouso (aqui)   .pa-reacao  gesto (reagir)   .pa-olhar  olhar (olharPara)
// Pop do balão, troca de fala e saída ficam no CSS (guia-movimento.css).
// Sem loop e sem timer que esconda algo; matar() desfaz tudo (fechar, unmount, StrictMode).

const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const estreito = () => matchMedia('(max-width: 760px)').matches
const BASE = '50% 100%'
const MARGEM_DOCK = 20 // right/bottom do .guia no guia.css
const FOLGA = 24 // distância mínima até o celular do palco

// Direção normalizada (-0.85..0.85) do centro do svg até o elemento.
function mirar(svg, el) {
  const a = svg.getBoundingClientRect()
  const b = el?.getBoundingClientRect()
  if (!b?.width) return null
  const dx = b.left + b.width / 2 - (a.left + a.width / 2)
  const dy = b.top + b.height / 2 - (a.top + a.height / 2)
  const d = Math.hypot(dx, dy) || 1
  return { x: (dx / d) * 0.85, y: (dy / d) * 0.85 }
}

const ALVOS = { palco: '#park-flash .celular', cta: '#contato .btn-azul' }

export function criarMovimento(svg, raiz) {
  const ctx = gsap.context(() => {})
  let espera = null
  let clone = null
  let fimEntrada = 0
  let atual = null // heading com data-guia-atual (barra de destaque no CSS)
  const desmarcar = () => {
    atual?.removeAttribute('data-guia-atual')
    atual = null
  }
  // Destaque do passo: o primeiro título dentro do alvo (h1/h2 da seção, h3 dos cartões
  // ou do Park Flash) ou, se não houver, o h2 da seção que o contém.
  const marcar = (alvo) => {
    const el = alvo && document.querySelector(alvo)
    const t = el?.matches('h1,h2,h3') ? el : el?.querySelector('h1,h2,h3') || el?.closest('section')?.querySelector('h1,h2')
    if (t === atual) return
    desmarcar()
    if (!t) return
    t.setAttribute('data-guia-atual', '')
    atual = t
  }
  const entrada = svg.querySelector('.pa-entrada')
  const tirarClone = () => {
    clone?.remove()
    clone = null
  }

  // Pouso: amassa e volta com mola.
  const pousar = (tl) =>
    tl
      .to(entrada, { scaleX: 1.08, scaleY: 0.86, duration: 0.08, ease: 'power2.in', transformOrigin: BASE })
      .to(entrada, { scaleX: 1, scaleY: 1, duration: 0.3, ease: 'back.out(3)', clearProps: 'transform' })

  return {
    // Uma vez por abertura. Mini do Hero visível: voa um clone até o dock (FLIP em arco).
    // Senão, o Perdidinho do dock cai no canto e pousa.
    entrar() {
      if (reduz()) return
      ctx.add(() => {
        const mini = document.querySelector('#inicio .hero-mini')
        const de = mini?.getBoundingClientRect()
        const para = svg.getBoundingClientRect()
        const tl = gsap.timeline()
        if (de?.width && de.top >= 0 && de.bottom <= innerHeight && para.width) {
          clone = mini.cloneNode(true)
          clone.setAttribute('class', 'pa guia-voo')
          clone.querySelector('[id]')?.removeAttribute('id') // o gradiente segue o do mini
          Object.assign(clone.style, { left: `${de.left}px`, top: `${de.top}px`, width: `${de.width}px`, height: `${de.height}px` })
          document.body.append(clone)
          raiz.style.setProperty('--guia-atraso', '520ms')
          gsap.set(entrada, { opacity: 0 })
          tl.to(clone, { x: para.left - de.left, scale: para.width / de.width, duration: 0.6, ease: 'power2.inOut' }, 0)
            .to(clone, { y: para.top - de.top, duration: 0.6, ease: 'back.in(1.2)' }, 0)
            .add(() => {
              tirarClone()
              gsap.set(entrada, { opacity: 1 })
            })
        } else {
          tl.fromTo(entrada, { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.32, ease: 'power2.in' })
        }
        pousar(tl)
        fimEntrada = performance.now() + tl.duration() * 1000
      })
    },

    // Cada `parada` (e o clique no mascote): olha para o alvo e faz o gesto, uma vez.
    // Durante o voo, espera o pouso. Com reduced motion o olhar não move e o gesto só troca os olhos.
    parada(fala) {
      if (!fala) return
      if (fala.alvo) marcar(fala.alvo) // o clique no mascote não traz alvo e não mexe no destaque
      espera?.kill()
      const resto = Math.max(0, fimEntrada - performance.now()) / 1000
      espera = gsap.delayedCall(resto, () =>
        ctx.add(() => {
          let o = fala.olhar
          if (typeof o === 'string') o = mirar(svg, document.querySelector(ALVOS[o])) || { x: 0, y: -0.6 }
          if (o) olharPara(svg, o.x, o.y, 0.2)
          const i = REACOES.indexOf(fala.gesto)
          if (i >= 0) reagir(svg, i)
        }),
      )
    },

    matar() {
      espera?.kill()
      tirarClone()
      desmarcar()
      raiz.style.removeProperty('--guia-atraso')
      ctx.revert()
    },
  }
}

// Passo do Park Flash no desktop: se o dock à direita ficaria sobre (ou a 24 px de)
// um celular do palco, pede 'esquerda'. Medido pelo ScrollTrigger (em sincronia com
// o smoother e com o pin). Devolve a limpeza.
export function vigiarLado(raiz, aoMudar) {
  let id = 0
  const cruza = (c, esq, w, h) => {
    const larg = document.documentElement.clientWidth
    const l = esq ? MARGEM_DOCK : larg - MARGEM_DOCK - w
    const base = innerHeight - MARGEM_DOCK
    return c.right + FOLGA > l && c.left - FOLGA < l + w && c.bottom + FOLGA > base - h && c.top - FOLGA < base
  }
  const medir = () => {
    id = 0
    let lado = 'direita'
    if (!estreito()) {
      const w = raiz.offsetWidth
      const h = raiz.offsetHeight
      const cels = [...document.querySelectorAll(ALVOS.palco)].map((e) => e.getBoundingClientRect())
      if (cels.some((c) => cruza(c, false, w, h)) && !cels.some((c) => cruza(c, true, w, h))) lado = 'esquerda'
    }
    aoMudar(lado)
  }
  const agendar = () => (id ||= requestAnimationFrame(medir))
  const art = document.querySelector('#park-flash')
  const st = art && ScrollTrigger.create({ trigger: art, start: 'top bottom', end: 'bottom top', onUpdate: agendar, onToggle: agendar })
  addEventListener('resize', agendar)
  agendar()
  return () => {
    cancelAnimationFrame(id)
    st?.kill()
    removeEventListener('resize', agendar)
  }
}
