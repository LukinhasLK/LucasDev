import { useEffect, useRef, useState } from 'react'
import { reduzMovimento } from '../lib/gsap'
import { copiarTexto } from '../lib/copiar'
import { CopiarIcone } from './Glifos'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

// Pinta o JSON: chaves em cinza, textos em azul claro, números em tinta.
function colorir(json) {
  return esc(json)
    .replace(/^(\s*)"([^"]+)":/gm, '$1<span class="t-key">"$2"</span>:')
    .replace(/: "([^"]*)"/g, ': <span class="t-str">"$1"</span>')
    .replace(/^(\s+)"([^"]*)"(,?)$/gm, '$1<span class="t-str">"$2"</span>$3')
}

// Terminal do Park Flash: o comando digita (~600 ms) ao entrar na tela, a resposta aparece de uma
// vez e o cursor pisca no prompt seguinte. Sem movimento: já aparece pronto. O corpo da resposta
// ocupa o lugar desde o início (invisível), então nada empurra a página quando ela chega.
export default function Terminal({ comando, dados }) {
  const raiz = useRef(null)
  const [fase, setFase] = useState(reduzMovimento ? 'pronto' : 'espera')
  const [digitados, setDigitados] = useState(reduzMovimento ? comando.length : 0)
  const [rotulo, setRotulo] = useState('Copiar')
  const [feito, setFeito] = useState(false)
  const timerCopia = useRef(null)

  const json = JSON.stringify(dados, null, 2)

  useEffect(() => {
    if (reduzMovimento) return
    if (!('IntersectionObserver' in window)) {
      setFase('pronto')
      setDigitados(comando.length)
      return
    }
    let t
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        setFase('digitando')
        let n = 0
        const tic = () => {
          n += 1
          setDigitados(n)
          if (n < comando.length) t = setTimeout(tic, 18 + Math.random() * 28)
          else t = setTimeout(() => setFase('pronto'), 180)
        }
        t = setTimeout(tic, 200)
      },
      // Dispara quando o topo do terminal (a barra) entra na tela; a resposta é alta e nunca chegaria a 35% visível.
      { threshold: 0, rootMargin: '0px 0px -12% 0px' },
    )
    io.observe(raiz.current)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comando])

  useEffect(() => () => clearTimeout(timerCopia.current), [])

  const copiar = async () => {
    const ok = await copiarTexto(json)
    setRotulo(ok ? 'Copiado' : 'Não copiou')
    setFeito(ok)
    clearTimeout(timerCopia.current)
    timerCopia.current = setTimeout(() => {
      setRotulo('Copiar')
      setFeito(false)
    }, 1500)
  }

  const pronto = fase === 'pronto'

  return (
    <div className="terminal revela" ref={raiz} role="region" aria-label={`Terminal: resposta de ${comando}`}>
      <div className="term-bar">
        <span className="mono">terminal</span>
        <button type="button" className={`term-copy${feito ? ' is-done' : ''}`} aria-live="polite" onClick={copiar}>
          <CopiarIcone />
          <span>{rotulo}</span>
        </button>
      </div>
      <pre className="term-body" tabIndex={0} aria-label="Saída do terminal (role para os lados)">
        <code>
          <span className="t-prompt">$</span> <span className="t-cmd">{comando.slice(0, digitados)}</span>
          {!pronto && <span className="t-caret" />}
          {'\n'}
          <span className={`t-res${pronto ? ' is-on' : ''}`} aria-hidden={!pronto}>
            <span className="t-status">HTTP/1.1 200 OK</span>
            {'\n'}
            <span className="t-dim">content-type: application/json</span>
            {'\n\n'}
            <span dangerouslySetInnerHTML={{ __html: colorir(json) }} />
            {'\n\n'}
            <span className="t-prompt">$</span> {pronto && <span className="t-caret is-blink" />}
          </span>
        </code>
      </pre>
    </div>
  )
}
