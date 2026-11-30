import { gsap, reduzMovimento } from '../lib/gsap'

// ─────────────────────────────────────────────────────────────
// Perdidinho: humores, olhar e gestos (sem React, sem listeners).
// Porte do pacote original (Cubinho.tsx / perdidinho.css) para GSAP, em azul.
//
// Camadas do <svg class="pa"> (cada uma com UM dono de movimento):
//   .pa-entrada        GSAP: chegada (Intro, rodapé, guia, Hero)
//   .pa-sombra-reacao  GSAP: sombra dos pulos      > .c-shadow-g  CSS (loop)
//   .pa-gesto          GSAP: timeline da Intro / aceno de chegada
//   .pa-reacao         GSAP: gestos (aceno, pulinho, inclinar, pouso)
//   .c-body            CSS: balanço e respiração (loops, só com data-vivo)
//   .pa-olhar          GSAP: olhar coreografado (Intro)
//   .pa-mira           style.transform + transição CSS: olhar vivo (ponteiro, lookAt)
//   .pa-pisca          GSAP: piscada manual       > .cubinho-eyes  CSS (piscar em loop)
// Humor = atributo data-mood no <svg> (o CSS mostra os olhos e o enfeite certos).
//
// Propósitos: humor = feedback (o que acabou de acontecer); olhar = orientar
// (para onde ir); gestos = feedback de ação concluída. Reduced motion: só o
// humor troca, na hora; nenhum transform anima.
// ─────────────────────────────────────────────────────────────

export const HUMORES = ['normal', 'happy', 'sad', 'surprised', 'confused', 'sleepy', 'wink']
const OLHOS_PARA_HUMOR = { abertos: 'normal', alegres: 'happy', arregalados: 'surprised' }
export const humorDosOlhos = (olhos) => OLHOS_PARA_HUMOR[olhos] || (HUMORES.includes(olhos) ? olhos : 'normal')

const reduz = () => reduzMovimento
const OLHAR_X = 3.2
const OLHAR_Y = 2.6
const BASE = '50% 100%'
const CENTRO = '50% 50%'
const clamp = (a, b, v) => Math.max(a, Math.min(b, v))
const pega = (raiz, sel) => raiz?.querySelector(sel)

// ── Estado por Perdidinho ──
const ESTADO = new WeakMap()
let dormindo = false // sono global (20 s sem interação), controlado por perdidinhoVida
export const estaDormindo = () => dormindo
export function definirSono(v) {
  dormindo = v
}

function st(svg) {
  let s = ESTADO.get(svg)
  if (!s) {
    s = { base: 'normal', humor: svg.getAttribute('data-mood'), timer: 0, look: { x: 0, y: 0 }, hold: 0, tl: null, semSono: false }
    ESTADO.set(svg, s)
  }
  return s
}
export const humorAtual = (svg) => (svg ? st(svg).humor : 'normal')
const humorDeRepouso = (s) => (dormindo && !s.semSono ? 'sleepy' : s.base)

function pintar(svg, h) {
  svg.setAttribute('data-mood', h)
  aplicarOlhar(svg)
}

// Troca o humor. Com `ms`, volta sozinho ao humor de repouso (base ou sono).
export function humor(svg, h, ms = 0) {
  if (!svg) return
  const s = st(svg)
  clearTimeout(s.timer)
  s.timer = 0
  if (s.humor !== h) {
    s.humor = h
    pintar(svg, h)
  }
  if (ms)
    s.timer = setTimeout(() => {
      s.timer = 0
      humor(svg, humorDeRepouso(s))
    }, ms)
}

// Humor de repouso (ex.: o guia silenciado fica 'sleepy'). Aplica já se não
// houver um humor temporário em curso.
export function humorBase(svg, h, { semSono = false } = {}) {
  if (!svg) return
  const s = st(svg)
  s.base = h
  s.semSono = semSono
  if (!s.timer) humor(svg, humorDeRepouso(s))
}

// Volta ao repouso agora (cancela humor temporário).
export const repousar = (svg) => svg && humor(svg, humorDeRepouso(st(svg)))

// ── Olhar vivo (.pa-mira) ──
function aplicarOlhar(svg) {
  const mira = pega(svg, '.pa-mira')
  if (!mira) return
  const s = st(svg)
  const lk = s.humor === 'sleepy' ? { x: 0, y: 0.4 } : s.look
  const x = clamp(-1, 1, lk.x) * OLHAR_X
  const y = clamp(-1, 1, lk.y) * OLHAR_Y
  mira.style.transform = x || y ? `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)` : ''
}

// Olha para (x, y) em unidades de olhar (-1..1). holdMs segura o olhar (o ponteiro não tira).
export function olhar(svg, x, y, holdMs = 0) {
  if (!svg) return
  const s = st(svg)
  s.look = { x, y }
  s.hold = holdMs ? performance.now() + holdMs : 0
  aplicarOlhar(svg)
}
export const olharSegurado = (svg) => !!svg && st(svg).hold > performance.now()

