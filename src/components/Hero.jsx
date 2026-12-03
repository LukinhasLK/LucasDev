import { useEffect, useRef, useState } from 'react'
import { SplitText } from 'gsap/SplitText'
import { gsap, irPara, reduzMovimento, useGSAP } from '../lib/gsap'
import '../efeitos-texto.css'
import { useOlharDoPonteiro } from '../lib/useOlharDoPonteiro'
import BotaoEmail from './BotaoEmail'
import Magnetic from './Magnetic'
import PalavraTroca from './PalavraTroca'
import Perdidinho from './Perdidinho'
import { SetaBaixo, Trocar } from './Glifos'
import { alegrar } from './perdidinhoGestos'
import { emitir, ouvir } from '../lib/reacoes'
import { hero, perfil } from '../data/perfil'

// Os quatro tokens da frase. Só fatos do perfil.js:
//  - o quê: hero.trocas (Park Flash: logins por perfil e relatórios em PDF e Excel);
//  - linguagem: Java (Park Flash) / Java 21 (Sobra, Gestão de Restaurante);
//  - framework: Spring Boot (todos) / Spring Data JPA (skills + usoCurriculo);
//  - com: PostgreSQL, Flyway e Docker (os três juntos com Java 21 e Spring Boot no Sobra).
// SQL Server ficou de fora: o único projeto com ele (Mercado Financeiro) não usa Java nem Spring.
// "giro" é a inclinação do adesivo, em graus.
const ICONES_TROCA = ['api', 'login', 'relatorio']
const GIROS_TROCA = [-7, 6, -4]
const [tec1, tec2, tec3] = hero.tecnologias
const SLOTS = [
  hero.trocas.map((texto, i) => ({ texto, icone: ICONES_TROCA[i] || 'api', giro: GIROS_TROCA[i] ?? 0 })),
  [
    { texto: tec1, icone: tec1, giro: 5 },
    { texto: 'Java 21', icone: 'Java 21', giro: -8 },
  ],
  [
    { texto: tec2, icone: tec2, giro: -6 },
    { texto: 'Spring Data JPA', icone: 'Spring Data JPA', giro: 7 },
  ],
  [
    { texto: tec3, icone: tec3, giro: 6 },
    { texto: 'Flyway', icone: 'Flyway', giro: -5 },
    { texto: 'Docker', icone: 'Docker', giro: 4 },
  ],
]
const fraseDe = ([a, b, c, d]) => `${hero.prefixo} ${a} em ${b} e ${c}, com ${d}.`

// Ciclo automático: começa 2,5 s depois da entrada, uma troca a cada 2,8 s, em ordem,
// sem limite enquanto o Hero está na tela. Depois de um toque do visitante, espera 4 s.
// WCAG 2.2.2: pausa com ponteiro/foco do teclado na frase; não roda em movimento reduzido.
const AUTO_INICIO = 2500
const AUTO_PASSO = 2800
const AUTO_PAUSA_TOQUE = 4000
// Sem ciclo (movimento reduzido / ?estatico), a dica volta a ser só o convite ao toque.
const DICA = reduzMovimento ? hero.dica : 'As palavras trocam sozinhas. Toque numa para trocar agora.'

gsap.registerPlugin(SplitText)

// Tokens são nós do React (refs, eventos): o SplitText os trata como unidades e nunca entra neles.
const UNIDADES = '.tk, .nw'

