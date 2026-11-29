// ─────────────────────────────────────────────────────────────
// Estado do tour do Perdidinho guia (sem React; o hook é opcional).
//
// API (para o frontend-developer e o motion-designer):
//
//   useGuia()        hook (useSyncExternalStore). Devolve o estado:
//                    { aberto, passo, total, parada, salvo, silenciado }
//     aberto     true com o tour aberto.
//     passo      0 = abertura (sem rolar); 1..5 = paradas (perfil.guia.passos[passo]).
//     total      número de paradas (5). Progresso visível: "Passo {passo} de {total}".
//     parada     contador que sobe quando a rolagem do passo terminou (~700 ms depois
//                do clique; no passo 0 e ao iniciar sobe na hora). Gatilho para o
//                motion-designer fazer olhar + gesto: reaja a mudanças de `parada`.
//     salvo      'concluido' | 'pulado' | 'silenciado' | null (localStorage 'lr-guia').
//                Se salvo, o botão do Hero mostra perfil.guia.rever.
//     silenciado salvo === 'silenciado' (falas do guia desligadas).
//
//   getGuia()        mesmo estado, fora do React.   assinar(fn) -> cancelar()
//   iniciar()        abre no passo 0, sem rolar. Se estava silenciado, reativa.
//   proximo()        avança e rola via irPara(alvo, { focar:false, hash:false }).
//                    No último passo equivale a concluir().
//   anterior()       volta um passo (no 0 não faz nada) e rola.
//   pular()          fecha como 'pulado'.     concluir()   fecha como 'concluido'.
//   fechar()         fecha (X e Esc); grava 'pulado'.
//   silenciar()      fecha e grava 'silenciado'.
//     Todo fechamento leva o foco ao título da seção atual (preventScroll).
//     Esc fecha o tour (menos com o menu do celular aberto ou defaultPrevented).
//
//   falaDoPasso(i)   { alvo, fala, olhos, gesto, olhar } do passo, já na variante
//                    do celular (< 761 px) quando existe (falaCelular, olharCelular).
//   falaDaTela()     comentário da seção visível agora (passo ou perfil.guia.comentarios),
//                    mesmo formato; null se silenciado. Use no clique no Perdidinho.
//
// Park Flash: no desktop o irPara para no topo do artigo, antes do pin; o tour não
// controla o pin nem o carrossel. Nada some por tempo: só há um timer curto de ~700 ms
// para avisar que a rolagem terminou (`parada`), cancelado ao fechar.
// ─────────────────────────────────────────────────────────────
import { useSyncExternalStore } from 'react'
import { irPara, navegacao } from './gsap'
import { guia } from '../data/perfil'

const CHAVE = 'lr-guia'
const ESPERA_ROLAGEM = 700
const TOTAL = guia.passos.length - 1

function ler() {
  try {
    const v = localStorage.getItem(CHAVE)
    return v === 'concluido' || v === 'pulado' || v === 'silenciado' ? v : null
  } catch {
    return null
  }
}
function gravar(v) {
  try {
    localStorage.setItem(CHAVE, v)
  } catch {
    /* navegação privada: funciona, só não lembra */
  }
}

const ouvintes = new Set()
let estado = { aberto: false, passo: 0, total: TOTAL, parada: 0, salvo: ler(), silenciado: false }
estado.silenciado = estado.salvo === 'silenciado'
let timer = 0

function set(parcial) {
  estado = { ...estado, ...parcial }
  estado.silenciado = estado.salvo === 'silenciado'
  ouvintes.forEach((f) => f())
}

export const getGuia = () => estado
export function assinar(fn) {
  ouvintes.add(fn)
  return () => ouvintes.delete(fn)
}
export const useGuia = () => useSyncExternalStore(assinar, getGuia, getGuia)

const ehCelular = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches

function normalizar(p) {
  const cel = ehCelular()
  return {
    alvo: p.alvo,
    fala: (cel && p.falaCelular) || p.fala,
    olhos: p.olhos,
    gesto: p.gesto,
    olhar: (cel && p.olharCelular) || p.olhar,
  }
}
export const falaDoPasso = (i) => normalizar(guia.passos[i])

function avisarParada(imediato) {
  clearTimeout(timer)
  const f = () => estado.aberto && set({ parada: estado.parada + 1 })
  if (imediato) f()
  else timer = setTimeout(f, ESPERA_ROLAGEM)
}

