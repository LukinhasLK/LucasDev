import { useRef, useState } from 'react'
import { gsap, ScrollSmoother, reduzMovimento, useGSAP } from '../lib/gsap'
import { tourParkFlash as tour } from '../data/perfil'

// Seção fixa: ao rolar, o celular desce e as telas trocam dentro dele.
const passos = tour.passos
const n = passos.length

// Telas de computador sem repetir; cada passo aponta para a última definida.
const desktops = []
const desktopDoPasso = passos.map((p) => {
  if (p.desktop && !desktops.some((d) => d.src === p.desktop)) {
    desktops.push({ src: p.desktop, alt: p.desktopAlt })
  }
  return Math.max(0, desktops.length - 1)
})

export default function Tour() {
  const root = useRef(null)
  const linha = useRef(null)
  const atualRef = useRef(0)
  const [atual, setAtual] = useState(0)

  useGSAP(
    () => {
      if (reduzMovimento) return
      const fones = gsap.utils.toArray('.tour-phone img')
      const telas = gsap.utils.toArray('.tour-browser-screen img')
      // Zera deslocamentos e filtros antes de montar a animação.
      gsap.set(fones, { y: 0, yPercent: 0, scale: 1, filter: 'brightness(1)' })
      gsap.set(fones.slice(1), { yPercent: 100 })
      gsap.set(telas.slice(1), { autoAlpha: 0 })

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: '.tour-stage',
          start: 'top top',
          end: `+=${n * 90}%`,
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
      tl.fromTo('.tour-phone', { y: -24 }, { y: 24, ease: 'none', duration: n - 0.25 }, 0)

      for (let i = 1; i < n; i++) {
        const t = i - 0.25
        // A tela atual sobe e escurece; a próxima entra por baixo, como um app de verdade.
        tl.to(fones[i - 1], { yPercent: -26, scale: 0.94, filter: 'brightness(0.7)', duration: 0.5 }, t)
        tl.fromTo(fones[i], { yPercent: 100 }, { yPercent: 0, duration: 0.5 }, t)
        const de = desktopDoPasso[i - 1]
        const para = desktopDoPasso[i]
        if (de !== para) {
          tl.to(telas[de], { autoAlpha: 0, duration: 0.5 }, t)
          tl.fromTo(telas[para], { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: 0.5 }, t)
        }
      }

      // Entrada: o celular desce do alto até o lugar, o computador sobe.
      gsap.from('.tour-phone-wrap', {
        yPercent: -55,
        rotation: -7,
        ease: 'none',
        scrollTrigger: { trigger: '.tour', start: 'top bottom', end: 'top top', scrub: 1 },
      })
      gsap.from('.tour-browser', {
        y: 90,
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: { trigger: '.tour', start: 'top 85%', end: 'top 15%', scrub: 1 },
      })

      // Inclinação 3D leve seguindo o mouse.
      const devices = root.current.querySelector('.tour-devices')
      const rx = gsap.quickTo(devices, 'rotationX', { duration: 0.6, ease: 'power3.out' })
      const ry = gsap.quickTo(devices, 'rotationY', { duration: 0.6, ease: 'power3.out' })
      gsap.set(devices, { transformPerspective: 1400 })
      const mover = (e) => {
        const r = devices.getBoundingClientRect()
        ry(((e.clientX - r.left) / r.width - 0.5) * 8)
        rx(-((e.clientY - r.top) / r.height - 0.5) * 6)
      }
      const sair = () => {
        rx(0)
        ry(0)
      }
      devices.addEventListener('mousemove', mover)
      devices.addEventListener('mouseleave', sair)
      return () => {
        devices.removeEventListener('mousemove', mover)
        devices.removeEventListener('mouseleave', sair)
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
    <section className="tour" id="park-flash" ref={root}>
      <div className="tour-stage">
        <div className="tour-text">
          <h2 className="section-title">{tour.titulo}</h2>
          <p className="section-lead">{tour.lead}</p>
          <ol className="tour-steps">
            {passos.map((p, i) => (
              <li key={p.titulo} className={i === atual ? 'is-active' : ''}>
                <button type="button" onClick={() => irParaPasso(i)} aria-current={i === atual}>
                  <span className="tour-step-title">{p.titulo}</span>
                  <span className="tour-step-text">{p.texto}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="tour-devices">
          <div className="tour-browser" aria-hidden="true">
            <div className="tour-browser-bar">
              <span />
              <span />
              <span />
              <p>{tour.url}</p>
            </div>
            <div className="tour-browser-screen">
              {desktops.map((d) => (
                <img key={d.src} src={d.src} alt={d.alt} loading="eager" decoding="async" />
              ))}
            </div>
          </div>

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
      </div>
    </section>
  )
}
