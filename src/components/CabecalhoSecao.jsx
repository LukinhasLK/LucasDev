import '../secoes.css'

// Cabeçalho de seção: etiqueta fina em mono ("01 · Projetos"), título em serifa e uma linha de apoio.
// A entrada (fade) é feita pela seção que o usa, via useFade, marcando [data-fade].
export default function CabecalhoSecao({ numero, rotulo, id, subtitulo, children, className = '' }) {
  return (
    <header className={`sec-head ${className}`}>
      {rotulo && (
        <p className="sec-eyebrow" data-fade>
          {numero && (
            <>
              <span className="sec-num">{numero}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          {rotulo}
        </p>
      )}
      <h2 id={id} data-fade>
        {children}
      </h2>
      {subtitulo && (
        <p className="sec-sub" data-fade>
          {subtitulo}
        </p>
      )}
    </header>
  )
}
