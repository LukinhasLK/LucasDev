import { useRef } from 'react'
import { gsap, ScrollTrigger, reduzMovimento, useGSAP } from '../lib/gsap'
import { trajetoria } from '../data/perfil'
import Animacao from './Animacao'

export default function Trajetoria() {
  const root = useRef(null)

  useGSAP(
    () => {
      if (reduzMovimento) return
      // A linha do tempo se desenha conforme a rolagem.
      gsap.fromTo(
        '.tl-line span',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.tl', start: 'top 70%', end: 'bottom 60%', scrub: 0.6 },
        },
      )
      gsap.utils.toArray('.tl-item').forEach((item) => {
        ScrollTrigger.create({
          trigger: item,
          start: 'top 68%',
          onEnter: () => item.classList.add('is-on'),
          onLeaveBack: () => item.classList.remove('is-on'),
        })
        gsap.from(item.querySelector('.tl-body'), {
          autoAlpha: 0,
          x: 20,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: { trigger: item, start: 'top 80%', once: true },
        })
      })
    },
    { scope: root },
  )

  return (
    <section className="trajetoria section" id="trajetoria" ref={root}>
      <header className="section-head">
        <h2 className="section-title">Trajetória</h2>
        <p className="section-lead">Onde estudo e onde já ensinei.</p>
      </header>

      <div className="traj-grid">
        <div className="traj-ilu">
          <Animacao src="/lottie/aula.lottie" rotulo="Professor dando aula online para uma aluna" />
        </div>
        <div className="tl">
          <span className="tl-line" aria-hidden="true">
            <span />
          </span>
          <ol className="tl-list">
          {trajetoria.map((t) => (
            <li className={`tl-item ${reduzMovimento ? 'is-on' : ''}`} key={t.titulo + t.periodo}>
              <span className="tl-dot" aria-hidden="true" />
              <div className="tl-body">
                <p className="tl-meta">
                  <span className="tl-tipo">{t.tipo}</span>
                  {t.periodo && <span>{t.periodo}</span>}
                </p>
                <h3>{t.titulo}</h3>
                <p className="tl-lugar">{t.lugar}</p>
                <p className="tl-desc">{t.descricao}</p>
              </div>
            </li>
          ))}
          </ol>
        </div>

      </div>
    </section>
  )
}
