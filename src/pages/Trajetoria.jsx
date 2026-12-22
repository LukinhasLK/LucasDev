import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Abertura, Fecho } from '../components/Partes'
import { trajetoria } from '../data/perfil'
import { useMidia } from '../lib/midia'
import { useMovimento } from '../lib/movimento'

// Quanto a imagem da estrada desliza de uma parada para a próxima
// (em % da largura da própria imagem, que é mais larga que a moldura).
const PASSO = 20.6

// Tela grande: a cena inteira (imagem + paradas) fica presa enquanto a rolagem move a estrada.
const TELA_GRANDE = '(min-width:900px) and (min-height:640px), (min-width:720px) and (min-height:820px)'
// Celular em pé: só a imagem fica presa no alto e as paradas passam por baixo (igual ao CSS).
const CELULAR = '(max-width:719px) and (min-height:600px)'

const limitar = (n) => Math.min(1, Math.max(0, n))
// Sai devagar, anda e chega devagar.
const suave = (t) => t * t * (3 - 2 * t)
// Altura da barra do topo do site, que fica sempre visível.
const alturaDoTopo = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topo')) || 84

export default function Trajetoria() {
  const [atual, setAtual] = useState(0)
  const [cabe, setCabe] = useState(true)
  const movimento = useMovimento()
  const telaGrande = useMidia(TELA_GRANDE)
  const celular = useMidia(CELULAR)
  const trilho = useRef(null)
  const cena = useRef(null)
  const estrada = useRef(null)
  const lista = useRef(null)
  const ultima = trajetoria.paradas.length - 1

  // Como a página se comporta:
  // 'presa'  = a cena fica parada na tela e a rolagem leva a estrada de parada em parada
  // 'pilha'  = a imagem fica presa no alto e a estrada acompanha as paradas que passam
  // 'clique' = nada anda sozinho; a pessoa escolhe a parada (movimento pausado ou tela baixa)
  const modo = !movimento ? 'clique' : telaGrande && cabe ? 'presa' : celular ? 'pilha' : 'clique'

  // Se as paradas não couberem na tela junto com a imagem, a cena não fica presa.
  useLayoutEffect(() => {
    if (modo === 'presa' && cena.current.scrollHeight > cena.current.clientHeight + 1) setCabe(false)
  }, [modo])

  // Quando a janela muda de tamanho, vale tentar de novo.
  useEffect(() => {
    const tentar = () => setCabe(true)
    window.addEventListener('resize', tentar)
    return () => window.removeEventListener('resize', tentar)
  }, [])

  // Em que ponto da viagem a rolagem está: 0 = primeira parada, 1 = segunda, e assim por diante.
  function ponto() {
    const topo = alturaDoTopo()
    if (modo === 'presa') {
      const caixa = trilho.current.getBoundingClientRect()
      const curso = caixa.height - cena.current.offsetHeight
      const andado = curso > 0 ? limitar((topo - caixa.top) / curso) * ultima : 0
      const i = Math.min(Math.floor(andado), ultima - 1)
      // Fica um instante em cada parada antes de seguir viagem.
      return i + suave(limitar((andado - i - 0.1) / 0.8))
    }
    const topos = [...lista.current.children].map((item) => item.getBoundingClientRect().top)
    const linha = linhaDeChegada(topo)
    if (linha >= topos[ultima]) return ultima
    for (let i = ultima - 1; i >= 0; i--) {
      if (linha >= topos[i]) return i + suave((linha - topos[i]) / (topos[i + 1] - topos[i]))
    }
    return 0
  }

  // No celular: a altura da tela em que uma parada "chega", logo abaixo da imagem presa.
  // Assim a estrada só começa a andar depois que a imagem já parou no alto.
  function linhaDeChegada(topo) {
    return topo + estrada.current.offsetHeight + 40
  }

  // Com a rolagem ligada, a posição da estrada é escrita direto no elemento a cada quadro,
  // sem redesenhar a página inteira. Só a parada atual passa pelo React.
  useEffect(() => {
    if (modo === 'clique') return undefined
    const itens = [...lista.current.children]
    let pedido = 0

    function medir() {
      pedido = 0
      // A janela pode ter encolhido: se as paradas deixaram de caber, a cena solta.
      if (modo === 'presa' && cena.current.scrollHeight > cena.current.clientHeight + 1) {
        setCabe(false)
        return
      }
      const p = ponto()
      estrada.current.style.setProperty('--x', `${-PASSO * p}%`)
      // --p é o quanto a linha de cada parada já encheu (0 a 1).
      itens.forEach((item, i) => item.style.setProperty('--p', limitar(p - i + 1)))
      setAtual(Math.round(p))
    }
    const pedir = () => {
      if (!pedido) pedido = requestAnimationFrame(medir)
    }

    medir()
    window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', pedir)
    return () => {
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', pedir)
      cancelAnimationFrame(pedido)
      itens.forEach((item) => item.style.removeProperty('--p'))
    }
    // Só o modo importa aqui: `ponto` lê o resto direto dos elementos da página.
  }, [modo])

  // Sem rolagem ligada, a estrada vai para a parada que a pessoa escolheu.
  useEffect(() => {
    if (modo === 'clique') estrada.current.style.setProperty('--x', `${-PASSO * atual}%`)
  }, [modo, atual])

  function irPara(i) {
    if (modo === 'clique') {
      setAtual(i)
      return
    }
    // Com a rolagem ligada, o botão leva a página até o ponto em que a estrada chega nessa parada.
    const topo = alturaDoTopo()
    let destino
    if (modo === 'presa') {
      const caixa = trilho.current.getBoundingClientRect()
      const curso = caixa.height - cena.current.offsetHeight
      destino = window.scrollY + caixa.top - topo + (curso * i) / ultima
    } else {
      destino = window.scrollY + lista.current.children[i].getBoundingClientRect().top - linhaDeChegada(topo) + 1
    }
    window.scrollTo({ top: destino, behavior: 'smooth' })
  }

  return (
    <section className="pagina">
      <Abertura titulo={trajetoria.titulo} texto={trajetoria.texto} />

      <div ref={trilho} className={`trilho ${modo === 'clique' ? '' : 'rola'} ${modo === 'presa' ? 'presa' : ''}`}>
        <div ref={cena} className="cena">
          <div ref={estrada} className="estrada entra" aria-hidden="true">
            <img src={trajetoria.imagem} alt="" width="2048" height="1152" />
          </div>

          <ol ref={lista} className="paradas">
            {trajetoria.paradas.map((parada, i) => (
              <li key={parada.titulo}>
                <button type="button" className="parada" aria-current={i === atual ? 'step' : undefined} onClick={() => irPara(i)}>
                  <span className="meta">{parada.ano}</span>
                  <strong>{parada.titulo}</strong>
                  <span className="s">{parada.texto}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <Fecho {...trajetoria.fecho} />
    </section>
  )
}
