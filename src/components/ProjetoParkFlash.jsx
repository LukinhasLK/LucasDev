import { useRef } from 'react'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { gsap, reduzMovimento, ScrollTrigger, useGSAP } from '../lib/gsap'
import { COR_TEC, IconeTec } from './IconeTec'
import { Seta } from './Glifos'
import Terminal from './Terminal'
import { projetos, tourParkFlash as tour } from '../data/perfil'
import '../efeitos-parkflash.css'

gsap.registerPlugin(DrawSVGPlugin, ScrambleTextPlugin)

// Estudo de caso do Park Flash: abertura, moldura escura com o mosaico (bento) de peças claras
// e o terminal com a resposta de GET /projetos/park-flash.
const pf = projetos.find((p) => /park flash/i.test(p.nome))
const [passo1, passo2, passo3] = tour.passos
const [metricaGrande, ...metricasMenores] = pf.metricas
const formatos = pf.metricas.find((m) => /pdf/i.test(m.valor))
const { codigo } = pf
const slug = pf.nome.toLowerCase().replace(/\s+/g, '-')
const COMANDO = `GET /projetos/${slug}`
const DADOS = {
  nome: pf.nome,
  selo: pf.selo,
  papel: pf.papel,
  resumo: pf.resumo,
  stack: pf.stack,
  metricas: pf.metricas,
  link: pf.link,
}

// De onde cada peça chega ao montar o mosaico (cada uma de um lado, nunca iguais).
const DE = {
  'p-desk': { x: -28, y: 8, scale: 0.97 },
  'p-ph1': { y: 40 },
  'p-ph2': { y: 56 },
  'p-ph3': { y: 72 },
  'p-met': { x: -20, y: 28, scale: 0.96 },
  'p-stk': { y: 28, scale: 0.96 },
  'p-cfg': { x: 24, y: 28, scale: 0.97 },
}

// ───── "Dados que decodificam" ─────
// Números curtos (ex.: 3, 22, 10) embaralham uma vez ao entrar na tela e assentam no valor real.
// O leitor de tela lê só a cópia .sr-only (valor final); a cópia visível é aria-hidden.
// Textos que não são números (ex.: "PDF e Excel") ficam como estão.
export function Decodifica({ texto }) {
  if (!/^\d{1,4}$/.test(texto)) return texto
  return (
    <>
      <span className="sr-only">{texto}</span>
      <span className="scr-vis" aria-hidden="true" data-scramble={texto}>
        {texto}
      </span>
    </>
  )
}

// Chame dentro de um useGSAP (com scope). Sem movimento: nada acontece, o valor já está lá.
export function decodificarAoEntrar(raiz, { atraso = 0 } = {}) {
  if (reduzMovimento || !raiz) return
  gsap.utils.toArray('[data-scramble]', raiz).forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () =>
        gsap.to(el, {
          delay: atraso,
          duration: 0.55,
          ease: 'none',
          scrambleText: { text: el.dataset.scramble, chars: '0123456789', revealDelay: 0.2, speed: 0.5 },
        }),
    })
  })
}

// ───── "A viagem da requisição" ─────
// Uma linha por camada, só com fatos do Park Flash (perfil.js): login por perfil de acesso,
// caixa e fichas por turno, relatórios mensais em PDF e Excel, PostgreSQL.
const CAMADAS = [
  { nome: 'Cliente', nota: `O app, no computador ou no celular, pede os dados do ${pf.nome}.` },
  { nome: 'Controller', nota: 'Recebe o pedido e confere o login por perfil de acesso.' },
  { nome: 'Service', nota: `Aplica as regras: caixa de cada turno e relatórios do mês em ${formatos.valor}.` },
  { nome: 'Repository', nota: 'Busca as fichas de cada turno, com tickets, caixa e equipe.' },
  { nome: 'PostgreSQL', nota: 'Guarda turnos, veículos, caixa e pagamento da equipe.' },
]
const RESPOSTA = '200 OK'

