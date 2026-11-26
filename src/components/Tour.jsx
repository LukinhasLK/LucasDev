import { useRef, useState } from 'react'
import { gsap, ScrollSmoother, reduzMovimento, useGSAP } from '../lib/gsap'
import { tourParkFlash as tour } from '../data/perfil'

// Park Flash por dentro: o mesmo painel com moldura da primeira tela.
// Ao rolar, as telas trocam por dentro do celular e a lista de passos acompanha.
const passos = tour.passos
const n = passos.length

export default function Tour() {
  const root = useRef(null)
  const linha = useRef(null)
  const atualRef = useRef(0)
  const [atual, setAtual] = useState(0)

  useGSAP(
    () => {
      if (reduzMovimento) return
      const fones = gsap.utils.toArray('.tour-phone img')
      gsap.set(fones, { y: 0, yPercent: 0, scale: 1, filter: 'brightness(1)' })
      gsap.set(fones.slice(1), { yPercent: 100 })

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: '.tour-stage',
          start: 'top top',
          end: `+=${n * 90}%`,
          pin: true,
          scrub: 0.6,
          onUpdate: (self) => {
            gsap.set('.tour-progresso span', { scaleX: self.progress })
            // Pela posição da rolagem (não pela animação, que chega com atraso).
            const i = Math.min(n - 1, Math.max(0, Math.round(self.progress * tl.duration())))
            if (i !== atualRef.current) {
              atualRef.current = i
              setAtual(i)
            }
          },
        },
      })
      linha.current = tl

      for (let i = 1; i < n; i++) {
        const t = i - 0.25
        tl.to(fones[i - 1], { yPercent: -26, scale: 0.94, filter: 'brightness(0.55)', duration: 0.5 }, t)
        tl.fromTo(fones[i], { yPercent: 100 }, { yPercent: 0, duration: 0.5 }, t)
      }
      tl.to({}, { duration: 0.25 })

      // O painel sobe quando a seção chega.
      gsap.fromTo('.tour .moldura', { y: 60, autoAlpha: 0 }, {
        y: 0,
        autoAlpha: 1,
        ease: 'none',
        scrollTrigger: { trigger: '.tour', start: 'top 90%', end: 'top 30%', scrub: 1 },
      })
    },
    { scope: root },
  )

  const irParaPasso = (i) => {
    const tl = linha.current
    const st = tl?.scrollTrigger
    if (!st) {
      setAtual(i)
      return
    }
    const alvo = st.start + (st.end - st.start) * (i / tl.duration())
    const smoother = ScrollSmoother.get()
    if (smoother) smoother.scrollTo(alvo, true)
    else window.scrollTo({ top: alvo, behavior: 'smooth' })
  }

  return (
    <section className={`tour ${reduzMovimento ? 'is-static' : ''}`} id="park-flash" ref={root}>
      <div className="tour-stage">
        <h2 className="duo titulo-md tour-head">
          <span className="claro">{tour.titulo}. </span>
          <span className="cinza">{tour.lead}</span>
        </h2>

        <div className="moldura">
          <div className="painel tour-painel">
            <div className="tour-progresso" aria-hidden="true">
              <span />
            </div>
            <div className="painel-topo">
              <span className="painel-marca">Park Flash</span>
              <span className="painel-status">
                <span className="ponto-online" aria-hidden="true" />
                em produção
              </span>
            </div>

            <div className="tour-corpo">
              <ol className="tour-passos">
                {passos.map((p, i) => (
                  <li key={p.titulo} className={i === atual ? 'is-active' : ''}>
                    <button type="button" onClick={() => irParaPasso(i)} aria-current={i === atual}>
                      <span className="tour-num">{String(i + 1).padStart(2, '0')}</span>
                      <span className="tour-passo-titulo">{p.titulo}</span>
                      <span className="tour-passo-texto">{p.texto}</span>
                    </button>
                  </li>
                ))}
              </ol>

              <div className="tour-vitrine">
                <div className="tour-phone">
                  <div className="tour-phone-screen">
                    <div className="tour-status" aria-hidden="true">
                      <span>12:30</span>
                      <span className="tour-status-icones">
                        <i className="sinal" />
                        <i className="bateria" />
                      </span>
                    </div>
                    {passos.map((p, i) => (
                      <img
                        key={p.celular}
                        src={p.celular}
                        alt={p.celularAlt}
                        width="780"
                        height="1600"
                        loading="eager"
                        decoding="async"
                        style={{ zIndex: i + 1 }}
                      />
                    ))}
                  </div>
                  <span className="tour-phone-island" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
