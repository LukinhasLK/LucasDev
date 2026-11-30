import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, reduzMovimento } from '../lib/gsap'
import { useRevela } from '../lib/revela'
import '../efeitos-extra.css'
import CabecalhoSecao from './CabecalhoSecao'
import { trajetoria } from '../data/perfil'

// Da mais recente para a mais antiga: pelo fim do período e, no empate, pelo início.
const anos = (t) => (t.periodo.match(/\d{4}/g) || []).map(Number)
const ordenadas = [...trajetoria].sort((a, b) => {
  const [ai = 0, af = ai] = anos(a)
  const [bi = 0, bf = bi] = anos(b)
  return bf - af || bi - ai
})

// Linha do tempo vertical: período em mono à esquerda, o marco à direita.
export default function Trajetoria() {
  const root = useRef(null)
  useRevela(root)

  // A linha cresce com a rolagem (scaleY do topo, só transform); cada marco acende
  // quando a linha chega nele. Reduced motion/?estatico: nada aqui, linha cheia e marcos acesos (CSS).
  useGSAP(
    () => {
      if (reduzMovimento) return
      const ol = root.current.querySelector('.timeline')
      const itens = [...ol.querySelectorAll('.tl-item')]
      if (!itens.length) return
      ol.classList.add('tl-anim')
      const fills = itens.map((li) => li.querySelector('.tl-fill'))
      let medidas = []
      const medir = () => {
        medidas = itens.map((li) => {
          const corpo = li.querySelector('.tl-body')
          return { topo: li.offsetTop, alt: li.offsetHeight, ponto: li.offsetTop + corpo.offsetTop + 16 }
        })
      }
      const aplicar = (p) => {
        const y = p * ol.offsetHeight
        itens.forEach((li, i) => {
          const m = medidas[i]
          if (!m) return
          gsap.set(fills[i], { scaleY: Math.min(1, Math.max(0, (y - m.topo) / m.alt)) })
          li.classList.toggle('aceso', y >= m.ponto)
        })
      }
      medir()
      aplicar(0)
      ScrollTrigger.create({
        trigger: ol,
        start: 'top 65%',
        end: 'bottom 65%',
        scrub: 0.4,
        onRefresh: (self) => {
          medir()
          aplicar(self.progress)
        },
        onUpdate: (self) => aplicar(self.progress),
      })
      return () => ol.classList.remove('tl-anim')
    },
    { scope: root },
  )

  return (
    <section className="section" id="trajetoria" aria-labelledby="trajetoria-titulo" ref={root}>
      <div className="wrap">
        <CabecalhoSecao rota="/trajetoria" id="trajetoria-titulo">
          Trajetória
        </CabecalhoSecao>
        <ol className="timeline">
          {ordenadas.map((t) => (
            <li key={t.titulo + t.periodo} className="tl-item revela">
              <span className="tl-fill" aria-hidden="true" />
              <p className="tl-when mono">{t.periodo}</p>
              <div className="tl-body">
                <span className="tl-type">{t.tipo}</span>
                <h3>{t.titulo}</h3>
                <p className="tl-where">{t.lugar}</p>
                <p className="tl-desc">{t.descricao}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
