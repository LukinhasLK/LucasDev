import { useRef } from 'react'
import { useGSAP } from '../lib/gsap'
import { useRevela } from '../lib/revela'
import CabecalhoSecao from './CabecalhoSecao'
import { Seta } from './Glifos'
import { IconeTec } from './IconeTec'
import ProjetoParkFlash, { Decodifica, decodificarAoEntrar } from './ProjetoParkFlash'
import { projetos, outrosProjetos } from '../data/perfil'

// Depois do Park Flash: Comanda Digital e Sobra como linhas largas, e os demais em lista compacta.
const destaques = ['Comanda Digital', 'Sobra'].map((nome) => projetos.find((p) => p.nome === nome)).filter(Boolean)

function Stack({ lista }) {
  return (
    <ul className="stack-mono" aria-label="Tecnologias" translate="no">
      {lista.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  )
}

function Linha({ p }) {
  return (
    <article className="proj-row revela">
      <div>
        <p className="selo mono">{p.selo}</p>
        <h3>{p.nome}</h3>
      </div>
      <div>
        <p>{p.resumo}</p>
        <Stack lista={p.stack} />
        <a className="link-arrow" href={p.link} target="_blank" rel="noopener" data-perdidinho-olha>
          {p.linkTexto || 'Ver código no GitHub'}
          <Seta />
          <span className="sr-only">({p.nome}, abre em nova aba)</span>
        </a>
      </div>
      <div className="pr-metrics">
        {p.metricas.map((m) => (
          <p key={m.legenda}>
            <span className="v">
              <Decodifica texto={m.valor} />
            </span>
            <br />
            <span className="l">{m.legenda}</span>
          </p>
        ))}
      </div>
    </article>
  )
}

export default function Projetos() {
  const root = useRef(null)
  useRevela(root)
  // Números das métricas (ex.: 4, 22, 10) decodificam uma vez ao entrar na tela.
  useGSAP(() => decodificarAoEntrar(root.current.querySelector('#mais-projetos')), { scope: root })

  return (
    <section className="section" id="projetos" aria-labelledby="projetos-titulo" ref={root}>
      <div className="wrap">
        <CabecalhoSecao rota="/projetos" id="projetos-titulo">
          Projetos
        </CabecalhoSecao>

        <ProjetoParkFlash />

        <div className="proj-list" id="mais-projetos">
          {destaques.map((p) => (
            <Linha key={p.nome} p={p} />
          ))}
        </div>

        <div className="outros revela">
          <h3>outros projetos</h3>
          <ul>
            {outrosProjetos.map((p) => (
              <li key={p.nome}>
                <p className="o-name">
                  {p.nome}
                  <span className="o-role mono">{p.papel}</span>
                </p>
                <div className="o-text">
                  <p>{p.resumo}</p>
                  <Stack lista={p.stack} />
                </div>
                <a
                  className="o-link"
                  href={p.link}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${p.nome} no GitHub (abre em nova aba)`}
                  data-perdidinho-olha
                >
                  <span className="ic">
                    <IconeTec nome="GitHub" />
                  </span>
                  GitHub
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
