import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, ScrollSmoother, reduzMovimento, useGSAP } from '../lib/gsap'
import SystemDiagram from './SystemDiagram'
import Animacao from './Animacao'
import { projetos } from '../data/perfil'

// Seção fixa na tela: ao rolar, o diagrama se transforma na arquitetura de cada projeto.
export default function Projetos() {
  const root = useRef(null)
  const diagrama = useRef(null)
  const gatilho = useRef(null)
  const indice = useRef(0)
  const [ativo, setAtivo] = useState(0)
  const n = projetos.length

  useGSAP(
    () => {
      if (reduzMovimento) return
      gatilho.current = ScrollTrigger.create({
        trigger: '.proj-stage',
        start: 'top top',
        end: `+=${n * 85}%`,
        pin: true,
        onUpdate: (self) => {
          const i = Math.min(n - 1, Math.floor(self.progress * n * 0.999))
          if (i !== indice.current) {
            indice.current = i
            setAtivo(i)
            diagrama.current.goTo(projetos[i].arquitetura)
          }
          gsap.set('.proj-progress span', { scaleY: self.progress })
        },
      })
      ScrollTrigger.create({
        trigger: '.proj-stage',
        start: 'top 65%',
        once: true,
        onEnter: () => diagrama.current.intro(),
      })
    },
    { scope: root },
  )

  // Animação do texto quando o projeto muda.
  useGSAP(
    () => {
      if (reduzMovimento) return
      const tl = gsap.timeline()
      tl.from('.proj-info > *', { autoAlpha: 0, y: 22, stagger: 0.06, duration: 0.6, ease: 'power3.out' })
      root.current.querySelectorAll('.proj-metric strong').forEach((el) => {
        tl.from(el, { duration: 0.9, scrambleText: { text: el.textContent, chars: '0123456789', speed: 0.6 } }, 0.1)
      })
    },
    { scope: root, dependencies: [ativo], revertOnUpdate: true },
  )

  const escolher = (i) => {
    const st = gatilho.current
    if (!st) {
      setAtivo(i)
      diagrama.current.goTo(projetos[i].arquitetura)
      return
    }
    const alvo = st.start + ((st.end - st.start) * (i + 0.5)) / n
    const smoother = ScrollSmoother.get()
    if (smoother) smoother.scrollTo(alvo, true)
    else window.scrollTo({ top: alvo, behavior: 'smooth' })
  }

  const p = projetos[ativo]

  return (
    <section className="projetos" id="projetos" ref={root}>
      <div className="proj-stage">
        <div className="proj-side">
          <div className="proj-head">
            <h2 className="section-title">Projetos</h2>
            <Animacao src="/lottie/plano.lottie" rotulo="Pessoa marcando itens de uma lista de planejamento" className="proj-ilu" />
          </div>
          <ul className="proj-tabs">
            {projetos.map((proj, i) => (
              <li key={proj.nome}>
                <button
                  type="button"
                  className={i === ativo ? 'is-active' : ''}
                  aria-current={i === ativo}
                  onClick={() => escolher(i)}
                >
                  {proj.nome}
                </button>
              </li>
            ))}
          </ul>
          <div className="proj-progress" aria-hidden="true">
            <span />
          </div>

          <article className="proj-info" key={p.nome}>
            <p className="proj-year">{p.selo}</p>
            <h3 className="proj-name">{p.nome}</h3>
            <p className="proj-resumo">{p.resumo}</p>
            <dl className="proj-metrics">
              {p.metricas.map((m) => (
                <div className="proj-metric" key={m.legenda}>
                  <dt>{m.legenda}</dt>
                  <dd>
                    <strong>{m.valor}</strong>
                  </dd>
                </div>
              ))}
            </dl>
            <ul className="proj-stack" aria-label="Tecnologias">
              {p.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <a className="link" href={p.link} target="_blank" rel="noreferrer">
              {p.linkTexto || 'Ver código no GitHub'}
            </a>
          </article>
        </div>

        <figure className="proj-diagram">
          <SystemDiagram
            ref={diagrama}
            layout={projetos[0].arquitetura}
            escondido={!reduzMovimento}
            rotulo="Arquitetura do projeto selecionado"
          />
        </figure>
      </div>
    </section>
  )
}
