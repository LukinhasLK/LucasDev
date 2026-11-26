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

// Todas as tecnologias numa grade com linhas finas; a camada aparece em mono.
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
    <section className="section stack" id="stack" ref={root}>
      <h2 className="duo titulo-lg sec-topo revela">
        <span className="claro">Stack</span>
        <br />
        <span className="cinza">O que uso todos os dias.</span>
      </h2>
      <ul className="stack-grid" translate="no">
        {itens.map(({ item, camada }) => (
          <li className="stack-item" key={item}>
            <LogoTec nome={item} />
            <div>
              <strong>{item}</strong>
              <br />
              <span className="mono">{camada}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
