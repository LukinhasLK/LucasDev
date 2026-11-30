import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { gsap, ScrollSmoother, irPara, reduzMovimento, useGSAP } from '../lib/gsap'
import Celular from './Celular'
import ParkFlashComputador from './ParkFlashComputador'
import { projetos, tourParkFlash as tour } from '../data/perfil'

// Estudo de caso do Park Flash: cabeçalho, palco do celular e as telas do computador.
// Desktop (>= 761 px): celular fixado ao lado do texto, telas trocam com a rolagem.
// Celular (< 761 px): carrossel nativo com scroll-snap, sem pin e sem GSAP.
const pf = projetos.find((p) => /park flash/i.test(p.nome))
const passos = tour.passos
const n = passos.length
// Mesma regra de Projetos.jsx: só valor numérico ganha o estilo grande.
const ehNumero = (m) => /^\d+([.,]\d+)?$/.test(m.valor)
const numeros = pf.metricas.filter(ehNumero)
const fatos = pf.metricas.filter((m) => !ehNumero(m))
const telas = passos.map((p) => ({ src: p.celular, alt: p.celularAlt }))

const LARGO = '(min-width: 761px)'
const assinarLargo = (avisar) => {
  const mq = window.matchMedia(LARGO)
  mq.addEventListener('change', avisar)
  return () => mq.removeEventListener('change', avisar)
}
const lerLargo = () => window.matchMedia(LARGO).matches
const lerLargoServidor = () => true

