import { useEffect, useRef } from 'react'
import { reduzMovimento, useGSAP } from '../lib/gsap'
import Perdidinho from './Perdidinho'
import { alegrar, reagir } from './perdidinhoGestos'
import { ouvir } from '../lib/reacoes'

// Logo: o Perdidinho (mesmo desenho da abertura e do rodapé).
// Propósito do movimento: feedback de que a marca é clicável (volta ao início).
// Hover ou foco no link que contém o logo: uma piscadela curta (~0,4 s).
// Com prefers-reduced-motion: reduce, nada se move.
// svgRef continua apontando para o <svg> (o .pa do Perdidinho).
export default function Logo({ svgRef, className = '', interativo = true, titulo = 'Lucas Rodrigues' }) {
  const local = useRef(null)
  const ref = svgRef || local

  useGSAP(
    () => {
      const svg = ref.current
      if (!svg || !interativo || reduzMovimento) return
      // O .pa tem pointer-events: none; quem recebe hover/foco é o link.
      const alvo = svg.closest('a, button') || svg.parentElement
      if (!alvo) return
      let tl = null
      const piscar = () => {
        if (tl?.isActive()) return
        tl?.kill()
        tl = reagir(svg, 0)
      }
      alvo.addEventListener('mouseenter', piscar)
      alvo.addEventListener('focusin', piscar)
      return () => {
        alvo.removeEventListener('mouseenter', piscar)
        alvo.removeEventListener('focusin', piscar)
        tl?.kill()
      }
    },
    { scope: ref, dependencies: [interativo] },
  )

  // Currículo no menu mobile: o logo é o único Perdidinho visível. Funciona também com
  // movimento reduzido (alegrar só troca os olhos).
  useEffect(() => {
    if (!interativo) return
    let tl = null
    const cancelar = ouvir('alegrar', ({ destino }) => {
      const svg = ref.current
      if (destino !== 'logo' || !svg || tl?.isActive()) return
      tl = alegrar(svg)
    })
    return () => {
      cancelar()
      tl?.kill()
    }
  }, [interativo, ref])

  return (
    <span className="logo-marca" role="img" aria-label={titulo}>
      <Perdidinho ref={ref} className={`logo ${className}`} />
    </span>
  )
}
