import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react'
import { ScrollSmoother, ScrollTrigger, irPara, layout, navegacao, reduzMovimento, useGSAP } from './lib/gsap'
import Intro from './components/Intro'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Projetos from './components/Projetos'
import SobreMim from './components/SobreMim'
import Skills from './components/Skills'
import Trajetoria from './components/Trajetoria'
import Certificados from './components/Certificados'
import Contato from './components/Contato'
import Rodape from './components/Rodape'
// O guia (Perdidinho que comenta ao rolar) é um chunk à parte: só é pedido
// na 1ª rolagem real da pessoa, nunca no load nem no clique de um botão.
const Guia = lazy(() => import('./components/Guia'))

const TECLAS_ROLAGEM = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Spacebar'])

// Devolve true depois da 1ª rolagem do usuário (roda, toque, tecla ou barra de
// rolagem). A rolagem programática do irPara (navegacao.ate) não conta.
function usePrimeiraRolagem(liberado) {
  const [rolou, setRolou] = useState(false)
  useEffect(() => {
    if (!liberado || rolou) return
    const ouvir = (tipo, fn) => window.addEventListener(tipo, fn, { passive: true, capture: true })
    const fns = {
      wheel: (e) => !e.ctrlKey && e.deltaY !== 0 && feito(),
      touchmove: () => feito(),
      keydown: (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || !TECLAS_ROLAGEM.has(e.key)) return
        const t = e.target
        if (t?.closest?.('input, textarea, select, button, a, [contenteditable="true"]') && e.key === ' ') return
        if (t?.closest?.('input, textarea, select, [contenteditable="true"]')) return
        feito()
      },
      scroll: () => performance.now() > navegacao.ate && window.scrollY > 8 && feito(),
    }
    function feito() {
      parar()
      setRolou(true)
    }
    function parar() {
      for (const [tipo, fn] of Object.entries(fns)) window.removeEventListener(tipo, fn, { capture: true })
    }
    for (const [tipo, fn] of Object.entries(fns)) ouvir(tipo, fn)
    return parar
  }, [liberado, rolou])
  return rolou
}

// Criado antes de qualquer ScrollTrigger (efeitos de irmãos rodam em ordem).
function RolagemSuave() {
  useGSAP(() => {
    // Sempre começa no topo: o GSAP não restaura a rolagem anterior.
    ScrollTrigger.clearScrollMemory('manual')
    window.scrollTo(0, 0)
    if (reduzMovimento) return
    const smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      // Pouca inércia: a página acompanha a rolagem quase na hora.
      smooth: 0.55,
      // No celular a rolagem é a nativa, que é a mais leve.
      smoothTouch: false,
      // Foco vindo do menu não rola de novo: o irPara já rolou até o lugar certo.
      // Foco por Tab continua com a rolagem automática do smoother.
      // Fora do conteúdo rolável (ex.: o link "Pular para o conteúdo") também
      // não rola: o smoother tentaria uma posição negativa e pararia de seguir.
      onFocusIn: (self, e) =>
        e.target !== navegacao.alvo && !!self.content()?.contains(e.target),
    })
    smoother.scrollTop(0)
    smoother.paused(true)
    // O wrapper é overflow hidden: âncoras/foco nativos o rolam e desalinham o conteúdo.
    const wrapper = smoother.wrapper()
    const zerar = () => {
      if (wrapper.scrollTop !== 0) wrapper.scrollTop = 0
      if (wrapper.scrollLeft !== 0) wrapper.scrollLeft = 0
    }
    wrapper.addEventListener('scroll', zerar, { passive: true })
    return () => wrapper.removeEventListener('scroll', zerar)
  })
  return null
}

// A cortina de abertura só aparece na primeira visita da sessão.
const CHAVE_INTRO = 'lr-intro-vista'
function deveMostrarIntro() {
  if (reduzMovimento) return false
  try {
    return !sessionStorage.getItem(CHAVE_INTRO)
  } catch {
    return true
  }
}

// Se a abertura der erro, ela some e o site é revelado.
class FronteiraIntro extends Component {
  state = { erro: false }
  static getDerivedStateFromError() {
    return { erro: true }
  }
  componentDidCatch() {
    this.props.onErro()
  }
  render() {
    return this.state.erro ? null : this.props.children
  }
}

