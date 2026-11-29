import { useRef } from 'react'
import { gsap, reduzMovimento, useGSAP } from '../lib/gsap'

const ponteiroFino =
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
const ativo = ponteiroFino && !reduzMovimento

// Botão primário levemente "puxado" pelo cursor (só ponteiro fino, sem
// movimento reduzido). Volta ao lugar sem mola.
export default function Magnetic({ as: Tag = 'a', className = '', children, ...props }) {
  const ref = useRef(null)
  const { contextSafe } = useGSAP({ scope: ref })

  const mover = contextSafe((e) => {
    if (!ativo) return
    const el = ref.current
    const r = el.getBoundingClientRect()
    const x = e.clientX - (r.left + r.width / 2)
    const y = e.clientY - (r.top + r.height / 2)
    gsap.to(el, { x: x * 0.15, y: y * 0.2, duration: 0.3, ease: 'power3.out' })
    gsap.to(el.querySelector('.mag-inner'), { x: x * 0.06, y: y * 0.08, duration: 0.3, ease: 'power3.out' })
  })

  const sair = contextSafe(() => {
    if (!ativo) return
    const el = ref.current
    gsap.to([el, el.querySelector('.mag-inner')], { x: 0, y: 0, duration: 0.4, ease: 'power3.out' })
  })

  return (
    <Tag ref={ref} className={`mag ${className}`} onMouseMove={mover} onMouseLeave={sair} {...props}>
      <span className="mag-inner">{children}</span>
    </Tag>
  )
}
