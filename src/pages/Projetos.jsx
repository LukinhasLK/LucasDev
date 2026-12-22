import { Arte, Fecho } from '../components/Partes'
import { FUNDO, Tela } from '../components/Telas'
import { paginaProjetos, projetos } from '../data/perfil'
import { Link } from '../lib/roteador'

export default function Projetos() {
  const { bloco } = paginaProjetos

  return (
    <section className="pagina">
      <h1 className="grande" tabIndex={-1}>
        {paginaProjetos.titulo}
      </h1>

      <div className="jornal entra">
        {projetos.map((projeto, i) => (
          <article className={i === 0 ? 'principal' : undefined} key={projeto.slug}>
            {/* O leitor de tela anuncia só o nome do projeto, não o cartão inteiro. */}
            <Link href={`/projetos/${projeto.slug}`} aria-labelledby={`nome-${projeto.slug}`}>
              <span className="meta">
                {(projeto.etiquetasCapa ?? projeto.etiquetas).map((etiqueta) => (
                  <span key={etiqueta}>{etiqueta}</span>
                ))}
              </span>
              <div className={`foto ${FUNDO[projeto.tela]}`}>
                <Tela tipo={projeto.tela} />
              </div>
              <h2 id={`nome-${projeto.slug}`}>{projeto.nome}</h2>
              <p>{projeto.capa}</p>
            </Link>
          </article>
        ))}
      </div>

      <section className="bloco escuro">
        <div>
          <h2>{bloco.titulo}</h2>
          <p>{bloco.texto}</p>
        </div>
        <Arte src={bloco.imagem} className="larga" largura="1920" altura="1080" />
      </section>

      <Fecho {...paginaProjetos.fecho} />
    </section>
  )
}
