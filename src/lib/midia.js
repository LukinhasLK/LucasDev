// Diz se a tela bate com uma consulta de mídia (a mesma sintaxe do @media do CSS)
// e avisa o componente quando isso muda, por exemplo ao girar o celular.
import { useCallback, useSyncExternalStore } from 'react'

export function useMidia(consulta) {
  const assinar = useCallback(
    (avisar) => {
      const midia = window.matchMedia(consulta)
      midia.addEventListener('change', avisar)
      return () => midia.removeEventListener('change', avisar)
    },
    [consulta],
  )
  return useSyncExternalStore(assinar, () => window.matchMedia(consulta).matches)
}
