import { useEffect, useRef, useState } from 'react'
import { gsap, irPara, reduzMovimento, useGSAP } from '../lib/gsap'
import Logo from './Logo'
import { emitir } from '../lib/reacoes'
import { perfil } from '../data/perfil'

const LINKS = [
  ['#projetos', 'Projetos'],
  ['#sobre', 'Sobre mim'],
  ['#skills', 'Skills'],
  ['#trajetoria', 'Trajetória'],
  ['#cursos', 'Cursos'],
  ['#contato', 'Contato'],
]
const IDS = LINKS.map(([h]) => h.slice(1))

// Barra do topo: wordmark em pílula (com o Perdidinho mini na ponta), links com uma pílula
// que desliza até a seção ativa, barra de progresso de leitura e menu no celular.
export default function Nav({ logoRef, pronto }) {
  const root = useRef(null)
  const botao = useRef(null)
  const secao = useRef(null)
  const pilula = useRef(null)
  const progresso = useRef(null)
  const painel = useRef(null)
  const [aberto, setAberto] = useState(false)
  const [ativo, setAtivo] = useState(null) // id da seção em leitura (null no Hero)
  const ativoRef = useRef(null)
  ativoRef.current = ativo

  // Menu do celular: fecha com Esc (devolvendo o foco ao botão) ou tocando fora.
  useEffect(() => {
    if (!aberto) return
    painel.current?.querySelector('a')?.focus()
    const tecla = (e) => {
      if (e.key === 'Escape') {
        setAberto(false)
        botao.current?.focus()
      } else if (e.key === 'Tab') {
        const itens = painel.current?.querySelectorAll('a[href]')
        if (!itens?.length) return
        const ultimo = itens[itens.length - 1]
        if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault()
          botao.current?.focus()
        } else if (e.shiftKey && document.activeElement === botao.current) {
          e.preventDefault()
          ultimo.focus()
        }
      }
    }
    const fora = (e) => {
      if (!root.current?.contains(e.target)) setAberto(false)
    }
    document.addEventListener('keydown', tecla)
    document.addEventListener('pointerdown', fora)
    return () => {
      document.removeEventListener('keydown', tecla)
      document.removeEventListener('pointerdown', fora)
    }
  }, [aberto])

  // Entrada dos links depois da abertura (só opacidade: a pílula mede as posições).
  useGSAP(
    () => {
      if (!pronto || reduzMovimento) return
      gsap.fromTo('.nav-reveal', { autoAlpha: 0 }, { autoAlpha: 1, stagger: 0.04, duration: 0.5, ease: 'power3.out' })
    },
    { scope: root, dependencies: [pronto] },
  )

  // Seção em leitura: a que cruza a faixa do meio da tela.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setAtivo(e.target.id === 'inicio' ? null : e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ;['inicio', ...IDS].forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  // Pílula ativa: posição por transform, largura num elemento absoluto (não mexe no layout).
  useEffect(() => {
    const pil = pilula.current
    const sec = secao.current
    const mover = () => {
      const a = ativoRef.current && sec.querySelector(`a[href="#${ativoRef.current}"]`)
      if (!a || !a.offsetParent) {
        pil.classList.remove('is-on')
        return
      }
      const n = sec.getBoundingClientRect()
      const r = a.getBoundingClientRect()
      const primeira = !pil.classList.contains('is-on')
      if (primeira || reduzMovimento) pil.classList.add('no-anim')
      pil.style.width = `${r.width}px`
      pil.style.transform = `translate3d(${(r.left - n.left).toFixed(1)}px, ${(r.top - n.top).toFixed(1)}px, 0)`
      if (primeira) void pil.offsetWidth
      pil.classList.remove('no-anim')
      pil.classList.add('is-on')
    }
    mover()
    window.addEventListener('resize', mover)
    document.fonts?.ready.then(mover)
    return () => window.removeEventListener('resize', mover)
  }, [ativo])

  // Borda ao rolar e progresso de leitura.
  useEffect(() => {
    let quadro = 0
    const atualizar = () => {
      quadro = 0
      root.current.classList.toggle('is-scrolled', window.scrollY > 8)
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      progresso.current.style.transform = `scaleX(${p.toFixed(4)})`
    }
    const aoRolar = () => {
      if (!quadro) quadro = requestAnimationFrame(atualizar)
    }
    window.addEventListener('scroll', aoRolar, { passive: true })
    window.addEventListener('resize', aoRolar)
    atualizar()
    return () => {
      cancelAnimationFrame(quadro)
      window.removeEventListener('scroll', aoRolar)
      window.removeEventListener('resize', aoRolar)
    }
  }, [])

  const clicar = (e, alvo) => {
    e.preventDefault()
    setAberto(false)
    irPara(alvo)
  }

  return (
    <header className="nav" ref={root}>
      <div className="wrap nav-in">
        <a
          href="#inicio"
          className="wordmark"
          aria-label={`${perfil.nome}, voltar ao início`}
          onClick={(e) => clicar(e, '#inicio')}
        >
          <span aria-hidden="true">{perfil.nome.toLowerCase()}</span>
          <span className="wordmark-pa">
            <Logo svgRef={logoRef} className={`nav-logo ${pronto ? '' : 'is-waiting'}`} />
          </span>
        </a>
        <nav className="nav-sec" aria-label="Seções" ref={secao}>
          <span className="nav-pill" ref={pilula} aria-hidden="true" />
          <ul className="nav-links">
            {LINKS.map(([href, texto]) => (
              <li key={href} className="nav-reveal">
                <a
                  href={href}
                  aria-current={ativo === href.slice(1) ? 'true' : undefined}
                  onClick={(e) => clicar(e, href)}
                >
                  {texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          ref={botao}
          type="button"
          className="nav-menu nav-reveal"
          aria-expanded={aberto}
          aria-controls="menu-celular"
          onClick={() => setAberto((a) => !a)}
        >
          {aberto ? 'Fechar' : 'Menu'}
        </button>
      </div>
      <span className="nav-progress" ref={progresso} aria-hidden="true" />

      <div id="menu-celular" ref={painel} inert={!aberto} className={`nav-painel ${aberto ? 'is-open' : ''}`}>
        <ul>
          {LINKS.map(([href, texto]) => (
            <li key={href}>
              <a href={href} onClick={(e) => clicar(e, href)}>
                {texto}
              </a>
            </li>
          ))}
        </ul>
        <ul className="nav-painel-extra" aria-label="Redes e currículo">
          <li>
            <a href={perfil.github} target="_blank" rel="noopener">
              GitHub
            </a>
          </li>
          <li>
            <a href={perfil.linkedin} target="_blank" rel="noopener">
              LinkedIn
            </a>
          </li>
          {perfil.curriculo && (
            <li>
              <a
                href={perfil.curriculo}
                target="_blank"
                rel="noopener"
                onClick={() => emitir('alegrar', { destino: 'logo' })}
              >
                Ver currículo (PDF)
              </a>
            </li>
          )}
        </ul>
      </div>
    </header>
  )
}
