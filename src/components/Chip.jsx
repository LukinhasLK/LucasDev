import { useId, useRef } from 'react'
import { IconeTec } from './IconeTec'

// Chip de tecnologia no meio da frase do Hero. O balão mono diz onde ela foi usada
// (dado real) e nunca vaza da tela. Foca por teclado; Esc tira o foco.
export default function Chip({ nome, cor, uso, sufixo }) {
  const id = useId()
  const dica = useRef(null)

  const ajustar = () => {
    requestAnimationFrame(() => {
      const t = dica.current
      if (!t) return
      t.style.left = '0px'
      const r = t.getBoundingClientRect()
      let deslocar = 0
      if (r.right > innerWidth - 12) deslocar = innerWidth - 12 - r.right
      if (r.left + deslocar < 12) deslocar = 12 - r.left
      t.style.left = `${deslocar}px`
    })
  }

  const chip = (
    <span
      className={`chip chip--${cor}`}
      tabIndex={0}
      aria-describedby={id}
      onMouseEnter={ajustar}
      onFocus={ajustar}
      onKeyDown={(e) => e.key === 'Escape' && e.currentTarget.blur()}
    >
      <span className="ic">
        <IconeTec nome={nome} />
      </span>
      {nome}
      <span className="tip" role="tooltip" id={id} ref={dica}>
        usado em: {uso}
      </span>
    </span>
  )
  // A pontuação que vem depois fica colada no chip (não quebra linha sozinha).
  return sufixo ? (
    <span className="nw">
      {chip}
      {sufixo}
    </span>
  ) : (
    chip
  )
}
