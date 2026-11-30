import { useRef } from 'react'
import { useRevela } from '../lib/revela'
import ProjetoParkFlash from './ProjetoParkFlash'
import { projetos, outrosProjetos } from '../data/perfil'

// Depois do Park Flash (estudo de caso acima): Sobra primeiro, por causa de testes, Flyway e Docker.
const destaques = ['Sobra', 'Comanda Digital'].map((nome) => projetos.find((p) => p.nome === nome)).filter(Boolean)

// Só valor numérico ganha o estilo grande; o resto vira linha de fatos em texto.
const ehNumero = (m) => /^\d+([.,]\d+)?$/.test(m.valor)

function Cartao({ p }) {
  const numeros = p.metricas.filter(ehNumero)
  const fatos = p.metricas.filter((m) => !ehNumero(m))
  return (
    <article className="proj-card revela">
      <h4>{p.nome}</h4>
      <p className="proj-selo">{p.selo}</p>
      {numeros.length > 0 && (
        <dl className="proj-numeros">
          {numeros.map((m) => (
            <div key={m.legenda}>
              <dt>{m.legenda}</dt>
              <dd>{m.valor}</dd>
            </div>
          ))}
        </dl>
      )}
      {fatos.length > 0 && (
        <p className="proj-fatos">{fatos.map((m) => `${m.valor}: ${m.legenda}`).join(' · ')}</p>
      )}
      <p>{p.resumo}</p>
      <ul className="proj-stack" aria-label="Tecnologias" translate="no">
        {p.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <a className="link-azul" href={p.link} target="_blank" rel="noreferrer" data-perdidinho-olha>
        {p.linkTexto || 'Ver código no GitHub'} <span className="seta" aria-hidden="true">›</span>
      </a>
    </article>
  )
}

export default function Projetos() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="capitulo capitulo-cinza projetos" id="projetos" aria-labelledby="projetos-titulo" ref={root}>
      <h2 className="titulo revela" id="projetos-titulo">
        Projetos.
      </h2>
      <p className="titulo-lead revela">Do primeiro endpoint ao sistema em produção.</p>

      <ProjetoParkFlash />

      <div className="outros" id="mais-projetos">
        <h3 className="revela">Outros projetos em destaque</h3>
        <div className="proj-grade">
          {destaques.map((p) => (
            <Cartao key={p.nome} p={p} />
          ))}
        </div>
      </div>

      <div className="outros">
        <h3 className="revela">Mais no GitHub</h3>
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
              <a className="acao" href={p.link} target="_blank" rel="noreferrer" data-perdidinho-olha>
                GitHub
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
