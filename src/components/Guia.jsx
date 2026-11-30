import { useEffect, useRef, useState } from 'react'
import Perdidinho from './Perdidinho'
import BalaoGuia from './BalaoGuia'
import { falarAgora, fecharFala, reativar, silenciar, useGuia } from '../lib/guia'
import { guia as texto } from '../data/perfil'
import './../guia.css'
import { criarMovimento, vigiarLado } from '../lib/guiaMovimento'
import { ouvir } from '../lib/reacoes'

// Perdidinho guia que comenta ao rolar (fora do #smooth-wrapper). Ganchos estáveis:
//   aside.guia[data-lado][data-fala][data-silenciado][data-origem][data-versao][data-secao][data-pouso]
//     data-pouso: 'cima' | 'baixo' | 'lado' (+ ' esq') enquanto pousado num título
//       (desktop >= 900 px; posição escolhida para não cobrir conteúdo, ver guiaMovimento)
//   .guia-perdidinho (botão) > svg.guia-svg
//   .guia-balao > .guia-fala > .guia-texto (remontado a cada fala); só existe com fala
//     e depois do voo (no desktop o balão abre quando ele pousa no título).
// data-lado 'direita' | 'esquerda': no Park Flash o canto troca se cobriria o celular do palco.
// Nome fixo do botão (o desenho é aria-hidden: "!", "?" e "zz" nunca entram no nome).
const NOME_GUIA = 'Perdidinho, o guia do site'

export default function Guia() {
  const g = useGuia()
  const { visivel, fala, secao, origem, silenciado, versao } = g
  const raiz = useRef(null)
  const botao = useRef(null)
  const mascote = useRef(null)
  const mov = useRef(null)
  const ultima = useRef(0)
  const [lado, setLado] = useState('direita')
  const [pouso, setPouso] = useState(null)
  const [balao, setBalao] = useState(false)
  const temFala = Boolean(fala) && !silenciado
  const mostraBalao = temFala && balao

  // Movimento: um por montagem (kill no unmount e no StrictMode).
  useEffect(() => {
    if (!visivel || !mascote.current || !raiz.current || !botao.current) return
    const m = criarMovimento(mascote.current, {
      raiz: raiz.current,
      botao: botao.current,
      aoPouso: setPouso,
      aoBalao: setBalao,
      aoSair: fecharFala,
    })
    mov.current = m
    m.entrar()
    m.silencio(silenciado)
    return () => {
      m.matar()
      mov.current = null
      ultima.current = 0
    }
  }, [visivel]) // eslint-disable-line react-hooks/exhaustive-deps

  // Olhos seguem o link [data-perdidinho-olha] (guia.js só emite visível e não silenciado).
  useEffect(() => {
    const a = ouvir('olhar', ({ el }) => mov.current?.olharLink(el))
    const b = ouvir('olhar-fim', () => mov.current?.soltarOlhar())
    return () => {
      a()
      b()
    }
  }, [])

  // Silenciado: dorme; ao reativar, acorda com uma piscada.
  useEffect(() => {
    mov.current?.silencio(silenciado)
  }, [silenciado])

  // Fala nova (auto ou clique): voa até o título (desktop) e abre o balão; sem fala: volta.
  useEffect(() => {
    const m = mov.current
    if (!m) return
    if (!temFala) {
      m.voltar()
      return
    }
    if (ultima.current === versao) return
    ultima.current = versao
    m.falar({ secao, texto: fala, origem, olhos: g.olhos, gesto: g.gesto, olhar: g.olhar })
  }, [temFala, versao, visivel]) // eslint-disable-line react-hooks/exhaustive-deps

  // Park Flash: o canto vai para a esquerda se cobriria o celular do palco.
  const noPalco = visivel && secao === '#park-flash'
  useEffect(() => {
    if (noPalco) return vigiarLado(raiz.current, setLado)
    setLado('direita')
  }, [noPalco])

  // --guia-h só reserva espaço enquanto o balão está no canto (não quando pousado).
  useEffect(() => {
    const el = raiz.current
    if (!mostraBalao || pouso || !el) return
    const html = document.documentElement
    const medir = () => {
      const b = el.querySelector('.guia-balao')?.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      const topo = Math.min(r.top, b?.top ?? r.top)
      html.style.setProperty('--guia-h', `${Math.max(0, Math.round(innerHeight - topo))}px`)
    }
    medir()
    html.classList.add('guia-ativo')
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    const b = el.querySelector('.guia-balao')
    if (b) ro.observe(b)
    return () => {
      ro.disconnect()
      html.classList.remove('guia-ativo')
      html.style.removeProperty('--guia-h')
    }
  }, [mostraBalao, pouso])

  if (!visivel) return null

  const B = texto.botoes
  // × devolve o foco ao Perdidinho (o botão some junto com o balão).
  const fechar = () => {
    fecharFala()
    botao.current?.focus({ preventScroll: true })
  }
  return (
    <aside
      ref={raiz}
      className="guia"
      aria-label={texto.titulo}
      data-lado={lado}
      data-fala={mostraBalao ? '' : undefined}
      data-silenciado={silenciado ? '' : undefined}
      data-origem={origem}
      data-versao={versao}
      data-secao={secao ?? undefined}
      data-pouso={pouso ?? undefined}
      data-olhos={g.olhos}
      data-gesto={g.gesto ?? undefined}
    >
      <button
        ref={botao}
        type="button"
        className="guia-perdidinho"
        data-pa-proprio=""
        aria-label={silenciado ? `${NOME_GUIA} (silenciado): reativar` : `${NOME_GUIA}: comentar esta parte`}
        onClick={() => (silenciado ? reativar() : falarAgora())}
      >
        <Perdidinho ref={mascote} className="guia-svg" destino="guia" />
      </button>
      {mostraBalao && <BalaoGuia fala={fala} origem={origem} versao={versao} aoFechar={fechar} aoSilenciar={silenciar} />}
    </aside>
  )
}
