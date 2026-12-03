import { useEffect, useRef, useState } from 'react'
import { useFade } from './useFade'
import '../secoes.css'
import BotaoEmail from './BotaoEmail'
import { Check, Documento, Envelope, LinkedIn } from './Glifos'
import { IconeTec } from './IconeTec'
import Magnetic from './Magnetic'
import PerdidinhoRodape from './PerdidinhoRodape'
import { faq, perfil, montarEmail } from '../data/perfil'
import { copiarTexto } from '../lib/copiar'
import { emitir } from '../lib/reacoes'

// Contato: bloco em --surface com título em serifa, "Enviar e-mail" e "Copiar e-mail"
// (o endereço só é montado no clique e nunca aparece escrito), links e perguntas rápidas.
export default function Contato() {
  const root = useRef(null)
  const botaoCopiar = useRef(null)
  const timer = useRef(null)
  const [estado, setEstado] = useState('ocioso') // 'ocioso' | 'copiado' | 'falhou'
  useFade(root)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copiar = async () => {
    clearTimeout(timer.current)
    const ok = await copiarTexto(montarEmail())
    const alvo = botaoCopiar.current
    if (ok) {
      // Reinicia o desenho do check num segundo clique.
      setEstado('ocioso')
      requestAnimationFrame(() => setEstado('copiado'))
      emitir('humor', { destino: 'contato', humor: 'happy', confete: true, alvo })
      emitir('alegrar', { destino: 'rodape' })
    } else {
      setEstado('falhou')
      emitir('humor', { destino: 'contato', humor: 'sad', alvo })
    }
    timer.current = setTimeout(() => setEstado('ocioso'), 1800)
  }

  const copiado = estado === 'copiado'

  return (
    <section className="section" id="contato" aria-labelledby="contato-titulo" ref={root}>
      <div className="wrap">
        <div className="contact-card sx-contato" data-fade>
          <div>
            <p className="sec-eyebrow">
              <span className="sec-num">06</span>
              <span aria-hidden="true">·</span>
              Contato
            </p>
            <h2 id="contato-titulo">Vamos conversar?</h2>
            <p className="sx-lead">{perfil.sobre}</p>
            <div className="cc-actions">
              <BotaoEmail className="btn btn--dark btn-azul sx-cta" destino="contato">
                <Envelope />
                Enviar e-mail
              </BotaoEmail>
              <Magnetic
                as="button"
                ref={botaoCopiar}
                type="button"
                className={`btn btn--line sx-sec${copiado ? ' is-done' : ''}`}
                onClick={copiar}
              >
                <span className="when-idle">Copiar e-mail</span>
                <span className="when-done">
                  <Check />
                  Copiado
                </span>
              </Magnetic>
            </div>
            <p className="sr-only" aria-live="polite">
              {copiado && 'E-mail copiado.'}
              {estado === 'falhou' && 'Não deu para copiar. Use o botão Enviar e-mail.'}
            </p>
            <ul className="sx-links">
              <li>
                <a href={perfil.github} target="_blank" rel="noopener">
                  <span className="ic" aria-hidden="true">
                    <IconeTec nome="GitHub" />
                  </span>
                  GitHub<span className="sr-only"> (abre em nova aba)</span>
                </a>
              </li>
              <li>
                <a href={perfil.linkedin} target="_blank" rel="noopener">
                  <span className="ic" aria-hidden="true">
                    <LinkedIn />
                  </span>
                  LinkedIn<span className="sr-only"> (abre em nova aba)</span>
                </a>
              </li>
              {perfil.curriculo && (
                <li>
                  <a
                    href={perfil.curriculo}
                    target="_blank"
                    rel="noopener"
                    onClick={() => emitir('alegrar', { destino: 'rodape' })}
                  >
                    <span className="ic" aria-hidden="true">
                      <Documento />
                    </span>
                    Currículo (PDF)<span className="sr-only"> (abre em nova aba)</span>
                  </a>
                </li>
              )}
            </ul>
          </div>
          <div className="cc-mascote" data-destino="contato">
            <PerdidinhoRodape />
          </div>
        </div>

        <div className="sx-faq" data-fade>
          <h3 className="sx-serif">Perguntas rápidas</h3>
          {faq.map((f) => (
            <details key={f.pergunta}>
              <summary>
                {f.pergunta}
              </summary>
              <p>{f.resposta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
