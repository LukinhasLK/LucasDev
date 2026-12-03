import { skills, tambemUso, conceitos, estudando } from '../data/perfil'
import { projetosCom } from '../lib/uso'

// Só entra quem aparece na stack de algum projeto em destaque (ou no currículo, via usoCurriculo).
const camadas = skills
  .map((s) => ({
    camada: s.camada,
    itens: s.itens.filter((item) => projetosCom([item]).length > 0),
  }))
  .filter((c) => c.itens.length > 0)

// Skills em linhas: rótulo em mono à esquerda, chips à direita.
// "Também uso", "Conceitos" e "Estudando" vão em texto corrido, mais discretos.
export default function Stack() {
  return (
    <div className="sx-skills" translate="no">
      {camadas.map(({ camada, itens }) => (
        <div className="sx-linha" key={camada} data-fade>
          <h3 className="mono">{camada}</h3>
          <ul className="sx-chips">
            {itens.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
      <div className="sx-linha sx-linha--texto" data-fade>
        <h3 className="mono">Também uso</h3>
        <p>{tambemUso.join(', ')}.</p>
      </div>
      <div className="sx-linha sx-linha--texto" data-fade>
        <h3 className="mono">Conceitos</h3>
        <p>{conceitos.join(', ')}.</p>
      </div>
      <div className="sx-linha sx-linha--texto" data-fade>
        <h3 className="mono">Estudando</h3>
        <p>{estudando.join(', ')}.</p>
      </div>
    </div>
  )
}
