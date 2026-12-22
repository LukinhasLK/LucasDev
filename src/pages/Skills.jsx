import { useEffect, useRef, useState } from 'react'
import { Abertura, Fecho, Sobe } from '../components/Partes'
import { skills } from '../data/perfil'

// Uma porta: a folha gira e mostra o que tem atrás. Cada porta abre e fecha sozinha.
function Porta({ porta, i }) {
  const [aberta, setAberta] = useState(false)
  const mexeu = useRef(false)
  const folha = useRef(null)
  const fechar = useRef(null)
  const id = `porta-${i}`

  // A primeira porta abre sozinha um instante depois de entrar, se ninguém mexeu antes.
  useEffect(() => {
    if (i !== 0) return
    const espera = setTimeout(() => {
      if (!mexeu.current) setAberta(true)
    }, 600)
    return () => clearTimeout(espera)
  }, [i])

  // O foco acompanha a pessoa: vai para "Fechar" ao abrir e volta para a porta ao fechar.
  function alternar(abrir) {
    mexeu.current = true
    setAberta(abrir)
    requestAnimationFrame(() => (abrir ? fechar : folha).current?.focus())
  }

  return (
    <li className={`vao ${aberta ? 'aberta' : ''}`} style={{ '--i': i }}>
      <div className="atras" id={id}>
        <h2>{porta.nome}</h2>
        <p>{porta.texto}</p>
        <small>Ferramenta: {porta.ferramenta}</small>
        <button ref={fechar} type="button" className="fecha" onClick={() => alternar(false)}>
          Fechar<span className="sr"> porta: {porta.nome}</span>
        </button>
      </div>
      <button
        ref={folha}
        type="button"
        className="folha"
        style={{ '--cor': porta.cor, '--txc': porta.clara ? 'var(--fundo)' : undefined }}
        aria-expanded={aberta}
        aria-controls={id}
        onClick={() => alternar(true)}
      >
        <b>{porta.nome}</b>
      </button>
    </li>
  )
}

export default function Skills() {
  return (
    <section className="pagina">
      <Abertura titulo={skills.titulo} texto={skills.texto} />

      <div className="parede entra">
        <Sobe como="ul" className="portas">
          {skills.portas.map((porta, i) => (
            <Porta key={porta.nome} porta={porta} i={i} />
          ))}
        </Sobe>
        <div className="piso" aria-hidden="true" />
      </div>

      <Fecho {...skills.fecho} />
    </section>
  )
}
