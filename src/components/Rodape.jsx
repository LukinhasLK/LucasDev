import { irPara } from '../lib/gsap'
import { perfil } from '../data/perfil'

// Rodapé de uma linha: nome, ano e link para o topo.
export default function Rodape() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <p>
          {perfil.nome} · {new Date().getFullYear()}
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
