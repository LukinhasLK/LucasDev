// Barra do topo: áreas à esquerda, logo no meio, menus à direita
// e o menu de tela cheia (que no celular substitui as pílulas).
import { useEffect, useRef, useState } from 'react'
import { menu } from '../data/perfil'
import { Link, useCaminho } from '../lib/roteador'
import { LogoNome, LogoSimbolo } from './Logo'
import { Icone, LinkDoMenu, Redes } from './Partes'

const atual = (caminho, href) => (caminho === href ? 'page' : undefined)

function Submenu({ id, rotulo, grupos, aberto, aoAlternar, aoFechar, caminho, className = '' }) {
  const botao = useRef(null)

  function aoTeclar(e) {
    if (e.key !== 'Escape' || !aberto) return
    aoFechar()
    botao.current.focus()
  }

  // Fecha quando o foco sai do menu (Tab para fora).
  function aoSairFoco(e) {
    if (!e.currentTarget.contains(e.relatedTarget)) aoFechar()
  }

  return (
    <div className={`sub ${aberto ? 'on' : ''}`} onKeyDown={aoTeclar} onBlur={aoSairFoco}>
      <button ref={botao} type="button" className="pil" aria-expanded={aberto} aria-controls={id} onClick={aoAlternar}>
        {rotulo}
        <Icone nome="baixo" className="sv ch" />
      </button>
      <div className={`painel ${className}`} id={id}>
        {grupos.map((grupo) => (
          <div key={grupo.titulo}>
            <p>{grupo.titulo}</p>
            {grupo.links.map((item) => (
              <LinkDoMenu key={item.href} item={item} aria-current={atual(caminho, item.href)} onClick={aoFechar} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Topo() {
  const caminho = useCaminho()
  const [submenu, setSubmenu] = useState(null) // null, 'projetos' ou 'contato'
  const [menuAberto, setMenuAberto] = useState(false)
  const [rolou, setRolou] = useState(false)
  const botaoMenu = useRef(null)

  // Trocou de página (inclusive pelo "voltar" do navegador): fecha tudo.
  const [caminhoVisto, setCaminhoVisto] = useState(caminho)
  if (caminhoVisto !== caminho) {
    setCaminhoVisto(caminho)
    setSubmenu(null)
    setMenuAberto(false)
  }

  // Depois de rolar um pouco, o nome se recolhe e vira o símbolo.
  useEffect(() => {
    const medir = () => setRolou(window.scrollY > 40)
    medir()
    window.addEventListener('scroll', medir, { passive: true })
    return () => window.removeEventListener('scroll', medir)
  }, [])

  // Clique fora fecha o submenu aberto.
  useEffect(() => {
    if (!submenu) return
    const fora = (e) => {
      if (!e.target.closest('.sub')) setSubmenu(null)
    }
    document.addEventListener('pointerdown', fora)
    return () => document.removeEventListener('pointerdown', fora)
  }, [submenu])

  // Menu de tela cheia: o resto da página fica inerte e o Esc fecha.
  useEffect(() => {
    document.documentElement.classList.toggle('menu-on', menuAberto)
    for (const el of document.querySelectorAll('#conteudo, .pe')) el.inert = menuAberto
    if (!menuAberto) return
    const tecla = (e) => {
      if (e.key !== 'Escape') return
      setMenuAberto(false)
      botaoMenu.current.focus()
    }
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  }, [menuAberto])

  const alternar = (qual) => setSubmenu((s) => (s === qual ? null : qual))
  const fecharSubmenu = () => setSubmenu(null)

  return (
    <>
      <header className={`topo ${rolou ? 'rolou' : ''}`}>
        <div className="barra">
          <nav className="esq" aria-label="Principal">
            {menu.pilulas.map((item) => (
              <Link key={item.href} className="pil" href={item.href} aria-current={atual(caminho, item.href)}>
                {item.texto}
              </Link>
            ))}
          </nav>

          <Link className="marca" href="/" aria-label="Lucas Rodrigues, início" onClick={() => setMenuAberto(false)}>
            <LogoNome className="nome" vivo />
            <LogoSimbolo className="simb" />
          </Link>

          <div className="dir">
            <Submenu
              id="menu-projetos"
              rotulo="Projetos"
              grupos={menu.projetos}
              aberto={submenu === 'projetos'}
              aoAlternar={() => alternar('projetos')}
              aoFechar={fecharSubmenu}
              caminho={caminho}
            />
            <Submenu
              id="menu-contato"
              rotulo="Contato"
              className="p2"
              grupos={menu.contato}
              aberto={submenu === 'contato'}
              aoAlternar={() => alternar('contato')}
              aoFechar={fecharSubmenu}
              caminho={caminho}
            />
            <button
              ref={botaoMenu}
              type="button"
              className="quad"
              aria-expanded={menuAberto}
              aria-controls="menu-completo"
              onClick={() => setMenuAberto((m) => !m)}
            >
              <span className="janela" aria-hidden="true">
                <span className="tira">
                  <Icone nome="menu" />
                  <Icone nome="fechar" />
                </span>
              </span>
              <span className="sr">{menuAberto ? 'Fechar menu' : 'Abrir menu'}</span>
            </button>
          </div>
        </div>
      </header>

      <nav className="tela-menu" id="menu-completo" aria-label="Menu completo">
        <ul>
          {menu.completo.map((item) => {
            // "Projetos" fica marcado também dentro da página de um projeto.
            const aqui = item.href === '/projetos' ? caminho.startsWith('/projetos') : caminho === item.href
            return (
              <li key={item.href}>
                <Link href={item.href} aria-current={aqui ? 'page' : undefined} onClick={() => setMenuAberto(false)}>
                  {item.texto}
                </Link>
              </li>
            )
          })}
        </ul>
        <Redes />
      </nav>
    </>
  )
}
