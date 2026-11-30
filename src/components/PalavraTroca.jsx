import { useRef } from 'react'
import { reduzMovimento } from '../lib/gsap'
import { Trocar } from './Glifos'

const SAIDA = 'cubic-bezier(.55,0,1,.45)'
const ENTRADA = 'cubic-bezier(.23,1,.32,1)'
const D = 360

// Uma palavra por pedaço, para entrarem em cascata curta.
const pedacos = (texto) =>
  texto.split(' ').map((w, i, arr) => {
    const s = document.createElement('span')
    s.className = 'sw-w'
    s.textContent = w + (i < arr.length - 1 ? ' ' : '')
    return s
  })

// Palavra destacada que o visitante troca (clique, Enter ou Espaço). A palavra velha sobe e some,
// a nova entra de baixo (máscara), e a largura anima sem pulo. A troca mexe direto no DOM
// do botão (WAAPI); o React só desenha a primeira palavra e nunca mais reescreve esse miolo.
// Movimento reduzido: troca o texto com um crossfade de 120 ms.
export default function PalavraTroca({ opcoes, descrito, aoTrocar }) {
  const botao = useRef(null)
  const icone = useRef(null)
  const indice = useRef(0)
  const ocupado = useRef(null)

  const trocarPara = (texto) => {
    const b = botao.current
    if (ocupado.current) ocupado.current.forEach((a) => a.finish())
    const velha = b.querySelector('.sw-word')
    if (reduzMovimento) {
      velha.textContent = texto
      velha.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: 'linear' })
      ocupado.current = null
      return
    }
    const r0 = b.getBoundingClientRect()
    const largura = velha.getBoundingClientRect().width
    const textoVelho = velha.textContent
    velha.replaceChildren(...pedacos(textoVelho))
    const nova = document.createElement('span')
    nova.className = 'sw-word'
    nova.replaceChildren(...pedacos(texto))
    b.classList.add('is-swapping')
    velha.classList.add('sw-old')
    velha.style.width = `${largura}px`
    b.insertBefore(nova, velha)
    const r1 = b.getBoundingClientRect()
    nova.style.width = `${nova.getBoundingClientRect().width + 1}px` // a nova não reflui enquanto o botão cresce
    const run = [
      b.animate(
        [
          { width: `${r0.width}px`, height: `${r0.height}px` },
          { width: `${r1.width}px`, height: `${r1.height}px` },
        ],
        { duration: D, easing: ENTRADA },
      ),
    ]
    velha.querySelectorAll('.sw-w').forEach((w, k) =>
      run.push(
        w.animate(
          [
            { transform: 'translateY(0)', opacity: 1 },
            { transform: 'translateY(-35%)', opacity: 0 },
          ],
          { duration: 160, delay: Math.min(k, 4) * 20, easing: SAIDA, fill: 'forwards' },
        ),
      ),
    )
    nova.querySelectorAll('.sw-w').forEach((w, k) =>
      run.push(
        w.animate(
          [
            { transform: 'translateY(60%)', opacity: 0 },
            { transform: 'translateY(0)', opacity: 1 },
          ],
          { duration: D, delay: 110 + Math.min(k, 4) * 45, easing: ENTRADA, fill: 'backwards' },
        ),
      ),
    )
    ocupado.current = run
    Promise.all(run.map((a) => a.finished.catch(() => null))).then(() => {
      velha.remove()
      if (ocupado.current === run) {
        nova.textContent = texto
        nova.style.width = ''
        b.classList.remove('is-swapping')
        ocupado.current = null
      }
    })
  }

  const aoClicar = () => {
    indice.current = (indice.current + 1) % opcoes.length
    const texto = opcoes[indice.current]
    trocarPara(texto)
    aoTrocar?.(texto, botao.current)
    if (!reduzMovimento) {
      icone.current?.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], {
        duration: 420,
        easing: ENTRADA,
      })
    }
  }

  return (
    <button ref={botao} type="button" className="sw" aria-describedby={descrito} onClick={aoClicar}>
      <span className="sw-word">{opcoes[0]}</span>
      <span className="sw-icon" ref={icone} aria-hidden="true">
        <Trocar espessura={2} />
      </span>
    </button>
  )
}