// Reserva no h1 a altura da combinação mais longa (a opção mais comprida de cada token),
// para a troca nunca empurrar o resto da página. Mede um clone invisível.
function reservarAltura(h1) {
  if (!h1 || h1.querySelector('.hl-mask')) return // durante a entrada o h1 está dividido
  const clone = h1.cloneNode(true)
  clone.removeAttribute('id')
  clone.setAttribute('aria-hidden', 'true')
  clone.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;width:${h1.clientWidth}px;min-height:0`
  clone.querySelectorAll('.tk').forEach((tk, i) => {
    tk.style.width = tk.style.height = ''
    tk.querySelector('.tk-fantasmas')?.remove()
    const maior = SLOTS[i].reduce((a, o) => (o.texto.length > a.length ? o.texto : a), '')
    tk.querySelector('.tk-txt').textContent = maior
  })
  h1.parentElement.append(clone)
  h1.style.minHeight = `${Math.ceil(clone.offsetHeight)}px`
  clone.remove()
}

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
// dica, chamadas e linha de prova numa coluna centrada, com o Perdidinho em cima.
export default function Hero({ pronto }) {
  const root = useRef(null)
  const mascote = useRef(null)
  const titulo = useRef(null)
  const tokens = useRef([])
  const atuais = useRef(SLOTS.map((o) => o[0].texto))
  const adiarAuto = useRef(null)
  const [anuncio, setAnuncio] = useState('')

  // Altura do h1 reservada para a combinação mais longa (fontes prontas e a cada resize).
  useEffect(() => {
    const h1 = titulo.current
    let vivo = true
    document.fonts.ready.then(() => vivo && reservarAltura(h1))
    let largura = 0
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width)
      if (w === largura) return
      largura = w
      reservarAltura(h1)
    })
    ro.observe(h1.parentElement)
    return () => {
      vivo = false
      ro.disconnect()
      h1.style.minHeight = ''
    }
  }, [])

  // Ciclo automático (como no graphicalui.com): um token por vez, em ordem.
  // Roda sem parar; pausa com ponteiro ou foco do teclado dentro do h1, aba escondida
  // ou Hero fora da tela. Um toque troca na hora e o ciclo volta 4 s depois.
  // Movimento reduzido: não roda.
  useEffect(() => {
    if (reduzMovimento || !pronto) return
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
    // Entrada (~1,3 s depois de pronto) + 2,5 s.
    agendar(1300 + AUTO_INICIO)
    return () => {
      parado = true
      clearTimeout(timer)
      io.disconnect()
      tirar.forEach((f) => f())
      adiarAuto.current = null
    }
  }, [pronto])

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
      const adesivos = h1.querySelectorAll('.tk-st.is-on')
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
          .call(() => reservarAltura(h1), null, fim - 0.08)
          .from(
            adesivos,
            {
              opacity: 0,
              scale: 0.4,
              rotation: '-=30',
              duration: 0.5,
              ease: 'back.out(1.8)',
              stagger: 0.07,
              clearProps: 'opacity,transform',
            },
            fim - 0.08 - 0.2,
          )
      })
      return () => {
        vivo = false
        tl?.kill()
        desfazerSplit(h1, split)
        h1.style.opacity = ''
        gsap.set(adesivos, { clearProps: 'opacity,transform' })
      }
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

  return (
    <section className="hero" id="inicio" aria-labelledby="hero-titulo" ref={root}>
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
          <p className="eyebrow mono hero-anim">
            <span className="tag">{perfil.nome}</span>{' '}
              {/* Cada parte do rótulo inteira: no celular quebra no "·", nunca em "back-end". */}
              <span>
                {perfil.rotulo.split(' · ').map((parte, i) => (
                  <span key={parte}>
                    {i > 0 && ' · '}
                    <span className="nw">{parte}</span>
                  </span>
                ))}
              </span>
          </p>
          <h1 className="hero-title" id="hero-titulo" ref={titulo} aria-label={fraseDe(SLOTS.map((o) => o[0].texto))}>
            {hero.prefixo} {token(0)}{' '}
            <span className="hl-g">
              em {token(1)} e <span className="nw">{token(2)},</span>
            </span>{' '}
            <span className="hl-g">
              com <span className="nw">{token(3)}.</span>
            </span>
          </h1>
          <p className="hero-sub hero-anim">
            <strong>{hero.subfrase}</strong>
          </p>
          <p className="hint mono hero-anim" id="hero-dica">
            <Trocar />
            {DICA}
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
      </div>
    </section>
  )
}
