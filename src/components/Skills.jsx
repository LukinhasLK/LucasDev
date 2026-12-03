import { useRef } from 'react'
import { useFade } from './useFade'
import CabecalhoSecao from './CabecalhoSecao'
import Stack from './Stack'

export default function Skills() {
  const root = useRef(null)
  useFade(root)

  return (
    <section className="section" id="skills" aria-labelledby="skills-titulo" ref={root}>
      <div className="wrap">
        <CabecalhoSecao numero="03" rotulo="Skills" id="skills-titulo">
          Skills
        </CabecalhoSecao>
        <Stack />
      </div>
    </section>
  )
}
