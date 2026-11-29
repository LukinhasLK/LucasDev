import { especialidades } from '../data/perfil'

// Só o que tem prática real em projeto (itens com "com"). O que é só estudo
// (ex.: filas com Kafka e RabbitMQ) fica em "Estudando agora", no Stack.
const praticas = especialidades.filter((e) => e.com?.length)

// O que é back-end, em palavras simples, para quem não é da área.
export default function Especialidades() {
  return (
    <div className="skills-bloco" id="o-que-faco">
      <h3 className="sub-titulo revela">Em palavras simples</h3>
      <dl className="esp-lista">
        {praticas.map((e) => (
          <div key={e.titulo} className="revela">
            <dt>{e.titulo}</dt>
            <dd>{e.texto}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
