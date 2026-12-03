import { gsap, reduzMovimento, ScrollTrigger, useGSAP } from '../lib/gsap'

// Única animação de entrada das seções: fade + 12px de subida, 700 ms, em lote
// (stagger de 80 ms, no máximo 4 itens por vez). Marque os elementos com [data-fade].
// Sem movimento (prefers-reduced-motion ou ?estatico) nada é escondido nem movido.
export function useFade(scope) {
  useGSAP(
    () => {
      if (reduzMovimento) return
      const el = scope.current
      const alvos = gsap.utils.toArray('[data-fade]', el)
      if (!alvos.length) return
      gsap.set(alvos, { opacity: 0, y: 12 })
      ScrollTrigger.batch(alvos, {
        start: 'top 92%',
        once: true,
        batchMax: 4,
        interval: 0.08,
        onEnter: (lote) =>
          gsap.to(lote, {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'expo.out',
            stagger: 0.08,
            overwrite: true,
            clearProps: 'transform',
          }),
      })
      // Foco por teclado antes de rolar: mostra na hora.
      const mostrar = (e) => {
        const alvo = e.target.closest?.('[data-fade]')
        if (alvo) gsap.to(alvo, { opacity: 1, y: 0, duration: 0.2, overwrite: true, clearProps: 'transform' })
      }
      el.addEventListener('focusin', mostrar)
      return () => el.removeEventListener('focusin', mostrar)
    },
    { scope },
  )
}
