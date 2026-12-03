import { memo, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import { gsap, reduzMovimento } from '../lib/gsap'
import { Adesivo } from './IconeTec'
import '../hero-tokens.css'

// Token da frase do Hero (como os do graphicalui.com): pílula cinza-clara com um
// adesivo colorido inclinado e a palavra. Clique, Enter ou Espaço mostram a próxima
// opção; o Hero também chama avancar('auto') pelo ref para o ciclo automático.
//
// Troca (propósito: continuidade, mostra que é a MESMA frase com outra peça):
//  - adesivo velho gira e some, o novo gira de volta à inclinação dele e aparece;
//  - a palavra se transforma letra a letra: letras em comum (LCS) deslizam até o
//    lugar novo, as que saem somem com blur curto, as novas aparecem por último;
//  - a pílula anima a largura até a medida real da palavra nova.
// O miolo de letras é DOM puro (o React só desenha o botão e os adesivos).
// Movimento reduzido e ?estatico: troca na hora, com crossfade de 120 ms.

const SLIDE = 0.46
const SAIDA = 0.18

// Palavra -> spans: uma .tk-p por palavra (não quebra no meio) e uma .tk-c por letra.
function montarLetras(alvo, texto) {
  const frag = document.createDocumentFragment()
  texto.split(' ').forEach((palavra, i) => {
    if (i) frag.append(' ')
    const p = document.createElement('span')
    p.className = 'tk-p'
    for (const ch of palavra) {
      const c = document.createElement('span')
      c.className = 'tk-c'
      c.textContent = ch
      p.append(c)
    }
    frag.append(p)
  })
  alvo.replaceChildren(frag)
  return Array.from(alvo.querySelectorAll('.tk-c'))
}

// Maior subsequência comum entre as letras velhas e novas: pares [velha, nova].
function parear(a, b) {
  const m = a.length
  const n = b.length
  const t = Array.from({ length: m + 1 }, () => new Uint8Array(n + 1))
  for (let i = m - 1; i >= 0; i--)
    for (let j = n - 1; j >= 0; j--)
      t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1])
  const pares = []
  let i = 0
  let j = 0
  while (i < m && j < n) {
    if (a[i] === b[j]) pares.push([i++, j++])
    else if (t[i + 1][j] >= t[i][j + 1]) i++
    else j++
  }
  return pares
}

