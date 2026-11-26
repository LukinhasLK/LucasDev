import { useRef } from 'react'
import { ScrollTrigger, reduzMovimento, useGSAP } from '../lib/gsap'
import { useRevela } from '../lib/revela'
import SystemDiagram from './SystemDiagram'
import { projetos, outrosProjetos } from '../data/perfil'

// O Park Flash já aparece no topo; aqui ficam os outros projetos principais.
const destaques = projetos.filter((p) => !/park flash/i.test(p.nome))

function Cartao({ p }) {
  const root = useRef(null)
  const diagrama = useRef(null)

  useGSAP(
    () => {
      if (reduzMovimento) return
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top 80%',
        once: true,
        onEnter: () => diagrama.current?.intro(),
      })
    },
    { scope: root },
  )

  return (
    <article className="proj-card revela" ref={root}>
      <div className="proj-diagrama">
        <SystemDiagram
          ref={diagrama}
          layout={p.arquitetura}
          escondido={!reduzMovimento}
          rotulo={`Arquitetura do projeto ${p.nome}`}
        />
      </div>
      <h3>{p.nome}</h3>
      <p className="proj-selo">{p.selo}</p>
      <p>{p.resumo}</p>
      <ul className="proj-stack" aria-label="Tecnologias" translate="no">
        {p.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <a className="link-azul" href={p.link} target="_blank" rel="noreferrer">
        {p.linkTexto || 'Ver código no GitHub'} <span className="seta">›</span>
      </a>
    </article>
  )
}

export default function Projetos() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="capitulo capitulo-cinza projetos" id="projetos" ref={root}>
      <h2 className="titulo revela">Mais projetos.</h2>
      <p className="titulo-lead revela">Do primeiro endpoint ao sistema completo.</p>
      <div className="proj-grade">
        {destaques.map((p) => (
          <Cartao key={p.nome} p={p} />
        ))}
      </div>

      <div className="outros">
        <h3 className="revela">Outros projetos no GitHub</h3>
        <ul className="lista">
          {outrosProjetos.map((p) => (
            <li key={p.nome} className="revela">
              <span className="quando">{p.papel}</span>
              <span className="oque">
                <strong>{p.nome}</strong>
                <span>{p.resumo}</span>
              </span>
              <span className="onde" translate="no">
                {p.stack.join(', ')}
              </span>
              <a className="acao" href={p.link} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
