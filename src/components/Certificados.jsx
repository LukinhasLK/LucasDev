import { useId, useRef } from 'react'
import { gsap, reduzMovimento, useGSAP } from '../lib/gsap'
import { cursos } from '../data/perfil'

// Selo circular no estilo carimbo, com o texto girando ao redor.
function Selo({ curso }) {
  const id = useId().replace(/:/g, '')
  const r = 62
  const anel = `M80,80 m-${r},0 a${r},${r} 0 1,1 ${r * 2},0 a${r},${r} 0 1,1 -${r * 2},0`
  const partes = curso.horas
    ? [curso.onde, `${String(curso.horas).replace('.', ',')}h`, curso.data, 'certificado']
    : [curso.onde, curso.curto || curso.nome, curso.concluido ? 'concluído' : null]
  const texto = partes.filter(Boolean).join(' • ').toUpperCase() + ' •'

  return (
    <svg className="selo" viewBox="0 0 160 160" aria-hidden="true">
      <defs>
        <path id={id} d={anel} />
      </defs>
      <circle className="selo-serra" cx="80" cy="80" r="77" />
      <circle className="selo-borda" cx="80" cy="80" r="73" />
      <g className="selo-giro">
        <text className="selo-texto">
          <textPath href={`#${id}`} textLength={2 * Math.PI * r - 4} lengthAdjust="spacing">
            {texto}
          </textPath>
        </text>
      </g>
      <circle className="selo-miolo" cx="80" cy="80" r="44" />
      <text className="selo-sigla" x="80" y="80" textAnchor="middle" dominantBaseline="central">
        {curso.sigla}
      </text>
      {(curso.verificar || curso.concluido) && (
        <g className="selo-check" transform="translate(122 122)">
          <circle r="13" />
          <path d="M-5.5 0.5 L-1.5 4.5 L5.5 -3.5" />
        </g>
      )}
    </svg>
  )
}

export default function Certificados() {
  const root = useRef(null)
  const totalHoras = cursos.reduce((t, c) => t + (c.horas || 0), 0)

  useGSAP(
    () => {
      if (reduzMovimento) return
      const selos = gsap.utils.toArray('.cert-selo')
      // Efeito carimbo: os selos "batem" na página um depois do outro.
      gsap
        .timeline({ scrollTrigger: { trigger: '.cert-grid', start: 'top 75%', once: true } })
        .from(selos, {
          scale: 1.7,
          rotation: -28,
          autoAlpha: 0,
          duration: 0.55,
          stagger: 0.13,
          ease: 'power4.in',
        })
        .to(
          selos,
          { keyframes: { scale: [1, 0.94, 1.03, 1] }, duration: 0.35, stagger: 0.13, ease: 'power2.out' },
          0.55,
        )
        .from(
          '.cert-info',
          { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.13, ease: 'power3.out' },
          0.6,
        )
        .from(
          '.selo-borda',
          { drawSVG: '50% 50%', duration: 0.9, stagger: 0.13, ease: 'expo.out' },
          0.45,
        )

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

  const { contextSafe } = useGSAP({ scope: root })
  const girar = contextSafe((e) => {
    if (reduzMovimento) return
    const g = e.currentTarget.querySelector('.selo-giro')
    gsap.to(g, { rotation: '+=180', svgOrigin: '80 80', duration: 1.4, ease: 'power3.out', overwrite: true })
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
        {cursos.map((c) => (
          <li className="cert" key={c.nome} onMouseEnter={girar}>
            <div className="cert-selo">
              <Selo curso={c} />
            </div>
            <div className="cert-info">
              <h3 title={c.nome}>{c.curto || c.nome}</h3>
              <p className="cert-meta">
                {c.onde}
                {c.instrutor ? `, com ${c.instrutor}` : ''}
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
        ))}
      </ul>
    </section>
  )
}
