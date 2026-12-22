import { useEffect, useState } from 'react'
import { Abertura, Arte, Fecho, Icone, LinkFora, Sobe } from '../components/Partes'
import { cursos } from '../data/perfil'
import { useNaTela } from '../lib/naTela'

// Um selo: o recorte é o miolo de uma roseta de prêmio, colada sobre um retalho de papel.
function Selo({ selo, ordem }) {
  const [alvo, viu] = useNaTela()
  const { roseta } = cursos.selos
  return (
    <li ref={alvo} className={`selo ${viu ? 'ok' : ''}`} style={{ '--d': `${ordem * 140}ms`, '--cor': selo.cor }}>
      <div className="selo-cena">
        <img
          className="selo-roseta"
          src={roseta.imagem}
          alt=""
          width={roseta.largura}
          height={roseta.altura}
          loading="lazy"
          decoding="async"
        />
        <img
          className="selo-imagem"
          src={selo.imagem}
          alt={`Selo de conclusão do curso ${selo.nome}, da Claude Academy, em nome de Lucas Rodrigues.`}
          width={selo.largura}
          height={selo.altura}
          loading="lazy"
          decoding="async"
        />
      </div>
      <h3>{selo.nome}</h3>
      <p>{selo.texto}</p>
      <p className="q">{selo.quando}</p>
      <LinkFora href={selo.link}>
        Conferir o selo
        <span className="sr"> {selo.nome}</span>
        <Icone nome="fora" />
      </LinkFora>
    </li>
  )
}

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
                        <span className="sr"> de {curso.nome}</span>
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

      <section className="selos">
        <Sobe como="header">
          <h2>{cursos.selos.titulo}</h2>
          <p>{cursos.selos.texto}</p>
        </Sobe>
        <ul>
          {cursos.selos.lista.map((selo, i) => (
            <Selo key={selo.nome} selo={selo} ordem={i} />
          ))}
        </ul>
      </section>

      <Fecho {...cursos.fecho} />
    </section>
  )
}
