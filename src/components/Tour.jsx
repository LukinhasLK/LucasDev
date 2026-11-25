import { useRef, useState } from 'react'
import { gsap, ScrollSmoother, reduzMovimento, useGSAP } from '../lib/gsap'
import { tourParkFlash as tour } from '../data/perfil'

// Seção fixa no estilo Sofi: celular no centro, telas trocando por dentro
// e o texto de cada passo entrando alternadamente à esquerda e à direita.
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
      const textos = gsap.utils.toArray('.tour-copy')
      // Zera deslocamentos e filtros antes de montar a animação.
      gsap.set(fones, { y: 0, yPercent: 0, scale: 1, filter: 'brightness(1)' })
      gsap.set(fones.slice(1), { yPercent: 100 })
      gsap.set(textos, { autoAlpha: 0, y: 0, x: 0 })
      gsap.set(textos[0], { autoAlpha: 1 })

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: '.tour-stage',
          start: 'top top',
          end: `+=${n * 100}%`,
          pin: true,
          scrub: 0.8,
          onUpdate: () => {
            const i = Math.min(n - 1, Math.max(0, Math.round(tl.time())))
            if (i !== atualRef.current) {
              atualRef.current = i
              setAtual(i)
            }
          },
        },
      })
      linha.current = tl

      // O celular desce devagar enquanto a seção está fixa.
      tl.fromTo('.tour-phone', { y: -20 }, { y: 20, ease: 'none', duration: n - 0.25 }, 0)

      for (let i = 1; i < n; i++) {
        const t = i - 0.25
        // Tela atual recua e escurece; a próxima sobe por dentro do celular.
        tl.to(fones[i - 1], { yPercent: -26, scale: 0.94, filter: 'brightness(0.7)', duration: 0.5 }, t)
        tl.fromTo(fones[i], { yPercent: 100 }, { yPercent: 0, duration: 0.5 }, t)
        // O texto sai para cima e o próximo entra do lado dele.
        const lado = i % 2 === 0 ? -1 : 1
        tl.to(textos[i - 1], { autoAlpha: 0, y: -40, duration: 0.35, ease: 'power2.in' }, t)
        tl.fromTo(
          textos[i],
          { autoAlpha: 0, x: 60 * lado, y: 20 },
          { autoAlpha: 1, x: 0, y: 0, duration: 0.45, ease: 'power3.out' },
          t + 0.15,
        )
      }

      // Entrada: o celular desce do alto até o centro, girando de leve.
      gsap.from('.tour-phone-wrap', {
        yPercent: -60,
        rotation: -8,
        ease: 'none',
        scrollTrigger: { trigger: '.tour', start: 'top bottom', end: 'top top', scrub: 1 },
      })
      gsap.from('.tour-head > *', {
        autoAlpha: 0,
        y: 24,
        stagger: 0.08,
        ease: 'none',
        scrollTrigger: { trigger: '.tour', start: 'top 80%', end: 'top 20%', scrub: 1 },
      })

      // Inclinação 3D leve do celular seguindo o mouse.
      const fone = root.current.querySelector('.tour-phone')
      const rx = gsap.quickTo(fone, 'rotationX', { duration: 0.6, ease: 'power3.out' })
      const ry = gsap.quickTo(fone, 'rotationY', { duration: 0.6, ease: 'power3.out' })
      gsap.set(fone, { transformPerspective: 1200 })
      const palco = root.current.querySelector('.tour-stage')
      const mover = (e) => {
        const r = palco.getBoundingClientRect()
        ry(((e.clientX - r.left) / r.width - 0.5) * 14)
        rx(-((e.clientY - r.top) / r.height - 0.5) * 8)
      }
      const sair = () => {
        rx(0)
        ry(0)
      }
      palco.addEventListener('mousemove', mover)
      palco.addEventListener('mouseleave', sair)
      return () => {
        palco.removeEventListener('mousemove', mover)
        palco.removeEventListener('mouseleave', sair)
      }
    },
    { scope: root },
  )

  const irParaPasso = (i) => {
    const tl = linha.current
    const st = tl?.scrollTrigger
    if (!st) return
    const alvo = st.start + (st.end - st.start) * (i / tl.duration())
    const smoother = ScrollSmoother.get()
    if (smoother) smoother.scrollTo(alvo, true)
    else window.scrollTo({ top: alvo, behavior: 'smooth' })
  }

  return (
    <section className={`tour ${reduzMovimento ? 'is-static' : ''}`} id="park-flash" ref={root}>
      <div className="tour-stage">
        <header className="tour-head">
          <h2 className="section-title">{tour.titulo}</h2>
          <p className="section-lead">{tour.lead}</p>
        </header>

        <div className="tour-body">
          {passos.map((p, i) => (
            <article
              key={p.titulo}
              className={`tour-copy ${i % 2 === 0 ? 'is-left' : 'is-right'}`}
              aria-hidden={!reduzMovimento && i !== atual}
            >
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </article>
          ))}

          <div className="tour-phone-wrap">
            <div className="tour-phone">
              <div className="tour-phone-screen">
                {passos.map((p, i) => (
                  <img
                    key={p.celular}
                    src={p.celular}
                    alt={p.celularAlt}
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

        <nav className="tour-dots" aria-label="Passos do Park Flash">
          {passos.map((p, i) => (
            <button
              key={p.titulo}
              type="button"
              className={i === atual ? 'is-active' : ''}
              aria-current={i === atual}
              aria-label={p.titulo}
              onClick={() => irParaPasso(i)}
            />
          ))}
        </nav>
      </div>
    </section>
  )
}
