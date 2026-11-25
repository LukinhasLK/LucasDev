import { gsap, reduzMovimento, useGSAP } from './gsap'

// Movimento discreto no estilo do Polar: elementos com a classe "revela"
// sobem um pouco e aparecem quando entram na tela.
export function useRevela(scope) {
  useGSAP(
    () => {
      if (reduzMovimento) return
      gsap.utils.toArray('.revela', scope.current).forEach((el) => {
        gsap.from(el, {
          autoAlpha: 0,
          y: 24,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        })
      })
    },
    { scope },
  )
}
