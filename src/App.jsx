import { Component, useEffect, useRef, useState } from 'react'
import { ScrollSmoother, ScrollTrigger, layout, navegacao, reduzMovimento, useGSAP } from './lib/gsap'
import Intro from './components/Intro'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Especialidades from './components/Especialidades'
import Projetos from './components/Projetos'
import Tour from './components/Tour'
import ParkFlashComputador from './components/ParkFlashComputador'
import Stack from './components/Stack'
import Trajetoria from './components/Trajetoria'
import Certificados from './components/Certificados'
import Contato from './components/Contato'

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
      onFocusIn: (self, e) => e.target !== navegacao.alvo,
    })
    smoother.scrollTop(0)
    smoother.paused(true)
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
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <main id="conteudo" tabIndex={-1}>
            <Hero pronto={pronto} />
            <Tour />
            <ParkFlashComputador />
            <Especialidades />
            <Projetos />
            <Stack />
            <Trajetoria />
            <Certificados />
            <Contato />
          </main>
        </div>
      </div>
    </>
  )
}
