import { useId } from 'react'

// Perdidinho (guia do Park Flash): só o desenho, sem lógica de animação.
// Cada camada tem um único dono de movimento; os transforms se somam por
// aninhamento e ninguém escreve no transform de outro:
//   .pa-entrada        timeline da Intro / chegarEAcenar (rodapé)
//   .pa-sombra-reacao  gestos (reagir)        > .pa-sombra  timeline da Intro
//   .pa-gesto          timeline da Intro / chegarEAcenar (rodapé)
//   .pa-reacao         gestos (reagir, segredo)
//   .pa-olhar          timeline da Intro / olharPara (rodapé)
//   .pa-mira           olhar do ponteiro (useOlharDoPonteiro)
//   .pa-pisca--esq/dir gestos (piscadela comprime o olho, sem trocar expressão)
//   .pa-roteiro        gestos (só opacidade: esconde as expressões da timeline)
//   .pa-olhos--abertos/--arregalados/--alegres, .pa-olho: timeline da Intro
//   .pa-olhos-reacao   gestos (olhos de reação: alegres, arregalados, redondos)
// olhos: 'abertos' | 'arregalados' | 'alegres' (vira data-olhos; o CSS mostra o grupo).
// alvo: desenha o .pa-alvo (área de clique invisível e fixa, só na abertura).
const PROFUNDIDADE = [4, 3.5, 3, 2.5, 2, 1.5, 1, 0.5]
const LADOS = [
  ['esq', 20.5],
  ['dir', 35.5],
]

function Olho({ lado, cx }) {
  const traco = { className: 'pa-traco', d: `M${cx - 3.9} 38.4 Q${cx} 30.6 ${cx + 3.9} 38.4`, strokeWidth: 3.6, strokeLinecap: 'round', fill: 'none' }
  const arregalados = (
    <>
      <ellipse className="pa-olhos" cx={cx} cy="34.5" rx="5.2" ry="5.6" />
      <circle className="pa-pupila" cx={cx} cy="34.8" r="2.3" />
    </>
  )
  return (
    <g className={`pa-pisca pa-pisca--${lado}`}>
      <g className="pa-roteiro">
        <rect className="pa-olhos pa-olhos--abertos" x={cx - 3} y="29" width="6" height="12" rx="3" />
        <g className="pa-olhos--arregalados">
          <g className="pa-olho">{arregalados}</g>
        </g>
        <path {...traco} className="pa-olhos--alegres pa-traco" />
      </g>
      <g className="pa-olhos-reacao">
        <path {...traco} data-r="alegres" />
        <g data-r="arregalados">{arregalados}</g>
        <circle data-r="redondos" className="pa-traco" cx={cx} cy="35" r="3.6" strokeWidth="2.4" fill="none" />
      </g>
    </g>
  )
}

export default function Perdidinho({ className, olhos = 'abertos', alvo = false, ref }) {
  const face = `pa${useId().replace(/[^\w-]/g, '')}-face`
  return (
    <svg
      ref={ref}
      className={className ? `pa ${className}` : 'pa'}
      data-olhos={olhos}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={face} x1="0" y1="0" x2="1" y2="1">
          <stop className="pa-luz-a" offset="0" />
          <stop className="pa-luz-b" offset="1" />
        </linearGradient>
      </defs>
      <g className="pa-entrada">
        <g className="pa-sombra-reacao">
          <ellipse className="pa-sombra" cx="29" cy="61.5" rx="17" ry="2.4" />
        </g>
        <g className="pa-gesto">
          <g className="pa-reacao">
            <g className="pa-lado">
              {PROFUNDIDADE.map((d) => (
                <rect key={d} x={6 + d} y={14 - d} width="44" height="44" rx="12" />
              ))}
            </g>
            <path className="pa-aresta" d="M22 10 H44 Q54 10 54 20 V42" strokeWidth="1" strokeOpacity="0.6" fill="none" strokeLinecap="round" />
            <rect x="6" y="14" width="44" height="44" rx="12" fill={`url(#${face})`} />
            <path className="pa-brilho" d="M10.8 22.6 Q11.2 18.6 15.2 18" strokeOpacity="0.28" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <path className="pa-raio" d="M44.6 44.5 L40.4 50.2 H43.2 L41.8 55.2 L46.2 49 H43.4 Z" />
            <g className="pa-olhar">
              <g className="pa-mira">
                {LADOS.map(([lado, cx]) => (
                  <Olho key={lado} lado={lado} cx={cx} />
                ))}
              </g>
            </g>
          </g>
        </g>
      </g>
      {alvo && <rect className="pa-alvo" x="4" y="8" width="52" height="52" fill="none" pointerEvents="all" />}
    </svg>
  )
}
