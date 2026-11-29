import { useRef } from 'react'
import { gsap, reduzMovimento, useGSAP } from '../lib/gsap'
import { useRevela } from '../lib/revela'
import { cursos } from '../data/perfil'

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
// "fev 2026" vira um número comparável; sem data fica por último.
const quando = (c) => {
  const m = /^(\w{3})\s+(\d{4})$/.exec(c.data || '')
  return m ? Number(m[2]) * 12 + MESES.indexOf(m[1].toLowerCase()) : -1
}
const maisRecente = (a, b) => quando(b) - quando(a)
const backend = cursos.filter((c) => c.area !== 'outros').sort(maisRecente)
const outros = cursos.filter((c) => c.area === 'outros').sort(maisRecente)

function Lista({ itens }) {
  return (
    <ul className="lista lista-bloco">
      {itens.map((c) => (
        <li key={c.nome} className="revela">
          <span className="quando">{c.data}</span>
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
            <span className="acao">{c.concluido === false ? 'Em andamento' : 'Concluído'}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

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
    <section className="capitulo capitulo-cinza certificados" id="cursos" aria-labelledby="cursos-titulo" ref={root}>
      <h2 className="titulo revela" id="cursos-titulo">
        Cursos.
      </h2>
      <p className="titulo-lead revela">
        <span className="cert-horas">{totalHoras}</span> horas de estudo certificado.
      </p>
      <div id="certificados">
        <Lista itens={backend} />
        <div className="outros">
          <h3 className="revela">Outros cursos</h3>
          <Lista itens={outros} />
        </div>
      </div>
    </section>
  )
}
