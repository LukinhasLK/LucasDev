import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { SplitText } from 'gsap/SplitText'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin'
import { Flip } from 'gsap/Flip'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger,
  ScrollSmoother,
  SplitText,
  DrawSVGPlugin,
  MotionPathPlugin,
  ScrambleTextPlugin,
  MorphSVGPlugin,
  Flip,
)

if (import.meta.env.DEV && typeof window !== 'undefined') {
  window.__gsap = { gsap, ScrollTrigger, ScrollSmoother }
}

// Quem pediu ao sistema para reduzir animações vê o site completo, sem movimento.
export const reduzMovimento =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function irPara(seletor) {
  const alvo = document.querySelector(seletor)
  if (!alvo) return
  const smoother = ScrollSmoother.get()
  if (smoother) smoother.scrollTo(alvo, true, 'top 72px')
  else alvo.scrollIntoView({ behavior: reduzMovimento ? 'auto' : 'smooth' })
}

export { gsap, ScrollTrigger, ScrollSmoother, SplitText, Flip, useGSAP }
