import { Abertura, Colunas, Fecho, Icone, LinkFora } from '../components/Partes'
import { FUNDO, Tela } from '../components/Telas'

// Página de um projeto. Recebe o projeto pela rota (veja src/rotas.js).
export default function Projeto({ projeto }) {
  return (
    <section className="pagina">
      <Abertura titulo={projeto.nome} texto={projeto.pagina}>
        <LinkFora className="bt preto" href={projeto.fora.href}>
          {projeto.fora.botao}
          <Icone nome="fora" />
        </LinkFora>
      </Abertura>

      <div className={`palco entra ${FUNDO[projeto.tela]}`}>
        <Tela tipo={projeto.tela} grande />
      </div>
      {projeto.legenda && <p className="legenda">{projeto.legenda}</p>}

      <Colunas itens={projeto.colunas} />

      <Fecho {...projeto.fecho} />
    </section>
  )
}
