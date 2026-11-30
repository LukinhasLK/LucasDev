import { useEffect, useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { perfil } from '../data/perfil'
import Perdidinho from './Perdidinho'
import { humor } from './perdidinhoGestos'
import { criarReacoes } from '../lib/reacoesDoClique'

// Abertura em "cortina" (~2,75 s) com o Perdidinho (azul, desenho completo)
// contando três tempos: procura (olha para os lados), acha (o nome sobe, ele
// leva um susto "!" e dá um pulinho) e apresenta (olhos alegres, inclina para
// o nome). Depois sai pulando com a cortina, que sobe revelando o site.
// Humores entram como callbacks da timeline (seek 'sair' com suppressEvents
// false os dispara, então o pulo cai na pose final sem salto).
// Clicar, rolar ou apertar uma tecla pula a abertura. Não roda com reduced
// motion nem no ?estatico (o App nem monta a Intro).
export default function Intro({ onRevelar, onFim }) {
  const root = useRef(null)
  const linha = useRef(null)
  const svg = useRef(null)
  const [primeiro, ...resto] = perfil.nome.split(' ')

  useGSAP(
    () => {
      const base = { transformOrigin: '50% 100%' }
      const centro = { transformOrigin: '50% 50%' }
      // Olhar coreografado: camada .pa-olhar (mesma escala do original, x * 3.2, y * 2.6).
      const olhar = (x, y) => ({ x: x * 3.2, y: y * 2.6, duration: 0.16, ease: 'power3.out' })
      const mudar = (h) => () => humor(svg.current, h)

      const tl = gsap.timeline({ onComplete: onFim })
      linha.current = tl

      tl
        // Procura: ele chega e olha para os lados
        .fromTo('.pa-entrada', { opacity: 0, scale: 0.9, y: 3 }, { opacity: 1, scale: 1, y: 0, duration: 0.28, ease: 'back.out(1.6)', ...base }, 0)
        .to('.pa-olhar', olhar(1, 0), 0.3)
        .to('.pa-olhar', olhar(-0.3, 0.6), 0.5)
        // Acha: o nome sobe, ele olha para "Lucas" e se assusta ("!")
        .fromTo('.cortina-linha span', { yPercent: 110 }, { yPercent: 0, duration: 0.6, stagger: 0.08, ease: 'expo.out' }, 0.66)
        .to('.pa-olhar', { ...olhar(-1, -0.1), duration: 0.2 }, 0.7)
        .call(mudar('surprised'), null, 0.7)
        // Pulinho de susto (~0,62 s)
        .to('.pa-gesto', { scaleX: 1.06, scaleY: 0.9, duration: 0.06, ease: 'power2.in', ...base }, 0.7)
        .to('.pa-gesto', { y: -6, rotation: 2, scaleX: 0.96, scaleY: 1.06, duration: 0.12, ease: 'power3.out' }, 0.76)
        .to('.pa-gesto', { y: 0, rotation: 0, scaleX: 1, scaleY: 1, duration: 0.14, ease: 'power2.in' }, 0.93)
        .to('.pa-gesto', { scaleX: 1.08, scaleY: 0.9, duration: 0.05, ease: 'power2.in' }, 1.07)
        .to('.pa-gesto', { scaleX: 1, scaleY: 1, duration: 0.2, ease: 'back.out(2.5)' }, 1.12)
        .to('.pa-sombra', { scaleX: 0.7, opacity: 0.08, duration: 0.12, ease: 'power3.out', ...centro }, 0.76)
        .to('.pa-sombra', { scaleX: 1, opacity: 0.16, duration: 0.14, ease: 'power2.in' }, 0.93)
        // Hierarquia
        .fromTo('.cortina-cargo', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, 0.95)
        // Apresenta: olhos alegres e inclina para o nome
        .call(mudar('happy'), null, 1.32)
        .to('.pa-gesto', { rotation: 3, x: 1, duration: 0.1, ease: 'power2.in' }, 1.32)
        .to('.pa-gesto', { rotation: -8, x: -1.5, y: -0.5, duration: 0.18, ease: 'power3.out' }, 1.42)
        // Pausa de leitura até 1,85
        .addLabel('sair', 1.85)
        .add(() => onRevelar(), 'sair')
        .to('.cortina-linha span', { yPercent: -110, duration: 0.4, stagger: 0.05, ease: 'power3.in' }, 'sair')
        .to('.cortina-cargo', { autoAlpha: 0, duration: 0.2 }, 'sair')
        // Sai pulando com a cortina
        .to('.pa-gesto', { rotation: 0, x: 0, y: 0, scaleX: 1.1, scaleY: 0.86, duration: 0.1, ease: 'power2.in' }, 'sair')
        .to('.pa-gesto', { y: -14, scaleX: 0.94, scaleY: 1.08, duration: 0.22, ease: 'power3.out' }, 'sair+=0.1')
        .to('.pa-sombra', { scaleX: 0.6, opacity: 0.06, duration: 0.22, ease: 'power3.out' }, 'sair+=0.1')
        .to(root.current, { yPercent: -100, duration: 0.75, ease: 'expo.inOut' }, 'sair+=0.15')
    },
    { scope: root },
  )

  // Clique no Perdidinho: reação em ciclo (não pula). Desligado a partir do 'sair'.
  useGSAP(
    (_, contextSafe) => {
      const alvo = svg.current?.querySelector('.pa-alvo')
      if (!alvo) return
      const reacoes = criarReacoes(svg.current)
      const clicar = contextSafe(() => {
        const tl = linha.current
        if (!tl || tl.time() >= tl.labels.sair) return
        try {
          reacoes.clicar()
        } catch {
          /* reação é só enfeite */
        }
      })
      alvo.addEventListener('click', clicar)
      return () => {
        alvo.removeEventListener('click', clicar)
        reacoes.parar()
      }
    },
    { scope: root },
  )

  // Qualquer interação pula direto para a saída da cortina. O primeiro evento
  // remove os outros. Nada é bloqueado (sem preventDefault), então Tab segue
  // movendo o foco normalmente. seek com suppressEvents=false garante que o
  // onRevelar do rótulo 'sair' dispare.
  useEffect(() => {
    const eventos = ['pointerdown', 'wheel', 'touchstart', 'keydown']
    const soltar = () => eventos.forEach((ev) => window.removeEventListener(ev, pular))
    function pular(e) {
      // Clique/toque no Perdidinho só faz ele reagir.
      if ((e.type === 'pointerdown' || e.type === 'touchstart') && e.target.closest?.('.pa-alvo')) return
      soltar()
      const tl = linha.current
      if (tl && tl.time() < tl.labels.sair) tl.seek('sair', false)
    }
    eventos.forEach((ev) => window.addEventListener(ev, pular, { passive: true }))
    return soltar
  }, [])

  return (
    <div className="cortina" ref={root} aria-hidden="true">
      <div className="cortina-nome">
        <p className="cortina-linha">
          <span>{primeiro}</span>
        </p>
        <p className="cortina-linha">
          <span>{resto.join(' ')}</span>
        </p>
        <Perdidinho ref={svg} alvo />
        <p className="cortina-cargo">{perfil.cargo}</p>
      </div>
    </div>
  )
}
