import { gsap, reduzMovimento, ScrollTrigger } from './gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import {
  direcao,
  fazerGesto,
  humor,
  humorBase,
  humorDosOlhos,
  inclinar,
  olhar,
  piscar,
  pousar,
} from '../components/perdidinhoGestos'
import '../guia-movimento.css'

gsap.registerPlugin(MotionPathPlugin)

// ─────────────────────────────────────────────────────────────
// Movimento do Perdidinho guia (só no chunk lazy).
//  - entrar(): 1ª aparição, cai no canto e amassa ao pousar (~0,46 s, uma vez).
//  - falar(fala): em telas >= 900 px, com movimento, VOA até o título da seção
//    que comenta (flyTo do pacote: inclina na direção do voo, arco leve, amassa
//    ao pousar) e só então o balão abre. Propósito: orientar (liga a fala ao
//    conteúdo). Pousado, acompanha o título na rolagem; se o título sai da tela,
//    o balão fecha (aoSair) e ele volta ao canto. No celular/reduced: fala do canto.
//  - voltar(): balão fechou/silenciou: voa de volta ao canto.
//  - silencio(v): silenciado = dorme (humor 'sleepy' de repouso); ao reativar,
//    acorda com uma piscada e um pulinho.
//  - olharLink/soltarOlhar: olhos no link [data-perdidinho-olha] explorado.
// A posição é um transform no <aside> (G = deslocamento a partir do canto do CSS).
// Sem timers que escondam algo; matar() desfaz tudo (unmount, StrictMode).
// ─────────────────────────────────────────────────────────────

const LARGURA_VOO = 900
const LADO_GUIA = 64 // tamanho do botão do guia no desktop (guia.css)
const MARGEM = 16
const BALAO_MAX = 360
const MARGEM_DOCK = 20 // right/bottom do .guia no guia.css
const FOLGA = 24 // distância mínima até o celular do palco
const PASSO_GRADE = 24 // px entre as posições livres testadas na tela
const FOLGA_TEXTO = 10 // respiro mínimo entre o guia pousado e qualquer conteúdo
const OBSTACULOS = 'img, picture, video, canvas, svg, figure, button, input, textarea, select, article, li, pre, table, [class*="card"], [class*="chip"], [data-palco], .celular, .device'
// Posições do balão em volta do Perdidinho pousado (data-pouso) e a preferência.
const VARIANTES = [['cima', 0], ['cima esq', 6], ['lado', 10], ['lado esq', 14], ['baixo', 20], ['baixo esq', 26]]
// Retângulo do balão para o Perdidinho em (x, y), igual ao guia.css.
function retanguloBalao(pouso, x, y, w, h) {
  const v = pouso.split(' ')
  const esq = v.includes('esq')
  if (v.includes('lado')) {
    const l = esq ? x - 14 - w : x + LADO_GUIA + 14
    const t = y + LADO_GUIA / 2 - h / 2
    return { l, t, r: l + w, b: t + h }
  }
  const l = esq ? x + LADO_GUIA - w : x
  const t = v.includes('baixo') ? y + LADO_GUIA + 12 : y - 12 - h
  return { l, t, r: l + w, b: t + h }
}
const estreito = () => matchMedia('(max-width: 760px)').matches
const larguraTela = () => document.documentElement.clientWidth
const clamp = (a, b, v) => Math.max(a, Math.min(b, v))
const suave = (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2)
const MOOD_OLHOS = (olhos) => humorDosOlhos(olhos)

const ALVOS = { palco: '#park-flash .celular, #park-flash .device, #park-flash [data-palco]', cta: '#contato .btn-azul, #contato [data-cta-email], #cta-mail' }

// Retângulo do texto (não da caixa inteira do título).
function retanguloTexto(el) {
  const rg = document.createRange()
  rg.selectNodeContents(el)
  const b = rg.getBoundingClientRect()
  return b.width ? b : el.getBoundingClientRect()
}
const fundoDoNav = () => {
  const n = document.querySelector('.nav, header')
  const b = n?.getBoundingClientRect().bottom || 0
  return clamp(0, 120, b)
}

