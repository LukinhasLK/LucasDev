import { useRef } from 'react'
import { gsap, reduzMovimento, useGSAP } from '../lib/gsap'
import { skills, projetos, outrosProjetos, usoCurriculo, tambemUso, conceitos, estudando } from '../data/perfil'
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

// "Java 21" conta como "Java" ao cruzar com a stack dos projetos.
const base = (t) => t.replace(/\s+\d+(\.\d+)*$/, '').toLowerCase()

// Nomes dos projetos cuja stack tem alguma das tecnologias (principais primeiro).
export function projetosCom(techs) {
  const alvo = techs.map((t) => t.toLowerCase())
  const nomes = [...projetos, ...outrosProjetos]
    .filter((p) => p.stack.some((s) => alvo.includes(base(s))))
    .map((p) => p.nome)
  for (const t of techs) nomes.push(...(usoCurriculo[t] || []))
  return [...new Set(nomes)]
}

// Só entra quem aparece na stack de algum projeto (ou no currículo, via usoCurriculo).
const itens = skills
  .flatMap((s) => s.itens.map((item) => ({ item, camada: s.camada, onde: projetosCom([item]) })))
  .filter((i) => i.onde.length > 0)

function Pilulas({ titulo, lista, tracejada }) {
  return (
    <div className="grupo revela">
      <h3>{titulo}</h3>
      <ul className={`pilulas${tracejada ? ' pilulas-estudo' : ''}`} translate="no">
        {lista.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  )
}

export default function Stack() {
  const root = useRef(null)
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
    <div className="skills-bloco stack" id="stack" ref={root}>
      <h3 className="sub-titulo revela">Uso em projeto</h3>
      <ul className="stack-grid" translate="no">
        {itens.map(({ item, onde }) => (
          <li className="stack-item" key={item}>
            <LogoTec nome={item} />
            <strong>{item}</strong>
            <span className="stack-camada">
              em <b>{onde.join(' · ')}</b>
            </span>
          </li>
        ))}
      </ul>
      <div className="grupos">
        <Pilulas titulo="Também uso" lista={tambemUso} />
        <Pilulas titulo="Como trabalho" lista={conceitos} />
        <Pilulas titulo="Estudando agora" lista={estudando} tracejada />
      </div>
    </div>
  )
}
