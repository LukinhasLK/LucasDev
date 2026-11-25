import { useRef } from 'react'
import { gsap, SplitText, irPara, reduzMovimento, useGSAP } from '../lib/gsap'
import SystemDiagram from './SystemDiagram'
import Magnetic from './Magnetic'
import Animacao from './Animacao'
import { perfil, arquiteturaHero } from '../data/perfil'

export default function Hero({ pronto }) {
  const root = useRef(null)
  const diagrama = useRef(null)

  useGSAP(
    () => {
      if (reduzMovimento) return
      if (!pronto) {
        gsap.set('.hero-anim', { autoAlpha: 0 })
        return
      }
      const titulo = SplitText.create('.hero-title', { type: 'lines,words', mask: 'lines' })
      const tl = gsap.timeline()
      tl.set('.hero-anim', { autoAlpha: 1 })
        .from(titulo.lines, { yPercent: 110, duration: 1.1, stagger: 0.1, ease: 'expo.out' })
        .from('.hero-status', { autoAlpha: 0, y: 10, duration: 0.5 }, 0.1)
        .from('.hero-meta > *', { autoAlpha: 0, y: 18, stagger: 0.08, duration: 0.7, ease: 'power3.out' }, 0.45)
        .to(
          '.hero-role',
          { duration: 1, scrambleText: { text: perfil.cargo, chars: '01', speed: 0.5 } },
          0.45,
        )
        .add(diagrama.current.intro(), 0.35)
        .from('.hero-dev', { scale: 0.5, y: 40, autoAlpha: 0, duration: 0.9, ease: 'back.out(1.7)' }, 1.1)

      // O diagrama se afasta levemente ao rolar.
      gsap.to('.hero-diagram', {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })
    },
    { scope: root, dependencies: [pronto], revertOnUpdate: true },
  )

  return (
    <section className="hero" id="inicio" ref={root}>
      <div className="hero-text">
        {perfil.disponivel && (
          <p className="hero-status hero-anim">
            <span className="pulse" aria-hidden="true" />
            Disponível para novos projetos
          </p>
        )}
        <h1 className="hero-title hero-anim">{perfil.frase}</h1>
        <div className="hero-meta hero-anim">
          <p className="hero-role">{perfil.cargo}</p>
          <p className="hero-sobre">{perfil.sobre}</p>
          <div className="hero-ctas">
            <Magnetic
              href="#contato"
              className="btn btn-accent"
              onClick={(e) => {
                e.preventDefault()
                irPara('#contato')
              }}
            >
              Vamos conversar
            </Magnetic>
            <a
              href="#projetos"
              className="link"
              onClick={(e) => {
                e.preventDefault()
                irPara('#projetos')
              }}
            >
              Ver projetos
            </a>
          </div>
        </div>
      </div>

      <figure className="hero-diagram hero-anim">
        <SystemDiagram
          ref={diagrama}
          layout={arquiteturaHero}
          escondido={!reduzMovimento}
          rotulo="Diagrama de um back-end: cliente, API, fila, cache e banco de dados"
        />
        <Animacao
          src="/lottie/celular.lottie"
          rotulo="Mão segurando um celular com ícones de aplicativos ao redor"
          className="hero-dev"
          entrada={false}
        />
        <figcaption>Passe o mouse nos blocos para ver as ligações.</figcaption>
      </figure>
    </section>
  )
}
