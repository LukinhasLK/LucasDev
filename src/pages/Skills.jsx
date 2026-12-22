import { Abertura, Fecho } from '../components/Partes'
import { skills } from '../data/perfil'
import { useNaTela } from '../lib/naTela'

// Uma folha da bancada. Cada uma observa a própria entrada na tela.
function Oficio({ item }) {
  const [alvo, viu] = useNaTela()

  return (
    <li ref={alvo} className={`oficio ${viu ? 'ok' : ''}`} style={{ '--cor': item.cor }}>
      <h2>{item.nome}</h2>
      <p>{item.texto}</p>
      <span className="etiqueta">
        <span className="sr">Ferramenta: </span>
        {item.ferramenta}
      </span>
      <div className="gravura">
        <img src={item.imagem} alt="" width={item.largura} height={item.altura} loading="lazy" decoding="async" />
      </div>
    </li>
  )
}

export default function Skills() {
  return (
    <section className="pagina">
      <Abertura titulo={skills.titulo} texto={skills.texto} />

      <ul className="bancada">
        {skills.lista.map((item) => (
          <Oficio key={item.nome} item={item} />
        ))}
      </ul>

      <Fecho {...skills.fecho} />
    </section>
  )
}
