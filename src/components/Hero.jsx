import { useEffect, useRef, useState } from 'react'
import { gsap, irPara, reduzMovimento, useGSAP } from '../lib/gsap'
import { useOlharDoPonteiro } from '../lib/useOlharDoPonteiro'
import BotaoEmail from './BotaoEmail'
import Chip from './Chip'
import { COR_TEC } from './IconeTec'
import Magnetic from './Magnetic'
import PalavraTroca from './PalavraTroca'
import Perdidinho from './Perdidinho'
import { SetaBaixo, Trocar } from './Glifos'
import { projetosCom } from '../lib/uso'
import { alegrar } from './perdidinhoGestos'
import { emitir, ouvir } from '../lib/reacoes'
import { hero, perfil } from '../data/perfil'

// Chip de cada tecnologia: a cor sai do mapa de preenchimentos (amber, coral, blue).
const CHAVE_COR = { 'var(--amber)': 'amber', 'var(--coral)': 'coral', 'var(--blue)': 'blue' }
const [tec1, tec2, tec3] = hero.tecnologias
const usoDe = (nome) => projetosCom([nome]).join(', ')
const corDe = (nome) => CHAVE_COR[COR_TEC[nome]] || 'blue'
const fraseCom = (troca) => hero.frase.replace('{troca}', troca)

// Primeira tela: frase gigante com chips de tecnologia e palavra trocável,
// dica, chamadas, linha de prova e o Perdidinho grande ao lado.
export default function Hero({ pronto }) {
  const root = useRef(null)
  const mascote = useRef(null)
  const [anuncio, setAnuncio] = useState('')

  // Olhos seguem o ponteiro (o hook já não faz nada com movimento reduzido).
  useOlharDoPonteiro(mascote)

  // Currículo e toque no Perdidinho: ele pula de alegria.
  useEffect(() => {
    let tl = null
    const cancelar = ouvir('alegrar', ({ destino }) => {
      const svg = mascote.current
      if (destino !== 'hero' || !svg || tl?.isActive()) return
      tl = alegrar(svg)
    })
    return () => {
      cancelar()
      tl?.kill()
    }
  }, [])

  // Ao carregar, o Perdidinho grande olha para a palavra trocável.
  useEffect(() => {
    const alvo = root.current?.querySelector('.sw')
    if (alvo) emitir('humor', { destino: 'hero', humor: 'normal', alvo })
  }, [])

  useGSAP(
    () => {
      if (reduzMovimento) return
      if (!pronto) {
        gsap.set('.hero-anim', { opacity: 0 })
        return
      }
      gsap.fromTo(
        '.hero-anim',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, delay: 0.04, ease: 'power3.out' },
      )
    },
    { scope: root, dependencies: [pronto], revertOnUpdate: true },
  )

  const aoTrocar = (texto, alvo) => {
    setAnuncio(fraseCom(texto))
    emitir('humor', { destino: 'hero', humor: 'happy', alvo })
  }

  return (
    <section className="hero" id="inicio" aria-labelledby="hero-titulo" ref={root}>
      <div className="wrap hero-grid">
        <div>
          <p className="eyebrow mono hero-anim">
            <span className="tag">{perfil.nome}</span> {perfil.rotulo}
          </p>
          <h1 className="hero-title hero-anim" id="hero-titulo">
            {hero.prefixo}{' '}
            <PalavraTroca opcoes={hero.trocas} descrito="hero-dica" aoTrocar={aoTrocar} /> em{' '}
            <Chip nome={tec1} cor={corDe(tec1)} uso={usoDe(tec1)} /> e{' '}
            <Chip nome={tec2} cor={corDe(tec2)} uso={usoDe(tec2)} sufixo="," /> com{' '}
            <Chip nome={tec3} cor={corDe(tec3)} uso={usoDe(tec3)} sufixo="." />
          </h1>
          <p className="hero-sub hero-anim">
            <strong>{hero.subfrase}</strong>
          </p>
          <p className="hint mono hero-anim" id="hero-dica">
            <Trocar />
            {hero.dica}
          </p>
          <p className="sr-only" aria-live="polite">
            {anuncio}
          </p>
          <div className="hero-ctas hero-anim">
            <Magnetic
              href="#projetos"
              className="btn btn--dark"
              onClick={(e) => {
                e.preventDefault()
                irPara('#projetos')
              }}
            >
              {hero.ctaProjetos}
              <SetaBaixo />
            </Magnetic>
            <BotaoEmail className="btn btn--line" destino="contato">
              {hero.ctaEmail}
            </BotaoEmail>
          </div>
          <p className="hero-proof mono hero-anim">
            em produção:{' '}
            <a
              href="#park-flash"
              onClick={(e) => {
                e.preventDefault()
                irPara('#park-flash')
              }}
            >
              {perfil.prova}
            </a>
          </p>
        </div>
        <div className="hero-mascote hero-anim" data-destino="hero">
          <button
            type="button"
            className="mascote-btn"
            aria-label="Perdidinho, o mascote: tocar para ele acenar"
          >
            <Perdidinho ref={mascote} className="hero-mini" />
          </button>
        </div>
      </div>
    </section>
  )
}
