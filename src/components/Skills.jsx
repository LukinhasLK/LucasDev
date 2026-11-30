import { useRef } from 'react'
import { useRevela } from '../lib/revela'
import CabecalhoSecao from './CabecalhoSecao'
import Stack from './Stack'

export default function Skills() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="section" id="skills" aria-labelledby="skills-titulo" ref={root}>
      <div className="wrap">
        <CabecalhoSecao rota="/skills" id="skills-titulo">
          Skills
        </CabecalhoSecao>
        <Stack />
      </div>
    </section>
  )
}
