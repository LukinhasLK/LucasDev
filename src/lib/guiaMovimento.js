import { gsap, ScrollTrigger } from './gsap'
import { REACOES, comemorar, mirarOlhos, olharPara, reagir } from '../components/perdidinhoGestos'
import '../guia-movimento.css'

// Movimento do Perdidinho guia (só no chunk lazy). Camadas do <svg> do dock:
//   .pa-entrada  pouso (aqui)   .pa-reacao  gesto (reagir)   .pa-olhar  olhar (olharPara)
//   .pa-mira     olhar do link explorado (olharLink), somado ao olhar da seção
// Pop do balão, troca de fala e o "dormindo" do silenciado ficam no guia-movimento.css.
// Sem loop e sem timer que esconda algo; matar() desfaz tudo (unmount, StrictMode).

const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const estreito = () => matchMedia('(max-width: 760px)').matches
const BASE = '50% 100%'
const MARGEM_DOCK = 20 // right/bottom do .guia no guia.css
const FOLGA = 24 // distância mínima até o celular do palco
const ACORDAR = 0.6 // s: a piscadela de acordar vence o gesto da fala que vem junto
const PARADA_MAX = 0.6 // s: olharLink espera no máximo isso pelo fim de uma parada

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

export function criarMovimento(svg) {
  const ctx = gsap.context(() => {})
  const entrada = svg.querySelector('.pa-entrada')
  let espera = null
  let fimEntrada = 0
  let acordou = -1e9
  let dormindo = null // null até a 1ª leitura: começar silenciado não "acorda"
  let atual = null // heading com data-guia-atual (barra de destaque no CSS)
  let link = null // link [data-perdidinho-olha] que os olhos seguem agora
  let quadro = 0 // rAF da mira (1 por quadro)
  let esperaLink = null
  let fimParada = 0

  const cancelarMira = () => {
    cancelAnimationFrame(quadro)
    quadro = 0
    esperaLink?.kill()
    esperaLink = null
  }
  // Mira no link atual (medida agora). Só .pa-mira; o olhar da seção fica no .pa-olhar.
  const mirarLink = (atraso = 0) =>
    ctx.add(() => {
      const o = link && mirar(svg, link)
      if (o) mirarOlhos(svg, o.x, o.y, 0.16).delay(atraso)
    })

  const desmarcar = () => {
    atual?.removeAttribute('data-guia-atual')
    atual = null
  }
  // Barra de destaque: o 1º título da seção (id) ou do alvo. Uma por vez.
  const marcar = (alvo) => {
    const el = alvo && document.querySelector(alvo)
    const t = el?.matches('h1,h2,h3') ? el : el?.querySelector('h1,h2,h3') || el?.closest('section')?.querySelector('h1,h2')
    if (t === atual) return
    desmarcar()
    if (!t) return
    t.setAttribute('data-guia-atual', '')
    atual = t
  }

  return {
    // 1ª aparição (o dock só monta depois da 1ª rolagem): cai no canto e amassa ao pousar,
    // ~0,46 s, uma vez. Reduced motion: nada (o CSS faz um fade curto).
    entrar() {
      if (reduz()) return
      ctx.add(() => {
        const tl = gsap
          .timeline()
          .fromTo(entrada, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.18, ease: 'power2.in' })
          .to(entrada, { scaleX: 1.08, scaleY: 0.86, duration: 0.07, ease: 'power2.in', transformOrigin: BASE })
          .to(entrada, { scaleX: 1, scaleY: 1, duration: 0.21, ease: 'back.out(3)', clearProps: 'transform,opacity' })
        fimEntrada = performance.now() + tl.duration() * 1000
      })
    },

    // Barra da seção que está falando; null tira (fala fechada, seção sem fala, silenciado).
    destacar(secao) {
      if (secao) marcar(secao)
      else desmarcar()
    },

    // Cada fala nova: olha para a seção e faz o gesto dela, uma vez (espera o pouso).
    // Reduced motion: o olhar não move e o gesto só troca os olhos (perdidinhoGestos).
    parada(fala) {
      if (!fala) return
      espera?.kill()
      const resto = Math.max(0, fimEntrada - performance.now()) / 1000
      const semGesto = performance.now() - acordou < ACORDAR * 1000
      espera = gsap.delayedCall(resto, () =>
        ctx.add(() => {
          let o = fala.olhar
          if (typeof o === 'string') o = mirar(svg, document.querySelector(ALVOS[o])) || { x: 0, y: -0.6 }
          if (o) olharPara(svg, o.x, o.y, 0.2)
          // Olhando um link: a mira se refaz sobre o novo olhar da seção quando ele assenta.
          if (o && link) mirarLink(0.2)
          let gesto = null
          if (!semGesto && fala.gesto === 'comemorar') gesto = comemorar(svg)
          else if (!semGesto && REACOES.includes(fala.gesto)) gesto = reagir(svg, REACOES.indexOf(fala.gesto))
          fimParada = performance.now() + Math.min(PARADA_MAX, Math.max(o ? 0.2 : 0, gesto?.duration() || 0)) * 1000
        }),
      )
    },

    // Silenciado: o CSS fecha os olhos e encolhe. Ao reativar, acorda com uma piscadela.
    silencio(v) {
      const antes = dormindo
      dormindo = v
      if (v) {
        espera?.kill()
        desmarcar()
        this.soltarOlhar()
        return
      }
      if (antes !== true) return
      acordou = performance.now()
      ctx.add(() => reagir(svg, REACOES.indexOf('piscadela')))
    },

    // Olhos para o link explorado (hover de mouse/caneta ou foco visível), 0,16 s.
    // Só uma mira por quadro e só se o link mudou; espera a parada em curso (<= 0,6 s).
    // Reduced motion e dormindo: inerte.
    olharLink(el) {
      if (!el || el === link || dormindo || reduz()) return
      link = el
      cancelarMira()
      quadro = requestAnimationFrame(() => {
        quadro = 0
        const resto = Math.max(0, fimParada - performance.now()) / 1000
        if (resto) esperaLink = gsap.delayedCall(resto, () => mirarLink())
        else mirarLink()
      })
    },

    // Volta ao olhar da fala atual (o .pa-olhar nunca saiu dele): zera a mira em 0,3 s.
    // O atraso anti-tremor de 250 ms já vem do barramento ('olhar-fim').
    soltarOlhar() {
      cancelarMira()
      if (!link) return
      link = null
      ctx.add(() => mirarOlhos(svg, null, null, 0.3))
    },

    matar() {
      cancelarMira()
      link = null
      espera?.kill()
      desmarcar()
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
