import { gsap, reduzMovimento, ScrollTrigger, useGSAP } from './gsap'

// Elementos com a classe "revela" sobem um pouco e aparecem quando entram na tela.
// Usa só opacity (não visibility): o conteúdo continua alcançável pelo teclado
// e pelo leitor de tela, e aparece na hora se receber foco antes de rolar.
// O que já está na dobra na carga não espera o scroll: entra logo depois do Hero.
export function useRevela(scope) {
  useGSAP(
    () => {
      if (reduzMovimento) return
      const parar = animarEntradas(scope.current)
      const mostrar = (e) => {
        const el = e.target.closest?.('.revela')
        if (el) gsap.to(el, { opacity: 1, y: 0, duration: 0.2, overwrite: true })
      }
      scope.current.addEventListener('focusin', mostrar)
      return () => {
        parar()
        scope.current?.removeEventListener('focusin', mostrar)
      }
    },
    { scope },
  )
}

// Depois que o site sai da intro, o Hero leva ~0,9 s para entrar;
// a dobra entra quase no fim dele, sem disputar a atenção.
const ATRASO_APOS_HERO = 0.55
// Rede de segurança: a intro libera o site em até 4 s.
const LIMITE_ESPERA = 5000

function animarEntradas(raiz) {
  const tweens = gsap.utils.toArray('.revela', raiz).map((el) =>
    gsap.fromTo(el, { opacity: 0, y: 18 }, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 95%', once: true },
    }),
  )
  if (!tweens.length) return () => {}

  let feito = false
  let timer
  const chamadas = []
  // Mede na hora da liberação (fontes e alturas já assentadas): o que está
  // na dobra e ainda não começou entra sem depender do scroll.
  const tocar = (atraso) => {
    if (feito) return
    feito = true
    clearTimeout(timer)
    ScrollTrigger.removeEventListener('refresh', aoRefresh)
    let n = 0
    tweens.forEach((t) => {
      const el = t.targets()[0]
      if (!t.scrollTrigger || t.progress() > 0) return
      if (el.getBoundingClientRect().top >= window.innerHeight) return
      t.scrollTrigger.kill(false, true) // mata só o gatilho, mantém o tween
      t.pause(0)
      chamadas.push(gsap.delayedCall(atraso + n++ * 0.06, () => t.play()))
    })
  }
  // Enquanto a intro roda, o logo do nav fica com .is-waiting (Nav.jsx).
  // O App chama ScrollTrigger.refresh() quando libera o site.
  const liberado = () => !document.querySelector('.nav-logo.is-waiting')
  const aoRefresh = () => { if (liberado()) tocar(ATRASO_APOS_HERO) }

  ScrollTrigger.addEventListener('refresh', aoRefresh)
  // Sem intro: espera um frame para o refresh inicial e as fontes.
  requestAnimationFrame(() => { if (!feito && liberado()) tocar(ATRASO_APOS_HERO) })
  timer = setTimeout(() => tocar(0), LIMITE_ESPERA)

  return () => {
    feito = true
    clearTimeout(timer)
    ScrollTrigger.removeEventListener('refresh', aoRefresh)
    chamadas.forEach((c) => c.kill())
  }
}
