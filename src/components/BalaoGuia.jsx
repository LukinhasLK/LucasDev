import { guia } from '../data/perfil'

const B = guia.botoes

function IconeX() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
      <path d="M3.5 3.5l9 9m0-9l-9 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  )
}

// Balão: fala, × (fecha esta fala) e Silenciar. Só existe enquanto há fala.
// Falas automáticas não são anunciadas (o conteúdo já está na página); só a pedida
// por clique vai para uma região role=status, e a cópia visível some para o leitor.
export default function BalaoGuia({ fala, origem, versao, aoFechar, aoSilenciar }) {
  const clique = origem === 'clique'
  return (
    <div className="guia-balao">
      <p className="guia-fala" aria-hidden={clique ? 'true' : undefined}>
        <span className="guia-texto" key={versao}>
          {fala}
        </span>
      </p>
      {clique && (
        <p className="sr-only" role="status">
          {fala}
        </p>
      )}
      <button type="button" className="guia-fechar" aria-label={B.fecharAria} onClick={aoFechar}>
        <IconeX />
      </button>
      <button type="button" className="guia-silenciar" onClick={aoSilenciar}>
        {B.silenciar}
      </button>
    </div>
  )
}
