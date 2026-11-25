import { useRef } from 'react'
import { gsap, reduzMovimento, useGSAP } from '../lib/gsap'
import { skills } from '../data/perfil'
import Animacao from './Animacao'
import { ICONES, LOGOS_STACK } from './icones'

function LogoTec({ nome }) {
  let ic = LOGOS_STACK[nome]
  if (!ic) return null
  if (ic.ref) ic = ICONES[ic.ref]
  return (
    <span className="tec-logo" style={{ '--marca': ic.cor }} aria-hidden="true">
      {ic.img ? (
        <img src={ic.img} alt="" />
      ) : (
      <svg viewBox={ic.viewBox || '0 0 24 24'}>
        <path d={ic.path} />
        {ic.traco && <path className="tec-traco" d={ic.traco} style={{ stroke: ic.corTraco }} />}
      </svg>
      )}
    </span>
  )
}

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
          .from(layer.querySelectorAll('.tec-logo'), { scale: 0, rotation: -30, stagger: 0.04, duration: 0.5, ease: 'back.out(2.5)' }, 0.35)
      })
    },
    { scope: root },
  )

  return (
    <section className="stack section" id="stack" ref={root}>
      <header className="section-head stack-head">
        <div>
          <h2 className="section-title">Stack</h2>
          <p className="section-lead">O que uso para levar uma ideia do primeiro endpoint até produção.</p>
        </div>
        <Animacao src="/lottie/producao.lottie" rotulo="Pessoa trabalhando no notebook com gráficos ao redor" className="stack-ilu" />
      </header>
      <div className="layers">
        {skills.map((s) => (
          <div className="layer" key={s.camada}>
            <span className="layer-rule" aria-hidden="true" />
            <h3>{s.camada}</h3>
            <ul>
              {s.itens.map((item) => (
                <li key={item}>
                  <LogoTec nome={item} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
