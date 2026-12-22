// "Enviar e-mail": o endereço só é montado no clique, para não ficar
// exposto no HTML. Se nenhum aplicativo de e-mail abrir, o endereço é
// copiado e um aviso aparece no pé da tela.
import { useSyncExternalStore } from 'react'
import { montarEmail, perfil } from '../data/perfil'
import { copiarTexto } from './copiar'

const ouvintes = new Set()
let texto = ''
let relogio

function mostrar(novo, tempo = 4000) {
  texto = novo
  ouvintes.forEach((f) => f())
  clearTimeout(relogio)
  relogio = setTimeout(() => {
    texto = ''
    ouvintes.forEach((f) => f())
  }, tempo)
}

function assinar(f) {
  ouvintes.add(f)
  return () => ouvintes.delete(f)
}

export const useAviso = () => useSyncExternalStore(assinar, () => texto)

export function enviarEmail() {
  const endereco = montarEmail()
  let saiu = false
  const marcar = () => (saiu = true)
  window.addEventListener('blur', marcar, { once: true })
  window.location.href = `mailto:${endereco}?subject=${encodeURIComponent(perfil.emailAssunto)}`

  // Se a janela continua aqui depois de um instante, nenhum aplicativo abriu.
  setTimeout(async () => {
    window.removeEventListener('blur', marcar)
    if (saiu || document.hidden) return
    // Se o navegador demorar a responder sobre a cópia, o aviso aparece do mesmo jeito.
    const demorou = new Promise((resolver) => setTimeout(() => resolver(false), 700))
    const copiou = await Promise.race([copiarTexto(endereco), demorou])
    // Sem cópia, o endereço fica mais tempo na tela: dá para ler e selecionar.
    if (copiou) mostrar(`E-mail copiado: ${endereco}`)
    else mostrar(`Meu e-mail: ${endereco}`, 15000)
  }, 900)
}
