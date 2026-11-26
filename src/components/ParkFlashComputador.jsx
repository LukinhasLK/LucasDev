import { useRef } from 'react'
import { useRevela } from '../lib/revela'
import { tourParkFlash as tour } from '../data/perfil'

const telas = tour.passos.filter((p) => p.desktop)

// As duas telas do Park Flash no computador, lado a lado.
export default function ParkFlashComputador() {
  const root = useRef(null)
  useRevela(root)

  return (
    <section className="capitulo pf-computador" aria-labelledby="pf-computador-titulo" ref={root}>
      <h2 className="titulo revela" id="pf-computador-titulo">
        E no computador do escritório.
      </h2>
      <p className="titulo-lead revela">A mesma ficha chega pronta para conferir e fechar o mês.</p>
      <div className="pf-janelas">
        {telas.map((p) => (
          <figure key={p.desktop} className="revela">
            <div className="janela">
              <div className="janela-barra" aria-hidden="true">
                <span />
                <span />
                <span />
                <p translate="no">{tour.url}</p>
              </div>
              <img
                src={p.desktop.replace('.webp', '-1280.jpg')}
                srcSet={`${p.desktop.replace('.webp', '-1280.jpg')} 1280w, ${p.desktop} 2560w`}
                sizes="(max-width: 760px) 92vw, 600px"
                alt={p.desktopAlt}
                width="2560"
                height="1600"
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption>{p.titulo}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
