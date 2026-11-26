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
    <section className="capitulo capitulo-cinza contato" id="contato" ref={root}>
      <h2 className="titulo revela">Vamos conversar.</h2>
      <p className="titulo-lead revela">Tem um sistema para construir ou escalar?</p>

      <div className="contato-actions revela">
        <Magnetic as="button" type="button" className="btn btn-azul btn-lg" onClick={copiar}>
          {copiado ? 'E-mail copiado' : perfil.email}
        </Magnetic>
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
      <p className="contato-hint" aria-live="polite">
        {copiado ? 'Cole no seu e-mail e me escreva.' : 'Clique no e-mail para copiar.'}
      </p>

      <footer className="footer">
        <Logo className="footer-logo" />
        <p>{perfil.nome}</p>
        <p>{perfil.local}</p>
        <p>{new Date().getFullYear()}</p>
      </footer>
    </section>
  )
}
