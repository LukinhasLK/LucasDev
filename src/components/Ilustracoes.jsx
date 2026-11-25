import { useRef } from 'react'
import { gsap, reduzMovimento, useGSAP } from '../lib/gsap'

// Ilustrações próprias no estilo "formas coloridas com contorno preto".
// Cada parte é uma peça separada para o GSAP animar.

const TINTA = '#15171C'

// Pessoa acenando (seção de contato).
export function Acenando({ className = '' }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (reduzMovimento) return
      const loop = gsap.timeline({ repeat: -1, paused: true })
      loop
        .to('.ilu-braco', { rotation: 16, svgOrigin: '176 204', duration: 0.28, ease: 'sine.inOut' })
        .to('.ilu-braco', { rotation: -10, svgOrigin: '176 204', duration: 0.28, ease: 'sine.inOut', repeat: 3, yoyo: true })
        .to('.ilu-braco', { rotation: 0, svgOrigin: '176 204', duration: 0.3, ease: 'sine.out' })
        .to('.ilu-olhos', { scaleY: 0.1, svgOrigin: '120 108', duration: 0.08, yoyo: true, repeat: 1 }, '+=0.6')
        .to({}, { duration: 1.4 })

      const flutuar = gsap.to('.ilu-cabeca', {
        y: -3,
        rotation: 2,
        svgOrigin: '120 150',
        duration: 1.6,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        paused: true,
      })

      gsap.from(root.current, {
        scale: 0.6,
        rotation: -8,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'back.out(1.7)',
        scrollTrigger: {
          trigger: root.current,
          start: 'top 85%',
          once: true,
        },
      })

      // Só anima enquanto estiver visível.
      gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => {
            ;[loop, flutuar].forEach((t) => (self.isActive ? t.play() : t.pause()))
          },
        },
      })
    },
    { scope: root },
  )

  return (
    <svg ref={root} className={`ilu ${className}`} viewBox="0 0 240 240" aria-hidden="true">
      <path
        d="M30 34c22-10 140-14 170-6 18 5 14 30 16 60 3 40 6 78 0 110-4 22-30 18-70 20-46 2-92 6-108-4-14-9-10-50-12-90-2-44-14-82 4-90Z"
        fill="#A27CDC"
      />
      <g stroke={TINTA} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
        {/* corpo */}
        <path d="M52 240c0-48 26-74 68-74s68 26 68 74Z" fill="#F2B356" />
        <path d="M108 160h24v14c-4 4-20 4-24 0Z" fill="#F4A7B9" />
        {/* braço acenando */}
        <g className="ilu-braco">
          <path d="M162 206c4-20 10-38 18-52l22 8c-6 16-12 34-16 50Z" fill="#F2B356" />
          <path
            d="M182 154c-6-10-8-22-6-34 1-6 9-6 10 0l2 12 0-20c0-6 9-7 10-1l2 20 2-16c1-6 9-5 9 1l-1 18 4-10c2-5 9-3 8 2l-6 22c-2 8-8 12-16 12Z"
            fill="#F4A7B9"
          />
        </g>
        {/* cabeça */}
        <g className="ilu-cabeca">
          <circle cx="78" cy="112" r="14" fill="#F4A7B9" />
          <circle cx="162" cy="112" r="14" fill="#F4A7B9" />
          <circle cx="120" cy="110" r="44" fill="#F4A7B9" />
          <path d="M78 102c-4-34 20-50 44-48 26-4 46 16 40 44-10-14-28-20-44-14-14-8-30-2-40 18Z" fill="#6B4E8E" />
          <g className="ilu-olhos" fill={TINTA} stroke="none">
            <circle cx="104" cy="108" r="3.6" />
            <circle cx="136" cy="108" r="3.6" />
          </g>
          <circle cx="96" cy="124" r="7" fill="#E86A8A" stroke="none" />
          <circle cx="144" cy="124" r="7" fill="#E86A8A" stroke="none" />
          <path d="M110 126c6 6 14 6 20 0" fill="none" />
        </g>
      </g>
    </svg>
  )
}

