import { skills, tambemUso, conceitos, estudando } from '../data/perfil'
import { projetosCom } from '../lib/uso'
import { COR_TEC, IconeTec } from './IconeTec'

// Só entra quem aparece na stack de algum projeto em destaque (ou no currículo, via usoCurriculo).
const camadas = skills
  .map((s) => ({
    camada: s.camada,
    itens: s.itens.map((item) => ({ item, onde: projetosCom([item]) })).filter((i) => i.onde.length > 0),
  }))
  .filter((c) => c.itens.length > 0)

function Linha({ rotulo, lista, classe }) {
  return (
    <div className="pill-row revela">
      <p className="mono">{rotulo}</p>
      <ul className={`pills ${classe || ''}`} translate="no">
        {lista.map((t) => (
          <li key={t} className="pill">
            {t}
          </li>
        ))}
      </ul>
    </div>
  )
}

// Skills por camada, cada uma com "usado em", e três linhas de pílulas
// (estudando em contorno tracejado, para não parecer domínio).
export default function Stack() {
  return (
    <>
      <div className="skills-grid" translate="no">
        {camadas.map(({ camada, itens }, i) => (
          <section className="layer revela" key={camada} aria-labelledby={`camada-${i}`}>
            <h3 className="layer-t mono" id={`camada-${i}`}>
              {camada}
            </h3>
            <ul>
              {itens.map(({ item, onde }) => (
                <li className="skill" key={item}>
                  <div className="skill-top">
                    <span className="skill-ic" style={{ background: COR_TEC[item] || 'var(--surface-2)' }}>
                      <IconeTec nome={item} />
                    </span>
                    <span className="skill-n">{item}</span>
                  </div>
                  <span className="skill-u mono">
                    usado em: <b>{onde.join(', ')}</b>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="pill-rows">
        <Linha rotulo="também uso" lista={tambemUso} />
        <Linha rotulo="conceitos" lista={conceitos} classe="pills--concept" />
        <Linha rotulo="estudando" lista={estudando} classe="pills--study" />
      </div>
    </>
  )
}
