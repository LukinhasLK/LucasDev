import { gsap, reduzMovimento } from '../lib/gsap'

// Gestos do Perdidinho: funções puras de GSAP, sem listeners e sem React.
// Cada uma recebe o <svg class="pa"> e devolve uma gsap.timeline (quem chama
// mata ou reverte no cleanup; chame dentro de useGSAP/contextSafe).
// Camadas de cada função (nenhuma escreve no transform de outra):
//   reagir / segredo: .pa-reacao, .pa-pisca--esq, .pa-sombra-reacao,
//                     .pa-roteiro (opacidade) e .pa-olhos-reacao [data-r]
//   chegarEAcenar / poseFinalRodape: .pa-entrada, .pa-gesto, .pa-pisca--esq, .pa-olhar
//   olharPara: .pa-olhar (só no rodapé; na abertura ele é da timeline da Intro)
//   alegrar / comemorar: as mesmas camadas de reagir
//   mirarOlhos: .pa-mira (olhar extra sobre o .pa-olhar, guia do canto)
// Com prefers-reduced-motion: reduce, nenhum transform anima: só troca os olhos.

export const REACOES = ['piscadela', 'aceno', 'pulinho', 'surpresa']

const SAIDA = 'power3.out'
const ENTRADA = 'power2.in'
const MOLA = 'back.out(2)'
const BALANCO = 'sine.inOut'
const BASE = '50% 100%'
const CENTRO = '50% 50%'
// Olhar: mesma escala do roteiro (x * 3.2, y * 2.6 em unidades do SVG).
const OLHAR_X = 3.2
const OLHAR_Y = 2.6
// Fallback do olhar para o CTA (acima e à esquerda, como no desktop).
const OLHAR_CTA = { x: -0.45, y: -0.6 }
const ALCANCE_CTA = 0.85

// Direção real do botão de e-mail medida agora (muda no mobile e no resize).
// Devolve {x, y} normalizados, com |x|,|y| <= ALCANCE_CTA.
export function direcaoCta(raiz) {
  try {
    const alvo = raiz.closest('.contato')?.querySelector('.contato-acoes .btn-azul, .contato-actions .btn-azul')
    if (!alvo) return OLHAR_CTA
    const a = raiz.getBoundingClientRect()
    const b = alvo.getBoundingClientRect()
    if (!a.width || !b.width) return OLHAR_CTA
    const dx = b.left + b.width / 2 - (a.left + a.width / 2)
    const dy = b.top + b.height / 2 - (a.top + a.height / 2)
    const d = Math.hypot(dx, dy)
    if (d < 1) return OLHAR_CTA
    return { x: (dx / d) * ALCANCE_CTA, y: (dy / d) * ALCANCE_CTA }
  } catch {
    return OLHAR_CTA
  }
}

const reduz = () => reduzMovimento

const pega = (raiz, sel) => raiz.querySelector(sel)

// Gesto em curso por Perdidinho (reagir, segredo, alegrar, comemorar).
const ativos = new WeakMap()
const marca = (raiz, tl) => (ativos.set(raiz, tl), tl)
export const ocupado = (raiz) => !!ativos.get(raiz)?.isActive()

function camadasReacao(raiz) {
  return {
    corpo: pega(raiz, '.pa-reacao'),
    pisca: pega(raiz, '.pa-pisca--esq'),
    sombra: pega(raiz, '.pa-sombra-reacao'),
    roteiro: raiz.querySelectorAll('.pa-roteiro'),
    reacao: (r) => raiz.querySelectorAll(`.pa-olhos-reacao [data-r="${r}"]`),
    todosOlhos: raiz.querySelectorAll('.pa-olhos-reacao [data-r]'),
  }
}

// Interrompe uma reação anterior e volta as camadas dela ao neutro.
function neutro(c) {
  const alvos = [c.corpo, c.pisca, c.sombra, ...c.roteiro, ...c.todosOlhos]
  gsap.killTweensOf(alvos)
  gsap.set([c.corpo, c.pisca, c.sombra], { clearProps: 'transform,opacity' })
  gsap.set(c.roteiro, { autoAlpha: 1 })
  gsap.set(c.todosOlhos, { autoAlpha: 0, scale: 1 })
}

