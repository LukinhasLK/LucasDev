// Fundo do Hero: constelação original em traço fino (órbitas concêntricas e nós ligados,
// lida como cliente → API → banco). SVG estático, decorativo, sem imagem nem animação.
// A máscara radial faz o desenho sumir nas bordas.
const NOS = [
  [600, 120],
  [905, 235],
  [1010, 470],
  [870, 700],
  [610, 790],
  [335, 690],
  [190, 455],
  [315, 215],
]
const LIGACOES = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 0],
  [0, 3],
  [2, 6],
  [1, 5],
]
const ORBITAS = [150, 250, 350, 470]

export default function HeroConstelacao() {
  return (
    <div className="hero-bg" aria-hidden="true">
      <svg viewBox="0 0 1200 900" focusable="false">
        <defs>
          <radialGradient id="hc-fade" cx="50%" cy="50%" r="50%">
            <stop offset="0.35" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="hc-mask">
            <rect width="1200" height="900" fill="url(#hc-fade)" />
          </mask>
        </defs>
        <g mask="url(#hc-mask)" fill="none" strokeWidth="0.75">
          <g stroke="var(--line)">
            {ORBITAS.map((r) => (
              <circle key={r} cx="600" cy="450" r={r} />
            ))}
          </g>
          <g stroke="var(--ok-fill)" strokeOpacity="0.3">
            {LIGACOES.map(([a, b]) => (
              <line key={`${a}-${b}`} x1={NOS[a][0]} y1={NOS[a][1]} x2={NOS[b][0]} y2={NOS[b][1]} />
            ))}
          </g>
          {NOS.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="9" stroke="var(--ok-fill)" strokeOpacity="0.3" fill="var(--bg)" />
              <circle cx={x} cy={y} r="2.5" fill="var(--ok-fill)" fillOpacity="0.45" stroke="none" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}
