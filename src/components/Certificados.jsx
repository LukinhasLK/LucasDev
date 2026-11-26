import { useRef } from 'react'
import { gsap, reduzMovimento, useGSAP } from '../lib/gsap'
import { useRevela } from '../lib/revela'
import { cursos } from '../data/perfil'

export default function Certificados() {
  const root = useRef(null)
  const totalHoras = Math.floor(cursos.reduce((t, c) => t + (c.horas || 0), 0))
  useRevela(root)

  useGSAP(
    () => {
      if (reduzMovimento) return
      gsap.fromTo('.cert-horas', { textContent: 0 }, {
        textContent: totalHoras,
        snap: { textContent: 1 },
        duration: 1.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.cert-horas', start: 'top 85%', once: true },
      })
    },
    { scope: root },
  )

  return (
    <section className="section certificados" id="certificados" ref={root}>
      <h2 className="duo titulo-lg sec-topo revela">
        <span className="claro">Certificados</span>
        <br />
        <span className="cinza">
          <span className="cert-horas">{totalHoras}</span> horas de estudo certificado.
        </span>
      </h2>
      <ul className="lista">
        {cursos.map((c) => (
          <li key={c.nome} className="revela">
            <span className="quando">{c.data || 'concluído'}</span>
            <span className="oque">
              <strong>{c.curto || c.nome}</strong>
              <span>
                {c.horas ? `${String(c.horas).replace('.', ',')} horas` : 'Curso completo'}
                {c.instrutor ? `, com ${c.instrutor}` : ''}
              </span>
            </span>
            <span className="onde">{c.onde}</span>
            {c.verificar ? (
              <a className="acao" href={c.verificar} target="_blank" rel="noreferrer">
                Verificar
              </a>
            ) : (
              <span className="acao">Concluído</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