// Direção normalizada até um elemento (k cresce até 1 a partir de `alcance` px).
export function direcao(svg, el, alcance = 120) {
  if (!svg || !el) return null
  const a = svg.getBoundingClientRect()
  const b = el.getBoundingClientRect()
  if (!b.width && !b.height) return null
  const dx = b.left + b.width / 2 - (a.left + a.width / 2)
  const dy = b.top + b.height / 2 - (a.top + a.height / 2)
  const d = Math.hypot(dx, dy) || 1
  const k = Math.min(1, d / alcance)
  return { x: (dx / d) * k, y: (dy / d) * k }
}

export function olharElemento(svg, el, holdMs = 0) {
  if (reduz()) return
  const o = direcao(svg, el)
  if (o) olhar(svg, o.x, o.y, holdMs)
}

// ── Gestos ──
// Ocupado pelo relógio (não por isActive(), que é falso no quadro em que a timeline nasce).
export const ocupado = (svg) => {
  const s = svg && ESTADO.get(svg)
  return !!s?.tl && performance.now() - s.inicio < s.tl.duration() * 1000
}

function novoGesto(svg) {
  const s = st(svg)
  s.tl?.kill()
  const corpo = pega(svg, '.pa-reacao')
  const sombra = pega(svg, '.pa-sombra-reacao')
  gsap.killTweensOf([corpo, sombra])
  gsap.set([corpo, sombra], { clearProps: 'transform,opacity' })
  s.tl = gsap.timeline()
  s.inicio = performance.now()
  return { tl: s.tl, corpo, sombra }
}

// Piscada manual (140 ms), por cima do piscar em loop do CSS.
export function piscar(svg) {
  if (!svg || reduz()) return gsap.timeline()
  const p = pega(svg, '.pa-pisca')
  return gsap
    .timeline()
    .to(p, { scaleY: 0.12, duration: 0.07, ease: 'power2.in', transformOrigin: CENTRO, overwrite: true })
    .to(p, { scaleY: 1, duration: 0.07, ease: 'power2.out' })
}

// Pouso: amassa na base e volta com mola (~0,38 s). `el` é qualquer camada/elemento.
export function pousar(el, forte = false, tl = gsap.timeline(), pos = 0) {
  if (!el || reduz()) return tl
  return tl
    .to(el, { scaleX: forte ? 1.12 : 1.08, scaleY: forte ? 0.86 : 0.9, duration: 0.08, ease: 'power2.out', transformOrigin: BASE }, pos)
    .to(el, { scaleX: 1, scaleY: 1, duration: 0.3, ease: 'back.out(3)' })
}

// Pulinho de alegria (celebrate): sobe 10, desce, amassa ao pousar. `vezes` pulos.
export function celebrar(svg, vezes = 1) {
  if (!svg) return gsap.timeline()
  humor(svg, 'happy', 650 * vezes + 200)
  const { tl, corpo, sombra } = novoGesto(svg)
  if (reduz()) return tl
  for (let i = 0; i < vezes; i += 1) {
    const t = i * 0.68
    tl.to(corpo, { y: -10, duration: 0.14, ease: 'power2.out', transformOrigin: BASE }, t)
      .to(corpo, { y: 0, duration: 0.16, ease: 'power2.in' }, t + 0.14)
      .to(sombra, { scaleX: 0.7, opacity: 0.5, duration: 0.14, ease: 'power2.out', transformOrigin: CENTRO }, t)
      .to(sombra, { scaleX: 1, opacity: 1, duration: 0.16, ease: 'power2.in' }, t + 0.14)
    pousar(corpo, false, tl, t + 0.3)
  }
  return tl
}

// Aceno: balança de um lado para o outro (0,74 s), de olhos alegres.
export function acenar(svg) {
  if (!svg) return gsap.timeline()
  humor(svg, 'happy', 1100)
  const { tl, corpo } = novoGesto(svg)
  if (reduz()) return tl
  const o = { transformOrigin: '50% 90%' }
  return tl
    .to(corpo, { y: -6, rotation: -14, duration: 0.14, ease: 'power2.out', ...o })
    .to(corpo, { rotation: 12, duration: 0.155, ease: 'sine.inOut' })
    .to(corpo, { rotation: -8, duration: 0.14, ease: 'sine.inOut' })
    .to(corpo, { y: 0, rotation: 0, duration: 0.3, ease: 'back.out(2.2)' })
}