// Troca os olhos por um tempo e volta aos de antes (as expressões da timeline
// ficam intactas por baixo do .pa-roteiro).
function trocarOlhos(tl, c, r, ate, pulo = false) {
  const olhos = c.reacao(r)
  tl.set(c.roteiro, { autoAlpha: 0 }, 0).set(olhos, { autoAlpha: 1 }, 0)
  if (pulo) tl.fromTo(olhos, { scale: 0.7 }, { scale: 1, duration: 0.3, ease: 'back.out(3)', transformOrigin: CENTRO }, 0)
  tl.set(olhos, { autoAlpha: 0, scale: 1 }, ate).set(c.roteiro, { autoAlpha: 1 }, ate)
  return tl
}

// Aceno: vai e volta do corpo (0,38 s), sem o retorno final.
const acenar = (tl, alvo, pos) =>
  tl
    .to(alvo, { rotation: 4, duration: 0.1, ease: ENTRADA, transformOrigin: BASE }, pos)
    .to(alvo, { rotation: -9, y: -3, duration: 0.14, ease: SAIDA })
    .to(alvo, { rotation: 6, duration: 0.14, ease: BALANCO })

// Passos do corpo: [vars, duração, ease], em sequência.
const passos = (tl, alvo, lista, pos = 0) => {
  lista.forEach(([v, duration, ease], i) =>
    tl.to(alvo, { ...v, duration, ease, transformOrigin: BASE }, i ? '>' : pos),
  )
  return tl
}

// Pulinho com amassar e sombra. Grande: y -5 em 0,6 s; pequeno: y -3 em 0,4 s.
function pular(tl, c, pos, pequeno = false) {
  const k = pequeno ? 0.4 / 0.6 : 1
  const y = pequeno ? -3 : -5
  passos(
    tl,
    c.corpo,
    [
      [{ scaleX: 1.04, scaleY: 0.96 }, 0.06 * k, ENTRADA],
      [{ y, scaleX: 0.96, scaleY: 1.04 }, 0.14 * k, SAIDA],
      [{ y: 0, scaleX: 1, scaleY: 1 }, 0.14 * k, ENTRADA],
      [{ scaleX: 1.05, scaleY: 0.95 }, 0.05 * k, ENTRADA],
      [{ scaleX: 1, scaleY: 1 }, 0.2 * k, MOLA],
    ],
    pos,
  )
  return tl
    .to(c.sombra, { scaleX: pequeno ? 0.88 : 0.8, opacity: 0.14 / 0.22, duration: 0.14 * k, ease: SAIDA, transformOrigin: CENTRO }, pos + 0.06 * k)
    .to(c.sombra, { scaleX: 1, opacity: 1, duration: 0.14 * k, ease: ENTRADA }, pos + 0.2 * k)
}

// Olhos alegres de 0 até `ate` e volta suave (0,15 s) aos olhos de antes.
function olhosAlegres(tl, c, ate) {
  const olhos = c.reacao('alegres')
  return tl
    .set(c.roteiro, { autoAlpha: 0 }, 0)
    .set(olhos, { autoAlpha: 1 }, 0)
    .fromTo(olhos, { scale: 0.7 }, { scale: 1, duration: 0.3, ease: 'back.out(3)', transformOrigin: CENTRO }, 0)
    .to(olhos, { autoAlpha: 0, duration: 0.15, ease: 'power2.out' }, ate)
    .to(c.roteiro, { autoAlpha: 1, duration: 0.15, ease: 'power2.out' }, ate)
}

