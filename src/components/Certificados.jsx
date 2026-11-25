import { useRef } from 'react'
import { gsap, reduzMovimento, useGSAP } from '../lib/gsap'
import { cursos } from '../data/perfil'
import { ICONES } from './icones'

// Cartão com o logo da tecnologia de cada curso.
function Icone({ nome }) {
  const ic = ICONES[nome] || ICONES.ia
  return (
    <span className="cert-icon" style={{ '--marca': ic.cor }}>
      {ic.img ? (
        <img src={ic.img} alt="" />
      ) : (
      <svg viewBox={ic.viewBox || '0 0 24 24'} aria-hidden="true">
        <path d={ic.path} />
        {ic.traco && <path className="cert-vapor" d={ic.traco} style={{ stroke: ic.corTraco }} />}
      </svg>
      )}
    </span>
  )
}

export default function Certificados() {
  const root = useRef(null)
  const totalHoras = cursos.reduce((t, c) => t + (c.horas || 0), 0)

  useGSAP(
    () => {
      if (reduzMovimento) return
      gsap
        .timeline({ scrollTrigger: { trigger: '.cert-grid', start: 'top 78%', once: true } })
        .from('.cert-icon', {
          scale: 0.3,
          rotation: -18,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.09,
          ease: 'back.out(2.2)',
        })
        .from(
          '.cert-icon svg',
          { scale: 0, duration: 0.5, stagger: 0.09, ease: 'back.out(3)' },
          0.15,
        )
        .from(
          '.cert-info',
          { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.09, ease: 'power3.out' },
          0.2,
        )
        .from('.cert-check', { scale: 0, duration: 0.35, stagger: 0.09, ease: 'back.out(3)' }, 0.55)

      gsap.from('.cert-total strong', {
        textContent: 0,
        snap: { textContent: 1 },
        duration: 1.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.cert-total', start: 'top 85%', once: true },
      })
    },
    { scope: root },
  )

  // O logo inclina em 3D na direção do mouse.
  const { contextSafe } = useGSAP({ scope: root })
  const inclinar = contextSafe((e) => {
    if (reduzMovimento) return
    const icon = e.currentTarget.querySelector('.cert-icon')
    const r = icon.getBoundingClientRect()
    const x = (e.clientX - (r.left + r.width / 2)) / r.width
    const y = (e.clientY - (r.top + r.height / 2)) / r.height
    gsap.to(icon, {
      rotationY: x * 26,
      rotationX: -y * 26,
      scale: 1.08,
      transformPerspective: 500,
      duration: 0.4,
      ease: 'power3.out',
    })
  })
  const vapor = contextSafe((e) => {
    if (reduzMovimento) return
    const v = e.currentTarget.querySelector('.cert-vapor')
    if (!v) return
    gsap.fromTo(
      v,
      { drawSVG: '0% 0%', y: 2 },
      { drawSVG: '0% 100%', y: -1, duration: 0.9, ease: 'power2.out', overwrite: true },
    )
  })
  const soltar = contextSafe((e) => {
    if (reduzMovimento) return
    gsap.to(e.currentTarget.querySelector('.cert-icon'), {
      rotationY: 0,
      rotationX: 0,
      scale: 1,
      duration: 0.8,
      ease: 'elastic.out(1, 0.45)',
    })
  })

  return (
    <section className="certificados section" id="certificados" ref={root}>
      <header className="section-head">
        <h2 className="section-title">Certificados</h2>
        <p className="section-lead cert-total">
          <strong>{Math.floor(totalHoras)}</strong> horas de estudo certificado, de Java e Spring Boot a
          Android e IA.
        </p>
      </header>

      <ul className="cert-grid">
        {cursos.map((c) => {
          const meta = [c.onde, c.horas ? `${String(c.horas).replace('.', ',')}h` : null, c.data]
            .filter(Boolean)
            .join(' · ')
          return (
            <li className="cert" key={c.nome} onMouseEnter={vapor} onMouseMove={inclinar} onMouseLeave={soltar}>
              <div className="cert-icon-wrap">
                <Icone nome={c.icone} />
                {(c.verificar || c.concluido) && (
                  <span className="cert-check" aria-label="Concluído">
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M4 8.5 L7 11.5 L12 5" />
                    </svg>
                  </span>
                )}
              </div>
              <div className="cert-info">
                <h3 title={c.nome}>{c.curto || c.nome}</h3>
                <p className="cert-meta">
                  {meta}
                  {c.instrutor ? <span className="cert-instrutor">com {c.instrutor}</span> : null}
                </p>
                {c.verificar ? (
                  <a className="link cert-link" href={c.verificar} target="_blank" rel="noreferrer">
                    Verificar certificado
                  </a>
                ) : (
                  <span className="cert-pendente">{c.concluido ? 'Curso concluído' : 'Em andamento'}</span>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
