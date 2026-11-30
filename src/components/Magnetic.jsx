import { useRef } from 'react'
import { reduzMovimento } from '../lib/gsap'

const ponteiroFino =
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
const ativo = ponteiroFino && !reduzMovimento

// Botão "puxado" de leve pelo ponteiro fino (só com movimento permitido): segue
// uns pixels e volta com mola. Só escreve variáveis CSS; o transform é da folha de estilo (.btn).
export default function Magnetic({ as: Tag = 'a', className = '', children, ref, ...props }) {
  const local = useRef(null)
  const quadro = useRef(0)

  const juntar = (no) => {
    local.current = no
    if (typeof ref === 'function') ref(no)
    else if (ref) ref.current = no
  }

  const mover = (e) => {
    if (!ativo) return
    const el = local.current
    const r = el.getBoundingClientRect()
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
    cancelAnimationFrame(quadro.current)
    quadro.current = requestAnimationFrame(() => {
      el.classList.add('is-magnet')
      el.style.setProperty('--mx', `${(dx * 7).toFixed(2)}px`)
      el.style.setProperty('--my', `${(dy * 5).toFixed(2)}px`)
    })
  }

  const sair = () => {
    if (!ativo) return
    const el = local.current
    cancelAnimationFrame(quadro.current)
    el.classList.remove('is-magnet')
    el.style.setProperty('--mx', '0px')
    el.style.setProperty('--my', '0px')
  }

  return (
    <Tag ref={juntar} className={`mag ${className}`} onPointerMove={mover} onPointerLeave={sair} {...props}>
      {children}
    </Tag>
  )
}
