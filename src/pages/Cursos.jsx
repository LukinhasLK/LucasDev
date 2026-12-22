import { useEffect, useState } from 'react'
import { Abertura, Arte, Fecho, Icone, LinkFora } from '../components/Partes'
import { cursos } from '../data/perfil'

export default function Cursos() {
  // Qual gaveta está aberta. null = a pessoa ainda não mexeu; -1 = todas fechadas.
  const [aberta, setAberta] = useState(null)

  // Um instante depois de entrar, a primeira gaveta abre sozinha para mostrar como funciona.
  useEffect(() => {
    const espera = setTimeout(() => setAberta((a) => a ?? 0), 600)
    return () => clearTimeout(espera)
  }, [])

  return (
    <section className="pagina">
      <Abertura titulo={cursos.titulo} texto={cursos.texto} />

      <div className="arquivo entra">
        <Arte src={cursos.imagem} largura="1200" altura="1500" />

        <ul className="gavetas">
          {cursos.lista.map((curso, i) => {
            const estaAberta = i === aberta
            return (
              <li className={`gaveta ${estaAberta ? 'aberta' : ''}`} key={curso.nome}>
                <h2>
                  <button
                    type="button"
                    aria-expanded={estaAberta}
                    aria-controls={`gaveta-${i}`}
                    onClick={() => setAberta(estaAberta ? -1 : i)}
                  >
                    <i aria-hidden="true" />
                    <b>{curso.nome}</b>
                    <small>{curso.horas}</small>
                    <Icone nome="baixo" className="sv ch" />
                  </button>
                </h2>
                <div className="dentro" id={`gaveta-${i}`}>
                  <div>
                    <div className="ficha">
                      <p>{curso.texto}</p>
                      <p className="q">
                        {curso.horas}. {curso.onde}
                      </p>
                      <LinkFora href={curso.certificado}>
                        Ver certificado
                        <Icone nome="fora" />
                      </LinkFora>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      <Fecho {...cursos.fecho} />
    </section>
  )
}