function Viagem() {
  return (
    <section className="vj" aria-labelledby="vj-titulo">
      <p className="vj-kicker">a viagem da requisição</p>
      <h4 className="vj-titulo" id="vj-titulo">
        O caminho de um pedido dentro do {pf.nome}
      </h4>
      <p className="vj-legenda">
        O pedido <code>{COMANDO}</code> desce camada por camada até o banco e volta como <code>{RESPOSTA}</code>, a
        resposta que aparece no terminal logo abaixo.
      </p>
      <div className="vj-palco">
        <svg className="vj-pistas" aria-hidden="true" focusable="false">
          <path className="vj-pista vj-pista--base" />
          <path className="vj-pista vj-pista--ativa vj-ida" />
          <path className="vj-pista vj-pista--ativa vj-volta" />
        </svg>
        <p className="vj-ponta vj-ponta--ida" aria-hidden="true">
          <span className="vj-chip">{COMANDO} ↓</span>
        </p>
        <ol className="vj-camadas">
          {CAMADAS.map((c, i) => (
            <li className="vj-camada" key={c.nome}>
              <span className="vj-luz" aria-hidden="true" />
              {i > 0 && <span className="vj-fio" aria-hidden="true" />}
              <span className="vj-n" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="vj-nome" translate="no">
                {c.nome}
              </span>
              <p className="vj-nota">{c.nota}</p>
            </li>
          ))}
        </ol>
        <p className="vj-ponta vj-ponta--volta" aria-hidden="true">
          <span className="vj-chip">{RESPOSTA} ↑</span>
        </p>
        <div className="vj-pacote" aria-hidden="true">
          <span className="vj-chip">{COMANDO}</span>
          <span className="vj-chip">{RESPOSTA}</span>
        </div>
      </div>
    </section>
  )
}

