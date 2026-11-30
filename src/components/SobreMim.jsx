import { useRef } from 'react'
import { useRevela } from '../lib/revela'
import CabecalhoSecao from './CabecalhoSecao'
import { sobreMim } from '../data/perfil'

// "Estudo" vira estudo; "Moro em" vira moro.em (chave de um .properties).
const chave = (rotulo) => rotulo.toLowerCase().replace(/\s+/g, '.')

// Sobre mim: a abertura em destaque, o texto e os fatos como um application.properties.
export default function SobreMim() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="section" id="sobre" aria-labelledby="sobre-titulo" ref={root}>
      <div className="wrap">
        <CabecalhoSecao rota="/sobre" id="sobre-titulo">
          Sobre mim
        </CabecalhoSecao>
        <div className="sobre-grid">
          <p className="abertura revela">{sobreMim.abertura}</p>
          <div className="revela">
            {sobreMim.paragrafos.map((t) => (
              <p className="sobre-p" key={t}>
                {t}
              </p>
            ))}
            <div className="props">
              <p className="props-file"># sobre-mim.properties</p>
              <dl>
                {sobreMim.fatos.map((f) => (
                  <div key={f.rotulo}>
                    <dt>{chave(f.rotulo)}</dt>
                    <dd>{f.valor}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
