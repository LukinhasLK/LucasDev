import { useRef } from 'react'
import { useFade } from './useFade'
import CabecalhoSecao from './CabecalhoSecao'
import { trajetoria } from '../data/perfil'

// Da mais recente para a mais antiga: pelo fim do período e, no empate, pelo início.
const anos = (t) => (t.periodo.match(/\d{4}/g) || []).map(Number)
const ordenadas = [...trajetoria].sort((a, b) => {
  const [ai = 0, af = ai] = anos(a)
  const [bi = 0, bf = bi] = anos(b)
  return bf - af || bi - ai
})

// Lista com divisórias: período em mono à esquerda, marco à direita.
export default function Trajetoria() {
  const root = useRef(null)
  useFade(root)

  return (
    <section className="section" id="trajetoria" aria-labelledby="trajetoria-titulo" ref={root}>
      <div className="wrap">
        <CabecalhoSecao numero="04" rotulo="Trajetória" id="trajetoria-titulo">
          Trajetória
        </CabecalhoSecao>
        <ol className="sx-lista">
          {ordenadas.map((t) => (
            <li key={t.titulo + t.periodo} className="sx-marco" data-fade>
              <p className="sx-quando mono">{t.periodo}</p>
              <div>
                <p className="sx-tipo mono">{t.tipo}</p>
                <h3>{t.titulo}</h3>
                <p className="sx-onde">{t.lugar}</p>
                <p className="sx-desc">{t.descricao}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
