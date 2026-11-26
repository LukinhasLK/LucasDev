import { gsap, reduzMovimento, useGSAP } from './gsap'

// Movimento discreto no estilo do Polar: elementos com a classe "revela"
// sobem um pouco e aparecem quando entram na tela.
export function useRevela(scope) {
  useGSAP(
    () => {
      if (reduzMovimento) return
      gsap.utils.toArray('.revela', scope.current).forEach((el) => {
        gsap.fromTo(el, { autoAlpha: 0, y: 12 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          ease: 'power1.inOut',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        })
      })
    },
    { scope },
  )
}
