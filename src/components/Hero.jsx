import { useEffect, useRef, useState } from 'react'
import { gsap, SplitText, irPara, reduzMovimento, useGSAP } from '../lib/gsap'
import SystemDiagram from './SystemDiagram'
import Magnetic from './Magnetic'
import Logo from './Logo'
import { perfil, arquiteturaHero, logHero, projetos, outrosProjetos, skills, cursos } from '../data/perfil'

const NUMEROS = [
  { legenda: 'Projetos', valor: projetos.length + outrosProjetos.length },
  { legenda: 'Tecnologias', valor: skills.reduce((t, s) => t + s.itens.length, 0) },
  { legenda: 'Certificados', valor: cursos.length },
  { legenda: 'Horas de estudo', valor: Math.floor(cursos.reduce((t, c) => t + (c.horas || 0), 0)) },
]

// Log de requisições simulado: uma linha nova entra a cada pouco tempo.
function Log({ ativo }) {
  const [linhas, setLinhas] = useState(() =>
    logHero.slice(0, 6).map((l, i) => ({ id: i, l, ms: 4 + ((i * 17) % 48) })),
  )
  const prox = useRef(6)
  const lista = useRef(null)

  // A linha nova entra suavemente.
  useGSAP(
    () => {
      if (reduzMovimento) return
      const nova = lista.current?.querySelector('.log-novo')
      if (nova) gsap.fromTo(nova, { autoAlpha: 0, y: -8 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' })
    },
    { scope: lista, dependencies: [linhas] },
  )

  useEffect(() => {
    if (!ativo || reduzMovimento) return
    const t = setInterval(() => {
      const i = prox.current++
      setLinhas((atual) => [
        { id: i, l: logHero[i % logHero.length], ms: 3 + Math.floor(Math.random() * 55) },
        ...atual.slice(0, 5),
      ])
    }, 1800)
    return () => clearInterval(t)
  }, [ativo])

  return (
    <ul className="log" aria-hidden="true" translate="no" ref={lista}>
      {linhas.map(({ id, l: [metodo, rota, status], ms }, k) => (
        <li key={id} className={k === 0 && id >= 6 ? 'log-novo' : ''}>
          <span>{metodo}</span>
          <span className="rota">{rota}</span>
          <span className={status >= 400 ? 'erro' : ''}>{status}</span>
          <span className="tempo">{ms}ms</span>
        </li>
      ))}
    </ul>
  )
}

export default function Hero({ pronto }) {
  const root = useRef(null)
  const diagrama = useRef(null)
  const [pausado, setPausado] = useState(false)
  const [primeiro, ...resto] = perfil.nome.split(' ')

  useGSAP(
    () => {
      if (reduzMovimento) return
      if (!pronto) {
        gsap.set('.hero-anim', { autoAlpha: 0 })
        return
      }
      const titulo = SplitText.create('.hero-title', { type: 'lines', mask: 'lines' })
      const tl = gsap.timeline()
      tl.set('.hero-anim', { autoAlpha: 1 })
        .fromTo(titulo.lines, { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out' })
        .fromTo(
          '.hero-sobre, .hero-ctas',
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out' },
          0.35,
        )
        .fromTo('.hero-produto', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: 'expo.out' }, 0.5)
        .add(diagrama.current.intro(), 0.9)
        .fromTo(
          '.painel-numeros dd',
          { textContent: 0 },
          {
            textContent: (i, el) => Number(el.dataset.valor),
            snap: { textContent: 1 },
            duration: 1.6,
            stagger: 0.1,
            ease: 'power2.out',
          },
          1,
        )
    },
    { scope: root, dependencies: [pronto], revertOnUpdate: true },
  )

  return (
    <section className="hero" id="inicio" ref={root}>
      <h1 className="hero-title duo titulo-xl hero-anim">
        <span className="linha claro">
          {primeiro} {resto.join(' ')}.
        </span>
        <span className="linha cinza">{perfil.frase}</span>
      </h1>
      <p className="hero-sobre hero-anim">{perfil.sobre}</p>
      <div className="hero-ctas hero-anim">
        <Magnetic
          href="#contato"
          className="btn btn-claro"
          onClick={(e) => {
            e.preventDefault()
            irPara('#contato')
          }}
        >
          Vamos conversar <span className="seta">›</span>
        </Magnetic>
        <a
          href="#projetos"
          className="btn btn-contorno"
          onClick={(e) => {
            e.preventDefault()
            irPara('#projetos')
          }}
        >
          Ver projetos
        </a>
        {perfil.curriculo && (
          <a className="link hero-cv" href={perfil.curriculo} download>
            Baixar currículo (PDF)
          </a>
        )}
      </div>

      <div className="hero-produto moldura hero-anim">
        <div className="painel">
          <div className="painel-topo">
            <span className="painel-marca">
              <Logo className="painel-logo" interativo={false} />
              <span className="painel-nome">{perfil.nome}</span>
            </span>
            <span className="painel-acoes">
              <span className="painel-status">
                <span className="ponto-online" aria-hidden="true" />
                {perfil.local}
              </span>
              {!reduzMovimento && (
                <button
                  type="button"
                  className="painel-pausa"
                  aria-label={pausado ? 'Retomar animação' : 'Pausar animação'}
                  aria-pressed={pausado}
                  onClick={() => {
                    const p = !pausado
                    setPausado(p)
                    diagrama.current?.pausar(p)
                  }}
                >
                  {pausado ? (
                    <svg viewBox="0 0 14 14" aria-hidden="true">
                      <path d="M3 1.5v11l9-5.5Z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 14 14" aria-hidden="true">
                      <path d="M3 1.5h2.8v11H3zM8.2 1.5H11v11H8.2z" />
                    </svg>
                  )}
                </button>
              )}
            </span>
          </div>
          <div className="painel-corpo">
            <div className="painel-diagrama">
              <SystemDiagram
                ref={diagrama}
                layout={arquiteturaHero}
                escondido={!reduzMovimento}
                rotulo="Diagrama de um back-end: cliente, Spring Boot, Kafka, PostgreSQL e Quarkus"
              />
            </div>
            <div className="painel-log">
              <p className="painel-log-titulo">requisições (simulação)</p>
              <Log ativo={pronto && !pausado} />
            </div>
          </div>
          <dl className="painel-numeros">
            {NUMEROS.map((n) => (
              <div key={n.legenda}>
                <dt>{n.legenda}</dt>
                <dd data-valor={n.valor}>{n.valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
