// Logo LR: o pé do L se estende e vira a base que segura o R.
import { LETRAS, R_SIMBOLO } from './logoTracos'

const SIMBOLO = `M9.9 0H28.8V83.6H104V100H9.9Z${R_SIMBOLO}`

// Só o símbolo (usado no celular, onde o nome inteiro não cabe).
export function LogoSimbolo({ className }) {
  return (
    <svg className={className} viewBox="9.9 0 94.1 100" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d={SIMBOLO} />
    </svg>
  )
}

// O nome inteiro. Com `vivo`, ele se recolhe até virar o símbolo quando a página
// rola (a animação fica no CSS, nas classes .tudo, .pe-l, .r-simb e .resto).
export function LogoNome({ className, vivo = false }) {
  return (
    <svg className={className} viewBox="0 0 1456 106" fill="currentColor" aria-hidden="true">
      <g className="tudo">
        <g transform="translate(-9 3)">
          {vivo ? (
            <>
              <path d="M9.9 0H28.8V100H9.9Z" />
              <path className="pe-l" d="M9.9 83.6H104V100H9.9Z" />
              <path className="r-simb" fillRule="evenodd" d={R_SIMBOLO} />
            </>
          ) : (
            <path d="M9.9 0H28.8V83.6H76.1V100H9.9Z" />
          )}
          <g className="resto">
            {LETRAS.map((d, i) => (
              <path key={i} style={{ '--i': i }} d={d} />
            ))}
          </g>
        </g>
      </g>
    </svg>
  )
}
