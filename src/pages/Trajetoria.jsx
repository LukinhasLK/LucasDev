import { useState } from 'react'
import { Abertura, Fecho } from '../components/Partes'
import { trajetoria } from '../data/perfil'

// Quanto a imagem da estrada desliza para mostrar cada parada
// (em % da largura da própria imagem, que é mais larga que a moldura).
const POSICAO = ['0%', '-20.6%', '-41.2%']

export default function Trajetoria() {
  const [atual, setAtual] = useState(0)

  return (
    <section className="pagina">
      <Abertura titulo={trajetoria.titulo} texto={trajetoria.texto} />

      <div className="estrada entra" aria-hidden="true" style={{ '--x': POSICAO[atual] }}>
        <img src={trajetoria.imagem} alt="" width="2048" height="1152" />
      </div>

      <ol className="paradas">
        {trajetoria.paradas.map((parada, i) => (
          <li key={parada.titulo}>
            <button type="button" className="parada" aria-pressed={i === atual} onClick={() => setAtual(i)}>
              <span className="meta">{parada.ano}</span>
              <strong>{parada.titulo}</strong>
              <span className="s">{parada.texto}</span>
            </button>
          </li>
        ))}
      </ol>

      <Fecho {...trajetoria.fecho} />
    </section>
  )
}
