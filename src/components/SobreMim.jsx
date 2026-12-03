import { useRef } from 'react'
import { useFade } from './useFade'
import CabecalhoSecao from './CabecalhoSecao'
import { sobreMim, especialidades } from '../data/perfil'

// Sobre mim: abertura grande em serifa, texto, 4 passos numerados (especialidades) e fatos em 2 colunas.
export default function SobreMim() {
  const root = useRef(null)
  useFade(root)

  return (
    <section className="section" id="sobre" aria-labelledby="sobre-titulo" ref={root}>
      <div className="wrap">
        <CabecalhoSecao numero="02" rotulo="Sobre mim" id="sobre-titulo">
          Sobre mim
        </CabecalhoSecao>

        <p className="sx-abertura" data-fade>
          {sobreMim.abertura}
        </p>
        <div className="sx-sobre-p" data-fade>
          {sobreMim.paragrafos.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>

        <ol className="sx-passos" aria-label="O que eu faço">
          {especialidades.map((e, n) => (
            <li key={e.titulo} data-fade>
              <span className="sx-passo-n sx-serif" aria-hidden="true">
                {String(n + 1).padStart(2, '0')}
              </span>
              <h3>{e.titulo}</h3>
              <p>{e.texto}</p>
            </li>
          ))}
        </ol>

        <dl className="sx-fatos" data-fade>
          {sobreMim.fatos.map((f) => (
            <div key={f.rotulo}>
              <dt className="mono">{f.rotulo}</dt>
              <dd>{f.valor}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
