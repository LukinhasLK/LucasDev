import { Abertura, Arte, Icone, LinkFora, semQuebra, Sobe } from '../components/Partes'
import { contato, perfil } from '../data/perfil'
import { enviarEmail } from '../lib/email'

export default function Contato() {
  return (
    <section className="pagina">
      <Abertura titulo={contato.titulo} texto={contato.texto}>
        <div className="acoes">
          <button className="bt preto" type="button" onClick={enviarEmail}>
            <Icone nome="email" />
            Enviar e-mail
          </button>
          <LinkFora className="bt areia" href={perfil.linkedin}>
            <Icone nome="linkedin" />
            LinkedIn
          </LinkFora>
          <LinkFora className="bt areia" href={perfil.github}>
            <Icone nome="github" />
            GitHub
          </LinkFora>
          <LinkFora className="bt areia" href={perfil.curriculo}>
            <Icone nome="papel" />
            Currículo
          </LinkFora>
        </div>
      </Abertura>

      <Arte src={contato.imagem} className="larga entra" largura="1920" altura="1080" />

      <Sobe como="section" className="perguntas">
        <h2>Perguntas rápidas</h2>
        <div>
          {contato.perguntas.map(([pergunta, resposta]) => (
            <details key={pergunta}>
              <summary>
                {pergunta}
                <Icone nome="baixo" className="sv ch" />
              </summary>
              <p>{semQuebra(resposta)}</p>
            </details>
          ))}
        </div>
      </Sobe>
    </section>
  )
}