function irAoPasso(n) {
  if (n < 0 || n > TOTAL) return
  set({ passo: n })
  if (n === 0) {
    // Voltar à abertura leva ao Hero; ao iniciar (estado fechado) não rola.
    if (estado.aberto) irPara('#inicio', { focar: false, hash: false })
    avisarParada(true)
    return
  }
  irPara(guia.passos[n].alvo, { focar: false, hash: false })
  avisarParada(false)
}

function onKey(e) {
  if (e.key !== 'Escape' || e.defaultPrevented) return
  if (document.querySelector('#menu-celular.is-open')) return
  fechar()
}

export function iniciar() {
  if (estado.aberto) return
  window.addEventListener('keydown', onKey, true)
  // Reativar depois de silenciar: o botão do Hero continua como "Rever o tour".
  const salvo = estado.salvo === 'silenciado' ? 'pulado' : estado.salvo
  if (salvo !== estado.salvo) gravar(salvo)
  set({ aberto: true, passo: 0, salvo })
  avisarParada(true)
}

export const proximo = () => (estado.passo >= TOTAL ? concluir() : irAoPasso(estado.passo + 1))
export const anterior = () => estado.passo > 0 && irAoPasso(estado.passo - 1)

// Heading mais perto do topo do que está na tela (preventScroll, sem rolar).
function tituloVisivel() {
  const hs = [...document.querySelectorAll('main h1, main h2, main h3')].filter(
    (h) => !h.closest('[aria-hidden="true"]') && h.id !== 'guia-titulo',
  )
  let melhor = null
  let d = Infinity
  for (const h of hs) {
    const r = h.getBoundingClientRect()
    if (r.bottom <= 0 || r.top >= innerHeight || !(r.width || r.height)) continue
    const dist = r.top >= 0 ? r.top : 10000 - r.top
    if (dist < d) {
      d = dist
      melhor = h
    }
  }
  if (melhor) return melhor
  const alvo = document.querySelector(falaDaTela()?.alvo || guia.passos[estado.passo].alvo)
  return alvo?.matches('h1,h2') ? alvo : alvo?.querySelector('h1,h2') || alvo?.closest('section')?.querySelector('h1,h2')
}

function focarTitulo() {
  const t = tituloVisivel()
  if (!t) return
  if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1')
  navegacao.alvo = t
  t.focus({ preventScroll: true })
  requestAnimationFrame(() => { navegacao.alvo = null })
}

function encerrar(motivo) {
  if (!estado.aberto) return
  clearTimeout(timer)
  window.removeEventListener('keydown', onKey, true)
  focarTitulo()
  // Silêncio nunca é rebaixado por 'pulado'/'concluido'.
  const salvo = motivo === 'silenciado' || estado.salvo !== 'silenciado' ? motivo : estado.salvo
  gravar(salvo)
  set({ aberto: false, salvo })
}

export const fechar = () => encerrar('pulado')
export const pular = () => encerrar('pulado')
export const concluir = () => encerrar('concluido')
export const silenciar = () => encerrar('silenciado')

// Seção visível agora: entre as que cruzam a linha de 72 px, a de topo mais baixo
// (a mais interna); sem nenhuma, a mais próxima abaixo da linha, ou a última acima.
export function falaDaTela() {
  if (estado.silenciado) return null
  const LINHA = 72
  const itens = [
    ...guia.passos.map((p) => [p.alvo, p]),
    ...Object.entries(guia.comentarios),
  ]
  let cruza = null, topoCruza = -Infinity
  let abaixo = null, topoAbaixo = Infinity
  let acima = null, fimAcima = -Infinity
  for (const [alvo, dados] of itens) {
    const el = document.querySelector(alvo)
    if (!el) continue
    const r = el.getBoundingClientRect()
    const item = { alvo, ...dados }
    if (r.top <= LINHA && r.bottom > LINHA) {
      if (r.top > topoCruza) { topoCruza = r.top; cruza = item }
    } else if (r.top > LINHA) {
      if (r.top < topoAbaixo) { topoAbaixo = r.top; abaixo = item }
    } else if (r.bottom > fimAcima) {
      fimAcima = r.bottom; acima = item
    }
  }
  return normalizar(cruza || abaixo || acima || guia.passos[0])
}
