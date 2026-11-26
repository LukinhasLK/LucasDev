import { useRef } from 'react'
import { gsap, irPara, reduzMovimento, ScrollSmoother, useGSAP } from '../lib/gsap'
import Magnetic from './Magnetic'
import Celular from './Celular'
import { perfil, projetos, tourParkFlash } from '../data/perfil'

const parkFlash = projetos.find((p) => /park flash/i.test(p.nome))

const telaCelular = [{ src: tourParkFlash.passos[0].celular, alt: tourParkFlash.passos[0].celularAlt }]

// Primeira tela no jeito de página de produto: nome, frase e o Park Flash grande.
// Ao rolar, o celular se endireita e cresce.
export default function Hero({ pronto }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (reduzMovimento) return
      if (!pronto) {
        gsap.set('.hero-anim', { autoAlpha: 0 })
        return
      }
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .fromTo(
          '.hero-nome, .hero-frase, .hero-sobre, .hero-ctas',
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.07 },
        )
        .fromTo('.hero-palco', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out' }, 0.3)

      gsap.fromTo(
        '.hero-palco-3d',
        { scale: 0.88, y: 50, rotationX: 14, transformPerspective: 1600, transformOrigin: '50% 0%' },
        {
          scale: 1,
          y: 0,
          rotationX: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-palco',
            start: 'top 85%',
            end: 'top 20%',
            scrub: ScrollSmoother.get() ? true : 0.3,
          },
        },
      )
    },
    { scope: root, dependencies: [pronto], revertOnUpdate: true },
  )

  return (
    <section className="hero capitulo" id="inicio" ref={root}>
      <h1 className="hero-nome hero-anim">{perfil.nome}</h1>
      <p className="hero-frase hero-anim">{perfil.frase}</p>
      <p className="hero-sobre hero-anim">{perfil.sobre}</p>
      <div className="hero-ctas hero-anim">
        <Magnetic
          href="#contato"
          className="btn btn-azul btn-lg"
          onClick={(e) => {
            e.preventDefault()
            irPara('#contato')
          }}
        >
          Vamos conversar
        </Magnetic>
        {perfil.curriculo && (
          <a className="link-azul" href={perfil.curriculo} download>
            Baixar currículo <span className="seta" aria-hidden="true">›</span>
          </a>
        )}
      </div>

      <figure className="hero-palco hero-anim">
        <div className="hero-palco-3d">
          <Celular telas={telaCelular} className="hero-celular" prioridade />
        </div>
        <figcaption className="hero-legenda">
          Park Flash, sistema de estacionamento que construí e que está em produção.
          {parkFlash?.link && (
            <a className="link-azul" href={parkFlash.link} target="_blank" rel="noreferrer">
              {parkFlash.linkTexto || 'Conhecer'} <span className="seta" aria-hidden="true">›</span>
            </a>
          )}
        </figcaption>
      </figure>
    </section>
  )
}
