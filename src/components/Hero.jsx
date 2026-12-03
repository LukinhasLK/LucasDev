import { useEffect, useRef, useState } from 'react'
import { gsap, irPara, reduzMovimento, useGSAP } from '../lib/gsap'
import { useOlharDoPonteiro } from '../lib/useOlharDoPonteiro'
import BotaoEmail from './BotaoEmail'
import HeroConstelacao from './HeroConstelacao'
import PalavraTroca from './PalavraTroca'
import Perdidinho from './Perdidinho'
import { alegrar } from './perdidinhoGestos'
import { emitir, ouvir } from '../lib/reacoes'
import { hero, perfil } from '../data/perfil'

// Os quatro tokens da frase. Só fatos do perfil.js:
//  - o quê: hero.trocas (Park Flash: logins por perfil e relatórios em PDF e Excel);
//  - linguagem: Java (Park Flash) / Java 21 (Sobra, Gestão de Restaurante);
//  - framework: Spring Boot (todos) / Spring Data JPA (skills + usoCurriculo);
//  - com: PostgreSQL, Flyway e Docker (os três juntos com Java 21 e Spring Boot no Sobra).
const [tec1, tec2, tec3] = hero.tecnologias
const SLOTS = [
  hero.trocas.map((texto) => ({ texto })),
  [{ texto: tec1 }, { texto: 'Java 21' }],
  [{ texto: tec2 }, { texto: 'Spring Data JPA' }],
  [{ texto: tec3 }, { texto: 'Flyway' }, { texto: 'Docker' }],
]
const fraseDe = ([a, b, c, d]) => `${hero.prefixo} ${a} em ${b} e ${c}, com ${d}.`

// Ciclo automático: uma troca a cada 3,2 s, em ordem. WCAG 2.2.2: pausa com ponteiro ou
// foco do teclado na frase, aba escondida, Hero fora da tela, e pelo botão "Pausar troca".
// Depois de um toque do visitante, espera 4 s. Não roda em movimento reduzido.
const AUTO_INICIO = 2500
const AUTO_PASSO = 3200
const AUTO_PAUSA_TOQUE = 4000
const DICA = reduzMovimento ? hero.dica : 'As palavras trocam sozinhas. Toque numa para trocar agora.'

