// Roteador mínimo: cada área do site tem o seu endereço (/sobre, /cursos...),
// sem recarregar a página. Usa a History API do navegador, sem biblioteca.
import { useSyncExternalStore } from 'react'

const ouvintes = new Set()
const posicoes = new Map() // rolagem guardada de cada entrada do histórico
let chave = history.state?.chave ?? 0
// 'carga' = primeira abertura, 'link' = clique num link, 'historico' = voltar/avançar
let ultima = { tipo: 'carga', y: 0 }

history.scrollRestoration = 'manual'
if (history.state?.chave == null) history.replaceState({ chave }, '')

const lerCaminho = () => window.location.pathname.replace(/\/+$/, '') || '/'
const avisar = () => ouvintes.forEach((f) => f())

window.addEventListener('popstate', () => {
  posicoes.set(chave, window.scrollY)
  chave = history.state?.chave ?? 0
  ultima = { tipo: 'historico', y: posicoes.get(chave) ?? 0 }
  avisar()
})

function assinar(f) {
  ouvintes.add(f)
  return () => ouvintes.delete(f)
}

export const useCaminho = () => useSyncExternalStore(assinar, lerCaminho)

// Como a página atual foi aberta, para decidir a rolagem e o foco depois de desenhar.
export const ultimaNavegacao = () => ultima

export function navegar(para) {
  if (para === lerCaminho()) {
    window.scrollTo({ top: 0 })
    return
  }
  posicoes.set(chave, window.scrollY)
  chave = Date.now()
  history.pushState({ chave }, '', para)
  ultima = { tipo: 'link', y: 0 }
  avisar()
}

// Link interno. Ctrl/Cmd+clique e botão do meio continuam abrindo em nova aba.
export function Link({ href, onClick, ...props }) {
  function aoClicar(e) {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navegar(href)
  }
  return <a href={href} onClick={aoClicar} {...props} />
}
