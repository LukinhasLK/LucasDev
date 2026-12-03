import { tourParkFlash as tour } from '../data/perfil'
import '../efeitos-parkflash.css'

// Telas reais do Park Flash (computador + 3 celulares). Sem moldura escura, sem efeitos:
// as imagens só aparecem. Os nomes de classe .celular e [data-palco] são usados pelo guia (Perdidinho).
const [passo1, passo2, passo3] = tour.passos

function Celular({ passo }) {
  return (
    <figure className="sx-cel">
      <div className="celular">
        <img src={passo.celular} width="780" height="1600" loading="lazy" decoding="async" alt={passo.celularAlt} />
      </div>
      <figcaption>{passo.titulo}</figcaption>
    </figure>
  )
}

export default function ProjetoParkFlash() {
  const desktop = passo1.desktop
  return (
    <div className="sx-telas" data-palco role="group" aria-label="Telas do Park Flash">
      <figure className="sx-desk">
        <div className="sx-browser">
          <div className="sx-browser-bar mono" aria-hidden="true">
            {tour.url}
          </div>
          <img
            src={desktop.replace('.webp', '-1280.jpg')}
            srcSet={`${desktop.replace('.webp', '-1280.jpg')} 1280w, ${desktop} 2560w`}
            sizes="(max-width: 760px) 90vw, (max-width: 1100px) 85vw, 640px"
            width="2560"
            height="1600"
            loading="lazy"
            decoding="async"
            alt={passo1.desktopAlt}
          />
        </div>
        <figcaption>
          {passo1.titulo}. {passo1.texto}
        </figcaption>
      </figure>
      <div className="sx-cels">
        <Celular passo={passo1} />
        <Celular passo={passo2} />
        <Celular passo={passo3} />
      </div>
    </div>
  )
}
