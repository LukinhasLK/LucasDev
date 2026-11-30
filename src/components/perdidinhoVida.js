import { modoEstatico, reduzMovimento } from '../lib/gsap'
import { ouvir } from '../lib/reacoes'
import { criarReacoes } from '../lib/reacoesDoClique'
import { confete } from './confete'
import {
  alegrar,
  assustar,
  celebrar,
  definirSono,
  estaDormindo,
  humor,
  humorAtual,
  olhar,
  olharElemento,
  olharSegurado,
  piscar,
  repousar,
} from './perdidinhoGestos'

// ─────────────────────────────────────────────────────────────
// Vida dos Perdidinhos montados (registro global, um listener de cada tipo):
//  - data-vivo: só os que estão na tela piscam/balançam (IntersectionObserver).
//  - olhos seguem o ponteiro (mouse/caneta; 1 rAF por movimento, lê tudo antes de escrever).
//  - susto "!" no hover/foco visível do botão/link que contém o Perdidinho.
//  - toque: acena; 4 toques rápidos: "?" (botões sem data-pa-proprio).
//  - sono: 20 s sem interação, todos cochilam ("zz"); qualquer gesto acorda com susto.
//  - barramento (lib/reacoes): 'humor' e 'alegrar' por destino; confete do 'humor'.
// Destino de cada um: data-destino no svg ou num ancestral, senão #inicio -> 'hero', #contato -> 'contato'.
// Reduced motion / ?estatico: sem data-vivo (sem loops), sem olhar vivo, sem confete;
// humores trocam na hora. No ?estatico também não dorme (captura estável).
// ─────────────────────────────────────────────────────────────

const SONO_MS = 20000
const registro = new Map() // svg -> { limpar }
const vivos = new Set()
let iniciado = false
let io = null

const destinoDe = (svg) =>
  svg.closest('[data-destino]')?.getAttribute('data-destino') ||
  (svg.closest('#inicio') ? 'hero' : svg.closest('#contato') ? 'contato' : null)
const ALIAS = { rodape: 'contato' }
const doDestino = (d) => [...registro.keys()].filter((svg) => svg.isConnected && destinoDe(svg) === (ALIAS[d] || d))

// ── Olhar do ponteiro ──
let ponteiro = null
let quadro = 0
function seguir() {
  quadro = 0
  if (!ponteiro) return
  const fazer = []
  vivos.forEach((svg) => {
    if (svg.hasAttribute('data-sem-olhar') || olharSegurado(svg)) return
    const a = svg.getBoundingClientRect()
    const dx = ponteiro.x - (a.left + a.width / 2)
    const dy = ponteiro.y - (a.top + a.height / 2)
    const d = Math.hypot(dx, dy) || 1
    const k = Math.min(1, d / (a.width + 80))
    fazer.push([svg, (dx / d) * k, (dy / d) * k])
  })
  fazer.forEach(([svg, x, y]) => olhar(svg, x, y))
}
function aoMover(e) {
  if (e.pointerType === 'touch') return
  ponteiro = { x: e.clientX, y: e.clientY }
  if (!quadro) quadro = requestAnimationFrame(seguir)
}

// ── Sono ──
let timerSono = 0
let ultimaAcao = 0
function armarSono() {
  clearTimeout(timerSono)
  if (modoEstatico) return
  timerSono = setTimeout(dormir, SONO_MS)
}
function dormir() {
  if (document.hidden) return armarSono()
  definirSono(true)
  registro.forEach((_, svg) => repousar(svg))
}
function acordar() {
  const agora = performance.now()
  if (!estaDormindo() && agora - ultimaAcao < 400) return
  ultimaAcao = agora
  if (estaDormindo()) {
    definirSono(false)
    registro.forEach((_, svg) => {
      if (humorAtual(svg) !== 'sleepy') return
      // Quem está "dormindo de propósito" (guia silenciado) só leva o susto e volta a dormir.
      humor(svg, 'surprised', 700)
      if (vivos.has(svg)) piscar(svg)
    })
  }
  armarSono()
}
const EVENTOS_ACORDAR = ['pointermove', 'pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart']

// ── Barramento ──
// 'humor' { destino, humor, confete?, alvo? }: o seção decide o que houve; aqui, como reagir.
function aoHumor({ destino, humor: h = 'happy', confete: comConfete, alvo } = {}) {
  const svgs = doDestino(destino)
  svgs.forEach((svg) => {
    if (alvo) olharElemento(svg, alvo, 1800)
    if (h === 'happy') celebrar(svg)
    else if (h === 'surprised') assustar(svg)
    else if (h !== 'normal') humor(svg, h, 1800)
  })
  if (comConfete) confete(alvo || svgs[0])
}
function aoAlegrar({ destino } = {}) {
  doDestino(destino).forEach((svg) => alegrar(svg))
}

function iniciar() {
  if (iniciado || typeof window === 'undefined') return
  iniciado = true
  ouvir('humor', aoHumor)
  ouvir('alegrar', aoAlegrar)
  if (!reduzMovimento && 'IntersectionObserver' in window) {
    io = new IntersectionObserver((es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.setAttribute('data-vivo', '')
          vivos.add(e.target)
        } else {
          e.target.removeAttribute('data-vivo')
          vivos.delete(e.target)
        }
      }),
    )
    window.addEventListener('pointermove', aoMover, { passive: true })
  }
  EVENTOS_ACORDAR.forEach((t) => window.addEventListener(t, acordar, { passive: true }))
  armarSono()
}

// Registra um Perdidinho montado; devolve a limpeza (seguro no StrictMode).
export function registrar(svg) {
  if (!svg) return () => {}
  iniciar()
  registro.set(svg, true)
  io?.observe(svg)
  if (estaDormindo()) repousar(svg)

  // Hospedeiro interativo: o botão/link que contém o Perdidinho.
  const host = svg.closest('button, a')
  const limpar = []
  if (host) {
    const susto = () => humorAtual(svg) === 'normal' && humor(svg, 'surprised')
    const solta = () => humorAtual(svg) === 'surprised' && repousar(svg)
    const entrou = (e) => e.pointerType === 'mouse' && susto()
    const focou = () => host.matches(':focus-visible') && susto()
    host.addEventListener('pointerenter', entrou)
    host.addEventListener('pointerleave', solta)
    host.addEventListener('focus', focou)
    host.addEventListener('blur', solta)
    limpar.push(() => {
      host.removeEventListener('pointerenter', entrou)
      host.removeEventListener('pointerleave', solta)
      host.removeEventListener('focus', focou)
      host.removeEventListener('blur', solta)
    })
    if (host.tagName === 'BUTTON' && !host.hasAttribute('data-pa-proprio')) {
      const reacoes = criarReacoes(svg)
      const clicar = () => reacoes.clicar()
      host.addEventListener('click', clicar)
      limpar.push(() => {
        host.removeEventListener('click', clicar)
        reacoes.parar()
      })
    }
  }

  return () => {
    limpar.forEach((f) => f())
    registro.delete(svg)
    vivos.delete(svg)
    io?.unobserve(svg)
  }
}
