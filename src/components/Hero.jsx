import { useEffect, useRef, useState } from 'react'
import { SplitText } from 'gsap/SplitText'
import { gsap, irPara, reduzMovimento, useGSAP } from '../lib/gsap'
import '../efeitos-texto.css'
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

gsap.registerPlugin(SplitText)

// Palavra trocável e chips são nós do React (refs, eventos): o SplitText os trata
// como unidades e nunca entra neles.
const UNIDADES = '.sw, .nw, .chip'

// Desfaz o split SEM innerHTML (o revert do SplitText recriaria o botão e os chips,
// e o React perderia refs e eventos): devolve os nós de cada linha ao h1 e solta as
// máscaras. Depois disso a frase volta ao fluxo normal e reflui sozinha no resize.
function desfazerSplit(titulo, split) {
  if (!split?.isSplit) return
  split.kill()
  split.masks.forEach((mascara) => {
    const linha = mascara.firstChild
    mascara.replaceWith(...(linha ? Array.from(linha.childNodes) : []))
  })
  split.lines.length = split.masks.length = 0
  split.isSplit = false // revert() vira no-op: nada de innerHTML depois
  titulo.normalize()
}

// Primeira tela: frase gigante com chips de tecnologia e palavra trocável,
// dica, chamadas, linha de prova e o Perdidinho grande ao lado.
export default function Hero({ pronto }) {
  const root = useRef(null)
  const mascote = useRef(null)
  const titulo = useRef(null)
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

  // Entrada depois da intro: a frase sobe linha a linha de trás de uma máscara,
  // os chips de tecnologia estalam por último (overshoot curto) e o resto vem
  // logo atrás. Movimento reduzido e ?estatico: tudo visível, sem split.
  useGSAP(
    () => {
      if (reduzMovimento) return
      const h1 = titulo.current
      if (!pronto) {
        gsap.set(['.hero-anim', h1], { opacity: 0 })
        return
      }
      gsap.fromTo(
        '.hero-anim',
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out',
          delay: (i) => (i === 0 ? 0.04 : 0.34 + i * 0.06),
        },
      )
      // O split roda fora do contexto (depois das fontes): quem limpa é o retorno abaixo.
      h1.style.opacity = '0'
      const chips = h1.querySelectorAll('.chip')
      let vivo = true
      let split = null
      let tl = null
      document.fonts.ready.then(() => {
        if (!vivo) return
        split = SplitText.create(h1, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'hl',
          aria: 'none', // o h1 continua sendo lido pelo conteúdo real, uma vez só
          ignore: h1.querySelectorAll(UNIDADES),
          overwrite: false,
        })
        const fim = 0.08 + 0.7 + (split.lines.length - 1) * 0.07
        tl = gsap.timeline({ delay: 0.08 })
        tl.set(h1, { opacity: 1 })
          .from(split.lines, { yPercent: 110, duration: 0.7, ease: 'power4.out', stagger: 0.07 })
          .call(() => desfazerSplit(h1, split), null, fim - 0.08)
          .from(
            chips,
            { opacity: 0, scale: 0.4, duration: 0.42, ease: 'back.out(2.2)', stagger: 0.07, clearProps: 'opacity,transform' },
            fim - 0.08 - 0.15,
          )
      })
      return () => {
        vivo = false
        tl?.kill()
        desfazerSplit(h1, split)
        h1.style.opacity = ''
        gsap.set(chips, { clearProps: 'opacity,transform' })
      }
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
          <h1 className="hero-title" id="hero-titulo" ref={titulo}>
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
