import { useRef } from 'react'
import { gsap, reduzMovimento, ScrollTrigger, useGSAP } from '../lib/gsap'
import { criarReacoes } from '../lib/reacoesDoClique'
import Perdidinho from './Perdidinho'
import { chegarEAcenar, comemorar, ocupado, poseFinalRodape, prepararRodape } from './perdidinhoGestos'
import { ouvir } from '../lib/reacoes'

// Perdidinho do contato: chega (cai, pousa, acena) uma vez quando entra na tela
// ou recebe foco, depois olha para o botão de e-mail. Toque: acena; 4 toques
// rápidos: "?". Hover/foco visível: "!" (perdidinhoVida). Os humores do
// barramento ('humor'/'alegrar' com destino 'contato'/'rodape') vêm do
// perdidinhoVida; aqui só o 'fim' (quem:'rodape' comemora; quem:'guia' pula a chegada).
// Reduced motion: já aparece parado na pose final; só os humores trocam.
// Arrastar (só ponteiro fino, sem reduced motion): dentro do card de contato, com inércia, e volta ao
// lugar ao soltar; arrasto não conta como clique. Teclado segue com o botão.
// O botão nunca some (só o .pa-entrada interno fica transparente antes da chegada).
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
      let chegou = reduzMovimento
      let gatilho = null
      let gesto = null
      const emEntrada = () => !chegou || !!entrada?.isActive()

      try {
        prepararRodape(raiz)
      } catch {
        return
      }

      const chegar = contextSafe(() => {
        if (chegou) return
        chegou = true
        try {
          entrada = chegarEAcenar(raiz)
        } catch {
          gsap.set(raiz.querySelector('.pa-entrada'), { clearProps: 'opacity' })
        }
      })
      const parar = contextSafe(() => {
        chegou = true
        gatilho?.kill()
        entrada?.kill()
        entrada = null
        poseFinalRodape(raiz)
      })
      // Um humor chegando antes da chegada: aparece na hora (a reação vale mais que o aceno).
      const aoHumor = contextSafe(({ destino } = {}) => {
        if ((destino === 'contato' || destino === 'rodape') && !chegou) parar()
      })
      const aoFim = contextSafe(({ quem } = {}) => {
        if (quem === 'guia') {
          if (emEntrada()) parar()
          return
        }
        if (quem !== 'rodape') return
        if (emEntrada()) parar()
        gesto = comemorar(raiz)
      })
      const cancelar = [ouvir('fim', aoFim), ouvir('humor', aoHumor), ouvir('alegrar', aoHumor)]

      let arrastou = false
      let solta = 0
      const clicar = contextSafe(() => {
        if (arrastou) return
        if (!chegou) return chegar()
        if (emEntrada() || (gesto?.isActive() && ocupado(raiz))) return
        try {
          reacoes.clicar()
        } catch {
          /* reação é só enfeite */
        }
      })
      const focou = () => chegar()

      // Draggable e Inertia só entram quando há ponteiro fino e movimento normal (import dinâmico).
      let arrasto = null
      let vivo = true
      const card = el.closest('.contact-card')
      if (!reduzMovimento && card && matchMedia('(pointer: fine)').matches) {
        Promise.all([import('gsap/Draggable'), import('gsap/InertiaPlugin')])
          .then(([{ Draggable }, { InertiaPlugin }]) => {
            if (!vivo) return // desmontou (ou StrictMode refez o efeito) antes de carregar
            gsap.registerPlugin(Draggable, InertiaPlugin)
            arrasto = Draggable.create(el, {
              type: 'x,y',
              bounds: card,
              inertia: true,
              edgeResistance: 0.8,
              snap: { x: () => 0, y: () => 0 },
              cursor: 'grab',
              activeCursor: 'grabbing',
              minimumMovement: 6,
              onDragStart() {
                arrastou = true
                clearTimeout(solta)
                if (!chegou) parar()
              },
              onRelease() {
                // O clique nativo vem logo após soltar: ainda conta como arrasto.
                clearTimeout(solta)
                solta = setTimeout(() => {
                  arrastou = false
                }, 60)
              },
            })[0]
          })
          .catch(() => {
            /* arrastar é só enfeite */
          })
      }

      el.addEventListener('click', clicar)
      el.addEventListener('focus', focou)
      if (!chegou) {
        gatilho = ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: chegar })
      }

      return () => {
        vivo = false
        clearTimeout(solta)
        arrasto?.kill()
        gsap.set(el, { clearProps: 'transform' })
        cancelar.forEach((f) => f())
        gesto?.kill()
        el.removeEventListener('click', clicar)
        el.removeEventListener('focus', focou)
        gatilho?.kill()
        entrada?.kill()
        reacoes.parar()
      }
    },
    { scope: botao },
  )

  return (
    <button ref={botao} type="button" className="perdidinho-rodape" data-pa-proprio="" aria-label="Cumprimentar o Perdidinho">
      <Perdidinho ref={svg} />
    </button>
  )
}
