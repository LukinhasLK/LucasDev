import Destaque from '../components/Destaque'
import { Icone, LinkFora, semQuebra } from '../components/Partes'
import { inicio, projetos } from '../data/perfil'
import { Link } from '../lib/roteador'

export default function Inicio() {
  return (
    <div className="pagina">
      <section className="frase">
        <h1 tabIndex={-1}>{inicio.titulo}</h1> <p>{semQuebra(inicio.texto)}</p>
      </section>

      <Destaque />

      <section className="tres" aria-labelledby="titulo-projetos">
        {/* Título só para leitores de tela: separa os cartões do destaque acima. */}
        <h2 id="titulo-projetos" className="sr">
          Projetos
        </h2>
        {projetos.map((projeto) => {
          const href = `/projetos/${projeto.slug}`
          return (
            <article className="cartao" key={projeto.slug}>
              <p className="meta">
                {projeto.etiquetas.map((etiqueta) => (
                  <span key={etiqueta}>{etiqueta}</span>
                ))}
              </p>
              <h3>
                <Link href={href}>{projeto.nome}</Link>
              </h3>
              <p>{projeto.cartao}</p>
              <ul>
                <li>
                  <span>Minha parte</span>
                  <em>{projeto.minhaParte}</em>
                </li>
                <li>
                  <span>{projeto.fora.rotulo}</span>
                  <LinkFora href={projeto.fora.href}>
                    {projeto.fora.texto}
                    <Icone nome="fora" />
                  </LinkFora>
                </li>
              </ul>
              <Link className="bt areia" href={href}>
                {projeto.ver}
                <Icone nome="seta" />
              </Link>
            </article>
          )
        })}
      </section>

      <section className="mais" aria-labelledby="titulo-mais">
        <h2 id="titulo-mais" className="regua">
          Conheça mais
        </h2>
        <ul className="quadros">
          {inicio.mais.map((quadro) => (
            <li key={quadro.href}>
              <Link href={quadro.href}>
                <span className="meta">{quadro.etiqueta}</span>
                <span className="moldura" aria-hidden="true">
                  <img src={quadro.imagem} alt="" width="600" height="750" loading="lazy" decoding="async" />
                </span>
                <span className="t">{quadro.titulo}</span>
                <span className="s">{quadro.texto}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
