import { useEffect, useRef, useState } from 'react'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { gsap, reduzMovimento } from '../lib/gsap'
import { copiarTexto } from '../lib/copiar'
import { CopiarIcone } from './Glifos'

gsap.registerPlugin(ScrambleTextPlugin)

const STATUS = 'HTTP/1.1 200 OK'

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
// "sinal" (opcional, do ProjetoParkFlash): no desktop a digitação começa quando a resposta do
// diagrama "A viagem da requisição" chega aqui (sinal.current.aguardar = true enquanto o pin existe;
// o diagrama chama sinal.current.iniciar()). Sem sinal, vale o gatilho de sempre (entrar na tela).
export default function Terminal({ comando, dados, sinal }) {
  const raiz = useRef(null)
  const statusRef = useRef(null)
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
    let comecou = false
    const iniciar = () => {
      if (comecou) return
      comecou = true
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
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || sinal?.current?.aguardar) return
        iniciar()
      },
      // Dispara quando o topo do terminal (a barra) entra na tela; a resposta é alta e nunca chegaria a 35% visível.
      { threshold: 0, rootMargin: '0px 0px -12% 0px' },
    )
    io.observe(raiz.current)
    if (sinal) sinal.current.iniciar = iniciar
    return () => {
      io.disconnect()
      clearTimeout(t)
      if (sinal?.current.iniciar === iniciar) sinal.current.iniciar = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comando])

  useEffect(() => () => clearTimeout(timerCopia.current), [])

  // "Dados que decodificam": quando a resposta aparece, o status embaralha ~0,6 s e assenta no valor real.
  // Só a cópia visual (aria-hidden) anima; o texto acessível é sempre o valor final.
  useEffect(() => {
    if (reduzMovimento || fase !== 'pronto' || !statusRef.current) return
    const tw = gsap.to(statusRef.current, {
      duration: 0.6,
      ease: 'none',
      scrambleText: { text: STATUS, chars: '0123456789ABCDEF', revealDelay: 0.2, speed: 0.6 },
    })
    return () => {
      tw.kill()
      if (statusRef.current) statusRef.current.textContent = STATUS
    }
  }, [fase])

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
            <span className="t-status">
              <span className="sr-only">{STATUS}</span>
              <span aria-hidden="true" ref={statusRef}>
                {STATUS}
              </span>
            </span>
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
