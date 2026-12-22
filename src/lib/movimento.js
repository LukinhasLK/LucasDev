// Movimento ligado ou desligado. Vale o que o sistema da pessoa pede
// ("reduzir movimento") e o botão "Pausar animações" do rodapé.
// A classe `mov` no <html> é o que o CSS olha para animar ou não.
import { useSyncExternalStore } from 'react'

const sistema = window.matchMedia('(prefers-reduced-motion: reduce)')
const ouvintes = new Set()
let pausado = false

const ligado = () => !sistema.matches && !pausado

function avisar() {
  document.documentElement.classList.toggle('mov', ligado())
  ouvintes.forEach((f) => f())
}

sistema.addEventListener('change', avisar)

function assinar(f) {
  ouvintes.add(f)
  return () => ouvintes.delete(f)
}

// true quando as animações podem rodar.
export const useMovimento = () => useSyncExternalStore(assinar, ligado)

// true quando a pessoa pausou pelo botão do rodapé.
export const usePausado = () => useSyncExternalStore(assinar, () => pausado)

// false quando o sistema já pede menos movimento: aí o botão de pausar nem aparece.
export const useSistemaPermite = () => useSyncExternalStore(assinar, () => !sistema.matches)

export function alternarPausa() {
  pausado = !pausado
  avisar()
}
