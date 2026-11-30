import Magnetic from './Magnetic'
import { perfil, montarEmail } from '../data/perfil'
import { emitir } from '../lib/reacoes'

// "Enviar e-mail": o endereço só é montado quando alguém chega ao botão
// (ponteiro, foco ou clique); no HTML o href é só âncora para #contato.
export default function BotaoEmail({ className = '', destino = 'contato', children, ref, ...props }) {
  const armar = (e) => {
    e.currentTarget.href = `mailto:${montarEmail()}?subject=${encodeURIComponent(perfil.emailAssunto)}`
  }
  return (
    <Magnetic
      ref={ref}
      href="#contato"
      className={className}
      onPointerEnter={armar}
      onFocus={armar}
      onClick={(e) => {
        armar(e)
        const el = e.currentTarget
        setTimeout(() => el.setAttribute('href', '#contato'), 400)
        emitir('humor', { destino, humor: 'happy', alvo: e.currentTarget })
      }}
      {...props}
    >
      {children}
    </Magnetic>
  )
}