// Primeira tela: frase gigante com chips de tecnologia e palavra trocável,
// dica, chamadas e linha de prova numa coluna centrada, com o Perdidinho em cima.
export default function Hero({ pronto }) {
  const root = useRef(null)
  const mascote = useRef(null)
  const titulo = useRef(null)
  const tokens = useRef([])
  const atuais = useRef(SLOTS.map((o) => o[0].texto))
  const adiarAuto = useRef(null)
  const [anuncio, setAnuncio] = useState('')
  const [pausado, setPausado] = useState(false)

  // Ciclo automático: um token por vez, em ordem.
  // Roda sem parar; pausa com ponteiro ou foco do teclado dentro do h1, aba escondida
  // ou Hero fora da tela. Um toque troca na hora e o ciclo volta 4 s depois.
  // Movimento reduzido: não roda.
  useEffect(() => {
    if (reduzMovimento || !pronto || pausado) return
    const h1 = titulo.current
    const secao = root.current
    let timer = 0
    let proximo = 0
    let parado = false
    let pausaAte = 0
    let ponteiro = false
    let foco = false
    let visivel = true
    const pode = () => !parado && !ponteiro && !foco && visivel && !document.hidden
    const agendar = (ms) => {
      clearTimeout(timer)
      if (pode()) timer = setTimeout(passo, Math.max(ms, pausaAte - performance.now()))
    }
    function passo() {
      if (!pode()) return
      tokens.current[proximo]?.avancar('auto')
      proximo = (proximo + 1) % SLOTS.length
      agendar(AUTO_PASSO)
    }
    const retomar = () => agendar(AUTO_PASSO)
    const on = (alvo, tipo, fn) => {
      alvo.addEventListener(tipo, fn)
      return () => alvo.removeEventListener(tipo, fn)
    }
    const io = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting
      if (visivel) retomar()
      else clearTimeout(timer)
    }, { threshold: 0.2 })
    io.observe(secao)
    const tirar = [
      on(h1, 'pointerenter', () => { ponteiro = true; clearTimeout(timer) }),
      on(h1, 'pointerleave', () => { ponteiro = false; retomar() }),
      // Só foco de teclado pausa: o foco que o clique deixa no botão não pode travar o ciclo.
      on(h1, 'focusin', (e) => {
        if (!e.target.matches?.(':focus-visible')) return
        foco = true
        clearTimeout(timer)
      }),
      on(h1, 'focusout', (e) => {
        if (!foco || h1.contains(e.relatedTarget)) return
        foco = false
        retomar()
      }),
      on(document, 'visibilitychange', () => (document.hidden ? clearTimeout(timer) : retomar())),
    ]
    // Toque do visitante: o próximo passo automático continua do token seguinte ao tocado.
    adiarAuto.current = (slot) => {
      pausaAte = performance.now() + AUTO_PAUSA_TOQUE
      proximo = (slot + 1) % SLOTS.length
      agendar(AUTO_PAUSA_TOQUE)
    }
    agendar(AUTO_INICIO)
    return () => {
      parado = true
      clearTimeout(timer)
      io.disconnect()
      tirar.forEach((f) => f())
      adiarAuto.current = null
    }
  }, [pronto, pausado])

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
    const alvo = root.current?.querySelector('.tk')
    if (alvo) emitir('humor', { destino: 'hero', humor: 'normal', alvo })
  }, [])

  // Entrada depois da intro: só fade + 12 px de subida, 700 ms, 80 ms entre itens.
  // Movimento reduzido e ?estatico: tudo visível desde o início.
  useGSAP(
    () => {
      if (reduzMovimento) return
      if (!pronto) {
        gsap.set('.hero-anim', { opacity: 0 })
        return
      }
      gsap.fromTo(
        '.hero-anim',
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, clearProps: 'transform,opacity' },
      )
    },
    { scope: root, dependencies: [pronto], revertOnUpdate: true },
  )

  // Cada troca (do visitante ou automática) alegra o Perdidinho, que olha para o token.
  // Só a troca do visitante é anunciada ao leitor de tela (e adia o ciclo automático).
  const aoTrocar = (slot) => (texto, alvo, origem) => {
    atuais.current[slot] = texto
    const frase = fraseDe(atuais.current)
    titulo.current?.setAttribute('aria-label', frase)
    emitir('humor', { destino: 'hero', humor: 'happy', alvo })
    if (origem === 'usuario') {
      adiarAuto.current?.(slot)
      setAnuncio(frase)
    }
  }
  const token = (slot) => (
    <PalavraTroca
      ref={(t) => {
        tokens.current[slot] = t
      }}
      opcoes={SLOTS[slot]}
      descrito="hero-dica"
      aoTrocar={aoTrocar(slot)}
    />
  )

  const meta = [perfil.local, 'Estágio ou vaga júnior', perfil.disponivel && 'Disponível'].filter(Boolean)

  return (
    <section className="hero" id="inicio" aria-labelledby="hero-titulo" ref={root}>
      <HeroConstelacao />
      <div className="wrap hero-grid">
        <div className="hero-mascote hero-anim" data-destino="hero">
          <button
            type="button"
            className="mascote-btn"
            aria-label="Perdidinho, o mascote: tocar para ele acenar"
          >
            <Perdidinho ref={mascote} className="hero-mini" />
          </button>
        </div>
        <div className="hero-col">
          <p className="eyebrow hero-anim">
            {perfil.rotulo.split(' · ').map((parte, i) => (
              <span key={parte}>
                {i > 0 && ' · '}
                <span className="nw">{parte}</span>
              </span>
            ))}
          </p>
          <h1
            className="hero-title hero-anim"
            id="hero-titulo"
            ref={titulo}
            aria-label={fraseDe(SLOTS.map((o) => o[0].texto))}
          >
            {hero.prefixo} {token(0)}{' '}
            <span className="hl-g">
              em {token(1)} e <span className="nw">{token(2)},</span>
            </span>{' '}
            <span className="hl-g">
              com <span className="nw">{token(3)}.</span>
            </span>
          </h1>
          <p className="hero-sub hero-anim">{hero.subfrase}</p>
          <div className="hint mono hero-anim">
            <span id="hero-dica">{DICA}</span>
            {!reduzMovimento && (
              <button type="button" className="hint-pausa" onClick={() => setPausado((p) => !p)}>
                <svg viewBox="0 0 12 12" aria-hidden="true">
                  {pausado ? <path d="M2 1l9 5-9 5z" /> : <path d="M2 1h3v10H2zM7 1h3v10H7z" />}
                </svg>
                {pausado ? 'Retomar troca' : 'Pausar troca'}
              </button>
            )}
          </div>
          <p className="sr-only" aria-live="polite">
            {anuncio}
          </p>
          <div className="hero-ctas hero-anim">
            <a
              href="#projetos"
              className="btn btn--primary"
              onClick={(e) => {
                e.preventDefault()
                irPara('#projetos')
              }}
            >
              {hero.ctaProjetos}
            </a>
            <BotaoEmail className="btn btn--line" destino="contato">
              {hero.ctaEmail}
            </BotaoEmail>
          </div>
          <p className="hero-meta mono hero-anim">
            {meta.map((m, i) => (
              <span key={m}>
                {i > 0 && (
                  <span className="sep" aria-hidden="true">
                    ·
                  </span>
                )}
                {m}
              </span>
            ))}
          </p>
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
      </div>
    </section>
  )
}
