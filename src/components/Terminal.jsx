import { useEffect, useRef, useState } from 'react'
import { reduzMovimento } from '../lib/gsap'

// Texto que se escreve: o leitor de tela lê só a cópia .sr-only (texto completo, desde o início).
// A cópia visível é aria-hidden e fica sobre um "fantasma" invisível do texto inteiro, que já ocupa
// o espaço final: nada empurra a página enquanto as letras chegam.
function Digitado({ texto, n, cursor }) {
  if (reduzMovimento) return texto
  return (
    <>
      <span className="sr-only">{texto}</span>
      <span className="res-txt" aria-hidden="true">
        <span className="res-fant">
          {texto}
          <span className="t-caret" />
        </span>
        <span className="res-vis">
          {texto.slice(0, n)}
          {cursor && <span className={`t-caret${cursor === 'pisca' ? ' is-blink' : ''}`} />}
        </span>
      </span>
    </>
  )
}

// Cartão escuro do Park Flash ("Terminal"): um resumo em português simples que se escreve linha por
// linha. O título digita no ritmo de uma pessoa (~600 ms); cada fato digita mais rápido, um depois do
// outro (~2 s no total), e o cursor pisca 4 vezes no fim. Sem movimento / ?estatico: já aparece pronto.
// "sinal" (opcional, do ProjetoParkFlash): no desktop a escrita começa quando a resposta do diagrama
// "Por trás de um toque" chega aqui (sinal.current.aguardar = true enquanto o pin existe; o diagrama
// chama sinal.current.iniciar()). Sem sinal, vale o gatilho de sempre (entrar na tela).
export default function Terminal({ titulo, linhas, sinal }) {
  const raiz = useRef(null)
  const textos = [titulo, ...linhas.map((l) => l.v)]
  const total = textos.reduce((s, t) => s + t.length, 0)
  const [fase, setFase] = useState(reduzMovimento ? 'pronto' : 'espera')
  const [n, setN] = useState(reduzMovimento ? total : 0)

  useEffect(() => {
    if (reduzMovimento) return
    if (!('IntersectionObserver' in window)) {
      setFase('pronto')
      setN(total)
      return
    }
    // Onde cada texto termina na contagem total de letras.
    const fins = textos.reduce((a, t) => [...a, (a.at(-1) || 0) + t.length], [])
    let t
    let comecou = false
    const iniciar = () => {
      if (comecou) return
      comecou = true
      io.disconnect()
      setFase('digitando')
      let k = 0
      const tic = () => {
        const noTitulo = k < fins[0]
        // Título: 1 letra por vez, ritmo humano. Fatos: 2 letras por quadro, sem atropelar o fim da linha.
        const fim = fins.find((f) => f > k)
        k = Math.min(k + (noTitulo ? 1 : 2), fim)
        setN(k)
        if (k >= total) t = setTimeout(() => setFase('pronto'), 120)
        else if (k === fim) t = setTimeout(tic, noTitulo ? 220 : 140)
        else t = setTimeout(tic, noTitulo ? 18 + Math.random() * 28 : 16)
      }
      t = setTimeout(tic, 200)
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || sinal?.current?.aguardar) return
        iniciar()
      },
      // Dispara quando o topo do cartão (a barra) entra na tela.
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
  }, [titulo])

  const pronto = fase === 'pronto'
  // Quanto de cada texto já foi escrito, e qual deles está com o cursor.
  let resta = n
  const feitos = textos.map((tx) => {
    const v = Math.max(0, Math.min(tx.length, resta))
    resta -= tx.length
    return v
  })
  const atual = pronto ? textos.length - 1 : Math.max(0, feitos.findIndex((v, i) => v < textos[i].length))

  return (
    <div className="terminal res revela" ref={raiz} role="region" aria-label={titulo}>
      <div className="term-bar res-bar">
        <span className="mono">resumo</span>
        <span className={`res-estado mono${pronto ? ' is-pronto' : ''}`} aria-hidden="true">
          {reduzMovimento ? '' : pronto ? 'pronto' : fase === 'digitando' ? 'escrevendo…' : ''}
        </span>
      </div>
      <div className="res-corpo">
        <p className="res-titulo mono">
          <span className="t-prompt" aria-hidden="true">
            ›{' '}
          </span>
          <Digitado texto={titulo} n={feitos[0]} cursor={fase === 'digitando' && atual === 0} />
        </p>
        <dl className="res-lista">
          {linhas.map((l, i) => (
            <div className={`res-linha${pronto || (fase === 'digitando' && atual > i) ? ' is-on' : ''}`} key={l.k}>
              <dt className="mono">{l.k}</dt>
              <dd>
                <Digitado
                  texto={l.v}
                  n={feitos[i + 1]}
                  cursor={pronto ? i === linhas.length - 1 && 'pisca' : fase === 'digitando' && atual === i + 1}
                />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
