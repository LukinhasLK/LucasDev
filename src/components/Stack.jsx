import { useRef } from 'react'
import { gsap, reduzMovimento, useGSAP } from '../lib/gsap'
import { skills } from '../data/perfil'
import Animacao from './Animacao'

// Habilidades organizadas como camadas de um sistema.
export default function Stack() {
  const root = useRef(null)

  useGSAP(
    () => {
      if (reduzMovimento) return
      gsap.utils.toArray('.layer').forEach((layer) => {
        gsap
          .timeline({ scrollTrigger: { trigger: layer, start: 'top 85%', once: true } })
          .from(layer.querySelector('.layer-rule'), { scaleX: 0, duration: 0.9, ease: 'expo.inOut' })
          .from(layer.querySelector('h3'), { autoAlpha: 0, x: -14, duration: 0.5 }, 0.2)
          .from(layer.querySelectorAll('li'), { autoAlpha: 0, y: 10, stagger: 0.04, duration: 0.4 }, 0.3)
      })
    },
    { scope: root },
  )

  return (
    <section className="stack section" id="stack" ref={root}>
      <header className="section-head">
        <div className="stack-title">
          <Animacao src="/lottie/backend.lottie" rotulo="Terminal com engrenagem girando" className="stack-ilu" />
          <h2 className="section-title">Stack</h2>
        </div>
        <p className="section-lead">O que uso para levar uma ideia do primeiro endpoint até produção.</p>
      </header>
      <div className="layers">
        {skills.map((s) => (
          <div className="layer" key={s.camada}>
            <span className="layer-rule" aria-hidden="true" />
            <h3>{s.camada}</h3>
            <ul>
              {s.itens.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
