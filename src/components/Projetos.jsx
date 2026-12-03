import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useFade } from './useFade'
import CabecalhoSecao from './CabecalhoSecao'
import { Seta } from './Glifos'
import ProjetoParkFlash from './ProjetoParkFlash'
import { IconeTec } from './IconeTec'
import { projetos, outrosProjetos } from '../data/perfil'

// Abas (padrão ARIA tabs): Park Flash / Comanda Digital / Sobra.
// O painel do Park Flash mantém o id #park-flash (Nav, Hero e o guia apontam para ele).
const abas = projetos.map((p, i) => ({
  p,
  tab: `aba-${i}`,
  painel: i === 0 ? 'park-flash' : `painel-${i}`,
}))

function Chips({ lista, compacto }) {
  return (
    <ul className={`sx-chips${compacto ? ' sx-chips--sm' : ''}`} aria-label="Tecnologias" translate="no">
      {lista.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  )
}

function Painel({ aba, ativo, children }) {
  const { p, tab, painel } = aba
  return (
    <div
      className={`sx-painel${children ? ' sx-painel--telas' : ''}`}
      role="tabpanel"
      id={painel}
      aria-labelledby={tab}
      hidden={!ativo}
    >
      <div className="sx-painel-txt">
        <p className="sx-selo mono">{p.selo}</p>
        <h3 className="sx-serif">{p.nome}</h3>
        <p className="sx-lead">{p.resumo}</p>
        {p.papel && (
          <p className="sx-papel">
            <span className="mono">Meu papel</span>
            {p.papel}
          </p>
        )}
        <Chips lista={p.stack} />
        <a className="sx-link" href={p.link} target="_blank" rel="noopener" data-perdidinho-olha>
          {p.linkTexto || 'Ver código no GitHub'}
          <Seta />
          <span className="sr-only">({p.nome}, abre em nova aba)</span>
        </a>
      </div>
      {children}
      <dl className="sx-metricas">
        {p.metricas.map((m) => (
          <div key={m.legenda}>
            <dt className="sx-serif">{m.valor}</dt>
            <dd>{m.legenda}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export default function Projetos() {
  const root = useRef(null)
  const botoes = useRef([])
  const [i, setI] = useState(0)
  useFade(root)

  // Links para #park-flash (Hero, guia) abrem a aba do Park Flash antes de rolar.
  useEffect(() => {
    const aoClicar = (e) => {
      const a = e.target.closest?.('a[href="#park-flash"]')
      if (a) flushSync(() => setI(0))
    }
    document.addEventListener('click', aoClicar, true)
    return () => document.removeEventListener('click', aoClicar, true)
  }, [])

  const ir = (n) => {
    const novo = (n + abas.length) % abas.length
    setI(novo)
    botoes.current[novo]?.focus()
  }
  const aoTeclar = (e) => {
    const mapa = {
      ArrowRight: i + 1,
      ArrowLeft: i - 1,
      Home: 0,
      End: abas.length - 1,
    }
    if (!(e.key in mapa)) return
    e.preventDefault()
    ir(mapa[e.key])
  }

  return (
    <section className="section" id="projetos" aria-labelledby="projetos-titulo" ref={root}>
      <div className="wrap">
        <CabecalhoSecao numero="01" rotulo="Projetos" id="projetos-titulo">
          Projetos
        </CabecalhoSecao>

        <div className="sx-abas" data-fade>
          <div className="sx-tablist" role="tablist" aria-label="Projetos" onKeyDown={aoTeclar}>
            {abas.map((a, n) => (
              <button
                key={a.tab}
                ref={(el) => (botoes.current[n] = el)}
                type="button"
                role="tab"
                id={a.tab}
                aria-selected={i === n}
                aria-controls={a.painel}
                tabIndex={i === n ? 0 : -1}
                onClick={() => setI(n)}
              >
                {a.p.nome}
              </button>
            ))}
          </div>
          {abas.map((a, n) => (
            <Painel key={a.tab} aba={a} ativo={i === n}>
              {n === 0 ? <ProjetoParkFlash /> : null}
            </Painel>
          ))}
        </div>

        <div className="sx-outros" id="mais-projetos">
          <h3 className="sx-serif" data-fade>
            Outros projetos
          </h3>
          <ul className="sx-o-lista">
            {outrosProjetos.map((p, k) => (
              <li className="sx-o-item" key={p.nome} data-fade>
                <div className="sx-o-cab">
                  <span className="sx-o-num mono" aria-hidden="true">
                    {String(k + 1).padStart(2, '0')}
                  </span>
                  <h4 className="sx-o-nome">{p.nome}</h4>
                  <p className="sx-o-papel mono">{p.papel}</p>
                </div>
                <div className="sx-o-txt">
                  <p>{p.resumo}</p>
                  <Chips lista={p.stack} compacto />
                </div>
                <a
                  className="sx-o-link"
                  href={p.link}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${p.nome} no GitHub (abre em nova aba)`}
                  data-perdidinho-olha
                >
                  <IconeTec nome="GitHub" />
                  GitHub
                  <Seta />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
