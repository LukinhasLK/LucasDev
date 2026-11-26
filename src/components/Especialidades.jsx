import { useRef } from 'react'
import { useRevela } from '../lib/revela'
import { especialidades } from '../data/perfil'

// O que é back-end, em palavras simples, para quem não é da área.
export default function Especialidades() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="capitulo capitulo-cinza arquitetura" id="o-que-faco" ref={root}>
      <h2 className="titulo revela">O que eu faço, em palavras simples.</h2>
      <p className="titulo-lead revela">
        O back-end é a parte do sistema que ninguém vê, mas que faz tudo funcionar.
      </p>
      <ul className="esp-grade">
        {especialidades.map((e, i) => (
          <li key={e.titulo} className="revela">
            <span className="esp-num" aria-hidden="true">
              {i + 1}
            </span>
            <h3>{e.titulo}</h3>
            <p>{e.texto}</p>
            <p className="esp-com" translate="no">
              {e.com}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