// Uma das 4 reações, em ciclo fixo pelo índice (0 piscadela, 1 aceno,
// 2 pulinho, 3 surpresa). Duração: 0,42 / 0,54 / 0,6 / 0,42 s.
export function reagir(raiz, indice = 0) {
  const tipo = REACOES[((indice % 4) + 4) % 4]
  const c = camadasReacao(raiz)
  neutro(c)
  const tl = marca(raiz, gsap.timeline())

  if (reduz()) return trocarOlhos(tl, c, tipo === 'surpresa' ? 'arregalados' : 'alegres', 0.8)

  if (tipo === 'piscadela') {
    passos(tl, c.corpo, [[{ rotation: -4 }, 0.12, SAIDA], [{ rotation: 0 }, 0.24, MOLA], [{}, 0.06]])
      .to(c.pisca, { scaleY: 0.1, duration: 0.07, ease: ENTRADA, transformOrigin: CENTRO }, 0)
      .to(c.pisca, { scaleY: 1, duration: 0.14, ease: SAIDA }, 0.19)
  } else if (tipo === 'aceno') {
    acenar(tl, c.corpo, 0).to(c.corpo, { rotation: 0, y: 0, duration: 0.16, ease: ENTRADA })
  } else if (tipo === 'pulinho') {
    pular(tl, c, 0)
  } else {
    // Surpresa: olhos arregalados e um pouso curto com amassar.
    passos(trocarOlhos(tl, c, 'arregalados', 0.42, true), c.corpo, [
      [{ y: -3 }, 0.08, SAIDA],
      [{ y: 0 }, 0.08, ENTRADA],
      [{ scaleY: 0.88, scaleX: 1.05 }, 0.06, ENTRADA],
      [{ scaleY: 1, scaleX: 1 }, 0.2, MOLA],
    ])
  }
  return tl
}

// Segredo (5 cliques seguidos): olhos redondos e balança ±6° duas vezes (0,45 s).
export function segredo(raiz) {
  const c = camadasReacao(raiz)
  neutro(c)
  const tl = trocarOlhos(marca(raiz, gsap.timeline()), c, 'redondos', 0.45)
  if (reduz()) return tl
  return passos(tl, c.corpo, [6, -6, 6, -6, 0].map((rotation) => [{ rotation }, 0.09, BALANCO]))
}

// Alegria (copiar e-mail, currículo): pulinho de 0,6 s e olhos alegres por 1,2 s.
// Ignorada (timeline vazia) se outro gesto está em curso: não enfileira, não corta.
// Reduced motion: só os olhos alegres por 0,8 s.
export function alegrar(raiz) {
  if (ocupado(raiz)) return gsap.timeline()
  const c = camadasReacao(raiz)
  neutro(c)
  const tl = marca(raiz, gsap.timeline())
  if (reduz()) return trocarOlhos(tl, c, 'alegres', 0.8)
  return pular(olhosAlegres(tl, c, 1.2), c, 0)
}

// Comemoração do fim do percurso (~1,5 s, uma vez por visita): pulinho, pulinho
// menor e um aceno de fechamento, de olhos alegres. Sem confete. Corta um gesto
// em curso pelo neutro() (nenhum olho fica preso). Reduced: olhos alegres 0,8 s.
export function comemorar(raiz) {
  const c = camadasReacao(raiz)
  neutro(c)
  const tl = marca(raiz, gsap.timeline())
  if (reduz()) return trocarOlhos(tl, c, 'alegres', 0.8)
  pular(olhosAlegres(tl, c, 1.5), c, 0)
  pular(tl, c, 0.6, true)
  // Aceno de 0,5 s com posições explícitas (acenar() anexaria ao fim da timeline).
  return passos(
    tl,
    c.corpo,
    [
      [{ rotation: 4 }, 0.1, ENTRADA],
      [{ rotation: -9, y: -3 }, 0.14, SAIDA],
      [{ rotation: 6 }, 0.14, BALANCO],
      [{ rotation: 0, y: 0 }, 0.12, ENTRADA],
    ],
    1.0,
  )
}

function camadasRodape(raiz) {
  return {
    entrada: pega(raiz, '.pa-entrada'),
    gesto: pega(raiz, '.pa-gesto'),
    pisca: pega(raiz, '.pa-pisca--esq'),
    olhar: pega(raiz, '.pa-olhar'),
  }
}

