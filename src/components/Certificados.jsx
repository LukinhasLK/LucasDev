import { useRef, useState } from 'react'
import { gsap, reduzMovimento } from '../lib/gsap'
import { useRevela } from '../lib/revela'
import CabecalhoSecao from './CabecalhoSecao'
import { Seta } from './Glifos'
import { cursos } from '../data/perfil'

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
// "fev 2026" vira um número comparável.
const quando = (c) => {
  const m = /^(\w{3})\s+(\d{4})$/.exec(c.data || '')
  return m ? Number(m[2]) * 12 + MESES.indexOf(m[1].toLowerCase()) : -1
}
// Só entra o que tem data confirmada (o curso sem data/horas segue como CONFIRMAR no perfil).
const lista = cursos.filter((c) => c.data).sort((a, b) => quando(b) - quando(a))

const FILTROS = [
  ['todos', 'Todos'],
  ['backend', 'Back-end'],
  ['outros', 'Outros'],
]
const horas = (h) => `${String(h).replace('.', ',')} h`

// Cursos em formato de log (data, plataforma, nome, horas, "Verificar") com filtro por área.
export default function Certificados() {
  const root = useRef(null)
  const [filtro, setFiltro] = useState('todos')
  const [anuncio, setAnuncio] = useState('')
  useRevela(root)

  const escolher = (f) => {
    setFiltro(f)
    const visiveis = lista.filter((c) => f === 'todos' || c.area === f).length
    setAnuncio(`${visiveis} ${visiveis === 1 ? 'curso' : 'cursos'}`)
    if (reduzMovimento) return
    // Os que ficam entram em cascata curta, depois de o React atualizar a lista.
    requestAnimationFrame(() => {
      gsap.fromTo(
        root.current.querySelectorAll('.log li'),
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.32, stagger: 0.04, ease: 'power3.out', overwrite: true, clearProps: 'transform' },
      )
    })
  }

  return (
    <section className="section" id="cursos" aria-labelledby="cursos-titulo" ref={root}>
      <div className="wrap">
        <div className="cursos-head">
          <CabecalhoSecao rota="/cursos" id="cursos-titulo">
            Cursos
          </CabecalhoSecao>
          <div className="seg revela" role="group" aria-label="Filtrar cursos por área">
            {FILTROS.map(([valor, texto]) => (
              <button key={valor} type="button" aria-pressed={filtro === valor} onClick={() => escolher(valor)}>
                {texto}
              </button>
            ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {anuncio}
        </p>
        <ol className="log revela">
          {lista.map((c) => (
            <li key={c.nome} hidden={filtro !== 'todos' && c.area !== filtro}>
              <span className="c-date">{c.data}</span>
              <span className="c-src">{c.onde}</span>
              <span className="c-name">
                {c.nome}
                {c.instrutor && <small>{c.instrutor}</small>}
              </span>
              <span className="c-hours">{c.horas ? horas(c.horas) : ''}</span>
              <span className="c-act">
                {c.verificar ? (
                  <a
                    className="verify"
                    href={c.verificar}
                    target="_blank"
                    rel="noopener"
                    aria-label={`Verificar certificado: ${c.curto || c.nome} (abre em nova aba)`}
                  >
                    Verificar <Seta />
                  </a>
                ) : (
                  <span className="done">{c.concluido === false ? 'em andamento' : 'concluído'}</span>
                )}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