function PalavraTroca({ opcoes, descrito, aoTrocar, ref }) {
  const botao = useRef(null)
  const texto = useRef(null)
  const leitor = useRef(null)
  const indice = useRef(0)
  const anim = useRef(null)
  const callback = useRef(aoTrocar)
  callback.current = aoTrocar

  const rotulo = (i) => `${opcoes[i].texto}. Mostrar ${opcoes[(i + 1) % opcoes.length].texto}`

  // Letras da primeira opção antes da primeira pintura (o SplitText do Hero mede depois).
  useLayoutEffect(() => {
    montarLetras(texto.current, opcoes[indice.current].texto)
  }, [opcoes])

  useEffect(() => () => anim.current?.kill(), [])

  const avancar = (origem = 'usuario') => {
    const b = botao.current
    if (!b) return
    anim.current?.progress(1).kill() // clique rápido: termina a troca anterior na hora
    const de = indice.current
    const para = (de + 1) % opcoes.length
    indice.current = para
    const adesivos = b.querySelectorAll('.tk-st')
    const stVelho = adesivos[de]
    const stNovo = adesivos[para]
    const novo = opcoes[para]

    b.setAttribute('aria-label', rotulo(para))
    leitor.current.textContent = novo.texto
    callback.current?.(novo.texto, b, origem)

    if (reduzMovimento) {
      montarLetras(texto.current, novo.texto)
      stVelho.classList.remove('is-on')
      stNovo.classList.add('is-on')
      anim.current = gsap.fromTo(
        [texto.current, stNovo],
        { opacity: 0 },
        { opacity: 1, duration: 0.12, ease: 'none', clearProps: 'opacity' },
      )
      return
    }

    // First: onde cada letra está agora.
    const r0 = b.getBoundingClientRect()
    const velhas = Array.from(texto.current.querySelectorAll('.tk-c')).map((el) => ({
      ch: el.textContent,
      r: el.getBoundingClientRect(),
    }))

    // Last: monta a palavra nova e mede no lugar final.
    const novas = montarLetras(texto.current, novo.texto)
    const r1 = b.getBoundingClientRect()
    const rNovas = novas.map((el) => el.getBoundingClientRect())
    // Frase centrada: a linha reflui enquanto a largura da pílula anima, então a
    // pílula anda junto. Tudo é medido RELATIVO à pílula (r0 antes, r1 depois) e as
    // letras andam com ela. Só se ela mudou de LINHA (celular) letras voando entre
    // linhas viram ruído: nada desliza, a palavra nova só aparece (fade + blur curto).
    const pulou = Math.abs(r1.top - r0.top) > 2
    const pares = pulou
      ? []
      : parear(
          velhas.map((v) => v.ch),
          novas.map((el) => el.textContent),
        )
    const usadasVelhas = new Set(pares.map(([i]) => i))
    const usadasNovas = new Set(pares.map(([, j]) => j))

    // Letras que saem: cópias fantasmas no lugar antigo (camada absoluta no botão,
    // que no início da troca ainda tem a largura e a posição antigas: r0).
    const camada = document.createElement('span')
    camada.className = 'tk-fantasmas'
    camada.setAttribute('aria-hidden', 'true')
    const fantasmas = []
    velhas.forEach((v, i) => {
      if (pulou || usadasVelhas.has(i)) return
      const f = document.createElement('span')
      f.className = 'tk-c tk-f'
      f.textContent = v.ch
      f.style.left = `${v.r.left - r0.left}px`
      f.style.top = `${v.r.top - r0.top}px`
      camada.append(f)
      fantasmas.push(f)
    })
    b.append(camada)

    const entram = novas.filter((_, j) => !usadasNovas.has(j))
    b.classList.add('is-trocando')

    const tl = gsap.timeline({
      defaults: { overwrite: 'auto' },
      onComplete: () => {
        camada.remove()
        b.classList.remove('is-trocando')
        stVelho.classList.remove('is-on')
        gsap.set(novas, { clearProps: 'transform,opacity,filter' })
        gsap.set([stVelho, stNovo], { clearProps: 'transform,opacity' })
      },
    })

    // Pílula: largura (e altura, se a palavra quebrar em 2 linhas no celular).
    // Se ela muda de linha, animar a largura faria a quebra pular no MEIO da troca:
    // aí ela vai direto para o tamanho final e só as letras novas entram.
    if (!pulou) {
      tl.fromTo(
        b,
        { width: r0.width, height: r0.height },
        { width: r1.width, height: r1.height, duration: SLIDE, ease: 'power3.out', clearProps: 'width,height' },
        0,
      )
    }

    // Letras em comum deslizam do lugar antigo para o novo.
    pares.forEach(([i, j]) => {
      const dx = velhas[i].r.left - r0.left - (rNovas[j].left - r1.left)
      const dy = velhas[i].r.top - r0.top - (rNovas[j].top - r1.top)
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return
      tl.fromTo(novas[j], { x: dx, y: dy }, { x: 0, y: 0, duration: SLIDE, ease: 'power3.out' }, 0)
    })

    // Saída mais rápida que a entrada.
    if (fantasmas.length) {
      tl.to(
        fantasmas,
        { opacity: 0, filter: 'blur(3px)', yPercent: -18, scale: 0.9, duration: SAIDA, ease: 'power2.in', stagger: 0.01 },
        0,
      )
    }
    if (entram.length) {
      tl.fromTo(
        entram,
        { opacity: 0, filter: 'blur(3px)', yPercent: 22 },
        {
          opacity: 1,
          filter: 'blur(0px)',
          yPercent: 0,
          duration: 0.3,
          ease: 'power2.out',
          stagger: Math.min(0.018, 0.16 / entram.length),
        },
        0.12,
      )
    }

    // Adesivo: o velho gira para fora, o novo volta girando até a inclinação dele.
    stNovo.classList.add('is-on')
    tl.to(stVelho, { rotation: '+=35', scale: 0.55, opacity: 0, duration: 0.2, ease: 'power2.in' }, 0)
    tl.fromTo(
      stNovo,
      { rotation: novo.giro - 40, scale: 0.55, opacity: 0 },
      { rotation: novo.giro, scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.7)' },
      0.08,
    )
    anim.current = tl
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
      <span className="tk-bg" aria-hidden="true" />
      <span className="tk-ic" aria-hidden="true">
        {opcoes.map((o, i) => (
          <span key={o.texto} className={`tk-st${i === 0 ? ' is-on' : ''}`} style={{ '--giro': `${o.giro}deg` }}>
            <Adesivo tipo={o.icone} />
          </span>
        ))}
      </span>
      <span className="tk-txt" ref={texto} aria-hidden="true" />
      <span className="sr-only" ref={leitor}>
        {opcoes[0].texto}
      </span>
    </button>
  )
}

export default memo(PalavraTroca)
