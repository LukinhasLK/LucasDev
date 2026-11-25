import { useRef } from 'react'
import { useRevela } from '../lib/revela'
import { especialidades } from '../data/perfil'

export default function Especialidades() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="section especialidades" id="especialidades" ref={root}>
      <div className="esp-grid">
        <h2 className="duo titulo-md revela">
          <span className="claro">Construo a parte que ninguém vê. </span>
          <span className="cinza">
            APIs, filas e bancos de dados que mantêm o produto de pé quando o tráfego chega.
          </span>
        </h2>
        <div className="esp-lista revela">
          <span className="rotulo">Especialidades</span>
          <ul>
            {especialidades.map((e) => (
              <li key={e.titulo}>
                <strong>{e.titulo}</strong>
                <span className="mono">{e.detalhe}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
