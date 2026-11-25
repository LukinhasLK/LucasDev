import { useRef, useState } from 'react'
import { gsap, SplitText, reduzMovimento, useGSAP } from '../lib/gsap'
import Magnetic from './Magnetic'
import Logo from './Logo'
import Animacao from './Animacao'
import { perfil } from '../data/perfil'

export default function Contato() {
  const root = useRef(null)
  const [copiado, setCopiado] = useState(false)
  const aviao = useRef(null)

  useGSAP(
    () => {
      if (reduzMovimento) return
      // O convite "acende" letra por letra conforme a rolagem.
      const split = SplitText.create('.contato-title', { type: 'chars,words' })
      gsap.fromTo(
        split.chars,
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.03,
          ease: 'none',
          scrollTrigger: { trigger: '.contato-title', start: 'top 85%', end: 'bottom 65%', scrub: true },
        },
      )
    },
    { scope: root },
  )

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(perfil.email)
      setCopiado(true)
      // O avião acelera por um instante quando o e-mail é copiado.
      const dl = aviao.current
      if (dl && !reduzMovimento) {
        dl.setSpeed(2.6)
        setTimeout(() => dl.setSpeed(1), 1400)
      }
      setTimeout(() => setCopiado(false), 2200)
    } catch {
      window.location.href = `mailto:${perfil.email}`
    }
  }

  return (
    <section className="contato" id="contato" ref={root}>
      <div className="contato-grid">
        <div className="contato-main">
      <h2 className="contato-title">Tem um sistema para construir ou escalar? Vamos conversar.</h2>

      <div className="contato-actions">
        <Magnetic as="button" type="button" className="btn btn-accent btn-lg" onClick={copiar}>
          {copiado ? 'E-mail copiado' : perfil.email}
        </Magnetic>
        <a className="link" href={perfil.github} target="_blank" rel="noreferrer">
          GitHub
        </a>
        <a className="link" href={perfil.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
      </div>
      <p className="contato-hint" aria-live="polite">
        {copiado ? 'Cole no seu e-mail e me escreva.' : 'Clique no e-mail para copiar.'}
      </p>
        </div>
        <Animacao
          src="/lottie/aviao.lottie"
          rotulo="Pessoa voando num avião de papel"
          className="contato-ilu"
          aoCarregar={(dl) => (aviao.current = dl)}
        />
      </div>

      <footer className="footer">
        <Logo className="footer-logo" />
        <p>
          {perfil.nome} · {perfil.local}
        </p>
        <p>Feito com React e GSAP · {new Date().getFullYear()}</p>
      </footer>
    </section>
  )
}