// Megafone com ondas de som (seção de trajetória).
export function Megafone({ className = '' }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (reduzMovimento) return
      const ondas = gsap.utils.toArray('.ilu-onda')
      const loop = gsap.timeline({ repeat: -1, paused: true, repeatDelay: 0.4 })
      loop
        .to('.ilu-megafone', { rotation: -8, svgOrigin: '92 150', duration: 0.35, ease: 'back.out(3)' })
        .fromTo(
          ondas,
          { drawSVG: '50% 50%', autoAlpha: 1 },
          { drawSVG: '0% 100%', duration: 0.45, stagger: 0.12, ease: 'power2.out' },
          '<0.1',
        )
        .to(ondas, { autoAlpha: 0, duration: 0.3, stagger: 0.12 }, '+=0.2')
        .to('.ilu-megafone', { rotation: 0, svgOrigin: '92 150', duration: 0.5, ease: 'elastic.out(1, 0.5)' }, '<')

      gsap.from(root.current, {
        scale: 0.6,
        rotation: 8,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'back.out(1.7)',
        scrollTrigger: { trigger: root.current, start: 'top 85%', once: true },
      })

      gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
        },
      })
    },
    { scope: root },
  )

  return (
    <svg ref={root} className={`ilu ${className}`} viewBox="0 0 240 240" aria-hidden="true">
      <path
        d="M26 40c30-12 150-16 180-4 16 6 12 40 14 80 2 36 6 70-2 86-8 16-46 14-92 16-42 2-80 4-94-8-12-10-8-46-10-86-2-42-16-76 4-84Z"
        fill="#EC7C9B"
      />
      <g stroke={TINTA} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
        <g className="ilu-megafone">
          {/* mão e cabo */}
          <path d="M84 150l10 30c2 6-2 10-8 10H72c-6 0-8-6-6-10l8-30Z" fill="#FFFFFF" />
          <path d="M70 176c-6 0-10 4-10 10s4 10 10 10h18" fill="#FFFFFF" />
          {/* corpo do megafone */}
          <path d="M60 130l84-44v108l-84-44Z" fill="#FFFFFF" />
          <path d="M44 124h18v28H44c-4 0-6-3-6-6v-16c0-3 2-6 6-6Z" fill={TINTA} />
          <ellipse cx="146" cy="140" rx="10" ry="56" fill="#D9486F" />
        </g>
        <g fill="none" strokeWidth="5">
          <path className="ilu-onda" d="M170 112c10 16 10 40 0 56" />
          <path className="ilu-onda" d="M188 96c18 26 18 62 0 88" />
          <path className="ilu-onda" d="M206 82c24 36 24 80 0 116" />
        </g>
      </g>
    </svg>
  )
}

// Avião de papel: flutua e decola quando o e-mail é copiado.
export function Aviao({ voar = 0, className = '' }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (reduzMovimento) return
      gsap.to(root.current, { y: -5, rotation: -4, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (!voar || reduzMovimento) return
      gsap
        .timeline()
        .to(root.current.querySelector('.ilu-aviao'), {
          duration: 1.1,
          ease: 'power2.in',
          motionPath: {
            path: [
              { x: 0, y: 0 },
              { x: 60, y: -50 },
              { x: 180, y: -30 },
              { x: 320, y: -160 },
            ],
            curviness: 1.4,
            autoRotate: true,
          },
          autoAlpha: 0,
        })
        .set(root.current.querySelector('.ilu-aviao'), { x: -40, y: 20, rotation: 0 })
        .to(root.current.querySelector('.ilu-aviao'), { x: 0, y: 0, autoAlpha: 1, duration: 0.7, ease: 'power3.out' })
    },
    { scope: root, dependencies: [voar] },
  )

  return (
    <svg ref={root} className={`ilu-aviao-wrap ${className}`} viewBox="0 0 64 48" aria-hidden="true">
      <g className="ilu-aviao" stroke={TINTA} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M4 26L60 4 40 44 30 30Z" fill="#F7C948" />
        <path d="M30 30L60 4 24 34Z" fill="#E0A82E" />
        <path d="M2 34l6-3M6 41l7-4" stroke="#7DDC6A" strokeWidth="3" fill="none" />
      </g>
    </svg>
  )
}
