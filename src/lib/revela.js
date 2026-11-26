import { gsap, reduzMovimento, useGSAP } from './gsap'

// Elementos com a classe "revela" sobem um pouco e aparecem quando entram na tela.
// Usa só opacity (não visibility): o conteúdo continua alcançável pelo teclado
// e pelo leitor de tela, e aparece na hora se receber foco antes de rolar.
export function useRevela(scope) {
  useGSAP(
    () => {
      if (reduzMovimento) return
      animarEntradas(scope.current)
      const mostrar = (e) => {
        const el = e.target.closest?.('.revela')
        if (el) gsap.to(el, { opacity: 1, y: 0, duration: 0.2, overwrite: true })
      }
      scope.current.addEventListener('focusin', mostrar)
      return () => scope.current?.removeEventListener('focusin', mostrar)
    },
    { scope },
  )
}

function animarEntradas(raiz) {
  gsap.utils.toArray('.revela', raiz).forEach((el) => {
    gsap.fromTo(el, { opacity: 0, y: 12 }, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    })
  })
}
