import { useRef } from 'react'
import { useRevela } from '../lib/revela'
import Especialidades from './Especialidades'
import Stack from './Stack'

// Um capítulo só: o que faço, o que uso em projeto e o que estudo.
export default function Skills() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="capitulo capitulo-cinza skills" id="skills" aria-labelledby="skills-titulo" ref={root}>
      <h2 className="titulo revela" id="skills-titulo">
        Skills.
      </h2>
      <p className="titulo-lead revela">
        O back-end é a parte do sistema que ninguém vê, mas que faz tudo funcionar.
      </p>
      <Especialidades />
      <Stack />
    </section>
  )
}
