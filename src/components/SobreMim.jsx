import { useRef } from 'react'
import { useRevela } from '../lib/revela'
import { perfil, sobreMim } from '../data/perfil'

// Sobre mim: tipográfico, sem foto. A abertura é o fato mais forte.
export default function SobreMim() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="capitulo sobre" id="sobre" aria-labelledby="sobre-titulo" ref={root}>
      <h2 className="titulo revela" id="sobre-titulo">
        Sobre mim.
      </h2>
      <div className="sobre-grade">
        <div className="sobre-texto revela">
          <p className="sobre-abertura">{sobreMim.abertura}</p>
          {sobreMim.paragrafos.map((t) => (
            <p key={t}>{t}</p>
          ))}
          {perfil.curriculo && (
            <a className="link-azul sobre-cv" href={perfil.curriculo} target="_blank" rel="noreferrer">
              Baixar currículo&nbsp;<span className="seta" aria-hidden="true">›</span>
            </a>
          )}
        </div>
        <dl className="sobre-fatos revela">
          {sobreMim.fatos.map((f) => (
            <div key={f.rotulo}>
              <dt>{f.rotulo}</dt>
              <dd>{f.valor}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