export default function ProjetoParkFlash() {
  const root = useRef(null)
  const palco = useRef(null)
  const trilho = useRef(null)
  const linha = useRef(null)
  const atualRef = useRef(0)
  const [atual, setAtual] = useState(0)
  const largo = useSyncExternalStore(assinarLargo, lerLargo, lerLargoServidor)

  const marcar = (i) => {
    if (i === atualRef.current) return
    atualRef.current = i
    setAtual(i)
  }

  // Ao trocar de layout, o passo volta ao início (cada layout recalcula o seu).
  const largoAntes = useRef(largo)
  useEffect(() => {
    if (largoAntes.current === largo) return
    largoAntes.current = largo
    atualRef.current = 0
    setAtual(0)
  }, [largo])

  // Desktop: pin + troca de telas. O matchMedia reverte tudo (pin, spacer, estilos)
  // assim que a largura cai abaixo de 761 px, antes mesmo do React trocar o markup.
  useGSAP(
    () => {
      if (reduzMovimento || !largo) return
      const mm = gsap.matchMedia()
      mm.add(LARGO, () => {
        const stage = palco.current
        if (!stage) return
        const fones = gsap.utils.toArray(stage.querySelectorAll('.celular-tela img'))
        gsap.set(fones, { y: 0, yPercent: 0, scale: 1 })
        gsap.set(fones.slice(1), { yPercent: 100 })

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: stage,
            start: 'top top',
            end: `+=${n * 70}%`,
            pin: true,
            // Calcula antes dos .revela que vêm depois, para eles contarem o espaço do pin.
            refreshPriority: 1,
            // Com a rolagem suave ligada, ela já suaviza: sem atraso extra.
            scrub: ScrollSmoother.get() ? true : 0.3,
            onToggle: (self) => {
              fones.forEach((f) => (f.style.willChange = self.isActive ? 'transform' : ''))
            },
            onUpdate: (self) => {
              // Pela posição da rolagem (não pela animação, que chega com atraso).
              marcar(Math.min(n - 1, Math.max(0, Math.floor(self.progress * tl.duration()))))
            },
          },
        })
        linha.current = tl

        for (let i = 1; i < n; i++) {
          const t = i - 0.25
          tl.to(fones[i - 1], { yPercent: -26, scale: 0.94, duration: 0.5 }, t)
          tl.fromTo(fones[i], { yPercent: 100 }, { yPercent: 0, duration: 0.5 }, t)
        }
        tl.to({}, { duration: 0.25 })

        return () => {
          linha.current = null
          fones.forEach((f) => (f.style.willChange = ''))
        }
      })
      return () => mm.revert()
    },
    { scope: root, dependencies: [largo], revertOnUpdate: true },
  )

  // Celular: o indicador segue a tela mais perto do centro do trilho.
  useEffect(() => {
    const el = trilho.current
    if (largo || !el) return
    let raf = 0
    const medir = () => {
      raf = 0
      const caixa = el.getBoundingClientRect()
      const meio = caixa.left + caixa.width / 2
      let melhor = 0
      let menor = Infinity
      el.querySelectorAll('.pf-item').forEach((item, i) => {
        const r = item.getBoundingClientRect()
        const d = Math.abs(r.left + r.width / 2 - meio)
        if (d < menor) {
          menor = d
          melhor = i
        }
      })
      marcar(melhor)
    }
    const aoRolar = () => {
      if (!raf) raf = requestAnimationFrame(medir)
    }
    medir()
    el.addEventListener('scroll', aoRolar, { passive: true })
    return () => {
      el.removeEventListener('scroll', aoRolar)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [largo])

  const irParaPasso = (i) => {
    if (!largo) {
      // Rola só o trilho (nunca a página): nada de scrollIntoView com o smoother.
      const el = trilho.current
      const item = el?.querySelectorAll('.pf-item')[i]
      if (!item) return
      const alvo = item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2
      el.scrollTo({ left: Math.max(0, alvo), behavior: reduzMovimento ? 'auto' : 'smooth' })
      return
    }
    const tl = linha.current
    const st = tl?.scrollTrigger
    if (!st) return
    // Para no meio da pausa de cada tela, nunca no meio de uma troca.
    const t = i === 0 ? 0 : i + 0.5
    irPara(st.start + (st.end - st.start) * (t / tl.duration()))
  }

  const anuncio = (
    <p className="sr-only" aria-live="polite" aria-atomic="true">
      {`Passo ${atual + 1} de ${n}: ${passos[atual].titulo}`}
    </p>
  )
  const pontos = (
    <div className="tour-dots" role="group" aria-label="Telas do Park Flash">
      {passos.map((p, i) => (
        <button
          key={p.titulo}
          type="button"
          className={i === atual ? 'is-active' : ''}
          aria-label={`Tela ${i + 1} de ${n}: ${p.titulo}`}
          aria-current={i === atual ? 'true' : undefined}
          onClick={() => irParaPasso(i)}
        />
      ))}
    </div>
  )

  let palcoCelular
  if (largo && reduzMovimento) {
    // Sem animação no desktop: as três telas lado a lado, estáticas.
    palcoCelular = (
      <ol className="tour-lista" aria-label={tour.titulo}>
        {passos.map((p, i) => (
          <li key={p.titulo}>
            <Celular telas={[telas[i]]} />
            <h4>{p.titulo}</h4>
            <p>{p.texto}</p>
          </li>
        ))}
      </ol>
    )
  } else if (largo) {
    palcoCelular = (
      <div className="tour tour-stage pf-palco" ref={palco}>
        <Celular telas={telas} ativa={atual} />
        <div className="pf-palco-texto">
          {anuncio}
          <div className="tour-passo">
            {passos.map((p, i) => (
              <div key={p.titulo} className={i === atual ? 'is-active' : ''} aria-hidden={i !== atual}>
                <h4>{p.titulo}</h4>
                <p>{p.texto}</p>
              </div>
            ))}
          </div>
          {pontos}
        </div>
      </div>
    )
  } else {
    // Celular: carrossel nativo. Todos os passos ficam no DOM e legíveis.
    palcoCelular = (
      <div className="pf-carrossel">
        {anuncio}
        <div
          className="pf-trilho"
          ref={trilho}
          role="region"
          aria-label="Telas do Park Flash no celular"
          tabIndex={0}
        >
          <ol className="pf-lista">
            {passos.map((p, i) => (
              <li key={p.titulo} className="pf-item">
                <Celular telas={[telas[i]]} />
                <h4>{p.titulo}</h4>
                <p>{p.texto}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="pf-carrossel-rodape">
          {pontos}
        </div>
      </div>
    )
  }

  return (
    <article className="caso" id="park-flash" aria-labelledby="pf-titulo" ref={root}>
      <header className="caso-topo">
        <div className="caso-texto revela">
          <h3 id="pf-titulo">{pf.nome}</h3>
          <p className="proj-selo">{pf.selo}</p>
          <p className="caso-papel">{pf.papel}</p>
          <p>{pf.resumo}</p>
          <ul className="proj-stack" aria-label="Tecnologias" translate="no">
            {pf.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="caso-lado revela">
          {numeros.length > 0 && (
            <dl className="proj-numeros">
              {numeros.map((m) => (
                <div key={m.legenda}>
                  <dt>{m.legenda}</dt>
                  <dd>{m.valor}</dd>
                </div>
              ))}
            </dl>
          )}
          {fatos.length > 0 && (
            <p className="proj-fatos">{fatos.map((m) => `${m.valor}: ${m.legenda}`).join(' · ')}</p>
          )}
          <a className="link-azul" href={pf.link} target="_blank" rel="noreferrer" data-perdidinho-olha>
            {pf.linkTexto} <span className="seta" aria-hidden="true">›</span>
          </a>
        </div>
      </header>

      {palcoCelular}

      <ParkFlashComputador />
    </article>
  )
}
