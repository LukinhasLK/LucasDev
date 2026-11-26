import { useId, useRef } from 'react'
import { gsap, reduzMovimento, useGSAP } from '../lib/gsap'

// Logo: quadrado escuro com "LR" e um ponto azul de "online".
// Ao passar o mouse, as letras viram "</>" por um instante.
export default function Logo({ svgRef, className = '', interativo = true, titulo = 'Lucas Rodrigues' }) {
  const local = useRef(null)
  const ref = svgRef || local
  const clipId = useId().replace(/:/g, '')
  const { contextSafe } = useGSAP({ scope: ref })

  const entrar = contextSafe(() => {
    if (!interativo || reduzMovimento) return
    const svg = ref.current
    gsap.to(svg.querySelector('.logo-txt'), {
      duration: 0.45,
      scrambleText: { text: '</>', chars: '{}<>/_;', speed: 0.8 },
      overwrite: true,
    })
    gsap.fromTo(
      svg.querySelector('.logo-bg'),
      { rotation: 0 },
      { rotation: -12, svgOrigin: '28 28', duration: 0.25, ease: 'power3.out' },
    )
    gsap.fromTo(
      svg.querySelector('.logo-dot-end'),
      { scale: 1 },
      { scale: 1.45, svgOrigin: '46 46', yoyo: true, repeat: 1, duration: 0.18 },
    )
  })

  const sair = contextSafe(() => {
    if (!interativo || reduzMovimento) return
    const svg = ref.current
    gsap.to(svg.querySelector('.logo-txt'), {
      duration: 0.45,
      scrambleText: { text: 'LR', chars: '{}<>/_;', speed: 0.8 },
      overwrite: true,
    })
    gsap.to(svg.querySelector('.logo-bg'), { rotation: 0, svgOrigin: '28 28', duration: 0.6, ease: 'back.out(1.8)' })
  })

  return (
    <svg
      ref={ref}
      className={`logo ${className}`}
      viewBox="0 0 56 56"
      role="img"
      aria-label={titulo}
      onMouseEnter={entrar}
      onMouseLeave={sair}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="3" y="3" width="50" height="50" rx="15" />
        </clipPath>
      </defs>
      <rect className="logo-bg" x="3" y="3" width="50" height="50" rx="15" />
      <g clipPath={`url(#${clipId})`}>
        <text className="logo-txt" x="28" y="29.5" textAnchor="middle" dominantBaseline="central">
          LR
        </text>
      </g>
      <circle className="logo-dot-end" cx="46" cy="46" r="5.5" />
    </svg>
  )
}