// Título da seção (id) ou do alvo: h2/h3 dentro dela.
export function tituloDe(secao) {
  const el = secao && document.querySelector(secao)
  if (!el) return null
  if (el.matches('h1,h2,h3')) return el
  return el.querySelector('h2, h3') || el.closest('section')?.querySelector('h1,h2')
}

export function criarMovimento(svg, { raiz, botao, aoPouso, aoBalao, aoSair }) {
  const ctx = gsap.context(() => {})
  const G = { x: 0, y: 0, raf: 0, modo: 'dock', ancora: null, voando: false }
  let atual = null // título com data-guia-atual
  let link = null
  let dormindo = null
  let fimEntrada = 0
  let espera = null
  let seguindo = false

  // ── posição ──
  const setG = (x, y) => {
    G.x = x
    G.y = y
    raiz.style.transform = Math.abs(x) < 0.05 && Math.abs(y) < 0.05 ? '' : `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
  }
  // Canto do CSS (sem o transform): lido a cada uso (resize, troca de lado).
  const base = () => {
    const r = raiz.getBoundingClientRect()
    return { x: r.left - G.x, y: r.top - G.y }
  }
  const podePousar = () => !reduzMovimento && larguraTela() >= LARGURA_VOO

  // ── onde pousar sem cobrir conteúdo ──
  // Escolhido UMA vez por fala (no início do voo): testa posições ao lado do
  // título (direita/esquerda do texto e as margens da tela) x 6 posições do balão
  // (acima/abaixo/ao lado, crescendo para cada lado) e fica com a mais próxima do
  // título em que o Perdidinho e o balão não encostam em nenhum texto, mídia ou
  // cartão visível. Guarda o deslocamento relativo ao título: na rolagem tudo
  // anda junto, então a escolha continua livre. Sem lugar livre: fala do canto.
  let escolha = null // { ancora, dx, dy, pouso, w, h }
  function medirBalao(texto) {
    const m = document.createElement('div')
    m.className = 'guia-balao'
    m.setAttribute('aria-hidden', 'true')
    m.style.cssText = 'visibility:hidden;animation:none;left:0;top:0;right:auto;bottom:auto'
    const fala = document.createElement('p')
    fala.className = 'guia-fala'
    fala.textContent = texto || ''
    const x = document.createElement('span')
    x.className = 'guia-fechar'
    const s = document.createElement('span')
    s.className = 'guia-silenciar'
    s.textContent = 'Silenciar o Perdidinho'
    m.append(fala, x, s)
    raiz.append(m)
    const r = { w: m.offsetWidth || BALAO_MAX, h: m.offsetHeight || 130 }
    m.remove()
    return r
  }
  function obstaculos() {
    const vh = innerHeight
    const vw = larguraTela()
    const raizConteudo = document.querySelector('main') || document.body
    const lista = []
    const pega = (b) => {
      if (b.width > 0 && b.height > 0 && b.bottom > 0 && b.top < vh && b.right > 0 && b.left < vw) lista.push(b)
    }
    // Todo texto visível (retângulo do texto, não da caixa).
    const tw = document.createTreeWalker(raizConteudo, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeValue.trim() && !n.parentElement?.closest('.guia, .sr-only') ? 1 : 3),
    })
    const rg = document.createRange()
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      rg.selectNodeContents(n)
      pega(rg.getBoundingClientRect())
    }
    // Parágrafos: o retângulo de todas as linhas juntas (cobre o vão entre elas).
    raizConteudo.querySelectorAll('p, blockquote, dt, dd, h1, h2, h3, h4').forEach((el) => {
      if (el.closest('.guia, .sr-only')) return
      rg.selectNodeContents(el)
      pega(rg.getBoundingClientRect())
    })
    // Mídia, cartões e controles (a caixa inteira).
    raizConteudo.querySelectorAll(OBSTACULOS).forEach((el) => {
      if (!el.closest('.guia')) pega(el.getBoundingClientRect())
    })
    return lista
  }
  function escolherPouso(ancora, texto) {
    const r = retanguloTexto(ancora)
    const vw = larguraTela()
    const vh = innerHeight
    const { w, h } = medirBalao(texto)
    const obs = obstaculos()
    const topo = fundoDoNav() + 8
    const livre = (l, t, rr, bb) =>
      l >= MARGEM && rr <= vw - MARGEM && t >= topo && bb <= vh - MARGEM &&
      !obs.some((o) => o.left - FOLGA_TEXTO < rr && o.right + FOLGA_TEXTO > l && o.top - FOLGA_TEXTO < bb && o.bottom + FOLGA_TEXTO > t)
    // Distância do Perdidinho até o texto do título (0 se encostado).
    const perto = (x, y) => {
      const ddx = Math.max(r.left - (x + LADO_GUIA), 0, x - r.right)
      const ddy = Math.max(r.top - (y + LADO_GUIA), 0, y - r.bottom)
      return Math.hypot(ddx, ddy)
    }
    // 1º: na linha do título (à direita/esquerda do texto ou nas margens da tela).
    // 2º: qualquer espaço vazio da tela, o mais perto possível do título.
    const yTitulo = r.top + r.height / 2 - LADO_GUIA / 2
    const naLinha = [r.right + 20, r.left - 20 - LADO_GUIA, vw - MARGEM - LADO_GUIA - 8, MARGEM + 8].map((x) => [x, yTitulo, 0])
    const grade = []
    for (let y = topo; y + LADO_GUIA <= vh - MARGEM; y += PASSO_GRADE)
      for (let x = MARGEM; x + LADO_GUIA <= vw - MARGEM; x += PASSO_GRADE) grade.push([x, y, 40])
    let melhor = null
    for (const [x, y, extra] of [...naLinha, ...grade]) {
      const nota0 = perto(x, y) + extra
      if (melhor && nota0 >= melhor.nota) continue
      if (!livre(x, y, x + LADO_GUIA, y + LADO_GUIA)) continue
      for (const [pouso, pena] of VARIANTES) {
        const nota = nota0 + pena
        if (melhor && nota >= melhor.nota) continue
        const b = retanguloBalao(pouso, x, y, w, h)
        if (livre(b.l, b.t, b.r, b.b)) melhor = { nota, x, y, pouso }
      }
    }
    if (!melhor) return null
    return { ancora, dx: melhor.x - r.left, dy: melhor.y - r.top, pouso: melhor.pouso, w, h, texto }
  }
  // Canto (desktop): o balão do canto cobriria conteúdo? Fala automática que
  // cobriria fica fechada (ele só reage); a pedida por clique abre mesmo assim.
  function cantoCobre(texto) {
    if (estreito()) return false
    const { w, h } = medirBalao(texto)
    const m = base()
    const esq = raiz.dataset.lado === 'esquerda'
    const l = esq ? m.x + LADO_GUIA + 14 : m.x - 14 - w
    const t = m.y + LADO_GUIA - h
    return obstaculos().some((o) => o.left - FOLGA_TEXTO < l + w && o.right + FOLGA_TEXTO > l && o.top - FOLGA_TEXTO < t + h && o.bottom + FOLGA_TEXTO > t)
  }
  function alvoPouso() {
    const r = retanguloTexto(escolha.ancora)
    const b = base()
    return { x: r.left + escolha.dx - b.x, y: r.top + escolha.dy - b.y }
  }
  // Pousado: segue valendo enquanto o título e o balão inteiro cabem na tela.
  const ancoraOk = (ancora) => {
    if (!ancora?.isConnected || !escolha || escolha.ancora !== ancora) return false
    const r = retanguloTexto(ancora)
    if (!r.width) return false
    const x = r.left + escolha.dx
    const y = r.top + escolha.dy
    const b = retanguloBalao(escolha.pouso, x, y, escolha.w, escolha.h)
    const topo = fundoDoNav()
    return Math.min(y, b.t) >= topo && Math.max(y + LADO_GUIA, b.b) <= innerHeight
  }

  // flyTo do pacote: alvo recalculado a cada quadro (acompanha a rolagem).
  function voar(alvoFn, aoChegar) {
    cancelAnimationFrame(G.raf)
    const de = { x: G.x, y: G.y }
    const p0 = alvoFn()
    const dist = Math.hypot(p0.x - de.x, p0.y - de.y)
    if (reduzMovimento || dist < 2) {
      setG(p0.x, p0.y)
      G.voando = false
      botao.style.transform = ''
      aoChegar?.()
      return
    }
    const d = clamp(350, 700, 300 + dist / 2.2)
    const inclina = clamp(-10, 10, (p0.x - de.x) / 30)
    const arco = Math.min(48, dist * 0.12)
    G.voando = true
    raiz.style.willChange = 'transform'
    olhar(svg, Math.sign(p0.x - de.x) * 0.9, Math.sign(p0.y - de.y) * 0.5, d + 300)
    const t0 = performance.now()
    const passo = (agora) => {
      const p = Math.min(1, (agora - t0) / d)
      const e = suave(p)
      const t = alvoFn()
      setG(de.x + (t.x - de.x) * e, de.y + (t.y - de.y) * e - Math.sin(Math.PI * p) * arco)
      const rot = p < 0.35 ? inclina * Math.sin((p / 0.35) * (Math.PI / 2)) : p < 0.5 ? inclina : inclina * (1 - Math.sin(((p - 0.5) / 0.5) * (Math.PI / 2)))
      botao.style.transform = `rotate(${rot.toFixed(2)}deg)`
      if (p < 1) {
        G.raf = requestAnimationFrame(passo)
        return
      }
      G.raf = 0
      G.voando = false
      botao.style.transform = ''
      raiz.style.willChange = ''
      ctx.add(() => pousar(botao))
      aoChegar?.()
    }
    G.raf = requestAnimationFrame(passo)
  }

  // Pousado: anda junto com o título; se ele sai da tela, a fala fecha.
  const acompanhar = () => {
    if (G.modo !== 'perch' || G.voando || !G.ancora) return
    if (!ancoraOk(G.ancora)) {
      pararDeSeguir()
      aoSair?.()
      return
    }
    const p = alvoPouso()
    setG(p.x, p.y)
  }
  function seguir() {
    if (seguindo) return
    seguindo = true
    gsap.ticker.add(acompanhar)
  }
  function pararDeSeguir() {
    if (!seguindo) return
    seguindo = false
    gsap.ticker.remove(acompanhar)
  }

  function docar(instantaneo = false) {
    pararDeSeguir()
    const estava = G.modo
    G.modo = 'dock'
    G.ancora = null
    escolha = null
    aoPouso?.(null)
    if (instantaneo || estava === 'dock') {
      cancelAnimationFrame(G.raf)
      G.voando = false
      botao.style.transform = ''
      setG(0, 0)
      return
    }
    voar(() => ({ x: 0, y: 0 }))
  }

  const aoRedimensionar = () => {
    if (G.modo === 'perch' && G.ancora && !G.voando && podePousar()) {
      // O layout mudou: escolhe de novo; sem lugar livre, volta ao canto.
      escolha = escolherPouso(G.ancora, escolha?.texto)
      if (escolha && ancoraOk(G.ancora)) {
        aoPouso?.(escolha.pouso)
        const p = alvoPouso()
        setG(p.x, p.y)
        return
      }
      escolha = null
      docar(true)
    } else if (!G.voando) docar(true)
  }
  addEventListener('resize', aoRedimensionar)

  // ── destaque do título ──
  const desmarcar = () => {
    atual?.removeAttribute('data-guia-atual')
    atual = null
  }
  const marcar = (t) => {
    if (t === atual) return
    desmarcar()
    if (!t) return
    t.setAttribute('data-guia-atual', '')
    atual = t
  }

  // Humor, olhar e gesto da fala (depois do pouso ou na hora, no canto).
  function expressar(fala, pousado) {
    const h = MOOD_OLHOS(fala.olhos)
    humor(svg, h, h === 'normal' ? 0 : 2600)
    if (pousado) {
      piscar(svg)
      olhar(svg, -1, 0, 2400)
      if (!fala.gesto) inclinar(svg, { x: -1, y: 0 })
    } else {
      let o = fala.olhar
      if (typeof o === 'string') o = direcao(svg, document.querySelector(ALVOS[o])) || { x: 0, y: -0.6 }
      if (o) olhar(svg, o.x, o.y, 2400)
    }
    fazerGesto(svg, fala.gesto)
  }

  return {
    // 1ª aparição: cai no canto e amassa ao pousar. Reduced: nada (o CSS faz um fade curto).
    entrar() {
      if (reduzMovimento) return
      const entrada = svg.querySelector('.pa-entrada')
      // Continuidade: com o Perdidinho do Hero na tela, o guia "viaja" dele até o canto
      // por uma curva (MotionPath); sem ele na tela, vale a entrada normal abaixo.
      const hero = document.querySelector('.hero-mascote')?.getBoundingClientRect()
      const vw = larguraTela()
      if (hero && hero.width > 0 && hero.bottom > 0 && hero.top < innerHeight && hero.right > 0 && hero.left < vw) {
        const b = base()
        const r = raiz.getBoundingClientRect()
        const ini = {
          x: hero.left + hero.width / 2 - (b.x + r.width / 2),
          y: hero.top + hero.height / 2 - (b.y + r.height / 2),
        }
        if (Math.hypot(ini.x, ini.y) > 40) {
          const p = { x: ini.x, y: ini.y }
          const meio = { x: ini.x * 0.35, y: Math.min(ini.y, 0) - Math.min(120, Math.abs(ini.y) * 0.5 + 40) }
          const dur = 0.85
          G.voando = true
          raiz.style.willChange = 'transform'
          fimEntrada = performance.now() + dur * 1000 + 120
          // Mantém o guia inteiro na tela (com a escala do voo) e abaixo da barra do topo.
          const colocar = () => {
            const e = ((gsap.getProperty(botao, 'scale') || 1) * r.width) / 2
            const topo = (document.querySelector('.nav')?.getBoundingClientRect().bottom || 0) + 8
            const cx = clamp(16 + e, vw - 16 - e, b.x + r.width / 2 + p.x)
            const cy = clamp(topo + e, Math.max(topo + e, innerHeight - 16 - e), b.y + r.height / 2 + p.y)
            setG(cx - b.x - r.width / 2, cy - b.y - r.height / 2)
          }
          ctx.add(() => {
            gsap.set(botao, { scale: 2.2, transformOrigin: '50% 50%' })
            colocar()
            gsap
              .timeline({
                onComplete: () => {
                  G.voando = false
                  raiz.style.willChange = ''
                  setG(0, 0)
                },
              })
              .fromTo(botao, { scale: 2.2, opacity: 0 }, { scale: 1, opacity: 1, duration: dur, ease: 'power2.inOut', clearProps: 'transform,transformOrigin,opacity' }, 0)
              .to(
                p,
                {
                  duration: dur,
                  ease: 'power2.inOut',
                  motionPath: { path: [{ x: ini.x, y: ini.y }, meio, { x: 0, y: 0 }], curviness: 1.4 },
                  onUpdate: colocar,
                },
                0,
              )
          })
          return
        }
      }
      ctx.add(() => {
        const tl = gsap
          .timeline()
          .fromTo(entrada, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.18, ease: 'power2.in' })
          .to(entrada, { scaleX: 1.08, scaleY: 0.86, duration: 0.07, ease: 'power2.in', transformOrigin: '50% 100%' })
          .to(entrada, { scaleX: 1, scaleY: 1, duration: 0.21, ease: 'back.out(3)', clearProps: 'transform,opacity' })
        fimEntrada = performance.now() + tl.duration() * 1000
      })
    },

    // Fala nova (auto ou clique). fala = { secao, texto, origem, olhos, gesto, olhar }.
    falar(fala) {
      if (!fala) return
      espera?.kill()
      const ancora = tituloDe(fala.secao)
      marcar(ancora)
      const resto = Math.max(0, fimEntrada - performance.now()) / 1000
      espera = gsap.delayedCall(resto, () => {
        escolha = podePousar() && ancora ? escolherPouso(ancora, fala.texto) : null
        const doCanto = () => {
          if (G.modo !== 'dock') docar()
          aoBalao?.(fala.origem === 'clique' || !cantoCobre(fala.texto))
          ctx.add(() => expressar(fala, false))
        }
        if (escolha && ancoraOk(ancora)) {
          aoBalao?.(false)
          G.modo = 'perch'
          G.ancora = ancora
          pararDeSeguir()
          aoPouso?.(escolha.pouso)
          voar(alvoPouso, () => {
            // A rolagem levou o lugar embora durante o voo: fala do canto.
            if (!ancoraOk(ancora)) return doCanto()
            seguir()
            aoBalao?.(true)
            ctx.add(() => expressar(fala, true))
          })
          return
        }
        doCanto()
      })
    },

    // Sem fala (×, Esc, silenciar, seção sem fala nova): volta ao canto.
    voltar() {
      espera?.kill()
      desmarcar()
      aoBalao?.(false)
      if (G.modo !== 'dock') docar()
    },

    // Silenciado: dorme (base 'sleepy'). Ao reativar: piscada e pulinho.
    silencio(v) {
      const antes = dormindo
      dormindo = v
      humorBase(svg, v ? 'sleepy' : 'normal')
      if (v) {
        this.soltarOlhar()
        return
      }
      if (antes === true)
        ctx.add(() => {
          piscar(svg)
          fazerGesto(svg, 'pulinho')
        })
    },

    olharLink(el) {
      if (!el || el === link || dormindo || reduzMovimento) return
      link = el
      const o = direcao(svg, el)
      if (o) olhar(svg, o.x, o.y, 1e9)
    },
    soltarOlhar() {
      if (!link) return
      link = null
      olhar(svg, 0, 0)
    },

    matar() {
      espera?.kill()
      cancelAnimationFrame(G.raf)
      pararDeSeguir()
      removeEventListener('resize', aoRedimensionar)
      desmarcar()
      link = null
      ctx.revert()
      raiz.style.transform = ''
      raiz.style.willChange = ''
      botao.style.transform = ''
    },
  }
}

// Park Flash no desktop: se o dock à direita (com o balão) ficaria sobre (ou a
// 24 px de) um celular do palco, pede 'esquerda'. Medido pelo ScrollTrigger (em
// sincronia com o smoother e com o pin). Devolve a limpeza.
export function vigiarLado(raiz, aoMudar) {
  let id = 0
  const cruza = (c, esq, w, h) => {
    const larg = larguraTela()
    const l = esq ? MARGEM_DOCK : larg - MARGEM_DOCK - w
    const fundo = innerHeight - MARGEM_DOCK
    return c.right + FOLGA > l && c.left - FOLGA < l + w && c.bottom + FOLGA > fundo - h && c.top - FOLGA < fundo
  }
  const medir = () => {
    id = 0
    let lado = 'direita'
    if (!estreito()) {
      const balao = raiz.querySelector('.guia-balao')
      const w = raiz.offsetWidth + (balao ? balao.offsetWidth + 12 : 0)
      const h = Math.max(raiz.offsetHeight, balao?.offsetHeight || 0)
      const cels = [...document.querySelectorAll(ALVOS.palco)].map((e) => e.getBoundingClientRect())
      if (cels.some((c) => cruza(c, false, w, h)) && !cels.some((c) => cruza(c, true, w, h))) lado = 'esquerda'
    }
    aoMudar(lado)
  }
  const agendar = () => (id ||= requestAnimationFrame(medir))
  const art = document.querySelector('#park-flash')
  const st = art && ScrollTrigger.create({ trigger: art, start: 'top bottom', end: 'bottom top', onUpdate: agendar, onToggle: agendar })
  addEventListener('resize', agendar)
  agendar()
  return () => {
    cancelAnimationFrame(id)
    st?.kill()
    removeEventListener('resize', agendar)
  }
}
