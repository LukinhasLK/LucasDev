// ─────────────────────────────────────────────────────────────
// Perdidinho comenta ao rolar (sem React; o hook é opcional).
//
// Este módulo só deve ser importado DEPOIS da 1ª rolagem real do usuário
// (o App faz isso ao carregar o chunk do Guia). Ao ser importado ele já
// começa a observar as seções e marca `visivel: true`.
//
// API (para o frontend-developer e o motion-designer):
//
//   useGuia()   hook (useSyncExternalStore). Devolve o estado:
//     visivel    true: o Perdidinho do canto já pode aparecer (1ª rolagem feita).
//     fala       texto da fala atual (variante do celular quando existe) ou null.
//     secao      id da seção atual ('#sobre'...) ou null; conta com ~40% na tela
//                por >= 600 ms (Hero só depois de rolar e voltar).
//     origem     'auto' (seção nova) | 'clique' (falarAgora/reativar).
//     silenciado falas desligadas (localStorage 'lr-guia' = 'silenciado').
//     olhos, gesto, olhar   da fala atual (perfil.guia.secoes); 'cta'/'palco' são
//                           resolvidos pelo motion-designer.
//     versao     sobe a cada fala mostrada (auto ou clique): gatilho de olhar/gesto.
//
//   getGuia()  mesmo estado fora do React.   assinar(fn) -> cancelar()
//   fecharFala()  limpa a fala atual (× e Esc). O Perdidinho continua e falará
//                 na próxima seção. Não grava nada.
//   silenciar()   desliga as falas no site todo (persiste) e fecha a atual.
//   reativar()    religa e fala a seção atual (origem 'clique').
//   falarAgora()  fala a seção atual mesmo que já tenha falado (origem 'clique');
//                 se silenciado, equivale a reativar(). Use no clique no Perdidinho.
//
// Percurso (sessionStorage 'lr-guia-percurso'): seções confirmadas, mesmo silenciado.
// Ao confirmar #contato com >= 5 das outras 7, 'lr-guia-fim' garante UMA comemoração
// por visita: o guia fala `perfil.guia.fim` (ou só emite 'fim' se silenciado).
// Hover/foco em [data-perdidinho-olha] emite 'olhar'/'olhar-fim' (ver reacoes.js).
//
// Uma fala por seção por visita (sessionStorage 'lr-guia-vistas'). Sem fila.
// A fala só sai por ação da pessoa ou pela chegada a outra seção, nunca por tempo.
// Nunca move o foco nem rola a página. Esc: ignorado com o menu do celular aberto.
// ─────────────────────────────────────────────────────────────
import { useSyncExternalStore } from 'react'
import { navegacao } from './gsap'
import { guia } from '../data/perfil'
import { emitir } from './reacoes'

const CHAVE = 'lr-guia'
const CHAVE_VISTAS = 'lr-guia-vistas'
const CHAVE_PERCURSO = 'lr-guia-percurso'
const CHAVE_FIM = 'lr-guia-fim'
const MINIMO_PERCURSO = 5
const OUTRAS = ['#inicio', '#park-flash', '#mais-projetos', '#sobre', '#skills', '#trajetoria', '#cursos']
const SOLTAR_APOS = 250 // ms
const PAUSA_SCROLL = 150 // ms
const FRACAO = 0.4 // parte da seção (ou da tela, se a seção for mais alta) visível
const PERMANENCIA = 600 // ms
const IDS = Object.keys(guia.secoes)

function lerSilencio() {
  try {
    return localStorage.getItem(CHAVE) === 'silenciado'
  } catch {
    return false
  }
}
function gravarSilencio(v) {
  try {
    if (v) localStorage.setItem(CHAVE, 'silenciado')
    else localStorage.removeItem(CHAVE)
  } catch {
    /* navegação privada: funciona, só não lembra */
  }
}
function lerVistas(chave = CHAVE_VISTAS) {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(chave) || '[]'))
  } catch {
    return new Set()
  }
}
const vistas = lerVistas()
function marcarVista(id) {
  vistas.add(id)
  try {
    sessionStorage.setItem(CHAVE_VISTAS, JSON.stringify([...vistas]))
  } catch {
    /* tudo bem repetir se não der para lembrar */
  }
}