// Desktop (>= 900 px): pin + scrub curto (110% da tela). O pacote desce pelas camadas na pista de
// cima (linha azul com DrawSVG), cada camada acende com a sua nota; no banco ele vira 200 OK e volta
// pela pista de baixo até o cliente, caindo em direção ao terminal, que então começa a digitar.
// Celular: sem pin, as camadas entram uma a uma ao rolar. Sem movimento / ?estatico: nada roda.
function animarViagem(vj, sinal) {
  const mm = gsap.matchMedia()

  mm.add('(min-width: 900px)', () => {
    const palco = vj.querySelector('.vj-palco')
    const lista = vj.querySelector('.vj-camadas')
    const caixas = gsap.utils.toArray('.vj-camada', vj)
    const luzes = caixas.map((c) => c.querySelector('.vj-luz'))
    const notas = caixas.map((c) => c.querySelector('.vj-nota'))
    const pacote = vj.querySelector('.vj-pacote')
    const [tIda, tVolta] = pacote.children
    const svg = vj.querySelector('.vj-pistas')
    const base = vj.querySelector('.vj-pista--base')
    const ida = vj.querySelector('.vj-ida')
    const volta = vj.querySelector('.vj-volta')

    vj.classList.add('is-viagem')
    sinal.current.aguardar = true

    // Geometria medida no DOM (relativa ao palco); refeita a cada refresh.
    const g = { xs: [], yIda: 28, yVolta: 0, yFim: 0, meio: 0, W: 0 }
    const medir = () => {
      const W = palco.offsetWidth
      const H = palco.offsetHeight
      const topo = lista.offsetTop
      const fundo = topo + lista.offsetHeight
      g.W = W
      g.xs = caixas.map((c) => c.offsetLeft + c.offsetWidth / 2)
      g.yVolta = H - 32
      g.yFim = H + 24
      g.meio = pacote.offsetWidth / 2 + 4
      const [x0, , , , x4] = g.xs
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
      const ticks = g.xs.map((x) => `M${x} ${g.yIda}V${topo}M${x} ${fundo}V${g.yVolta}`).join('')
      base.setAttribute('d', `M${x0} ${g.yIda}H${x4}${ticks}M${x4} ${g.yVolta}H${x0}V${g.yFim}`)
      ida.setAttribute('d', `M${x0} ${g.yIda}H${x4}`)
      volta.setAttribute('d', `M${x4} ${g.yVolta}H${x0}V${g.yFim}`)
    }
    // O pacote nunca passa da borda do palco (sem rolagem lateral).
    const x = (i) => () => Math.min(Math.max(g.xs[i], g.meio), g.W - g.meio)
    medir()
    ScrollTrigger.addEventListener('refreshInit', medir)

    const chegar = () => sinal.current.iniciar?.()
    const alturaNav = () =>
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72

    gsap.set(pacote, { xPercent: -50, yPercent: -50, x: x(0), y: g.yIda, opacity: 0 })
    gsap.set(tVolta, { opacity: 0 })
    gsap.set(luzes, { opacity: 0 })
    gsap.set(notas, { opacity: 0, y: 6 })
    gsap.set([ida, volta], { drawSVG: '0% 0%' })

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        id: 'viagem-requisicao',
        trigger: vj,
        pin: true,
        start: () => `top ${Math.round(Math.max(alturaNav() + 16, (window.innerHeight - vj.offsetHeight) / 2))}px`,
        end: () => `+=${Math.round(window.innerHeight * 1.1)}`,
        scrub: 0.5,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onLeave: chegar,
        onUpdate: (self) => self.progress > 0.985 && chegar(),
      },
    })

    const acende = (i, pos) => {
      tl.to(luzes[i], { opacity: 1, duration: 0.3 }, pos)
      tl.to(notas[i], { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, '<')
    }
    const passa = (i, pos) => tl.to(luzes[i], { opacity: 0.35, duration: 0.3 }, pos)

    // Ida: Cliente → Controller → Service → Repository → PostgreSQL
    tl.to(pacote, { opacity: 1, duration: 0.25 })
    acende(0, '<')
    for (let i = 1; i < 5; i++) {
      tl.to(pacote, { x: x(i), duration: 1, ease: 'power1.inOut' }, '+=0.15')
      tl.to(ida, { drawSVG: () => `0 ${g.xs[i] - g.xs[0]}`, duration: 1, ease: 'power1.inOut' }, '<')
      passa(i - 1, '-=0.3')
      acende(i, '-=0.15')
    }
    // No banco: o pedido vira resposta e troca de pista.
    tl.to(pacote, { opacity: 0, duration: 0.25 }, '+=0.2')
    tl.set(pacote, { y: () => g.yVolta })
    tl.set(tIda, { opacity: 0 })
    tl.set(tVolta, { opacity: 1 })
    tl.to(pacote, { opacity: 1, duration: 0.25 })
    // Volta: PostgreSQL → ... → Cliente, e desce até o terminal.
    for (let i = 3; i >= 0; i--) {
      tl.to(pacote, { x: x(i), duration: 0.7, ease: 'power1.inOut' }, '+=0.05')
      tl.to(volta, { drawSVG: () => `0 ${g.xs[4] - g.xs[i]}`, duration: 0.7, ease: 'power1.inOut' }, '<')
      tl.to(luzes[i + 1], { opacity: 0.35, duration: 0.2 }, '-=0.25')
      tl.to(luzes[i], { opacity: 1, duration: 0.2 }, '<')
    }
    tl.to(volta, { drawSVG: '0% 100%', duration: 0.5, ease: 'power1.in' }, '+=0.1')
    tl.to(pacote, { y: () => g.yFim, duration: 0.5, ease: 'power1.in' }, '<')
    tl.to(pacote, { opacity: 0, duration: 0.2 }, '-=0.15')
    tl.to({}, { duration: 0.3 })

    return () => {
      ScrollTrigger.removeEventListener('refreshInit', medir)
      vj.classList.remove('is-viagem')
      sinal.current.aguardar = false
      // Saiu do desktop com o terminal já na tela: começa pelo gatilho normal.
      const term = vj.parentNode?.querySelector('.terminal')
      const r = term?.getBoundingClientRect()
      if (r && r.top < window.innerHeight && r.bottom > 0) sinal.current.iniciar?.()
    }
  })

  mm.add('(max-width: 899px)', () => {
    const caixas = gsap.utils.toArray('.vj-camada, .vj-ponta', vj)
    caixas.forEach((c) => {
      const fio = c.querySelector('.vj-fio')
      const tl = gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 88%', once: true } })
      if (fio) tl.from(fio, { scaleY: 0, duration: 0.2, ease: 'power2.out' })
      tl.from(c, { opacity: 0, y: 16, duration: 0.4, ease: 'power3.out', clearProps: 'transform,opacity' }, fio ? '-=0.05' : 0)
    })
  })

  return mm
}

