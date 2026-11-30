import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother)

if (import.meta.env.DEV && typeof window !== 'undefined') {
  window.__gsap = { gsap, ScrollTrigger, ScrollSmoother }
}

// Modo estático (?estatico na URL): tudo já visível, sem abertura nem rolagem
// suave. Serve para importar a página em ferramentas como o html.to.design.
export const modoEstatico =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('estatico')

// Quem pediu ao sistema para reduzir animações vê o site completo, sem movimento.
export const reduzMovimento =
  typeof window !== 'undefined' &&
  (modoEstatico || window.matchMedia('(prefers-reduced-motion: reduce)').matches)

// Rola até um seletor (e leva o foco junto, para quem usa teclado)
// ou até uma posição em pixels.
// Enquanto a página rola por um clique no menu, o menu não deve se esconder.
// "alvo" é o elemento que recebeu foco pelo menu (o ScrollSmoother não deve rolar até ele).
export const navegacao = { ate: 0, alvo: null }

// Fica true quando a altura da página mudou e ainda não houve refresh.
export const layout = { sujo: false }

// Âncoras antigas que apontam para os ids novos (usadas só se o id antigo não existir).
const ALIAS = { '#stack': '#skills', '#o-que-faco': '#skills', '#certificados': '#cursos' }

// Opções: focar (padrão true) move o foco até o alvo; hash (padrão true) grava a URL.
// O tour do Perdidinho usa { focar: false, hash: false }.
// Altura da barra do topo (token --nav-h, 72 px no desktop e 64 px no celular).
const alturaNav = () =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72

export function irPara(destino, { focar = true, hash = true } = {}) {
  navegacao.ate = performance.now() + 2500
  const smoother = ScrollSmoother.get()
  if (smoother) smoother.wrapper().scrollTop = 0
  if (typeof destino === 'number') {
    if (smoother) smoother.scrollTo(destino, true)
    else window.scrollTo({ top: destino, behavior: reduzMovimento ? 'auto' : 'smooth' })
    return
  }
  let alvo = null
  try {
    alvo = document.querySelector(destino) || (ALIAS[destino] && document.querySelector(ALIAS[destino]))
  } catch {
    return
  }
  if (!alvo) return
  if (smoother) {
    // Só remede se a altura mudou desde o último refresh; refresh trava o clique.
    if (layout.sujo) {
      ScrollTrigger.refresh()
      layout.sujo = false
    }
    // Nunca rola para posição negativa (ex.: #conteudo no topo): o smoother
    // pararia de seguir a rolagem no clique seguinte.
    const topo = alturaNav()
    const y = alvo.getBoundingClientRect().top + smoother.scrollTop() - topo
    if (y <= 0) smoother.scrollTo(0, true)
    else smoother.scrollTo(alvo, true, `top ${topo}px`)
  }
  else alvo.scrollIntoView({ behavior: reduzMovimento ? 'auto' : 'smooth' })
  // O foco vem depois da rolagem; o onFocusIn do smoother ignora este alvo.
  if (focar) {
    if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1')
    navegacao.alvo = alvo
    alvo.focus({ preventScroll: true })
    requestAnimationFrame(() => { navegacao.alvo = null })
  }
  if (hash) history.replaceState(null, '', destino)
}

export { gsap, ScrollTrigger, ScrollSmoother, useGSAP }
