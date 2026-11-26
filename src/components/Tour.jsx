import { useRef, useState } from 'react'
import { gsap, ScrollSmoother, reduzMovimento, useGSAP } from '../lib/gsap'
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
        tl.to(fones[i - 1], { yPercent: -26, scale: 0.94, filter: 'brightness(0.6)', duration: 0.5 }, t)
        tl.fromTo(fones[i], { yPercent: 100 }, { yPercent: 0, duration: 0.5 }, t)
      }
      tl.to({}, { duration: 0.25 })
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
        <header>
          <h2 className="titulo">{tour.titulo}.</h2>
          <p className="titulo-lead">{tour.lead}</p>
        </header>

        <Celular telas={telas} />

        <div>
          <div className="tour-passo" aria-live="polite">
            {passos.map((p, i) => (
              <article key={p.titulo} className={i === atual ? 'is-active' : ''} aria-hidden={i !== atual}>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </article>
            ))}
          </div>
          <div className="tour-dots">
            {passos.map((p, i) => (
              <button
                key={p.titulo}
                type="button"
                className={i === atual ? 'is-active' : ''}
                aria-label={`Passo ${i + 1}: ${p.titulo}`}
                aria-current={i === atual}
                onClick={() => irParaPasso(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
