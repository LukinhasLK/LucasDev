import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother, ScrambleTextPlugin)

if (import.meta.env.DEV && typeof window !== 'undefined') {
  window.__gsap = { gsap, ScrollTrigger, ScrollSmoother }
}

// Quem pediu ao sistema para reduzir animações vê o site completo, sem movimento.
export const reduzMovimento =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Rola até um seletor (e leva o foco junto, para quem usa teclado)
// ou até uma posição em pixels.
// Enquanto a página rola por um clique no menu, o menu não deve se esconder.
// "alvo" é o elemento que recebeu foco pelo menu (o ScrollSmoother não deve rolar até ele).
export const navegacao = { ate: 0, alvo: null }

// Fica true quando a altura da página mudou e ainda não houve refresh.
export const layout = { sujo: false }

export function irPara(destino) {
  navegacao.ate = performance.now() + 2500
  const smoother = ScrollSmoother.get()
  if (typeof destino === 'number') {
    if (smoother) smoother.scrollTo(destino, true)
    else window.scrollTo({ top: destino, behavior: reduzMovimento ? 'auto' : 'smooth' })
    return
  }
  const alvo = document.querySelector(destino)
  if (!alvo) return
  if (smoother) {
    // Só remede se a altura mudou desde o último refresh; refresh trava o clique.
    if (layout.sujo) {
      ScrollTrigger.refresh()
      layout.sujo = false
    }
    smoother.scrollTo(alvo, true, 'top 72px')
  }
  else alvo.scrollIntoView({ behavior: reduzMovimento ? 'auto' : 'smooth' })
  // O foco vem depois da rolagem; o onFocusIn do smoother ignora este alvo.
  if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1')
  navegacao.alvo = alvo
  alvo.focus({ preventScroll: true })
  requestAnimationFrame(() => { navegacao.alvo = null })
  history.replaceState(null, '', destino)
}

export { gsap, ScrollTrigger, ScrollSmoother, useGSAP }
