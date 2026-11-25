import { useRef } from 'react'
import { gsap, Flip, useGSAP } from '../lib/gsap'
import Logo from './Logo'
import { perfil } from '../data/perfil'

// Abertura: o logo se desenha, o nome aparece e o logo voa até o menu.
export default function Intro({ navLogoRef, onDone }) {
  const root = useRef(null)
  const logo = useRef(null)

  useGSAP(
    () => {
      const svg = logo.current
      const tl = gsap.timeline({ delay: 0.25, onComplete: onDone })

      tl.from(svg.querySelector('.logo-bg'), {
        scale: 0,
        rotation: -120,
        svgOrigin: '28 28',
        duration: 0.9,
        ease: 'back.out(1.5)',
      })
        .from(svg.querySelector('.logo-txt'), { y: 32, duration: 0.7, ease: 'expo.out' }, '-=0.35')
        .from(
          svg.querySelector('.logo-dot-end'),
          { scale: 0, svgOrigin: '46 46', duration: 0.4, ease: 'back.out(3)' },
          '-=0.3',
        )
        .to('.intro-bar span', { scaleX: 1, duration: 1.6, ease: 'power2.inOut' }, 0)
        .to(
          '.intro-name',
          { duration: 1, scrambleText: { text: perfil.nome, chars: 'lowerCase', speed: 0.5 } },
          0.5,
        )
        .to(
          '.intro-role',
          { duration: 0.8, scrambleText: { text: perfil.cargo, chars: '01', speed: 0.6 } },
          0.9,
        )
        .to(['.intro-text', '.intro-bar'], { autoAlpha: 0, y: -8, duration: 0.35 }, '+=0.35')
        .add('voo')
        .to('.intro-bg', { yPercent: -100, duration: 1, ease: 'expo.inOut' }, 'voo')

      if (navLogoRef.current) {
        tl.add(Flip.fit(svg, navLogoRef.current, { duration: 1, ease: 'expo.inOut' }), 'voo')
      }
    },
    { scope: root },
  )

  return (
    <div className="intro" ref={root} aria-hidden="true">
      <div className="intro-bg" />
      <div className="intro-center">
        <Logo svgRef={logo} className="intro-logo" interativo={false} />
        <div className="intro-text">
          <p className="intro-name">&nbsp;</p>
          <p className="intro-role">&nbsp;</p>
        </div>
        <div className="intro-bar">
          <span />
        </div>
      </div>
    </div>
  )
}
