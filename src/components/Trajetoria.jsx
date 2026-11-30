import { useRef } from 'react'
import { useRevela } from '../lib/revela'
import CabecalhoSecao from './CabecalhoSecao'
import { trajetoria } from '../data/perfil'

// Da mais recente para a mais antiga: pelo fim do período e, no empate, pelo início.
const anos = (t) => (t.periodo.match(/\d{4}/g) || []).map(Number)
const ordenadas = [...trajetoria].sort((a, b) => {
  const [ai = 0, af = ai] = anos(a)
  const [bi = 0, bf = bi] = anos(b)
  return bf - af || bi - ai
})

// Linha do tempo vertical: período em mono à esquerda, o marco à direita.
export default function Trajetoria() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="section" id="trajetoria" aria-labelledby="trajetoria-titulo" ref={root}>
      <div className="wrap">
        <CabecalhoSecao rota="/trajetoria" id="trajetoria-titulo">
          Trajetória
        </CabecalhoSecao>
        <ol className="timeline">
          {ordenadas.map((t) => (
            <li key={t.titulo + t.periodo} className="tl-item revela">
              <p className="tl-when mono">{t.periodo}</p>
              <div className="tl-body">
                <span className="tl-type">{t.tipo}</span>
                <h3>{t.titulo}</h3>
                <p className="tl-where">{t.lugar}</p>
                <p className="tl-desc">{t.descricao}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
