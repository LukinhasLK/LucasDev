import { useRef, useState } from 'react'
import { useRevela } from '../lib/revela'
import Magnetic from './Magnetic'
import Logo from './Logo'
import { perfil } from '../data/perfil'

export default function Contato() {
  const root = useRef(null)
  const [copiado, setCopiado] = useState(false)
  useRevela(root)

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(perfil.email)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2200)
    } catch {
      window.location.href = `mailto:${perfil.email}`
    }
  }

  return (
    <section className="contato" id="contato" ref={root}>
      <h2 className="duo titulo-xl revela">
        <span className="claro">Vamos conversar.</span>
        <br />
        <span className="cinza">Tem um sistema para construir ou escalar?</span>
      </h2>

      <div className="contato-actions revela">
        <Magnetic as="button" type="button" className="btn btn-claro btn-lg" onClick={copiar}>
          {copiado ? 'E-mail copiado' : perfil.email}
        </Magnetic>
        <a className="link" href={perfil.github} target="_blank" rel="noreferrer">
          GitHub
        </a>
        <a className="link" href={perfil.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        {perfil.curriculo && (
          <a className="link" href={perfil.curriculo} download>
            Currículo (PDF)
          </a>
        )}
      </div>
      <p className="contato-hint" aria-live="polite">
        {copiado ? 'Cole no seu e-mail e me escreva.' : 'Clique no e-mail para copiar.'}
      </p>

      <footer className="footer">
        <Logo className="footer-logo" />
        <p>{perfil.nome}</p>
        <p className="mono">{perfil.local}</p>
        <p className="mono">{new Date().getFullYear()}</p>
      </footer>
    </section>
  )
}
