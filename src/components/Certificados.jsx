import { useRef, useState } from 'react'
import { useFade } from './useFade'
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

// Cursos em lista compacta (nome, plataforma, horas, data, "Verificar") com filtro por área.
export default function Certificados() {
  const root = useRef(null)
  const [filtro, setFiltro] = useState('todos')
  const [anuncio, setAnuncio] = useState('')
  useFade(root)

  const escolher = (f) => {
    const n = lista.filter((c) => f === 'todos' || c.area === f).length
    setAnuncio(`${n} ${n === 1 ? 'curso' : 'cursos'}`)
    setFiltro(f)
  }

  return (
    <section className="section" id="cursos" aria-labelledby="cursos-titulo" ref={root}>
      <div className="wrap">
        <CabecalhoSecao numero="05" rotulo="Cursos" id="cursos-titulo">
          Cursos
        </CabecalhoSecao>
        <div className="sx-filtros" role="group" aria-label="Filtrar cursos por área" data-fade>
          {FILTROS.map(([valor, texto]) => (
            <button key={valor} type="button" aria-pressed={filtro === valor} onClick={() => escolher(valor)}>
              {texto}
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {anuncio}
        </p>
        <ol className="sx-cursos" data-fade>
          {lista.map((c) => (
            <li key={c.nome} hidden={filtro !== 'todos' && c.area !== filtro}>
              <span className="sx-c-nome">
                {c.nome}
                {c.instrutor && <small>{c.instrutor}</small>}
              </span>
              <span className="sx-c-meta mono">{c.onde}</span>
              <span className="sx-c-meta mono">{c.horas ? horas(c.horas) : ''}</span>
              <span className="sx-c-meta mono">{c.data}</span>
              <span className="sx-c-act">
                {c.verificar ? (
                  <a
                    href={c.verificar}
                    target="_blank"
                    rel="noopener"
                    aria-label={`Verificar certificado: ${c.curto || c.nome} (abre em nova aba)`}
                  >
                    Verificar <Seta />
                  </a>
                ) : (
                  <span className="mono">{c.concluido === false ? 'em andamento' : 'concluído'}</span>
                )}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
