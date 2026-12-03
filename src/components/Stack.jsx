import { Fragment } from 'react'
import { skills, tambemUso, conceitos, estudando } from '../data/perfil'
import { projetosCom } from '../lib/uso'
import { IconeTec, COR_TEC } from './IconeTec'

// Só entra quem aparece na stack de algum projeto em destaque (ou no currículo, via usoCurriculo).
// Cada item já leva a lista de projetos onde foi usado.
const camadas = skills
  .map((s) => ({
    camada: s.camada,
    itens: s.itens.map((nome) => ({ nome, uso: projetosCom([nome]) })).filter((i) => i.uso.length > 0),
  }))
  .filter((c) => c.itens.length > 0)

// Grupos secundários: nuvens de chips, mais leves que o bento.
const extras = [
  { titulo: 'Também uso', itens: tambemUso },
  { titulo: 'Conceitos', itens: conceitos },
  { titulo: 'Estudando', itens: estudando, estudo: true },
]

// Bento: um cartão por camada, cada skill com logo, nome e "usado em".
export default function Stack() {
  return (
    <div className="sx-skills" translate="no">
      <div className="sx-bento">
        {camadas.map(({ camada, itens }, i) => (
          <div className="sx-bento-card" key={camada} data-fade data-n={itens.length}>
            <h3 className="sx-bento-rot mono" id={`sk-c${i}`}>
              {camada}
            </h3>
            <ul className="sx-sk-lista" aria-labelledby={`sk-c${i}`}>
              {itens.map(({ nome, uso }) => (
                <li className="sx-sk" key={nome}>
                  <span className="sx-sk-ic" style={{ background: COR_TEC[nome] || 'var(--surface-2)' }}>
                    <IconeTec nome={nome} />
                  </span>
                  <span className="sx-sk-txt">
                    <span className="sx-sk-nome">{nome}</span>
                    <span className="sx-sk-uso">
                      <span className="mono">Usado em</span>{' '}
                      {uso.map((u, k) => (
                        <Fragment key={u}>
                          <span className="sx-sk-proj">
                            {u}
                            {k < uso.length - 1 ? ' ·' : ''}
                          </span>{' '}
                        </Fragment>
                      ))}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="sx-extras">
        {extras.map(({ titulo, itens, estudo }, i) => (
          <div className="sx-extra" key={titulo} data-fade>
            <h3 className="sx-bento-rot mono" id={`sk-e${i}`}>
              {titulo}
            </h3>
            <ul className={`sx-nuvem${estudo ? ' sx-nuvem--estudo' : ''}`} aria-labelledby={`sk-e${i}`}>
              {itens.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
