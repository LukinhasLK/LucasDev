import { guia } from '../data/perfil'

const B = guia.botoes
// No celular, "Pular tour" vira "Pular" (o resto some por CSS)
const [pularCurto, ...pularResto] = B.pular.split(' ')

function IconeX() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
      <path d="M3.5 3.5l9 9m0-9l-9 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  )
}

// Balão do guia: título oculto, fala em região viva, progresso e controles.
// Ordem no DOM: fala, progresso, Anterior, Próximo/Concluir, Pular, Fechar, silenciar.
export default function BalaoGuia({ passo, total, texto, pronto, acoes, proximoRef }) {
  const ultimo = passo >= total
  const progresso = passo === 0 ? guia.progressoAbertura : `Passo ${passo} de ${total}`
  return (
    <div className="guia-balao">
      <h2 className="sr-only" id="guia-titulo">
        {guia.titulo}
      </h2>
      <p className="guia-fala" role="status" aria-live="polite" aria-atomic="true">
        {pronto && (
          <>
            {passo > 0 && <span className="sr-only">{`Passo ${passo} de ${total}. `}</span>}
            <span className="guia-texto" key={passo + texto}>
              {texto}
            </span>
          </>
        )}
      </p>
      <p className="guia-progresso">
        <span className="guia-barra" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <i key={i} data-cheio={i < passo ? '' : undefined} />
          ))}
        </span>
        <span className="guia-passo-texto">{progresso}</span>
      </p>
      <div className="guia-botoes">
        {passo > 0 && (
          <button type="button" className="guia-btn" onClick={acoes.anterior}>
            {B.anterior}
          </button>
        )}
        <button type="button" className="guia-btn guia-btn--azul" ref={proximoRef} onClick={acoes.proximo}>
          {ultimo ? B.concluir : B.proximo}
        </button>
        {!ultimo && (
          <button type="button" className="guia-btn guia-pular" onClick={acoes.pular}>
            {pularCurto}
            {pularResto.length > 0 && <span className="guia-pular-resto">{' ' + pularResto.join(' ')}</span>}
          </button>
        )}
        <button type="button" className="guia-btn guia-fechar" aria-label={B.fecharAria} onClick={acoes.fechar}>
          <IconeX />
        </button>
      </div>
      <button type="button" className="guia-silenciar" onClick={acoes.silenciar}>
        {B.silenciar}
      </button>
    </div>
  )
}
