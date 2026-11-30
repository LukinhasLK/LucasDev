import { useEffect, useRef, useState } from 'react'
import Perdidinho from './Perdidinho'
import BalaoGuia from './BalaoGuia'
import { falarAgora, fecharFala, reativar, silenciar, useGuia } from '../lib/guia'
import { guia as texto } from '../data/perfil'
import './../guia.css'
import { criarMovimento, vigiarLado } from '../lib/guiaMovimento'
import { ouvir } from '../lib/reacoes'

// Dock do Perdidinho que comenta ao rolar (fora do #smooth-wrapper). Ganchos estáveis:
//   aside.guia[data-lado][data-fala][data-silenciado][data-origem][data-versao][data-secao]
//     data-olhos / data-gesto = fala atual; data-versao sobe a cada fala (auto ou clique)
//   .guia-perdidinho (botão) > svg.guia-svg  (ref para o movimento)
//   .guia-balao > .guia-fala > .guia-texto (remontado a cada fala); só existe com fala
// data-lado 'direita' | 'esquerda': no Park Flash o balão sai do celular do palco.
export default function Guia() {
  const g = useGuia()
  const { visivel, fala, secao, origem, silenciado, versao } = g
  const raiz = useRef(null)
  const mascote = useRef(null)
  const mov = useRef(null)
  const ultima = useRef(0)
  const [lado, setLado] = useState('direita')
  const temFala = Boolean(fala) && !silenciado

  // Movimento: um por montagem (kill no unmount e no StrictMode).
  useEffect(() => {
    if (!visivel || !mascote.current) return
    const m = criarMovimento(mascote.current)
    mov.current = m
    m.entrar()
    return () => {
      m.matar()
      mov.current = null
    }
  }, [visivel])

  // Ideia 2: olhos seguem o link [data-perdidinho-olha] (guia.js só emite visível e não silenciado).
  // olharLink/soltarOlhar são do motion-designer; no-op enquanto não existirem.
  useEffect(() => {
    const a = ouvir('olhar', ({ el }) => mov.current?.olharLink?.(el))
    const b = ouvir('olhar-fim', () => mov.current?.soltarOlhar?.())
    return () => {
      a()
      b()
    }
  }, [])

  // Silenciado: dorme; ao reativar, acorda com uma piscadela (antes da fala que vem junto).
  useEffect(() => {
    mov.current?.silencio(silenciado)
  }, [silenciado, visivel])

  // Barra data-guia-atual no título da seção só enquanto há fala.
  useEffect(() => {
    mov.current?.destacar(temFala ? secao : null)
  }, [temFala, secao, visivel])

  // Olhar e gesto a cada fala nova (auto ou clique).
  useEffect(() => {
    if (!mov.current || !versao || ultima.current === versao) return
    ultima.current = versao
    mov.current.parada({ olhos: g.olhos, gesto: g.gesto, olhar: g.olhar })
  }, [versao]) // eslint-disable-line react-hooks/exhaustive-deps

  // Park Flash: o balão vai para a esquerda se cobriria o celular do palco.
  const noPalco = visivel && secao === '#park-flash'
  useEffect(() => {
    if (noPalco) return vigiarLado(raiz.current, setLado)
    setLado('direita')
  }, [noPalco])

  // --guia-h só reserva espaço enquanto há fala.
  useEffect(() => {
    const el = raiz.current
    if (!temFala || !el) return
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
  }, [temFala])

  if (!visivel) return null

  const B = texto.botoes
  return (
    <aside
      ref={raiz}
      className="guia"
      aria-label={texto.titulo}
      data-lado={lado}
      data-fala={temFala ? '' : undefined}
      data-silenciado={silenciado ? '' : undefined}
      data-origem={origem}
      data-versao={versao}
      data-secao={secao ?? undefined}
      data-olhos={g.olhos}
      data-gesto={g.gesto ?? undefined}
    >
      <button
        type="button"
        className="guia-perdidinho"
        aria-label={silenciado ? B.reativarAria : 'Perdidinho: comentar esta parte'}
        onClick={() => (silenciado ? reativar() : falarAgora())}
      >
        <Perdidinho ref={mascote} className="guia-svg" olhos={g.olhos} />
      </button>
      {temFala && <BalaoGuia fala={fala} origem={origem} versao={versao} aoFechar={fecharFala} aoSilenciar={silenciar} />}
    </aside>
  )
}
