import { Abertura, Arte, Colunas, Fecho, Sobe } from '../components/Partes'
import { sobre } from '../data/perfil'
import { Link } from '../lib/roteador'

export default function Sobre() {
  const { bloco, parte } = sobre

  return (
    <section className="pagina">
      <Abertura titulo={sobre.titulo} texto={sobre.texto}>
        <Link className="bt preto" href="/contato">
          {sobre.botao}
        </Link>
      </Abertura>

      <section className="bloco entra">
        <div>
          <h2>{bloco.titulo}</h2>
          <p>{bloco.texto}</p>
        </div>
        <Arte src={bloco.imagem} className="mesa" largura="1200" altura="1500" />
      </section>

      <Colunas itens={sobre.colunas} />

      <Sobe como="section" className="texto">
        <h2>{parte.titulo}</h2>
        <div>
          {parte.paragrafos.map((paragrafo) => (
            <p key={paragrafo}>{paragrafo}</p>
          ))}
        </div>
      </Sobe>

      <Fecho {...sobre.fecho} />
    </section>
  )
}