// Rodapé, antes do gatilho: só o .pa-entrada fica transparente (o botão nunca some).
export function prepararRodape(raiz) {
  if (reduz()) return poseFinalRodape(raiz)
  return gsap.set(camadasRodape(raiz).entrada, { opacity: 0 })
}

// Pose final do rodapé: visível, olhos abertos olhando para o CTA.
export function poseFinalRodape(raiz) {
  const c = camadasRodape(raiz)
  gsap.killTweensOf([c.entrada, c.gesto, c.pisca, c.olhar])
  // Direto (sem esperar o próximo quadro); a timeline vazia mantém a assinatura.
  gsap.set([c.entrada, c.gesto, c.pisca], { clearProps: 'transform,opacity' })
  const d = direcaoCta(raiz)
  gsap.set(c.olhar, { x: d.x * OLHAR_X, y: d.y * OLHAR_Y })
  return gsap.timeline()
}

// Rodapé (~1,3 s, uma vez): chega, acena com a piscadela e olha para o CTA.
export function chegarEAcenar(raiz) {
  if (reduz()) return poseFinalRodape(raiz)
  const c = camadasRodape(raiz)
  const tl = gsap
    .timeline()
    .fromTo(c.entrada, { opacity: 0, scale: 0.9, y: 3 }, { opacity: 1, scale: 1, y: 0, duration: 0.28, ease: 'back.out(1.6)', transformOrigin: BASE }, 0)
  return acenar(tl, c.gesto, 0.2)
    .to(c.gesto, { rotation: -3, y: 0, duration: 0.3, ease: SAIDA })
    .to(c.gesto, { rotation: 0, duration: 0.4, ease: BALANCO })
    .to(c.pisca, { scaleY: 0.1, duration: 0.07, ease: ENTRADA, transformOrigin: CENTRO }, 0.24)
    .to(c.pisca, { scaleY: 1, duration: 0.14, ease: SAIDA }, 0.72)
    // Valores-função: medidos quando o olhar começa (layout já assentado).
    .to(c.olhar, { x: () => direcaoCta(raiz).x * OLHAR_X, y: () => direcaoCta(raiz).y * OLHAR_Y, duration: 0.2, ease: SAIDA }, 1.1)
}

// Olhar no rodapé (hover/foco): x e y em unidades de olhar (-1 a 1).
// x = 'cta' (ou olharParaCta) mira o botão de e-mail medido na hora.
// Com movimento reduzido o olhar não muda.
export function olharPara(raiz, x, y, duracao = 0.16) {
  const tl = gsap.timeline()
  if (reduz()) return tl
  if (x === 'cta') ({ x, y } = direcaoCta(raiz))
  return tl.to(pega(raiz, '.pa-olhar'), {
    x: x * OLHAR_X,
    y: y * OLHAR_Y,
    duration: duracao,
    ease: SAIDA,
    overwrite: 'auto',
  })
}

export const olharParaCta = (raiz, duracao = 0.2) => olharPara(raiz, 'cta', 0, duracao)

// Guia do canto: olhos para (x, y) somando ao olhar da seção (.pa-olhar), escrevendo
// só no .pa-mira (como useOlharDoPonteiro). x = y = null volta a mira a zero.
// Os valores são medidos quando o tween começa. Reduced motion: inerte.
export function mirarOlhos(raiz, x, y, duracao = 0.16) {
  const tl = gsap.timeline()
  if (reduz()) return tl
  const olhar = pega(raiz, '.pa-olhar')
  const solta = x == null
  return tl.to(pega(raiz, '.pa-mira'), {
    x: () => (solta ? 0 : x * OLHAR_X - gsap.getProperty(olhar, 'x')),
    y: () => (solta ? 0 : y * OLHAR_Y - gsap.getProperty(olhar, 'y')),
    duration: duracao,
    ease: 'power2.out',
    overwrite: 'auto',
  })
}
