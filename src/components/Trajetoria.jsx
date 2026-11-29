import { useRef } from 'react'
import { useRevela } from '../lib/revela'
import { trajetoria } from '../data/perfil'

// Da mais recente para a mais antiga: pelo fim do período e, no empate, pelo início.
const anos = (t) => (t.periodo.match(/\d{4}/g) || []).map(Number)
const ordenadas = [...trajetoria].sort((a, b) => {
  const [ai = 0, af = ai] = anos(a)
  const [bi = 0, bf = bi] = anos(b)
  return bf - af || bi - ai
})

export default function Trajetoria() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="capitulo trajetoria" id="trajetoria" aria-labelledby="trajetoria-titulo" ref={root}>
      <h2 className="titulo revela" id="trajetoria-titulo">
        Trajetória.
      </h2>
      <p className="titulo-lead revela">Onde estudo e onde já ensinei.</p>
      <ul className="lista lista-bloco">
        {ordenadas.map((t) => (
          <li key={t.titulo + t.periodo} className="revela">
            <span className="quando">{t.periodo}</span>
            <span className="oque">
              <strong>{t.titulo}</strong>
              <span>{t.descricao}</span>
            </span>
            <span className="onde">{t.lugar}</span>
            <span className="acao">{t.tipo}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