export default function App() {
  const [mostrarIntro] = useState(deveMostrarIntro)
  const [introAtiva, setIntroAtiva] = useState(mostrarIntro)
  const [pronto, setPronto] = useState(!mostrarIntro)
  const navLogo = useRef(null)
  const prontoRef = useRef(pronto)
  prontoRef.current = pronto && !introAtiva
  const rolou = usePrimeiraRolagem(pronto && !introAtiva)

  const revelar = () => {
    setPronto(true)
    try {
      sessionStorage.setItem(CHAVE_INTRO, '1')
    } catch {
      /* navegação privada: tudo bem mostrar de novo */
    }
  }

  // Rede de segurança: se a abertura não liberar o site em 4 s, revela mesmo assim.
  useEffect(() => {
    if (!introAtiva || pronto) return
    const t = setTimeout(revelar, 4000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [introAtiva, pronto])

  useEffect(() => {
    if (!pronto) return
    ScrollSmoother.get()?.paused(false)
    ScrollTrigger.refresh()
    layout.sujo = false
  }, [pronto])

  // Hash na carga (ex.: /#park-flash): vai ao lugar só quando o site está
  // pronto (fora da intro) e as alturas estabilizaram.
  useEffect(() => {
    if (!pronto || introAtiva) return
    const hash = location.hash
    if (hash.length < 2) return
    let cancelado = false
    let t
    const ir = () => {
      if (cancelado) return
      ScrollTrigger.refresh()
      layout.sujo = false
      irPara(hash)
    }
    const estavel = () => {
      requestAnimationFrame(() => requestAnimationFrame(() => { t = setTimeout(ir, 250) }))
    }
    if (document.fonts?.ready) document.fonts.ready.then(estavel)
    else estavel()
    return () => {
      cancelado = true
      clearTimeout(t)
    }
  }, [pronto, introAtiva])

  // Mudança de hash (location.hash = ..., voltar/avançar) e links internos:
  // sempre pelo irPara, para o ScrollSmoother não dessincronizar.
  // O irPara usa replaceState, que não dispara hashchange (sem loop).
  useEffect(() => {
    const aoMudar = () => {
      if (!prontoRef.current || location.hash.length < 2) return
      irPara(location.hash)
    }
    const aoClicar = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target.closest?.('a[href^="#"]')
      const href = a?.getAttribute('href')
      if (!href || href.length < 2 || (a.target && a.target !== '_self')) return
      e.preventDefault()
      if (prontoRef.current) irPara(href)
    }
    window.addEventListener('hashchange', aoMudar)
    document.addEventListener('click', aoClicar)
    return () => {
      window.removeEventListener('hashchange', aoMudar)
      document.removeEventListener('click', aoClicar)
    }
  }, [])

  // As alturas ainda mudam depois do primeiro cálculo (fontes, imagens que
  // carregam depois). Recalcula as posições quando isso acontece, para o menu
  // sempre levar ao lugar certo.
  useEffect(() => {
    let espera
    const recalcular = () => {
      layout.sujo = true
      clearTimeout(espera)
      espera = setTimeout(() => {
        ScrollTrigger.refresh()
        layout.sujo = false
      }, 150)
    }
    document.fonts?.ready.then(recalcular)
    window.addEventListener('load', recalcular)
    const conteudo = document.getElementById('conteudo')
    const observador = conteudo && 'ResizeObserver' in window ? new ResizeObserver(recalcular) : null
    observador?.observe(conteudo)
    return () => {
      clearTimeout(espera)
      window.removeEventListener('load', recalcular)
      observador?.disconnect()
    }
  }, [])

  return (
    <>
      <RolagemSuave />
      {introAtiva && (
        <FronteiraIntro
          onErro={() => {
            revelar()
            setIntroAtiva(false)
          }}
        >
          <Intro onRevelar={revelar} onFim={() => setIntroAtiva(false)} />
        </FronteiraIntro>
      )}
      <a className="pular" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Nav logoRef={navLogo} pronto={pronto} />
      {rolou && (
        <Suspense fallback={null}>
          <Guia />
        </Suspense>
      )}
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <main id="conteudo" tabIndex={-1}>
            <Hero pronto={pronto} />
            <Projetos />
            <SobreMim />
            <Skills />
            <Trajetoria />
            <Certificados />
            <Contato />
          </main>
          <Rodape />
        </div>
      </div>
    </>
  )
}
