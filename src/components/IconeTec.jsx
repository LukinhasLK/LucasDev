import { ICONES, LOGOS_STACK, GITHUB } from './icones'
import { JAVA_MONO } from './iconeJava'

// Cor de fundo (chip, cartão) de cada tecnologia: só preenchimento, o ícone e o texto ficam em tinta.
export const COR_TEC = {
  Java: 'var(--amber)',
  'Spring Boot': 'var(--coral)',
  PostgreSQL: 'var(--blue)',
  JWT: 'var(--ok-soft)',
  'Spring Data JPA': 'var(--surface-2)',
  Flyway: 'var(--coral)',
  Docker: 'var(--blue)',
}

// Logo da tecnologia em uma cor só (currentColor). Sem logo: não desenha nada.
export function IconeTec({ nome }) {
  if (nome === 'GitHub') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
        <path d={GITHUB} />
      </svg>
    )
  }
  if (nome === 'Java') {
    return (
      <svg viewBox={JAVA_MONO.viewBox} aria-hidden="true" focusable="false" fill="currentColor">
        {JAVA_MONO.paths.map((d) => (
          <path key={d.slice(0, 24)} d={d} />
        ))}
      </svg>
    )
  }
  let ic = LOGOS_STACK[nome]
  if (!ic) return null
  if (ic.ref) ic = ICONES[ic.ref]
  if (!ic?.path) return null
  return (
    <svg viewBox={ic.viewBox || '0 0 24 24'} aria-hidden="true" focusable="false" fill="currentColor">
      <path d={ic.path} />
    </svg>
  )
}

// ─── Adesivos do Hero ───────────────────────────────────────────────
// Pictograma colorido com contorno branco grosso, como um adesivo. O contorno é a
// mesma figura desenhada antes, em branco e com traço largo (classe .ad-contorno no
// hero-tokens.css); a sombra é um drop-shadow estático. Logos reais saem de icones.js
// e iconeJava.js; API, cadeado e relatórios são desenhos simples (viewBox 32).
const JAVA_CORES = ['#5382A1', '#E76F00', '#5382A1', '#E76F00', '#5382A1'] // xícara azul, vapor laranja

function formasJava() {
  return JAVA_MONO.paths.map((d, i) => <path key={i} d={d} fill={JAVA_CORES[i]} />)
}

function formasLogo(nome) {
  const ic = LOGOS_STACK[nome]
  return <path d={ic.path} fill={ic.cor} />
}

// viewBox, espessura do contorno (unidades do viewBox) e as formas.
const ADESIVOS = {
  api: {
    vb: '0 0 32 32',
    c: 4.2,
    formas: () => (
      <>
        <rect x="3.5" y="5" width="25" height="22" rx="6.5" fill="#7B61FF" />
        <path
          d="M13.2 10.6c-2 0-2.6 1-2.6 2.6v.9c0 1.1-.6 1.9-1.9 1.9 1.3 0 1.9.8 1.9 1.9v.9c0 1.6.6 2.6 2.6 2.6M18.8 10.6c2 0 2.6 1 2.6 2.6v.9c0 1.1.6 1.9 1.9 1.9-1.3 0-1.9.8-1.9 1.9v.9c0 1.6-.6 2.6-2.6 2.6"
          fill="none"
          stroke="#fff"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  login: {
    vb: '0 0 32 32',
    c: 4.2,
    formas: () => (
      <>
        <path
          d="M10.6 14.5v-4a5.4 5.4 0 0 1 10.8 0v4"
          fill="none"
          stroke="#8E97A3"
          strokeWidth="3.4"
          strokeLinecap="round"
          style={{ '--sw': 3.4 }}
        />
        <rect x="5.5" y="13" width="21" height="15.5" rx="4.2" fill="#FFC23D" />
        <circle cx="16" cy="19.4" r="2.3" fill="#7A4E00" />
        <rect x="15" y="20" width="2" height="4.4" rx="1" fill="#7A4E00" />
      </>
    ),
  },
  relatorio: {
    vb: '0 0 32 32',
    c: 4,
    formas: () => (
      <>
        <g transform="rotate(-10 12 14)">
          <rect x="4.5" y="4" width="15" height="19.5" rx="2.6" fill="#F0443A" />
          <path d="M8 9.5h8M8 13h6" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        </g>
        <rect x="12.5" y="10" width="15.5" height="18.5" rx="2.6" fill="#1F9D55" />
        <path d="M12.5 16h15.5M12.5 22h15.5M19.5 10v18.5" stroke="#fff" strokeWidth="1.5" />
      </>
    ),
  },
  Java: { vb: '0 0 128 128', c: 17, formas: formasJava },
  'Java 21': {
    vb: '0 0 128 128',
    c: 17,
    formas: () => (
      <>
        {formasJava()}
        <circle cx="96" cy="96" r="27" fill="#5382A1" />
        <text
          x="96"
          y="106.5"
          textAnchor="middle"
          fontSize="30"
          fontWeight="800"
          fill="#fff"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          21
        </text>
      </>
    ),
  },
  'Spring Boot': { vb: '0 0 24 24', c: 3.6, formas: () => formasLogo('Spring Boot') },
  // Pictograma próprio (o logo oficial do JPA é cinza e some ao lado do Spring):
  // banco de dados verde com a folha do Spring.
  'Spring Data JPA': {
    vb: '0 0 32 32',
    c: 4.2,
    formas: () => (
      <>
        <path d="M5 8.5C5 5.9 9.9 4 16 4s11 1.9 11 4.5v15c0 2.6-4.9 4.5-11 4.5S5 26.1 5 23.5z" fill="#6DB33F" />
        <ellipse cx="16" cy="8.5" rx="11" ry="4.5" fill="#8FD05F" />
        <path d="M5 15.5c0 2.6 4.9 4.5 11 4.5s11-1.9 11-4.5" fill="none" stroke="#fff" strokeWidth="1.6" />
        <path d="M20.5 22.6c-3.6.4-6.1-1.6-5.7-4.9 2.6-.3 5.6.9 5.7 4.9z" fill="#fff" />
      </>
    ),
  },
  PostgreSQL: { vb: '0 0 24 24', c: 3.6, formas: () => formasLogo('PostgreSQL') },
  Flyway: { vb: '0 0 24 24', c: 3.6, formas: () => formasLogo('Flyway') },
  Docker: { vb: '0 0 24 24', c: 3.6, formas: () => formasLogo('Docker') },
}

export function Adesivo({ tipo }) {
  const a = ADESIVOS[tipo]
  if (!a) return null
  const formas = a.formas()
  return (
    <svg viewBox={a.vb} aria-hidden="true" focusable="false" style={{ '--c': a.c }} overflow="visible">
      <g className="ad-contorno">{formas}</g>
      {formas}
    </svg>
  )
}
