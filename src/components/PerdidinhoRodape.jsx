import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { criarReacoes } from '../lib/reacoesDoClique'
import Perdidinho from './Perdidinho'
import { chegarEAcenar, olharPara, prepararRodape } from './perdidinhoGestos'

// Perdidinho do rodapé: chega e acena uma vez (ScrollTrigger once ou foco),
// olha para o CTA, olha para a pessoa no hover/foco por teclado e reage ao
// clique, Enter ou Espaço. Com movimento reduzido fica parado na pose final.
// O botão nunca some (só o .pa-entrada interno fica transparente).
export default function PerdidinhoRodape() {
  const botao = useRef(null)
  const svg = useRef(null)

  useGSAP(
    (_, contextSafe) => {
      const el = botao.current
      const raiz = svg.current
      if (!el || !raiz) return
      const reacoes = criarReacoes(raiz)
      let entrada = null
      let chegou = false
      const emEntrada = () => !chegou || !!entrada?.isActive()

      try {
        prepararRodape(raiz)
      } catch {
        return
      }
      const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduz) chegou = true

      const olhaPessoa = contextSafe((pessoa) => {
        if (emEntrada()) return
        if (pessoa) olharPara(raiz, 0, 0, 0.16)
        else olharPara(raiz, 'cta', 0, 0.2)
      })
      const chegar = contextSafe(() => {
        if (chegou) return
        chegou = true
        try {
          entrada = chegarEAcenar(raiz)
          entrada.eventCallback('onComplete', () => {
            if (el.matches(':hover, :focus-visible')) olhaPessoa(true)
          })
        } catch {
          gsap.set(raiz.querySelector('.pa-entrada'), { clearProps: 'opacity' })
        }
      })
      const clicar = contextSafe(() => {
        if (!chegou) return chegar()
        if (emEntrada()) return
        try {
          reacoes.clicar()
        } catch {
          /* reação é só enfeite */
        }
      })

      const podeHover = window.matchMedia('(hover: hover)').matches
      const entrou = (e) => podeHover && e.pointerType === 'mouse' && olhaPessoa(true)
      const saiu = (e) => podeHover && e.pointerType === 'mouse' && olhaPessoa(false)
      const focou = () => {
        chegar()
        if (el.matches(':focus-visible')) olhaPessoa(true)
      }
      const desfocou = () => olhaPessoa(false)

      el.addEventListener('click', clicar)
      el.addEventListener('focus', focou)
      el.addEventListener('blur', desfocou)
      el.addEventListener('pointerenter', entrou)
      el.addEventListener('pointerleave', saiu)
      let gatilho = null
      if (!reduz) {
        gatilho = ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: chegar })
      }

      return () => {
        el.removeEventListener('click', clicar)
        el.removeEventListener('focus', focou)
        el.removeEventListener('blur', desfocou)
        el.removeEventListener('pointerenter', entrou)
        el.removeEventListener('pointerleave', saiu)
        gatilho?.kill()
        entrada?.kill()
        reacoes.parar()
      }
    },
    { scope: botao },
  )

  return (
    <button ref={botao} type="button" className="perdidinho-rodape" aria-label="Cumprimentar o Perdidinho">
      <Perdidinho ref={svg} />
    </button>
  )
}
