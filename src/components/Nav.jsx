import { useRef } from 'react'
import { gsap, ScrollTrigger, irPara, useGSAP } from '../lib/gsap'
import Logo from './Logo'
import Magnetic from './Magnetic'
import { perfil } from '../data/perfil'

const LINKS = [
  ['#projetos', 'Projetos'],
  ['#stack', 'Stack'],
  ['#trajetoria', 'Trajetória'],
  ['#certificados', 'Certificados'],
]

export default function Nav({ logoRef, pronto }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (!pronto) return
      gsap.from('.nav-reveal', { y: -12, autoAlpha: 0, stagger: 0.06, duration: 0.6, ease: 'power3.out' })
      // Some ao descer, volta ao subir.
      let escondido = false
      ScrollTrigger.create({
        start: 'top -120',
        end: 'max',
        onUpdate: (self) => {
          const esconder = self.direction === 1
          if (esconder === escondido) return
          escondido = esconder
          gsap.to(root.current, { yPercent: esconder ? -110 : 0, duration: 0.45, ease: 'power3.out' })
        },
        onLeaveBack: () => {
          escondido = false
          gsap.to(root.current, { yPercent: 0, duration: 0.45 })
        },
      })
    },
    { scope: root, dependencies: [pronto] },
  )

  const clicar = (e, alvo) => {
    e.preventDefault()
    irPara(alvo)
  }

  return (
    <header className="nav" ref={root}>
      <a href="#inicio" className="nav-brand" onClick={(e) => clicar(e, '#inicio')}>
        <Logo svgRef={logoRef} className={`nav-logo ${pronto ? '' : 'is-waiting'}`} />
        <span className="nav-name nav-reveal">{perfil.nome}</span>
      </a>
      <nav className="nav-links" aria-label="Seções">
        {LINKS.map(([href, texto]) => (
          <a key={href} href={href} className="nav-link nav-reveal" onClick={(e) => clicar(e, href)}>
            {texto}
          </a>
        ))}
        <Magnetic href="#contato" className="btn btn-ink nav-reveal" onClick={(e) => clicar(e, '#contato')}>
          Contato
        </Magnetic>
      </nav>
    </header>
  )
}
