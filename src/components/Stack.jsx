import { useRef } from 'react'
import { gsap, reduzMovimento, useGSAP } from '../lib/gsap'
import { useRevela } from '../lib/revela'
import { skills } from '../data/perfil'
import { ICONES, LOGOS_STACK } from './icones'

function LogoTec({ nome }) {
  let ic = LOGOS_STACK[nome]
  if (!ic) return null
  if (ic.ref) ic = ICONES[ic.ref]
  return (
    <span className="tec-logo" aria-hidden="true">
      {ic.img ? (
        <img src={ic.img} alt="" width="30" height="30" />
      ) : (
        <svg viewBox={ic.viewBox || '0 0 24 24'}>
          <path d={ic.path} />
        </svg>
      )}
    </span>
  )
}

// Todas as tecnologias em cartões claros, com o logo em tom escuro.
const itens = skills.flatMap((s) => s.itens.map((item) => ({ item, camada: s.camada })))

export default function Stack() {
  const root = useRef(null)
  useRevela(root)

  useGSAP(
    () => {
      if (reduzMovimento) return
      gsap.fromTo('.stack-item', { autoAlpha: 0 }, {
        autoAlpha: 1,
        duration: 0.6,
        stagger: { amount: 0.3 },
        ease: 'power2.out',
        scrollTrigger: { trigger: '.stack-grid', start: 'top 85%', once: true },
      })
    },
    { scope: root },
  )

  return (
    <section className="capitulo capitulo-cinza stack" id="stack" ref={root}>
      <h2 className="titulo revela">Stack.</h2>
      <p className="titulo-lead revela">O que uso todos os dias.</p>
      <ul className="stack-grid" translate="no">
        {itens.map(({ item, camada }) => (
          <li className="stack-item" key={item}>
            <LogoTec nome={item} />
            <strong>{item}</strong>
            <span className="stack-camada">{camada}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
