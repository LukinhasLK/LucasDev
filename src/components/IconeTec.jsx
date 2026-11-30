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
