import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, irPara, navegacao, reduzMovimento, useGSAP } from '../lib/gsap'
import Logo from './Logo'
import { emitir } from '../lib/reacoes'
import { perfil } from '../data/perfil'
import { GITHUB } from './icones'

const LINKS = [
  ['#projetos', 'Projetos'],
  ['#sobre', 'Sobre'],
  ['#skills', 'Skills'],
  ['#trajetoria', 'Trajetória'],
  ['#cursos', 'Cursos'],
]
export default function Nav({ logoRef, pronto }) {
  const root = useRef(null)
  const botao = useRef(null)
  const [aberto, setAberto] = useState(false)
  const abertoRef = useRef(false)
  abertoRef.current = aberto

  // Menu do celular: fecha com Esc (devolvendo o foco ao botão) ou tocando fora.
  useEffect(() => {
    if (!aberto) return
    const tecla = (e) => {
      if (e.key === 'Escape') {
        setAberto(false)
        botao.current?.focus()
      }
    }
    const fora = (e) => {
      if (!root.current?.contains(e.target)) setAberto(false)
    }
    document.addEventListener('keydown', tecla)
    document.addEventListener('pointerdown', fora)
    return () => {
      document.removeEventListener('keydown', tecla)
      document.removeEventListener('pointerdown', fora)
    }
  }, [aberto])

  useGSAP(
    () => {
      if (!pronto) return
      if (!reduzMovimento) {
        gsap.fromTo('.nav-reveal', { y: -8, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.04, duration: 0.5, ease: 'power3.out' })
      }
      const dur = (d) => (reduzMovimento ? 0 : d)
      // Some ao descer, volta ao subir.
      let escondido = false
      ScrollTrigger.create({
        start: 'top -120',
        end: 'max',
        onUpdate: (self) => {
          // Não esconde enquanto alguém navega pelo menu com o teclado.
          // Nem durante a rolagem disparada por um clique no menu.
          const esconder =
            self.direction === 1 &&
            !abertoRef.current &&
            performance.now() > navegacao.ate &&
            !root.current.contains(document.activeElement)
          if (esconder === escondido) return
          escondido = esconder
          gsap.to(root.current, { yPercent: esconder ? -110 : 0, duration: dur(esconder ? 0.35 : 0.4), ease: 'power3.out' })
        },
        onLeaveBack: () => {
          escondido = false
          gsap.to(root.current, { yPercent: 0, duration: dur(0.4), ease: 'power3.out' })
        },
      })
    },
    { scope: root, dependencies: [pronto] },
  )

  // Quem chega ao menu pelo teclado sempre o vê.
  const mostrar = () => gsap.to(root.current, { yPercent: 0, duration: reduzMovimento ? 0 : 0.3, ease: 'power3.out' })

  const clicar = (e, alvo) => {
    e.preventDefault()
    setAberto(false)
    irPara(alvo)
  }

  return (
    <header className="nav" ref={root} onFocus={mostrar}>
      <a href="#inicio" className="nav-brand" aria-label={perfil.nome} onClick={(e) => clicar(e, '#inicio')}>
        <Logo svgRef={logoRef} className={`nav-logo ${pronto ? '' : 'is-waiting'}`} />
        <span className="nav-name nav-reveal">{perfil.nome}</span>
      </a>
      <nav className="nav-links" aria-label="Seções">
        {LINKS.map(([href, texto]) => (
          <a key={href} href={href} className="nav-link nav-reveal" onClick={(e) => clicar(e, href)}>
            {texto}
          </a>
        ))}
        <span className="nav-social nav-reveal">
          <a href={perfil.github} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={GITHUB} />
            </svg>
          </a>
          <a href={perfil.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="1.5" y="1.5" width="21" height="21" rx="4.5" />
              <circle className="nav-social-cut" cx="7.4" cy="7.2" r="1.75" />
              <rect className="nav-social-cut" x="5.9" y="10" width="3" height="8.5" rx=".4" />
              <path
                className="nav-social-cut"
                d="M11 10h2.85v1.25c.5-.85 1.55-1.5 3.05-1.5 2.55 0 3.3 1.65 3.3 3.95v4.8h-3v-4.2c0-1.05-.3-1.95-1.45-1.95-1.2 0-1.75.85-1.75 2.1v4.05H11Z"
              />
            </svg>
          </a>
        </span>
        <a href="#contato" className="btn btn-azul nav-reveal" onClick={(e) => clicar(e, '#contato')}>
          Contato
        </a>
        <button
          ref={botao}
          type="button"
          className="nav-menu-btn nav-reveal"
          aria-expanded={aberto}
          aria-controls="menu-celular"
          onClick={() => setAberto((a) => !a)}
        >
          <span className="nav-menu-icone" aria-hidden="true">
            <i />
            <i />
          </span>
          {aberto ? 'Fechar' : 'Menu'}
        </button>
      </nav>

      <div id="menu-celular" className={`nav-painel ${aberto ? 'is-open' : ''}`}>
        <ul>
          {LINKS.map(([href, texto]) => (
            <li key={href}>
              <a href={href} onClick={(e) => clicar(e, href)}>
                {texto}
              </a>
            </li>
          ))}
        </ul>
        <ul className="nav-painel-extra" aria-label="Redes e currículo">
          <li>
            <a href={perfil.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a href={perfil.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </li>
          {perfil.curriculo && (
            <li>
              <a
                href={perfil.curriculo}
                target="_blank"
                rel="noopener"
                onClick={() => emitir('alegrar', { destino: 'logo' })}
              >
                Ver currículo (PDF)
              </a>
            </li>
          )}
        </ul>
      </div>
    </header>
  )
}
