import { useRef } from 'react'
import { useRevela } from '../lib/revela'
import { trajetoria } from '../data/perfil'

export default function Trajetoria() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="capitulo capitulo-cinza trajetoria" id="trajetoria" ref={root}>
      <h2 className="titulo revela">Trajetória.</h2>
      <p className="titulo-lead revela">Onde estudo e onde já ensinei.</p>
      <ul className="lista lista-bloco">
        {trajetoria.map((t) => (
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
