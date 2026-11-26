import { forwardRef, memo, useId, useImperativeHandle, useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'

// Diagrama de arquitetura animado.
// - intro(): desenha blocos e ligações e começa o tráfego de "requisições".
// - goTo(layout): rearranja os mesmos blocos na arquitetura de outro projeto.

const W = 136
const H = 54
const MAX_NODES = 5
const MAX_EDGES = 6

const TIPO = {
  client: 'cliente',
  service: 'serviço',
  queue: 'fila',
  cache: 'cache',
  db: 'dados',
}

function curva(a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  if (Math.abs(dx) >= Math.abs(dy)) {
    const mx = a.x + dx / 2
    return `M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`
  }
  const my = a.y + dy / 2
  return `M${a.x},${a.y} C${a.x},${my} ${b.x},${my} ${b.x},${b.y}`
}

const SystemDiagram = forwardRef(function SystemDiagram(
  { layout, escondido = false, className = '', rotulo = 'Diagrama de arquitetura' },
  ref,
) {
  const root = useRef(null)
  const inicial = useRef(layout)
  const atual = useRef(layout)
  const pos = useRef(
    Array.from({ length: MAX_NODES }, (_, i) => ({
      x: layout.nodes[i]?.x ?? 320,
      y: layout.nodes[i]?.y ?? 220,
    })),
  )
  const loops = useRef([])
  const transicao = useRef(null)
  const mostrado = useRef(false)
  const pausado = useRef(false)
  const visivel = useRef(true)

  const aplicarPausa = () => {
    const parar = pausado.current || !visivel.current
    loops.current.forEach((t) => (parar ? t.pause() : t.resume()))
  }
  const gridId = useId().replace(/:/g, '')

  const all = (sel) => Array.from(root.current.querySelectorAll(sel))

  const posicionar = () => {
    all('.sd-node').forEach((el, i) => {
      el.setAttribute('transform', `translate(${pos.current[i].x - W / 2} ${pos.current[i].y - H / 2})`)
    })
    all('.sd-edge').forEach((el, i) => {
      const e = atual.current.edges[i]
      if (e) el.setAttribute('d', curva(pos.current[e[0]], pos.current[e[1]]))
    })
  }

  const pararTrafego = () => {
    loops.current.forEach((t) => t.kill())
    loops.current = []
    gsap.set(all('.sd-packet'), { opacity: 0 })
  }

  const iniciarTrafego = () => {
    pararTrafego()
    const caminhos = all('.sd-edge')
    const pacotes = all('.sd-packet')
    atual.current.edges.forEach((_, i) => {
      const p = pacotes[i]
      const path = caminhos[i]
      loops.current.push(
        gsap.to(p, {
          duration: 1.3 + Math.random() * 0.9,
          ease: 'power1.inOut',
          repeat: -1,
          repeatDelay: 0.3 + Math.random() * 1.2,
          delay: i * 0.35,
          motionPath: { path, align: path, alignOrigin: [0.5, 0.5] },
          onStart: () => gsap.set(p, { opacity: 1 }),
        }),
      )
    })
    aplicarPausa()
  }

  const { contextSafe } = useGSAP(
    () => {
      const visiveis = layout.nodes.length
      const boxes = all('.sd-box')
      const edges = all('.sd-edge')
      boxes.forEach((b, i) => {
        if (i >= visiveis) gsap.set(b, { opacity: 0, scale: 0.96, transformOrigin: '50% 50%' })
      })
      edges.forEach((e, i) => {
        if (i >= layout.edges.length) gsap.set(e, { opacity: 0 })
      })
      if (escondido) {
        gsap.set(boxes.slice(0, visiveis), { opacity: 0, scale: 0.96, transformOrigin: '50% 50%' })
        gsap.set(edges.slice(0, layout.edges.length), { drawSVG: '0%' })
      }
      // O tráfego só anima enquanto o diagrama está na tela.
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          visivel.current = self.isActive
          aplicarPausa()
        },
      })
      return () => {
        pararTrafego()
        // Ao desmontar (ou na montagem dupla do modo de desenvolvimento),
        // o diagrama volta a estar escondido e pode se montar de novo.
        mostrado.current = false
      }
    },
    { scope: root },
  )

  const intro = contextSafe(() => {
    // Se o diagrama já trocou de projeto, ele já está visível.
    if (mostrado.current) return gsap.timeline()
    mostrado.current = true
    const n = atual.current.nodes.length
    const boxes = all('.sd-box').slice(0, n)
    const edges = all('.sd-edge').slice(0, atual.current.edges.length)
    if (transicao.current) transicao.current.kill()
    const tl = gsap.timeline()
    transicao.current = tl
    tl.fromTo(
      boxes,
      { opacity: 0, scale: 0.96, transformOrigin: '50% 50%' },
      { opacity: 1, scale: 1, duration: 0.5, stagger: 0.06, ease: 'back.out(1.7)' },
    )
      .fromTo(
        edges,
        { drawSVG: '0%' },
        { drawSVG: '100%', duration: 0.8, stagger: 0.075, ease: 'power2.inOut' },
        '-=0.35',
      )
      .add(iniciarTrafego)
    return tl
  })

  const goTo = contextSafe((proximo) => {
    if (transicao.current) transicao.current.kill()
    pararTrafego()
    mostrado.current = true

    const boxes = all('.sd-box')
    const edges = all('.sd-edge')
    gsap.killTweensOf([...boxes, ...edges])
    const kinds = all('.sd-kind')
    const labels = all('.sd-label')
    const dots = all('.sd-dot')
    const anterior = atual.current
    atual.current = proximo

    const tl = gsap.timeline()
    transicao.current = tl

    tl.to(edges, { opacity: 0, duration: 0.25, ease: 'power1.out' }, 0)

    for (let i = 0; i < MAX_NODES; i++) {
      const alvo = proximo.nodes[i]
      if (alvo) {
        tl.to(pos.current[i], { x: alvo.x, y: alvo.y, duration: 0.95, ease: 'expo.inOut', onUpdate: posicionar }, 0.15)
        tl.to(boxes[i], { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.6)' }, 0.45)
        tl.add(() => dots[i].setAttribute('data-kind', alvo.kind), 0.5)
        if (anterior.nodes[i]?.label !== alvo.label) {
          tl.to(labels[i], { duration: 0.8, scrambleText: { text: alvo.label, chars: 'upperCase', speed: 0.7 } }, 0.3)
        }
        if (anterior.nodes[i]?.kind !== alvo.kind) {
          tl.to(kinds[i], { duration: 0.6, scrambleText: { text: TIPO[alvo.kind], chars: 'lowerCase', speed: 0.7 } }, 0.3)
        }
      } else {
        tl.to(boxes[i], { opacity: 0, scale: 0.96, duration: 0.15 }, 0.1)
      }
    }

    const visiveis = edges.slice(0, proximo.edges.length)
    const ocultas = edges.slice(proximo.edges.length)
    tl.add(() => {
      posicionar()
      gsap.set(ocultas, { opacity: 0 })
    }, 1.1)
    tl.fromTo(
      visiveis,
      { opacity: 1, drawSVG: '0%' },
      { drawSVG: '100%', duration: 0.6, stagger: 0.08, ease: 'power2.inOut', immediateRender: false },
      1.1,
    )
    tl.add(iniciarTrafego)
  })

  const pausar = (valor) => {
    pausado.current = valor
    aplicarPausa()
  }

  useImperativeHandle(ref, () => ({ intro, goTo, pausar }), [intro, goTo])

  const destacar = (i, ligado) => {
    const edges = all('.sd-edge')
    atual.current.edges.forEach(([a, b], k) => {
      if (a === i || b === i) edges[k].classList.toggle('is-hot', ligado)
    })
    all('.sd-node')[i].classList.toggle('is-hot', ligado)
  }

  const base = inicial.current
  return (
    <svg
      ref={root}
      className={`sd ${className}`}
      viewBox="0 0 640 440"
      role="img"
      aria-label={rotulo}
      translate="no"
    >
      <defs>
        <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" className="sd-grid-dot" />
        </pattern>
      </defs>
      <rect width="640" height="440" fill={`url(#${gridId})`} />

      <g>
        {Array.from({ length: MAX_EDGES }, (_, i) => {
          const e = base.edges[i]
          const d = e ? curva(base.nodes[e[0]], base.nodes[e[1]]) : 'M0,0 L1,1'
          return <path key={i} className="sd-edge" d={d} />
        })}
      </g>

      <g>
        {Array.from({ length: MAX_EDGES }, (_, i) => (
          <circle key={i} className="sd-packet" r="4.5" cx="0" cy="0" opacity="0" />
        ))}
      </g>

      <g>
        {Array.from({ length: MAX_NODES }, (_, i) => {
          const n = base.nodes[i] || { kind: 'service', label: '', x: 320, y: 220 }
          return (
            <g
              key={i}
              className="sd-node"
              transform={`translate(${n.x - W / 2} ${n.y - H / 2})`}
              onMouseEnter={() => destacar(i, true)}
              onMouseLeave={() => destacar(i, false)}
            >
              <g className="sd-box">
                <rect width={W} height={H} rx="12" />
                <circle className="sd-dot" data-kind={n.kind} cx="20" cy={H / 2} r="5" />
                <text className="sd-kind" x="36" y="22">
                  {TIPO[n.kind]}
                </text>
                <text className="sd-label" x="36" y="40">
                  {n.label}
                </text>
              </g>
            </g>
          )
        })}
      </g>
    </svg>
  )
})

export default memo(SystemDiagram)
