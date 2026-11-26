import { useRef, useState } from 'react'
import { gsap, ScrollSmoother, irPara, reduzMovimento, useGSAP } from '../lib/gsap'
import Celular from './Celular'
import { tourParkFlash as tour } from '../data/perfil'

// Park Flash por dentro: o celular fica parado no centro e, ao rolar,
// as telas trocam dentro dele. O texto do passo aparece logo abaixo.
const passos = tour.passos
const n = passos.length
const telas = passos.map((p) => ({ src: p.celular, alt: p.celularAlt }))

export default function Tour() {
  const root = useRef(null)
  const linha = useRef(null)
  const atualRef = useRef(0)
  const [atual, setAtual] = useState(0)

  useGSAP(
    () => {
      if (reduzMovimento) return
      const fones = gsap.utils.toArray('.tour .celular-tela img')
      gsap.set(fones, { y: 0, yPercent: 0, scale: 1 })
      gsap.set(fones.slice(1), { yPercent: 100 })

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: '.tour-stage',
          start: 'top top',
          end: `+=${n * 90}%`,
          pin: true,
          // Com a rolagem suave ligada, ela já suaviza: sem atraso extra.
          scrub: ScrollSmoother.get() ? true : 0.3,
          onUpdate: (self) => {
            // Pela posição da rolagem (não pela animação, que chega com atraso).
            const i = Math.min(n - 1, Math.max(0, Math.floor(self.progress * tl.duration())))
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
        tl.to(fones[i - 1], { yPercent: -26, scale: 0.94, duration: 0.5 }, t)
        tl.fromTo(fones[i], { yPercent: 100 }, { yPercent: 0, duration: 0.5 }, t)
      }
      tl.to({}, { duration: 0.25 })
    },
    { scope: root },
  )

  const irParaPasso = (i) => {
    const tl = linha.current
    const st = tl?.scrollTrigger
    if (!st) return
    // Para no meio da pausa de cada tela, nunca no meio de uma troca.
    const t = i === 0 ? 0 : i + 0.5
    const alvo = st.start + (st.end - st.start) * (t / tl.duration())
    irPara(alvo)
  }

  // Sem animação: cada passo aparece com a sua própria tela, um embaixo do outro.
  if (reduzMovimento) {
    return (
      <section className="capitulo tour tour-estatico" id="park-flash" aria-labelledby="tour-titulo">
        <h2 className="titulo" id="tour-titulo">
          {tour.titulo}.
        </h2>
        <p className="titulo-lead">{tour.lead}</p>
        <ol className="tour-lista">
          {passos.map((p, i) => (
            <li key={p.titulo}>
              <Celular telas={[telas[i]]} />
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>
    )
  }

  return (
    <section className="tour" id="park-flash" ref={root} aria-labelledby="tour-titulo">
      <div className="tour-stage">
        <header>
          <h2 className="titulo" id="tour-titulo">
            {tour.titulo}.
          </h2>
          <p className="titulo-lead">{tour.lead}</p>
        </header>

        <Celular telas={telas} ativa={atual} />

        <div>
          <p className="sr-only" aria-live="polite">
            {`Passo ${atual + 1} de ${n}: ${passos[atual].titulo}`}
          </p>
          <div className="tour-passo">
            {passos.map((p, i) => (
              <article key={p.titulo} className={i === atual ? 'is-active' : ''} aria-hidden={i !== atual}>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </article>
            ))}
          </div>
          <div className="tour-dots" role="group" aria-label="Passos do Park Flash">
            {passos.map((p, i) => (
              <button
                key={p.titulo}
                type="button"
                className={i === atual ? 'is-active' : ''}
                aria-label={`Passo ${i + 1}: ${p.titulo}`}
                aria-current={i === atual ? 'step' : undefined}
                onClick={() => irParaPasso(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
