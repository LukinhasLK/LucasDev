import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { humorBase, humorDosOlhos } from './perdidinhoGestos'
import { registrar } from './perdidinhoVida'
import '../perdidinho.css'

// Perdidinho completo (desenho do pacote original, Cubinho.tsx), em azul:
// face #0071e3, luz #4ea3f5, lateral #00468f, olhos brancos.
// Humores: normal, happy, sad, surprised, confused, sleepy (+ wink). Todos os
// olhos ficam no DOM e o CSS mostra o do data-mood (trocar humor = 1 atributo).
// Camadas e donos de movimento: ver perdidinhoGestos.js.
//
// Props (compatíveis com a versão anterior):
//   className, ref         o ref aponta para o <svg class="pa">
//   olhos                  'abertos' | 'alegres' | 'arregalados' (antigo) -> humor inicial
//   humor                  humor de repouso ('normal' por padrão)
//   destino                'hero' | 'contato' | 'logo' ... (senão é deduzido pela seção)
//   segue                  false desliga o olhar que segue o ponteiro
//   alvo                   desenha o .pa-alvo (área de clique fixa, só na abertura)
const LADO = [4, 3.5, 3, 2.5, 2, 1.5, 1, 0.5]
let contador = 0

function Olhos() {
  return (
    <>
      <g className="c-humor" data-h="normal">
        <g className="cubinho-eyes c-eye-f">
          <rect x="17.5" y="29" width="6" height="12" rx="3" />
          <rect x="32.5" y="29" width="6" height="12" rx="3" />
        </g>
      </g>
      <g className="c-humor c-eye-s" data-h="happy" strokeWidth="3.2">
        <path d="M17 38.5 Q20.5 32.5 24 38.5" />
        <path d="M32 38.5 Q35.5 32.5 39 38.5" />
      </g>
      <g className="c-humor" data-h="sad">
        <g className="cubinho-eyes c-eye-f">
          <rect x="17.5" y="33" width="6" height="8" rx="3" />
          <rect x="32.5" y="33" width="6" height="8" rx="3" />
        </g>
        <g className="c-eye-s" strokeWidth="2.4">
          <path d="M16 30.5 L23.5 28" />
          <path d="M40 30.5 L32.5 28" />
        </g>
      </g>
      <g className="c-humor c-eye-f" data-h="surprised">
        <circle cx="20.5" cy="35" r="4.6" />
        <circle cx="35.5" cy="35" r="4.6" />
      </g>
      <g className="c-humor" data-h="confused">
        <g className="cubinho-eyes c-eye-f">
          <rect x="17" y="28" width="7" height="13" rx="3.5" />
          <rect x="33" y="33" width="5" height="7" rx="2.5" />
        </g>
        <path className="c-eye-s" strokeWidth="2.4" d="M31.5 29.5 L39.5 31" />
      </g>
      <g className="c-humor c-eye-s" data-h="sleepy" strokeWidth="3.2">
        <path d="M17 36 Q20.5 39.5 24 36" />
        <path d="M32 36 Q35.5 39.5 39 36" />
      </g>
      <g className="c-humor" data-h="wink">
        <rect className="c-eye-f" x="17.5" y="29" width="6" height="12" rx="3" />
        <path className="c-eye-s" strokeWidth="3.2" d="M32 36.5 Q35.5 32 39 36.5" />
      </g>
    </>
  )
}

function Enfeites() {
  return (
    <g className="c-extra" aria-hidden="true">
      <text aria-hidden="true" className="cubinho-extra c-mark" data-h="surprised" x="58" y="10" fontSize="14">
        !
      </text>
      <text aria-hidden="true" className="cubinho-extra c-mark" data-h="confused" x="58" y="10" fontSize="14">
        ?
      </text>
      <g className="cubinho-extra cubinho-zzz c-mark" data-h="sleepy" aria-hidden="true">
        <text x="54" y="9" fontSize="9">
          z
        </text>
        <text x="61" y="2" fontSize="7">
          z
        </text>
      </g>
    </g>
  )
}

export default function Perdidinho({ className, olhos, humor, destino, segue = true, alvo = false, ref }) {
  const face = `pa${useId().replace(/[^\w-]/g, '')}-face`
  const [atraso] = useState(() => ((++contador * 1.7) % 4.6).toFixed(1))
  const local = useRef(null)

  // ref do pai + ref local (o pai pode passar objeto ou função).
  const juntar = useCallback(
    (el) => {
      local.current = el
      if (typeof ref === 'function') ref(el)
      else if (ref) ref.current = el
    },
    [ref],
  )

  useEffect(() => registrar(local.current), [])

  const repouso = humor || humorDosOlhos(olhos)
  useEffect(() => {
    humorBase(local.current, repouso)
  }, [repouso])

  return (
    <svg
      ref={juntar}
      className={className ? `pa ${className}` : 'pa'}
      data-destino={destino}
      data-sem-olhar={segue ? undefined : ''}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      style={{ '--blink-delay': `-${atraso}s` }}
    >
      <defs>
        <linearGradient id={face} x1="0" y1="0" x2="1" y2="1">
          <stop className="c-hi" offset="0" />
          <stop className="c-face" offset="1" />
        </linearGradient>
      </defs>
      <g className="pa-entrada">
        <g className="pa-sombra-reacao">
          <g className="c-shadow-g">
            <ellipse className="pa-sombra c-shadow" cx="28" cy="61.6" rx="17" ry="2.2" />
          </g>
        </g>
        <g className="pa-gesto">
          <g className="pa-reacao">
            <g className="c-body">
              <g className="c-side">
                {LADO.map((d) => (
                  <rect key={d} x={6 + d} y={14 - d} width="44" height="44" rx="12" />
                ))}
              </g>
              <path className="c-edge" d="M22 10 H44 Q54 10 54 20 V42" strokeWidth="1" strokeOpacity="0.55" fill="none" strokeLinecap="round" />
              <rect x="6" y="14" width="44" height="44" rx="12" fill={`url(#${face})`} />
              <path className="c-gloss" d="M13 24 Q13.5 19 19 18.5" strokeOpacity="0.28" strokeWidth="2.4" strokeLinecap="round" fill="none" />
              <g className="pa-olhar">
                <g className="pa-mira">
                  <g className="pa-pisca">
                    <Olhos />
                  </g>
                </g>
              </g>
              <Enfeites />
            </g>
          </g>
        </g>
      </g>
      {alvo && <rect className="pa-alvo" x="4" y="8" width="52" height="52" fill="none" pointerEvents="all" />}
    </svg>
  )
}