// ───── Trecho de código real ─────
// Coloração simples por regex (sem dependência): comentário, texto entre aspas, anotação/método e constante.
const TOKEN = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|(\.[a-z][A-Za-z]*(?=\())|(\b[A-Z][A-Z_]{3,}\b)/gm
function colorir(linha) {
  const partes = []
  let ultimo = 0
  for (const m of linha.matchAll(TOKEN)) {
    if (m.index > ultimo) partes.push(linha.slice(ultimo, m.index))
    const classe = m[1] ? 'tk-c' : m[2] ? 'tk-s' : m[3] ? 'tk-m' : 'tk-k'
    partes.push(
      <span className={classe} key={m.index}>
        {m[0]}
      </span>,
    )
    ultimo = m.index + m[0].length
  }
  if (ultimo < linha.length) partes.push(linha.slice(ultimo))
  return partes
}

function CartaoCodigo() {
  const linhas = codigo.trecho.split('\n')
  const nome = codigo.arquivo.split('/').pop()
  return (
    <figure className="cod" aria-labelledby="cod-legenda">
      <div className="cod-bar mono">
        <span className="cod-arq" translate="no">
          {nome}
        </span>
        <span className="cod-lang" translate="no">
          {codigo.linguagem}
        </span>
      </div>
      <pre className="cod-pre" tabIndex={0} aria-label={`Código de ${nome}`}>
        <code translate="no">
          {linhas.map((l, i) => (
            <span className="cod-l" key={i}>
              {colorir(l)}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
      <figcaption className="cod-leg" id="cod-legenda">
        {codigo.legenda} <span className="mono" translate="no">{codigo.arquivo}</span>
      </figcaption>
    </figure>
  )
}

function Celular({ passo, classe }) {
  return (
    <figure className={`piece ${classe}`} tabIndex={0}>
      <div className="phone celular">
        <img src={passo.celular} width="780" height="1600" loading="lazy" decoding="async" alt={passo.celularAlt} />
      </div>
      <figcaption>
        <strong>{passo.titulo}</strong>
        {passo.legendaCurta}
      </figcaption>
    </figure>
  )
}

export default function ProjetoParkFlash() {
  const root = useRef(null)
  // Ponte com o Terminal: no desktop a digitação espera a resposta do diagrama chegar.
  const sinal = useRef({ aguardar: false, iniciar: null })

  // Montagem do mosaico: a moldura sobe e as peças chegam de direções diferentes (uma vez, ao entrar).
  // Só opacity e transform; sem movimento (ou modo estático) tudo já aparece pronto.
  useGSAP(
    () => {
      if (reduzMovimento) return
      const aparelho = root.current.querySelector('.device')
      const mosaico = root.current.querySelector('.bento')
      const pecas = [...mosaico.querySelectorAll('.piece')]
      const estreito = window.matchMedia('(max-width: 640px)').matches
      gsap.set(aparelho, { opacity: 0, y: 32, scale: 0.985 })
      gsap.set(pecas, { opacity: 0 })
      ScrollTrigger.create({
        trigger: aparelho,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          mosaico.classList.add('is-montando')
          const tl = gsap.timeline({ onComplete: () => mosaico.classList.remove('is-montando') })
          tl.to(aparelho, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out', clearProps: 'transform' }, 0)
          pecas.forEach((p, i) => {
            const chave = Object.keys(DE).find((c) => p.classList.contains(c))
            const de = estreito ? { y: 24 } : DE[chave]
            tl.fromTo(
              p,
              { opacity: 0, x: 0, y: 0, scale: 1, ...de },
              { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.64, ease: 'power3.out', clearProps: 'transform,opacity' },
              0.14 + Math.min(i, 5) * 0.06,
            )
          })
        },
      })
      // As peças do mosaico entram ~0,3 s depois do gatilho: o número decodifica quando já está visível.
      decodificarAoEntrar(mosaico, { atraso: 0.35 })
    },
    { scope: root },
  )

  // Criado depois do mosaico (ordem do DOM): o pin vem antes de tudo que está abaixo dele.
  useGSAP(
    () => {
      if (reduzMovimento) return
      const mm = animarViagem(root.current.querySelector('.vj'), sinal)
      return () => mm.revert()
    },
    { scope: root },
  )

  const desktop = passo1.desktop
  return (
    <div id="park-flash" ref={root}>
      <div className="pf-intro revela">
        <div>
          <p className="selo mono">{pf.selo}</p>
          <h3 className="pf-name">{pf.nome}</h3>
        </div>
        <div className="pf-text">
          <p className="lead">{pf.resumo}</p>
          <p className="muted">{pf.papel}</p>
          <a className="link-arrow" href={pf.link} target="_blank" rel="noopener" data-perdidinho-olha>
            {pf.linkTexto}
            <Seta />
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        </div>
      </div>

      <div className="device" role="group" aria-label="Telas e dados do Park Flash">
        <div className="device-bar mono">
          <span className="live">{tour.titulo}</span>
          <span>{tour.url}</span>
        </div>
        <div className="bento">
          <figure className="piece p-desk" tabIndex={0}>
            <div className="browser">
              <div className="browser-bar">
                <span className="url">{tour.url}</span>
              </div>
              <img
                src={desktop.replace('.webp', '-1280.jpg')}
                srcSet={`${desktop.replace('.webp', '-1280.jpg')} 1280w, ${desktop} 2560w`}
                sizes="(max-width: 640px) 90vw, (max-width: 1000px) 85vw, 560px"
                width="2560"
                height="1600"
                loading="lazy"
                decoding="async"
                alt={passo1.desktopAlt}
              />
            </div>
            <figcaption>
              <strong>{passo1.titulo}</strong>
              {passo1.texto}
            </figcaption>
          </figure>
          <Celular passo={passo1} classe="p-ph1" />
          <Celular passo={passo2} classe="p-ph2" />
          <Celular passo={passo3} classe="p-ph3" />

          <div className="piece p-met" tabIndex={0} role="group" aria-label={`Métricas do ${pf.nome}`}>
            <div className="metric">
              <span className="metric-v">
                <Decodifica texto={metricaGrande.valor} />
              </span>
              <span className="metric-l">{metricaGrande.legenda}</span>
            </div>
            <div className="metric-resto">
              {metricasMenores.map((m) => (
                <div className="metric" key={m.legenda}>
                  <span className="metric-v metric-v--sm">
                    <Decodifica texto={m.valor} />
                  </span>
                  <span className="metric-l">{m.legenda}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="piece p-stk" tabIndex={0} role="group" aria-label={`Stack do ${pf.nome}`}>
            <p className="piece-t">stack</p>
            <ul className="swatches" translate="no">
              {pf.stack.map((s) => (
                <li className="swatch" key={s} style={{ background: COR_TEC[s] || 'var(--surface-2)' }}>
                  <span className="ic">
                    <IconeTec nome={s} />
                  </span>
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="piece p-cfg" tabIndex={0} role="group" aria-label={`Configurações do ${pf.nome}`}>
            <p className="piece-t">configurações</p>
            <ul className="cfg-list">
              {pf.configuracoes.map((c) => (
                <li className="cfg-row" key={c.rotulo}>
                  <span className="cfg-k">{c.rotulo}</span>
                  {c.ligado ? (
                    <>
                      <span className="toggle" aria-hidden="true" />
                      <span className="sr-only">ativado</span>
                    </>
                  ) : (
                    <span className="cfg-v">{c.valor}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <CartaoCodigo />

      <Viagem />

      <Terminal comando={COMANDO} dados={DADOS} sinal={sinal} />
    </div>
  )
}