const percurso = lerVistas(CHAVE_PERCURSO)
function marcarPercurso(id) {
  if (percurso.has(id)) return
  percurso.add(id)
  try {
    sessionStorage.setItem(CHAVE_PERCURSO, JSON.stringify([...percurso]))
  } catch {
    /* sem persistência: vale só nesta carga */
  }
}
function fimFeito() {
  try {
    return sessionStorage.getItem(CHAVE_FIM) === '1'
  } catch {
    return fimMemoria
  }
}
let fimMemoria = false
function marcarFim() {
  fimMemoria = true
  try {
    sessionStorage.setItem(CHAVE_FIM, '1')
  } catch {
    /* idem */
  }
}

const ouvintes = new Set()
let estado = {
  visivel: false,
  fala: null,
  secao: null,
  origem: 'auto',
  silenciado: lerSilencio(),
  olhos: 'abertos',
  gesto: null,
  olhar: { x: 0, y: 0 },
  versao: 0,
}

function set(parcial) {
  estado = { ...estado, ...parcial }
  ouvintes.forEach((f) => f())
}

export const getGuia = () => estado
export function assinar(fn) {
  ouvintes.add(fn)
  return () => ouvintes.delete(fn)
}
export const useGuia = () => useSyncExternalStore(assinar, getGuia, getGuia)

const ehCelular = () => window.matchMedia('(max-width: 760px)').matches

function dadosDaFala(id) {
  const p = guia.secoes[id]
  if (!p) return null
  const cel = ehCelular()
  return {
    fala: (cel && p.falaCelular) || p.fala,
    olhos: p.olhos,
    gesto: p.gesto,
    olhar: (cel && p.olharCelular) || p.olhar,
  }
}

// Mostra a fala da seção (marca como vista).
function falar(id, origem) {
  const d = dadosDaFala(id)
  if (!d) return
  marcarVista(id)
  set({ ...d, secao: id, origem, versao: estado.versao + 1 })
}

// ── Observador de seções ──
const cobertura = new Map() // id -> fração visível (0..1)
let heroSaiu = false // o Hero só fala depois de ter saído da tela
let candidato = null
let timer = 0
let io = null
let iniciado = false

function melhor(incluirHero) {
  let id = null
  let max = 0
  for (const [k, r] of cobertura) {
    if (r < FRACAO || r <= max) continue
    if (k === '#inicio' && !incluirHero && !heroSaiu) continue
    id = k
    max = r
  }
  return id
}

function confirmar(id) {
  candidato = null
  if (id === estado.secao) return
  marcarPercurso(id) // antes do silêncio: o percurso conta mesmo sem falas
  if (id === '#contato' && !fimFeito() && OUTRAS.filter((s) => percurso.has(s)).length >= MINIMO_PERCURSO) {
    marcarFim()
    if (estado.silenciado) {
      set({ secao: id, fala: null, origem: 'auto' })
      emitir('fim', { quem: 'rodape' })
    } else {
      marcarVista(id)
      set({ ...guia.fim, fala: guia.fim.fala, secao: id, origem: 'auto', versao: estado.versao + 1 })
      emitir('fim', { quem: 'guia' })
    }
    return
  }
  if (estado.silenciado || vistas.has(id)) {
    // Seção sem fala nova: só recolhe a anterior.
    set({ secao: id, fala: null, origem: 'auto' })
    return
  }
  falar(id, 'auto')
}

function avaliar() {
  const id = melhor(false)
  if (id === candidato) return
  candidato = id
  clearTimeout(timer)
  if (id && id !== estado.secao) timer = setTimeout(() => confirmar(id), PERMANENCIA)
  else candidato = null
}

function aoObservar(entradas) {
  for (const e of entradas) {
    const base = Math.min(e.boundingClientRect.height, e.rootBounds?.height || innerHeight) || 1
    const r = e.isIntersecting ? e.intersectionRect.height / base : 0
    cobertura.set('#' + e.target.id, r)
    if (e.target.id === 'inicio' && r < 0.2) heroSaiu = true
  }
  avaliar()
}

