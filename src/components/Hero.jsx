import { useEffect, useRef } from 'react'
import { gsap, irPara, reduzMovimento, useGSAP } from '../lib/gsap'
import { useOlharDoPonteiro } from '../lib/useOlharDoPonteiro'
import Magnetic from './Magnetic'
import Perdidinho from './Perdidinho'
import { alegrar } from './perdidinhoGestos'
import { emitir, ouvir } from '../lib/reacoes'
import { perfil } from '../data/perfil'

// Textos novos: o interaction-engineer pode movê-los para perfil.js
// (perfil.rotulo e perfil.prova); até lá valem estes.
const ROTULO = perfil.rotulo ?? 'Desenvolvedor back-end · Java e Spring Boot'
const PROVA = perfil.prova ?? 'Park Flash, sistema de gestão de estacionamentos, em produção.'

// O Perdidinho mini entra uma vez por visita (sessão); depois já aparece parado.
const CHAVE_MINI = 'lr-hero-mini-visto'
function miniJaVisto() {
  try {
    return !!sessionStorage.getItem(CHAVE_MINI)
  } catch {
    return false
  }
}
function marcarMini() {
  try {
    sessionStorage.setItem(CHAVE_MINI, '1')
  } catch {
    /* sem sessionStorage: entra de novo, sem problema */
  }
}

const PISCA_A_CADA = 8 // s

// Primeira tela: cargo, nome (com o Perdidinho mini ao lado), frase, texto
// curto, chamadas e a linha de prova que leva ao Park Flash.
export default function Hero({ pronto }) {
  const root = useRef(null)
  const mini = useRef(null)
  const [primeiro, ...resto] = perfil.nome.split(' ')

  // Olhos seguem o ponteiro (o hook já não faz nada com movimento reduzido).
  useOlharDoPonteiro(mini)

  // Currículo no Hero: só o mini reage (alegrar: pulinho e olhos alegres).
  useEffect(() => {
    let tl = null
    const cancelar = ouvir('alegrar', ({ destino }) => {
      const svg = mini.current
      if (destino !== 'hero' || !svg || tl?.isActive()) return
      tl = alegrar(svg)
    })
    return () => {
      cancelar()
      tl?.kill()
    }
  }, [])

  useGSAP(
    () => {
      if (reduzMovimento) return
      if (!pronto) {
        gsap.set('.hero-anim', { autoAlpha: 0 })
        return
      }
      const tl = gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .fromTo(
          '.hero-anim',
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.06 },
        )

      const svg = mini.current
      if (!svg) return
      // Entrada do mini: só opacity e transform na camada .pa-entrada,
      // depois que o nome já está no lugar.
      if (!miniJaVisto()) {
        marcarMini()
        tl.fromTo(
          svg.querySelector('.pa-entrada'),
          { opacity: 0, scale: 0.9, y: 3 },
          { opacity: 1, scale: 1, y: 0, duration: 0.5, transformOrigin: '50% 100%' },
          0.45,
        )
      }
      // Piscar: os dois olhos fecham e abrem juntos a cada ~8 s.
      gsap
        .timeline({ repeat: -1, repeatDelay: PISCA_A_CADA, delay: 2.5 })
        .to(svg.querySelectorAll('.pa-pisca'), {
          scaleY: 0.1,
          duration: 0.07,
          ease: 'power2.in',
          transformOrigin: '50% 50%',
        })
        .to(svg.querySelectorAll('.pa-pisca'), { scaleY: 1, duration: 0.12, ease: 'power3.out' })
    },
    { scope: root, dependencies: [pronto], revertOnUpdate: true },
  )

  return (
    <section className="hero capitulo" id="inicio" ref={root}>
      {perfil.disponivel ? (
        <p className="hero-rotulo hero-selo hero-anim">Disponível para novos projetos</p>
      ) : (
        <p className="hero-rotulo hero-anim">{ROTULO}</p>
      )}
      <h1 className="hero-nome hero-anim">
        {primeiro}{' '}
        <span className="hero-nome-fim">
          {resto.join(' ')}
          <Perdidinho ref={mini} className="hero-mini" />
        </span>
      </h1>
      <p className="hero-frase hero-anim">{perfil.frase}</p>
      <p className="hero-sobre hero-anim">{perfil.sobre}</p>
      <div className="hero-ctas hero-anim">
        <Magnetic
          href="#contato"
          className="btn btn-azul btn-lg"
          onClick={(e) => {
            e.preventDefault()
            irPara('#contato')
          }}
        >
          Vamos conversar
        </Magnetic>
        {perfil.curriculo && (
          <a
            className="link-azul"
            href={perfil.curriculo}
            target="_blank"
            rel="noopener"
            onClick={() => emitir('alegrar', { destino: 'hero' })}
          >
            Ver currículo (PDF) <span className="seta" aria-hidden="true">›</span>
          </a>
        )}
      </div>
      <p className="hero-prova hero-anim">
        {PROVA}{' '}
        <a
          className="link-azul"
          href="#park-flash"
          onClick={(e) => {
            e.preventDefault()
            irPara('#park-flash')
          }}
        >
          Ver o projeto <span className="seta" aria-hidden="true">›</span>
        </a>
      </p>
    </section>
  )
}
