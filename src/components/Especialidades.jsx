import { projetosCom } from './Stack'
import { especialidades } from '../data/perfil'

// O que é back-end, em palavras simples, para quem não é da área.
export default function Especialidades() {
  return (
    <div className="skills-bloco" id="o-que-faco">
      <h3 className="sub-titulo revela">Em palavras simples</h3>
      <ul className="esp-grade">
        {especialidades.map((e, i) => {
          const onde = e.com ? projetosCom(e.com) : []
          return (
            <li key={e.titulo} className="revela">
              <span className="esp-num" aria-hidden="true">
                {i + 1}
              </span>
              <h4>{e.titulo}</h4>
              <p>{e.texto}</p>
              {onde.length > 0 && (
                <p className="esp-com">
                  Onde usei: <strong>{onde.join(', ')}</strong>
                  <span translate="no"> · {e.com.join(', ')}</span>
                </p>
              )}
              {e.estudo && (
                <p className="esp-com">
                  Estudando agora: <span translate="no">{e.estudo.join(', ')}</span>
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
