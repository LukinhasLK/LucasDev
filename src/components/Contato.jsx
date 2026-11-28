import { useEffect, useRef, useState } from 'react'
import { useRevela } from '../lib/revela'
import Magnetic from './Magnetic'
import Logo from './Logo'
import PerdidinhoRodape from './PerdidinhoRodape'
import { perfil } from '../data/perfil'

export default function Contato() {
  const root = useRef(null)
  const [copiado, setCopiado] = useState(false)
  const timer = useRef(null)
  useRevela(root)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(perfil.email)
      setCopiado(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopiado(false), 2200)
    } catch {
      window.location.href = `mailto:${perfil.email}`
    }
  }

  return (
    <section className="capitulo contato" id="contato" ref={root}>
      <h2 className="titulo revela">Vamos conversar.</h2>
      <p className="titulo-lead revela">Procurando estagiário ou dev júnior de back-end? Me chama.</p>

      <div className="contato-actions revela">
        <Magnetic
          as="button"
          type="button"
          className="btn btn-azul btn-lg"
          onClick={copiar}
          aria-label={`Copiar e-mail ${perfil.email}`}
          aria-describedby="contato-dica"
        >
          {copiado ? `✓ ${perfil.email}` : perfil.email}
        </Magnetic>
        <a className="link-azul" href={`mailto:${perfil.email}`}>
          Escrever e-mail
        </a>
        <a className="link-azul" href={perfil.github} target="_blank" rel="noreferrer">
          GitHub
        </a>
        <a className="link-azul" href={perfil.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        {perfil.curriculo && (
          <a className="link-azul" href={perfil.curriculo} download>
            Currículo (PDF)
          </a>
        )}
      </div>
      <p className="contato-hint" id="contato-dica" aria-live="polite">
        {copiado ? 'E-mail copiado. Cole no seu e-mail e me escreva.' : 'Toque no e-mail para copiar.'}
      </p>

      <footer className="footer">
        <PerdidinhoRodape />
        <Logo className="footer-logo" />
        <p>{perfil.nome}</p>
        <p>{perfil.local}</p>
        <p>{new Date().getFullYear()}</p>
      </footer>
    </section>
  )
}
