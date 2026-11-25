import { useRef } from 'react'
import { useRevela } from '../lib/revela'
import { trajetoria } from '../data/perfil'

export default function Trajetoria() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="section trajetoria" id="trajetoria" ref={root}>
      <h2 className="duo titulo-lg sec-topo revela">
        <span className="claro">Trajetória</span>
        <br />
        <span className="cinza">Onde estudo e onde já ensinei.</span>
      </h2>
      <ul className="lista">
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
