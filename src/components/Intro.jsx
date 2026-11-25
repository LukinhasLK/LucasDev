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

      tl.from(svg.querySelectorAll('.logo-stroke'), {
        drawSVG: '0%',
        duration: 1.1,
        stagger: 0.3,
        ease: 'power2.inOut',
      })
        .from(
          svg.querySelectorAll('.logo-dot'),
          { scale: 0, transformOrigin: '50% 50%', stagger: 0.06, duration: 0.4, ease: 'back.out(3)' },
          '-=0.8',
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