// Inclina na direção de algo e volta com mola (1,1 s).
export function inclinar(svg, dir = { x: -1, y: 0 }) {
  if (!svg) return gsap.timeline()
  const { tl, corpo } = novoGesto(svg)
  if (reduz()) return tl
  return tl
    .to(corpo, { x: dir.x * 4, y: dir.y * 4, rotation: dir.x * 11, duration: 0.27, ease: 'power2.out', transformOrigin: '50% 90%' })
    .to(corpo, { x: 0, y: 0, rotation: 0, duration: 0.55, ease: 'back.out(2.4)' }, '+=0.28')
}

// Susto curto: "!" e um pulinho pequeno.
export function assustar(svg, ms = 700) {
  if (!svg) return gsap.timeline()
  humor(svg, 'surprised', ms)
  const { tl, corpo } = novoGesto(svg)
  if (reduz()) return tl
  tl.to(corpo, { y: -3, duration: 0.08, ease: 'power2.out', transformOrigin: BASE }).to(corpo, { y: 0, duration: 0.08, ease: 'power2.in' })
  return pousar(corpo, false, tl, 0.16)
}

// Confuso ("?"): 4 toques rápidos.
export function confundir(svg) {
  humor(svg, 'confused', 1400)
  return inclinar(svg, { x: 0.6, y: 0 })
}

// Gesto pelo nome usado em perfil.guia ('aceno' | 'pulinho' | 'comemorar' | 'piscadela' | 'surpresa').
export function fazerGesto(svg, nome) {
  if (!svg || !nome) return null
  if (nome === 'aceno') return acenar(svg)
  if (nome === 'pulinho') return celebrar(svg)
  if (nome === 'comemorar') return celebrar(svg, 2)
  if (nome === 'surpresa') return assustar(svg)
  if (nome === 'piscadela') {
    humor(svg, 'wink', 700)
    return null
  }
  return null
}

// ─────────────────────────────────────────────────────────────
// API antiga (compatível): Hero, Logo, rodapé e quem mais já usava.
// Todas devolvem uma gsap.timeline (pode ser vazia).
// ─────────────────────────────────────────────────────────────
export const REACOES = ['piscadela', 'aceno', 'pulinho', 'surpresa']

export function reagir(raiz, indice = 0) {
  const tipo = REACOES[((indice % 4) + 4) % 4]
  return fazerGesto(raiz, tipo) || gsap.timeline()
}
export const segredo = (raiz) => confundir(raiz)
// Alegria (copiar e-mail, currículo). Ignorada se outro gesto está em curso
// (dedupe: o mesmo evento pode chegar por dois ouvintes).
export const alegrar = (raiz) => (ocupado(raiz) ? gsap.timeline() : celebrar(raiz))
export const comemorar = (raiz) => {
  const tl = celebrar(raiz, 2)
  humor(raiz, 'happy', 1800)
  return tl
}

// Direção do botão de e-mail (rodapé).
const SEL_CTA = '#contato .btn-azul, #contato [data-cta-email], #cta-mail'
export function direcaoCta(raiz) {
  const alvo = document.querySelector(SEL_CTA)
  return direcao(raiz, alvo) || { x: -0.45, y: -0.6 }
}

// Olhar (compatível): escreve no olhar vivo (.pa-mira), que o ponteiro pode assumir depois.
export function olharPara(raiz, x, y, _duracao) {
  if (!reduz() && !olharSegurado(raiz)) {
    if (x === 'cta') ({ x, y } = direcaoCta(raiz))
    olhar(raiz, x, y)
  }
  return gsap.timeline()
}
export const olharParaCta = (raiz) => olharPara(raiz, 'cta', 0)
export function mirarOlhos(raiz, x, y, _duracao) {
  if (!reduz()) olhar(raiz, x ?? 0, y ?? 0, x == null ? 0 : 1e9)
  return gsap.timeline()
}

const camadasRodape = (raiz) => ({ entrada: pega(raiz, '.pa-entrada'), gesto: pega(raiz, '.pa-gesto') })

export function prepararRodape(raiz) {
  if (reduz()) return poseFinalRodape(raiz)
  return gsap.set(camadasRodape(raiz).entrada, { opacity: 0 })
}

export function poseFinalRodape(raiz) {
  const c = camadasRodape(raiz)
  gsap.killTweensOf([c.entrada, c.gesto])
  gsap.set([c.entrada, c.gesto], { clearProps: 'transform,opacity' })
  olharParaCta(raiz)
  return gsap.timeline()
}

// Rodapé (~1,1 s, uma vez): cai, pousa, acena e olha para o CTA.
export function chegarEAcenar(raiz) {
  if (reduz()) return poseFinalRodape(raiz)
  const { entrada } = camadasRodape(raiz)
  const tl = gsap
    .timeline()
    .fromTo(entrada, { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.24, ease: 'power2.in' })
  pousar(entrada, true, tl, '>')
  return tl
    .call(() => {
      piscar(raiz)
      acenar(raiz)
    }, null, '+=0.05')
    .call(() => olharParaCta(raiz), null, '+=0.8')
}
