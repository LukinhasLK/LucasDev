import { useEffect, useLayoutEffect } from 'react'
import Rodape from './components/Rodape'
import Topo from './components/Topo'
import { useAviso } from './lib/email'
import { ultimaNavegacao, useCaminho } from './lib/roteador'
import NaoEncontrada from './pages/NaoEncontrada'
import { ROTAS } from './rotas'

const SITE = 'https://lucas-dev10.vercel.app'

const PERDIDA = {
  pagina: NaoEncontrada,
  titulo: 'Página não encontrada · Lucas Rodrigues',
  resumo: 'Esta página não existe.',
}

function definirMeta(seletor, atributo, valor) {
  document.querySelector(seletor)?.setAttribute(atributo, valor)
}

export default function App() {
  const caminho = useCaminho()
  const rota = ROTAS[caminho] ?? PERDIDA
  const existe = rota !== PERDIDA
  const aviso = useAviso()
  const Pagina = rota.pagina

  // Aba do navegador e buscadores acompanham a página aberta.
  useEffect(() => {
    document.title = rota.titulo
    definirMeta('meta[name="description"]', 'content', rota.resumo)
    definirMeta('link[rel="canonical"]', 'href', SITE + caminho)
    definirMeta('meta[property="og:url"]', 'content', SITE + caminho)
    definirMeta('meta[name="robots"]', 'content', existe ? 'index, follow' : 'noindex')
  }, [caminho, rota, existe])

  // Ao trocar de página: link novo começa do topo; "voltar" devolve a rolagem
  // de onde a pessoa estava.
  useLayoutEffect(() => {
    const { tipo, y } = ultimaNavegacao()
    if (tipo !== 'carga') window.scrollTo(0, y)
  }, [caminho])

  // Depois de um link, o foco vai para o título da página (para leitores de tela).
  // É um efeito comum de propósito: ele roda depois de o menu de tela cheia
  // liberar a página, e uma página bloqueada não aceita foco.
  useEffect(() => {
    if (ultimaNavegacao().tipo === 'link') document.querySelector('#conteudo h1')?.focus({ preventScroll: true })
  }, [caminho])

  function pularParaConteudo(e) {
    e.preventDefault()
    document.getElementById('conteudo').focus()
  }

  return (
    <>
      <a className="pular" href="#conteudo" onClick={pularParaConteudo}>
        Pular para o conteúdo
      </a>
      <Topo />
      <main id="conteudo" tabIndex={-1}>
        {/* A chave faz cada página começar do zero, com a animação de entrada. */}
        <Pagina key={caminho} {...rota.props} />
      </main>
      <Rodape />
      <div className={`aviso ${aviso ? 'on' : ''}`} role="status">
        {aviso}
      </div>
    </>
  )
}
