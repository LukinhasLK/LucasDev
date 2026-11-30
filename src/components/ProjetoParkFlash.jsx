import { useRef } from 'react'
import { gsap, reduzMovimento, ScrollTrigger, useGSAP } from '../lib/gsap'
import { COR_TEC, IconeTec } from './IconeTec'
import { Seta } from './Glifos'
import Terminal from './Terminal'
import { projetos, tourParkFlash as tour } from '../data/perfil'

// Estudo de caso do Park Flash: abertura, moldura escura com o mosaico (bento) de peças claras
// e o terminal com a resposta de GET /projetos/park-flash.
const pf = projetos.find((p) => /park flash/i.test(p.nome))
const [passo1, passo2, passo3] = tour.passos
const [metricaGrande, metricaPequena] = pf.metricas
const slug = pf.nome.toLowerCase().replace(/\s+/g, '-')
const COMANDO = `GET /projetos/${slug}`
const DADOS = {
  nome: pf.nome,
  selo: pf.selo,
  papel: pf.papel,
  resumo: pf.resumo,
  stack: pf.stack,
  metricas: pf.metricas,
  link: pf.link,
}

// De onde cada peça chega ao montar o mosaico (cada uma de um lado, nunca iguais).
const DE = {
  'p-desk': { x: -28, y: 8, scale: 0.97 },
  'p-ph1': { y: 40 },
  'p-ph2': { y: 56 },
  'p-ph3': { y: 72 },
  'p-met': { x: -20, y: 28, scale: 0.96 },
  'p-stk': { y: 28, scale: 0.96 },
  'p-cfg': { x: 24, y: 28, scale: 0.97 },
}

function Celular({ passo, classe }) {
  return (
    <figure className={`piece ${classe}`} tabIndex={0}>
      <div className="phone celular">
        <img src={passo.celular} width="780" height="1600" loading="lazy" decoding="async" alt={passo.celularAlt} />
      </div>
      <figcaption>
        <strong>{passo.titulo}</strong>
        {passo.legendaCurta}
      </figcaption>
    </figure>
  )
}

export default function ProjetoParkFlash() {
  const root = useRef(null)

  // Montagem do mosaico: a moldura sobe e as peças chegam de direções diferentes (uma vez, ao entrar).
  // Só opacity e transform; sem movimento (ou modo estático) tudo já aparece pronto.
  useGSAP(
    () => {
      if (reduzMovimento) return
      const aparelho = root.current.querySelector('.device')
      const mosaico = root.current.querySelector('.bento')
      const pecas = [...mosaico.querySelectorAll('.piece')]
      const estreito = window.matchMedia('(max-width: 640px)').matches
      gsap.set(aparelho, { opacity: 0, y: 32, scale: 0.985 })
      gsap.set(pecas, { opacity: 0 })
      ScrollTrigger.create({
        trigger: aparelho,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          mosaico.classList.add('is-montando')
          const tl = gsap.timeline({ onComplete: () => mosaico.classList.remove('is-montando') })
          tl.to(aparelho, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out', clearProps: 'transform' }, 0)
          pecas.forEach((p, i) => {
            const chave = Object.keys(DE).find((c) => p.classList.contains(c))
            const de = estreito ? { y: 24 } : DE[chave]
            tl.fromTo(
              p,
              { opacity: 0, x: 0, y: 0, scale: 1, ...de },
              { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.64, ease: 'power3.out', clearProps: 'transform,opacity' },
              0.14 + Math.min(i, 5) * 0.06,
            )
          })
        },
      })
    },
    { scope: root },
  )

  const desktop = passo1.desktop
  return (
    <div id="park-flash" ref={root}>
      <div className="pf-intro revela">
        <div>
          <p className="selo mono">{pf.selo}</p>
          <h3 className="pf-name">{pf.nome}</h3>
        </div>
        <div className="pf-text">
          <p className="lead">{pf.resumo}</p>
          <p className="muted">{pf.papel}</p>
          <a className="link-arrow" href={pf.link} target="_blank" rel="noopener" data-perdidinho-olha>
            {pf.linkTexto}
            <Seta />
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        </div>
      </div>

      <div className="device" role="group" aria-label="Telas e dados do Park Flash">
        <div className="device-bar mono">
          <span className="live">{tour.titulo}</span>
          <span>{tour.url}</span>
        </div>
        <div className="bento">
          <figure className="piece p-desk" tabIndex={0}>
            <div className="browser">
              <div className="browser-bar">
                <span className="url">{tour.url}</span>
              </div>
              <img
                src={desktop.replace('.webp', '-1280.jpg')}
                srcSet={`${desktop.replace('.webp', '-1280.jpg')} 1280w, ${desktop} 2560w`}
                sizes="(max-width: 640px) 90vw, (max-width: 1000px) 85vw, 560px"
                width="2560"
                height="1600"
                loading="lazy"
                decoding="async"
                alt={passo1.desktopAlt}
              />
            </div>
            <figcaption>
              <strong>{passo1.titulo}</strong>
              {passo1.texto}
            </figcaption>
          </figure>
          <Celular passo={passo1} classe="p-ph1" />
          <Celular passo={passo2} classe="p-ph2" />
          <Celular passo={passo3} classe="p-ph3" />

          <div className="piece p-met" tabIndex={0} role="group" aria-label={`Métricas do ${pf.nome}`}>
            <div className="metric">
              <span className="metric-v">{metricaGrande.valor}</span>
              <span className="metric-l">{metricaGrande.legenda}</span>
            </div>
            <div className="metric">
              <span className="metric-v metric-v--sm">{metricaPequena.valor}</span>
              <span className="metric-l">{metricaPequena.legenda}</span>
            </div>
          </div>

          <div className="piece p-stk" tabIndex={0} role="group" aria-label={`Stack do ${pf.nome}`}>
            <p className="piece-t">stack</p>
            <ul className="swatches" translate="no">
              {pf.stack.map((s) => (
                <li className="swatch" key={s} style={{ background: COR_TEC[s] || 'var(--surface-2)' }}>
                  <span className="ic">
                    <IconeTec nome={s} />
                  </span>
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="piece p-cfg" tabIndex={0} role="group" aria-label={`Configurações do ${pf.nome}`}>
            <p className="piece-t">configurações</p>
            <ul className="cfg-list">
              {pf.configuracoes.map((c) => (
                <li className="cfg-row" key={c.rotulo}>
                  <span className="cfg-k">{c.rotulo}</span>
                  {c.ligado ? (
                    <>
                      <span className="toggle" aria-hidden="true" />
                      <span className="sr-only">ativado</span>
                    </>
                  ) : (
                    <span className="cfg-v">{c.valor}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <Terminal comando={COMANDO} dados={DADOS} />
    </div>
  )
}
