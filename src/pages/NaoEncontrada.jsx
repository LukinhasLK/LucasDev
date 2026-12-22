import { Link } from '../lib/roteador'

export default function NaoEncontrada() {
  return (
    <section className="pagina">
      <h1 className="grande" tabIndex={-1}>
        Essa página não existe
      </h1>
      <div className="perdida">
        <p>O endereço pode ter mudado ou ter sido digitado errado. O resto do site continua no lugar.</p>
        <Link className="bt preto" href="/">
          Voltar ao início
        </Link>
      </div>
    </section>
  )
}
