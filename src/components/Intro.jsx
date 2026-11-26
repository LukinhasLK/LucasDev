import { useEffect, useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { perfil } from '../data/perfil'

// Abertura em "cortina" (~1,2 s): o nome sobe em letras grandes, uma faixa
// azul passa e a cortina sobe revelando o site, que já começa a se montar.
// Clicar, rolar ou apertar uma tecla pula a abertura.
export default function Intro({ onRevelar, onFim }) {
  const root = useRef(null)
  const linha = useRef(null)
  const [primeiro, ...resto] = perfil.nome.split(' ')

  useGSAP(
    () => {
      const tl = gsap.timeline({ onComplete: onFim })
      linha.current = tl

      tl.fromTo('.cortina-linha span', { yPercent: 110 }, {
        yPercent: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'expo.out',
      })
        .fromTo('.cortina-cargo', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, 0.25)
        .fromTo('.cortina-faixa', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.inOut' }, 0.2)
        .addLabel('sair', 0.85)
        .add(() => onRevelar(), 'sair')
        .to('.cortina-linha span', { yPercent: -110, duration: 0.4, stagger: 0.05, ease: 'power3.in' }, 'sair')
        .to('.cortina-cargo', { autoAlpha: 0, duration: 0.2 }, 'sair')
        .to('.cortina-faixa', { scaleX: 0, transformOrigin: 'right center', duration: 0.4, ease: 'expo.in' }, 'sair')
        .to(root.current, { yPercent: -100, duration: 0.75, ease: 'expo.inOut' }, 'sair+=0.15')
    },
    { scope: root },
  )

  // Qualquer interação pula direto para a saída da cortina.
  useEffect(() => {
    const pular = () => {
      const tl = linha.current
      if (tl && tl.time() < tl.labels.sair) tl.seek('sair')
    }
    const eventos = ['pointerdown', 'wheel', 'touchstart', 'keydown']
    eventos.forEach((ev) => window.addEventListener(ev, pular, { once: true, passive: true }))
    return () => eventos.forEach((ev) => window.removeEventListener(ev, pular))
  }, [])

  return (
    <div className="cortina" ref={root} aria-hidden="true">
      <div className="cortina-nome">
        <p className="cortina-linha">
          <span>{primeiro}</span>
        </p>
        <p className="cortina-linha">
          <span>{resto.join(' ')}</span>
        </p>
        <span className="cortina-faixa" />
        <p className="cortina-cargo">{perfil.cargo}</p>
      </div>
    </div>
  )
}
