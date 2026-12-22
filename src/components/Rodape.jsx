import { menu, perfil } from '../data/perfil'
import { alternarPausa, usePausado, useSistemaPermite } from '../lib/movimento'
import { Link } from '../lib/roteador'
import { LogoNome } from './Logo'
import { Icone, LinkDoMenu, Redes, semQuebra } from './Partes'

export default function Rodape() {
  const pausado = usePausado()
  const sistemaPermite = useSistemaPermite()

  return (
    <footer className="pe">
      <Link className="marca-pe" href="/" aria-label="Lucas Rodrigues, início">
        <LogoNome className="nome" />
      </Link>

      <div className="sanfona">
        {menu.rodape.map((grupo) => (
          <details key={grupo.titulo}>
            <summary>
              {grupo.titulo}
              <Icone nome="baixo" className="sv ch" />
            </summary>
            <ul>
              {grupo.links.map((item) => (
                <li key={item.href}>
                  <LinkDoMenu item={item} />
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>

      <div className="base2">
        <div>
          <h2>O que procuro</h2>
          <p>{semQuebra(perfil.procuro)}</p>
        </div>
        <div>
          <h2>Onde me encontrar</h2>
          <Redes />
        </div>
      </div>

      {/* O © e a pausa fecham o rodapé. No computador, o CSS os coloca na coluna da esquerda. */}
      <div className="base1">
        <p>© {new Date().getFullYear()} Lucas Rodrigues</p>
        {sistemaPermite && (
          <button type="button" className="pausa" onClick={alternarPausa}>
            {pausado ? 'Continuar animações' : 'Pausar animações'}
          </button>
        )}
      </div>
    </footer>
  )
}
