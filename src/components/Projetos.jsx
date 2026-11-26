import { useRef } from 'react'
import { useRevela } from '../lib/revela'
import { projetos, outrosProjetos } from '../data/perfil'

// O Park Flash já aparece no topo; aqui ficam os outros projetos principais.
const destaques = projetos.filter((p) => !/park flash/i.test(p.nome))

function Cartao({ p }) {
  return (
    <article className="proj-card revela">
      <h3>{p.nome}</h3>
      <p className="proj-selo">{p.selo}</p>
      <dl className="proj-numeros">
        {p.metricas.map((m) => (
          <div key={m.legenda}>
            <dt>{m.legenda}</dt>
            <dd>{m.valor}</dd>
          </div>
        ))}
      </dl>
      <p>{p.resumo}</p>
      <ul className="proj-stack" aria-label="Tecnologias" translate="no">
        {p.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <a className="link-azul" href={p.link} target="_blank" rel="noreferrer">
        {p.linkTexto || 'Ver código no GitHub'} <span className="seta" aria-hidden="true">›</span>
      </a>
    </article>
  )
}

export default function Projetos() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="capitulo projetos" id="projetos" ref={root}>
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
