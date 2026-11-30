import { useRef } from 'react'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { gsap, reduzMovimento, ScrollTrigger, useGSAP } from '../lib/gsap'

gsap.registerPlugin(ScrambleTextPlugin)

const CARACTERES = 'abcdefghijklmnopqrstuvwxyz/'
// Enquanto a intro roda, o logo do nav fica com .is-waiting (Nav.jsx);
// o App chama ScrollTrigger.refresh() quando libera o site.
const liberado = () => !document.querySelector('.nav-logo.is-waiting')
const LIMITE_ESPERA = 5000

// Cabeçalho de seção: rota em mono (verbo + caminho + status) e o título.
// Ao entrar na tela (uma vez só), a rota "responde": o caminho é digitado
// em ~0,25 s, o 200 salta e o título entra. Tudo termina em 0,5 s.
// O leitor de tela lê o caminho de uma cópia estável (sr-only); o 200 é decorativo.
export default function CabecalhoSecao({ verbo = 'GET', rota, id, children, className = '' }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (reduzMovimento) return
      const el = root.current
      const rotaEl = el.querySelector('.rota')
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
      tl.fromTo('.verb', { opacity: 0 }, { opacity: 1, duration: 0.12, ease: 'none' }, 0)
        .set(rotaEl, { opacity: 1 }, 0.02)
        .to(rotaEl, { duration: 0.24, ease: 'none', scrambleText: { text: rota, chars: CARACTERES, speed: 2 } }, 0.02)
        .fromTo('.status', { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.2, ease: 'back.out(2.6)' }, 0.22)
        .fromTo('h2', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3 }, 0.18)
      gsap.set(rotaEl, { opacity: 0 })

      let timer
      const tocar = () => {
        if (tl.progress() > 0) return
        clearTimeout(timer)
        ScrollTrigger.removeEventListener('refresh', aoRefresh)
        rotaEl.textContent = '' // "digita" a partir do vazio; a largura já está reservada em ch
        tl.play()
      }
      const aoRefresh = () => liberado() && tocar()
      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter: () => {
          if (liberado()) return tocar()
          ScrollTrigger.addEventListener('refresh', aoRefresh)
          timer = setTimeout(tocar, LIMITE_ESPERA)
        },
      })
      return () => {
        clearTimeout(timer)
        ScrollTrigger.removeEventListener('refresh', aoRefresh)
      }
    },
    { scope: root },
  )

  return (
    <header className={`sec-head ${className}`} ref={root}>
      <p className="route mono">
        <span className="verb">{verbo}</span>
        <span className="rota" aria-hidden="true" style={{ minWidth: `${rota.length}ch` }}>
          {rota}
        </span>
        <span className="sr-only">{rota}</span>
        <span className="status" aria-hidden="true">
          200
        </span>
      </p>
      <h2 id={id}>{children}</h2>
    </header>
  )
}