function aoTeclar(e) {
  if (e.key !== 'Escape' || e.defaultPrevented || !estado.fala) return
  if (document.querySelector('#menu-celular.is-open')) return
  fecharFala()
}

// ── Olhar para o link explorado (só mouse/caneta ou foco visível) ──
let linkAtual = null
let timerSoltar = 0
let ultimoScroll = 0
const podeOlhar = () => estado.visivel && !estado.silenciado

function olharLink(el) {
  clearTimeout(timerSoltar)
  if (!podeOlhar() || performance.now() - ultimoScroll < PAUSA_SCROLL) return
  if (el === linkAtual) return
  linkAtual = el
  emitir('olhar', { el })
}
function soltarLink() {
  clearTimeout(timerSoltar)
  if (!linkAtual) return
  timerSoltar = setTimeout(() => {
    linkAtual = null
    emitir('olhar-fim')
  }, SOLTAR_APOS)
}
const alvoOlha = (e) => (e.target instanceof Element ? e.target.closest('[data-perdidinho-olha]') : null)
function aoEntrarPonteiro(e) {
  if (e.pointerType === 'touch') return
  const el = alvoOlha(e)
  if (el) olharLink(el)
}
function aoSairPonteiro(e) {
  const el = alvoOlha(e)
  if (el && !el.contains(e.relatedTarget)) soltarLink()
}
function aoFocar(e) {
  const el = alvoOlha(e)
  if (el && el.matches(':focus-visible')) olharLink(el)
}
function aoDesfocar(e) {
  if (alvoOlha(e)) soltarLink()
}
function aoRolar() {
  ultimoScroll = performance.now()
}

function iniciar() {
  if (iniciado || typeof window === 'undefined') return
  iniciado = true
  window.addEventListener('keydown', aoTeclar)
  window.addEventListener('scroll', aoRolar, { passive: true })
  document.addEventListener('pointerover', aoEntrarPonteiro)
  document.addEventListener('pointerout', aoSairPonteiro)
  document.addEventListener('focusin', aoFocar)
  document.addEventListener('focusout', aoDesfocar)
  if ('IntersectionObserver' in window) {
    // Passos de 2,5%: seções mais altas que a tela ainda cruzam o limite de 40% da tela.
    const limiares = Array.from({ length: 41 }, (_, i) => i / 40)
    io = new IntersectionObserver(aoObservar, { threshold: limiares })
    for (const id of IDS) {
      const el = document.querySelector(id)
      if (el) io.observe(el)
    }
  }
  set({ visivel: true })
}

export function parar() {
  iniciado = false
  clearTimeout(timer)
  io?.disconnect()
  io = null
  cobertura.clear()
  candidato = null
  window.removeEventListener('keydown', aoTeclar)
  window.removeEventListener('scroll', aoRolar)
  document.removeEventListener('pointerover', aoEntrarPonteiro)
  document.removeEventListener('pointerout', aoSairPonteiro)
  document.removeEventListener('focusin', aoFocar)
  document.removeEventListener('focusout', aoDesfocar)
  clearTimeout(timerSoltar)
  linkAtual = null
}

// ── Ações ──
export function fecharFala() {
  if (estado.fala !== null) set({ fala: null })
}

export function silenciar() {
  clearTimeout(timer)
  candidato = null
  gravarSilencio(true)
  if (linkAtual) {
    linkAtual = null
    emitir('olhar-fim')
  }
  set({ silenciado: true, fala: null })
}

export function falarAgora() {
  if (estado.silenciado) return reativar()
  const id = estado.secao || melhor(true)
  if (id) falar(id, 'clique')
}

export function reativar() {
  gravarSilencio(false)
  set({ silenciado: false })
  const id = estado.secao || melhor(true)
  if (id) falar(id, 'clique')
}

iniciar()
if (import.meta.hot) import.meta.hot.dispose(parar)
