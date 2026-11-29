import { useEffect, useRef, useState } from 'react'
import Perdidinho from './Perdidinho'
import BalaoGuia from './BalaoGuia'
import { anterior, concluir, falaDaTela, falaDoPasso, fechar, pular, proximo, silenciar, useGuia } from '../lib/guia'
import './../guia.css'
import { criarMovimento, vigiarLado } from '../lib/guiaMovimento'

const ACOES = { anterior, proximo, pular, fechar, silenciar, concluir }
const SAIDA = 300 // ms: a saída é só opacity; o motion-designer pode estender

// Dock do tour (fora do #smooth-wrapper). Ganchos estáveis para o motion-designer:
//   .guia[data-passo][data-lado][data-aberto|data-saindo]   dock inteiro
//   .guia-perdidinho   botão do mascote;  [data-guia-mascote] no <svg> (ref no Perdidinho)
//   .guia-balao > .guia-fala[role=status] > .guia-texto (remontado a cada fala)
//   data-olhos / data-gesto no .guia com a fala atual (passo ou clique)
// Mude data-lado ('direita' | 'esquerda') para o balão sair do celular do Park Flash.
export default function Guia() {
  const { aberto, passo, total, parada } = useGuia()
  const [montado, setMontado] = useState(aberto)
  const [pronto, setPronto] = useState(false)
  const [clique, setClique] = useState(null) // { passo, fala } vinda de falaDaTela()
  const raiz = useRef(null)
  const proximoRef = useRef(null)
  const mascote = useRef(null)
  const mov = useRef(null)
  const vista = useRef(-1) // última `parada` já animada
  const [lado, setLado] = useState('direita')

  useEffect(() => {
    if (aberto) {
      setMontado(true)
      setClique(null)
      // Região viva preenchida depois da montagem; foco em Próximo: ação da pessoa.
      const id = requestAnimationFrame(() => {
        setPronto(true)
        proximoRef.current?.focus({ preventScroll: true })
      })
      return () => cancelAnimationFrame(id)
    }
    const t = setTimeout(() => {
      setMontado(false)
      setPronto(false)
    }, SAIDA)
    return () => clearTimeout(t)
  }, [aberto])

  useEffect(() => setClique(null), [passo])

  // Movimento (guiaMovimento): voo uma vez por abertura; kill ao fechar e no unmount.
  useEffect(() => {
    if (!aberto || !montado || !mascote.current) return
    const m = criarMovimento(mascote.current, raiz.current)
    mov.current = m
    m.entrar()
    vista.current = parada
    m.parada(falaDoPasso(passo))
    return () => {
      m.matar()
      mov.current = null
    }
  }, [aberto, montado]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!mov.current || vista.current === parada) return
    vista.current = parada
    mov.current.parada(falaDoPasso(passo))
  }, [parada]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (clique) mov.current?.parada(clique)
  }, [clique])

  // Park Flash (passo 1, desktop): o dock vai para a esquerda se cobriria o celular.
  useEffect(() => {
    if (aberto && montado && passo === 1) return vigiarLado(raiz.current, setLado)
  }, [aberto, montado, passo])

  // Reserva o espaço da faixa: --guia-h no <html> (scroll-padding e padding do #conteudo).
  useEffect(() => {
    const el = raiz.current
    if (!aberto || !el) return
    const html = document.documentElement
    const medir = () => html.style.setProperty('--guia-h', `${el.offsetHeight}px`)
    medir()
    html.classList.add('guia-ativo')
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => {
      ro.disconnect()
      html.classList.remove('guia-ativo')
      html.style.removeProperty('--guia-h')
    }
  }, [aberto, montado])

  if (!montado) return null

  const fala = clique?.fala ? clique : falaDoPasso(passo)
  return (
    <aside
      ref={raiz}
      className="guia"
      aria-labelledby="guia-titulo"
      data-passo={passo}
      data-lado={passo === 1 ? lado : 'direita'}
      data-olhos={fala.olhos}
      data-gesto={fala.gesto ?? undefined}
      data-aberto={aberto ? '' : undefined}
      data-saindo={aberto ? undefined : ''}
    >
      <button
        type="button"
        className="guia-perdidinho"
        aria-label="Comentar esta parte da página"
        onClick={() => {
          const f = falaDaTela()
          if (f) setClique(f)
        }}
      >
        <Perdidinho ref={mascote} className="guia-svg" olhos={fala.olhos} />
      </button>
      <BalaoGuia passo={passo} total={total} texto={fala.fala} pronto={pronto} acoes={ACOES} proximoRef={proximoRef} />
    </aside>
  )
}
