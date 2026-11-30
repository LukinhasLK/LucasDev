import { useRef } from 'react'
import { gsap, reduzMovimento, useGSAP } from '../lib/gsap'
import { useRevela } from '../lib/revela'
import CabecalhoSecao from './CabecalhoSecao'
import { sobreMim } from '../data/perfil'

// "Estudo" vira estudo; "Moro em" vira moro.em (chave de um .properties).
const chave = (rotulo) => rotulo.toLowerCase().replace(/\s+/g, '.')

// Sobre mim: a abertura em destaque, o texto e os fatos como um application.properties.
export default function SobreMim() {
  const root = useRef(null)
  const props = useRef(null)
  useRevela(root)

  // O .properties "carrega" uma vez ao entrar na tela: o nome do arquivo, as chaves
  // (cor de destaque) e depois cada valor preenche da esquerda para a direita, linha
  // a linha. Todo o texto já está no HTML; com movimento reduzido nada se mexe.
  useGSAP(
    () => {
      if (reduzMovimento) return
      const el = props.current
      gsap
        .timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        })
        .from(el.querySelector('.props-file'), { opacity: 0, duration: 0.2, ease: 'none' }, 0)
        .from(el.querySelectorAll('dt'), { opacity: 0, x: -8, duration: 0.24, stagger: 0.05 }, 0.06)
        .fromTo(
          el.querySelectorAll('dd'),
          { clipPath: 'inset(0 100% 0 0)' },
          { clipPath: 'inset(0 0% 0 0)', duration: 0.34, ease: 'power2.out', stagger: 0.09, clearProps: 'clipPath' },
          0.24,
        )
    },
    { scope: root },
  )

  return (
    <section className="section" id="sobre" aria-labelledby="sobre-titulo" ref={root}>
      <div className="wrap">
        <CabecalhoSecao rota="/sobre" id="sobre-titulo">
          Sobre mim
        </CabecalhoSecao>
        <div className="sobre-grid">
          <p className="abertura revela">{sobreMim.abertura}</p>
          <div>
            <div className="revela">
              {sobreMim.paragrafos.map((t) => (
                <p className="sobre-p" key={t}>
                  {t}
                </p>
              ))}
            </div>
            <div className="props" ref={props}>
              <p className="props-file"># sobre-mim.properties</p>
              <dl>
                {sobreMim.fatos.map((f) => (
                  <div key={f.rotulo}>
                    <dt>{chave(f.rotulo)}</dt>
                    <dd>{f.valor}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
