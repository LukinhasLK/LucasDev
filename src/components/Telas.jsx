// A imagem de cada projeto: telas reais do Park Flash e do Sobra,
// e uma ilustração da tela da cozinha para a Comanda Digital.
import { cozinha, telasSobra } from '../data/perfil'

// Cor de fundo da moldura de cada projeto (classes do CSS).
export const FUNDO = { parkflash: '', sobra: 'f-sobra', comanda: 'f-com' }

function ParkFlash({ grande }) {
  return (
    <>
      <img
        src="/telas/parkflash/fichas-1280.jpg"
        srcSet="/telas/parkflash/fichas-1280.jpg 1280w, /telas/parkflash/fichas.webp 2560w"
        sizes="(min-width: 900px) 70vw, 92vw"
        width="2560"
        height="1600"
        loading="lazy"
        alt="Tela de fichas do Park Flash, com o total de carros e o faturamento do mês"
      />
      {grande && (
        <img
          className="fone"
          src="/telas/parkflash/celular-ficha.webp"
          width="780"
          height="1600"
          loading="lazy"
          alt="Ficha de um turno do Park Flash no celular"
        />
      )}
    </>
  )
}

function Sobra() {
  return (
    <div className="fones">
      {telasSobra.map((tela) => (
        <img key={tela.src} src={tela.src} alt={tela.alt} width="414" height="900" loading="lazy" />
      ))}
    </div>
  )
}

function Comanda({ grande }) {
  return (
    <div className="kds" role="img" aria-label="Ilustração da tela da cozinha, com pedidos em Novo, Fazendo e Pronto">
      {cozinha.map((coluna) => (
        <div key={coluna.estado} style={{ '--st': coluna.cor }}>
          <b>{coluna.estado}</b>
          {coluna.pedidos
            .filter(([, , so]) => grande || so !== 'grande')
            .map(([mesa, pedido]) => (
              <p key={mesa}>
                <strong>{mesa}</strong>
                {pedido}
              </p>
            ))}
        </div>
      ))}
    </div>
  )
}

const TELAS = { parkflash: ParkFlash, sobra: Sobra, comanda: Comanda }

// `grande` é a versão da página do projeto; sem ele, é a miniatura da capa.
export function Tela({ tipo, grande = false }) {
  const Componente = TELAS[tipo]
  return <Componente grande={grande} />
}
