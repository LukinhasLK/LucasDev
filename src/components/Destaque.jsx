// Destaque do Início. Um filme curto toca uma vez; quando ele para,
// a imagem escurece um pouco e o título, o texto e os botões entram um a um.
import { useEffect, useRef, useState } from 'react'
import { inicio } from '../data/perfil'
import { useMovimento } from '../lib/movimento'
import { Link } from '../lib/roteador'
import { Icone, LinkFora } from './Partes'

// O filme toca uma vez por visita. Voltando ao Início, a cena já aparece parada.
let jaTocou = false

export default function Destaque() {
  const movimento = useMovimento()
  const [comFilme] = useState(() => movimento && !jaTocou)
  const [terminou, setTerminou] = useState(false)
  const bloco = useRef(null)
  const video = useRef(null)

  // Pausou as animações no meio do filme: fica na cena final, mesmo que elas voltem.
  if (comFilme && !movimento && !terminou) setTerminou(true)

  // Sem filme ou depois dele: mostra a cena final.
  const acabou = !comFilme || terminou

  // Filme visto: nas próximas vezes que o Início abrir, a cena já aparece parada.
  useEffect(() => {
    if (terminou) jaTocou = true
  }, [terminou])

  useEffect(() => {
    if (acabou) return
    const filme = video.current
    let seguranca
    const terminar = () => setTerminou(true)

    // Só começa quando o bloco está na tela. Se o navegador barrar o filme
    // ou ele travar, a cena final aparece do mesmo jeito.
    const olho = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return
        olho.disconnect()
        // Sair da página enquanto o filme carrega interrompe o play():
        // isso não conta como "já tocou".
        filme.play().catch((erro) => {
          if (erro.name !== 'AbortError') terminar()
        })
        seguranca = setTimeout(terminar, 9000)
      },
      { threshold: 0.3 },
    )
    olho.observe(bloco.current)
    filme.addEventListener('ended', terminar)
    filme.addEventListener('error', terminar)

    return () => {
      olho.disconnect()
      clearTimeout(seguranca)
      filme.removeEventListener('ended', terminar)
      filme.removeEventListener('error', terminar)
      filme.pause()
    }
  }, [acabou])

  const { titulo, texto, botao, href, fora } = inicio.destaque

  return (
    <section ref={bloco} className={`destaque ${acabou ? 'acabou' : ''}`} aria-labelledby="titulo-destaque">
      <div className="filme grao" aria-hidden="true">
        {comFilme && <video ref={video} muted playsInline preload="auto" poster="/midia/filme-ini.jpg" src="/midia/filme.mp4" />}
        <img className="fim" src="/midia/filme-fim.jpg" alt="" width="1280" height="720" />
        <span className="veu" />
      </div>

      <div className="tx">
        <h2 id="titulo-destaque" className="peca" style={{ '--i': 1 }}>
          {titulo}
        </h2>
        <p className="peca" style={{ '--i': 2 }}>
          {texto}
        </p>
        <div className="acoes peca" style={{ '--i': 3 }}>
          <Link className="bt branco" href={href}>
            {botao}
          </Link>
          <LinkFora className="bt noite" href={fora.href}>
            {fora.texto}
            <Icone nome="fora" />
          </LinkFora>
        </div>
      </div>
    </section>
  )
}
