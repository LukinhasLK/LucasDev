import { irPara } from '../lib/gsap'
import { perfil } from '../data/perfil'

export default function Rodape() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <p className="mono">
          {perfil.nome} · {perfil.cargo}
        </p>
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault()
            irPara('#inicio')
          }}
        >
          Voltar ao topo
        </a>
      </div>
    </footer>
  )
}
