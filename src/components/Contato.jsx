import { useEffect, useRef, useState } from 'react'
import { useRevela } from '../lib/revela'
import Magnetic from './Magnetic'
import PerdidinhoRodape from './PerdidinhoRodape'
import { perfil, montarEmail } from '../data/perfil'
import { emitir } from '../lib/reacoes'

export default function Contato() {
  const root = useRef(null)
  const [aviso, setAviso] = useState(null) // null | 'copiado' | { falhou: endereço }
  const timer = useRef(null)
  useRevela(root)
  useEffect(() => () => clearTimeout(timer.current), [])

  // O href só recebe o endereço quando alguém chega ao botão (foco, ponteiro ou clique).
  const armar = (e) => {
    e.currentTarget.href = `mailto:${montarEmail()}?subject=${encodeURIComponent(perfil.emailAssunto)}`
  }

  const copiar = async () => {
    clearTimeout(timer.current)
    const endereco = montarEmail()
    try {
      await navigator.clipboard.writeText(endereco)
      setAviso('copiado')
      emitir('alegrar', { destino: 'rodape' })
      timer.current = setTimeout(() => setAviso(null), 2000)
    } catch {
      setAviso({ falhou: endereco })
    }
  }

  const copiado = aviso === 'copiado'

  return (
    <section className="capitulo contato" id="contato" ref={root}>
      <h2 className="titulo revela">Vamos conversar.</h2>
      <p className="titulo-lead revela">Procurando estagiário ou dev júnior de back-end? Me escreve.</p>

      <div className="contato-acoes revela">
        <Magnetic
          href="#contato"
          className="btn btn-azul btn-lg"
          onPointerEnter={armar}
          onFocus={armar}
          onClick={armar}
        >
          Enviar e-mail
        </Magnetic>
        <button type="button" className="btn btn-copiar" data-copiado={copiado ? '' : undefined} onClick={copiar}>
          {copiado ? '✓ Copiado' : 'Copiar e-mail'}
        </button>
        <a className="link-azul" href={perfil.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a className="link-azul" href={perfil.github} target="_blank" rel="noreferrer">
          GitHub
        </a>
        {perfil.curriculo && (
          <a
            className="link-azul"
            href={perfil.curriculo}
            target="_blank"
            rel="noopener"
            onClick={() => emitir('alegrar', { destino: 'rodape' })}
          >
            Ver currículo (PDF)
          </a>
        )}
      </div>
      <p className="aviso-copiado" aria-live="polite">
        {copiado && 'E-mail copiado'}
        {aviso?.falhou && (
          <>
            Não foi possível copiar. Selecione o endereço: <span className="email-revelado">{aviso.falhou}</span>
          </>
        )}
      </p>

      <footer className="footer">
        <PerdidinhoRodape />
        <p>{perfil.nome}</p>
        <p>{perfil.local}</p>
        <p>{new Date().getFullYear()}</p>
      </footer>
    </section>
  )
}
