import { useRef } from 'react'
import Perdidinho from './Perdidinho'
import { perfil } from '../data/perfil'

// Logo: o Perdidinho (mesmo desenho do Hero, do contato e do guia).
// Toda a vida vem do perdidinhoVida: hover/foco no link que contém o logo
// mostra o susto "!" (feedback de que a marca é clicável), os olhos seguem o
// ponteiro, ele cochila com o resto do site e pula com 'alegrar' {destino:'logo'}
// (currículo no menu mobile). Reduced motion: só o humor troca.
// interativo={false}: sem olhar vivo e sem reações do barramento.
// svgRef continua apontando para o <svg> (o .pa do Perdidinho).
export default function Logo({ svgRef, className = '', interativo = true, titulo = perfil.nome }) {
  const local = useRef(null)
  const ref = svgRef || local
  return (
    <span className="logo-marca" role="img" aria-label={titulo}>
      <Perdidinho ref={ref} className={`logo ${className}`} destino={interativo ? 'logo' : 'nenhum'} segue={interativo} />
    </span>
  )
}
