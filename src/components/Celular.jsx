// Celular Android: barra de status, câmera em furinho e telas empilhadas.
// Só a primeira tela de um celular com `prioridade` carrega de imediato; as demais são lazy.
// As telas ficam umas sobre as outras para poderem ser trocadas com GSAP.
export default function Celular({ telas, className = '', ativa, prioridade = false }) {
  return (
    <div className={`celular ${className}`}>
      <div className="celular-tela">
        <div className="celular-status" aria-hidden="true">
          <span>12:30</span>
          <span className="celular-icones">
            <i className="sinal" />
            <i className="bateria" />
          </span>
        </div>
        {telas.map((t, i) => (
          <img
            key={t.src}
            src={t.src}
            alt={t.alt}
            width="780"
            height="1600"
            loading={prioridade && i === 0 ? 'eager' : 'lazy'}
            fetchPriority={prioridade && i === 0 ? 'high' : 'low'}
            decoding="async"
            aria-hidden={ativa !== undefined && i !== ativa ? true : undefined}
            style={{ zIndex: i + 1 }}
          />
        ))}
      </div>
      <span className="celular-camera" aria-hidden="true" />
    </div>
  )
}
