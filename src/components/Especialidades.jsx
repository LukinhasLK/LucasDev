import { useRef } from 'react'
import { ScrollTrigger, reduzMovimento, useGSAP } from '../lib/gsap'
import { useRevela } from '../lib/revela'
import SystemDiagram from './SystemDiagram'
import { arquiteturaHero, especialidades } from '../data/perfil'

// "Por baixo do produto": o diagrama grande com requisições correndo
// e, abaixo, as cinco coisas que eu construo.
export default function Especialidades() {
  const root = useRef(null)
  const diagrama = useRef(null)
  useRevela(root)

  useGSAP(
    () => {
      if (reduzMovimento) return
      ScrollTrigger.create({
        trigger: '.arq-cartao',
        start: 'top 75%',
        once: true,
        onEnter: () => diagrama.current?.intro(),
      })
    },
    { scope: root },
  )

  return (
    <section className="capitulo capitulo-cinza arquitetura" id="arquitetura" ref={root}>
      <h2 className="titulo revela">Por baixo, uma API em Spring Boot.</h2>
      <p className="titulo-lead revela">
        Filas, bancos de dados e serviços que mantêm o produto de pé quando o movimento chega.
      </p>
      <div className="arq-cartao revela">
        <SystemDiagram
          ref={diagrama}
          layout={arquiteturaHero}
          escondido={!reduzMovimento}
          rotulo="Diagrama de um back-end: cliente, Spring Boot, Kafka, PostgreSQL e Quarkus"
        />
      </div>
      <ul className="esp-grade" aria-label="Especialidades">
        {especialidades.map((e) => (
          <li key={e.titulo} className="revela">
            <strong>{e.titulo}</strong>
            <span translate="no">{e.detalhe}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
