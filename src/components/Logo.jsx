import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'

// Monograma "LR" desenhado como um pequeno grafo: traços são ligações, pontos são nós.
const L = 'M8 6 V50 H30'
const R = 'M42 50 V6 H58 C68 6 72 12 72 20 C72 28 68 34 58 34 H42 M58 34 L74 50'
// Rota contínua que o "pacote" percorre ao passar o mouse.
const ROTA = 'M8 6 V50 H30 M42 50 V6 H58 C68 6 72 12 72 20 C72 28 68 34 58 34 L74 50'
const NOS = [
  [8, 6],
  [8, 50],
  [30, 50],
  [42, 50],
  [42, 6],
  [74, 50],
]

export default function Logo({ svgRef, className = '', interativo = true, titulo = 'Lucas Rodrigues' }) {
  const local = useRef(null)
  const ref = svgRef || local
  const { contextSafe } = useGSAP({ scope: ref })

  const aoEntrar = contextSafe(() => {
    if (!interativo) return
    const svg = ref.current
    const pacote = svg.querySelector('.logo-packet')
    const rota = svg.querySelector('.logo-route')
    gsap.killTweensOf(pacote)
    gsap.set(pacote, { opacity: 1 })
    gsap.to(pacote, {
      duration: 1.1,
      ease: 'power2.inOut',
      motionPath: { path: rota, align: rota, alignOrigin: [0.5, 0.5] },
      onComplete: () => gsap.to(pacote, { opacity: 0, duration: 0.2 }),
    })
    gsap.fromTo(
      svg.querySelectorAll('.logo-dot'),
      { scale: 1 },
      {
        scale: 1.7,
        transformOrigin: '50% 50%',
        stagger: 0.12,
        yoyo: true,
        repeat: 1,
        duration: 0.16,
        ease: 'power2.out',
      },
    )
  })

  return (
    <svg
      ref={ref}
      className={`logo ${className}`}
      viewBox="0 0 82 56"
      role="img"
      aria-label={titulo}
      onMouseEnter={aoEntrar}
    >
      <path className="logo-route" d={ROTA} fill="none" stroke="none" />
      <path className="logo-stroke" d={L} />
      <path className="logo-stroke" d={R} />
      {NOS.map(([x, y], i) => (
        <circle
          key={`${x}-${y}`}
          className={`logo-dot ${i === NOS.length - 1 ? 'logo-dot-end' : ''}`}
          cx={x}
          cy={y}
          r="3.6"
        />
      ))}
      <circle className="logo-packet" r="3.2" cx="0" cy="0" opacity="0" />
    </svg>
  )
}
