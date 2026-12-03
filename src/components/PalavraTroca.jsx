import { memo, useImperativeHandle, useRef } from 'react'
import { reduzMovimento } from '../lib/gsap'
import '../hero-tokens.css'

// Token da frase do Hero: pílula de contorno com a palavra em serifa itálica azul.
// Clique, Enter ou Espaço mostram a próxima opção; o Hero também chama avancar('auto')
// pelo ref para o ciclo automático. A troca é um crossfade de ~400 ms (CSS, só opacidade):
// só a opção atual ocupa espaço; a pílula anima a largura até o tamanho da nova palavra.
// Sem estado do React: o índice vive num ref e a classe .is-on é trocada no DOM.
const reduz = reduzMovimento

function PalavraTroca({ opcoes, descrito, aoTrocar, ref }) {
  const botao = useRef(null)
  const leitor = useRef(null)
  const indice = useRef(0)
  const limpar = useRef(0)
  const callback = useRef(aoTrocar)
  callback.current = aoTrocar

  const rotulo = (i) => `${opcoes[i].texto}. Mostrar ${opcoes[(i + 1) % opcoes.length].texto}`

  const avancar = (origem = 'usuario') => {
    const b = botao.current
    if (!b) return
    const de = indice.current
    const para = (de + 1) % opcoes.length
    indice.current = para
    const ops = b.querySelectorAll('.tk-op')
    // A pílula acompanha a palavra atual: mede antes e depois e anima só a largura.
    const w0 = b.getBoundingClientRect().width
    b.style.width = ''
    ops[de]?.classList.remove('is-on')
    ops[para]?.classList.add('is-on')
    const w1 = b.getBoundingClientRect().width
    if (!reduz && Math.abs(w1 - w0) > 1) {
      b.style.width = `${w0}px`
      void b.offsetWidth
      b.style.width = `${w1}px`
      clearTimeout(limpar.current)
      limpar.current = setTimeout(() => {
        if (botao.current) botao.current.style.width = ''
      }, 450)
    }
    b.setAttribute('aria-label', rotulo(para))
    leitor.current.textContent = opcoes[para].texto
    callback.current?.(opcoes[para].texto, b, origem)
  }

  useImperativeHandle(ref, () => ({ avancar }))

  return (
    <button
      ref={botao}
      type="button"
      className="tk"
      aria-label={rotulo(0)}
      aria-describedby={descrito}
      onClick={() => avancar('usuario')}
    >
      {opcoes.map((o, i) => (
        <span key={o.texto} className={`tk-op${i === 0 ? ' is-on' : ''}`} aria-hidden="true">
          {o.texto}
        </span>
      ))}
      <span className="sr-only" ref={leitor}>
        {opcoes[0].texto}
      </span>
    </button>
  )
}

export default memo(PalavraTroca)
