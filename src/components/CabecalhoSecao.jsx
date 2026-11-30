// Cabeçalho de seção: rota em mono (verbo + caminho) e o título.
export default function CabecalhoSecao({ verbo = 'GET', rota, id, children, className = '' }) {
  return (
    <header className={`sec-head revela ${className}`}>
      <p className="route mono">
        <span className="verb">{verbo}</span> {rota}
      </p>
      <h2 id={id}>{children}</h2>
    </header>
  )
}
