import { useRef } from 'react'
import { ScrollTrigger, reduzMovimento, useGSAP } from '../lib/gsap'
import { useRevela } from '../lib/revela'
import SystemDiagram from './SystemDiagram'
import { projetos, outrosProjetos } from '../data/perfil'

// Cartão de projeto: a arquitetura num painel com moldura, e o texto abaixo.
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
      <div className="moldura">
        <div className="painel">
          <SystemDiagram
            ref={diagrama}
            layout={p.arquitetura}
            escondido={!reduzMovimento}
            rotulo={`Arquitetura do projeto ${p.nome}`}
          />
        </div>
      </div>
      <h3>{p.nome}</h3>
      <p className="proj-selo">{p.selo}</p>
      <p>{p.resumo}</p>
      <ul className="proj-stack" aria-label="Tecnologias">
        {p.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <a className="link-circulo" href={p.link} target="_blank" rel="noreferrer">
        <span className="circulo">
          <span className="seta" aria-hidden="true">
            ›
          </span>
        </span>
        {p.linkTexto || 'Ver código no GitHub'}
      </a>
    </article>
  )
}

export default function Projetos() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="section projetos" id="projetos" ref={root}>
      <h2 className="duo titulo-lg sec-topo revela">
        <span className="claro">Projetos</span>
        <br />
        <span className="cinza">Do primeiro endpoint ao sistema em produção.</span>
      </h2>
      <div className="proj-linha">
        {projetos.map((p) => (
          <Cartao key={p.nome} p={p} />
        ))}
      </div>

      <div className="outros">
        <h3 className="rotulo revela">Outros projetos</h3>
        <ul className="lista outros-lista">
          {outrosProjetos.map((p) => (
            <li key={p.nome} className="revela">
              <span className="quando">{p.papel}</span>
              <span className="oque">
                <strong>{p.nome}</strong>
                <span>{p.resumo}</span>
              </span>
              <span className="onde mono">{p.stack.join(', ')}</span>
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
