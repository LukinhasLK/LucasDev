import { acenar, confundir, ocupado } from '../components/perdidinhoGestos'

// Toque/clique no Perdidinho (abertura, rodapé e qualquer Perdidinho dentro de
// um <button> sem data-pa-proprio). Propósito: feedback de que ele é tocável.
//   1 toque: acena (olhos alegres, ~0,74 s).
//   4 toques em 1,4 s: fica confuso ("?") e inclina. A contagem zera em seguida.
// Toques durante o aceno não reiniciam o aceno (não empilha), mas contam.
// Reduced motion: só o humor troca (perdidinhoGestos cuida disso).
const JANELA = 1400
const CONFUSO = 4

export function criarReacoes(svg) {
  let toques = []
  let tl = null
  return {
    ocupado: () => ocupado(svg),
    clicar() {
      const agora = performance.now()
      toques = toques.filter((t) => agora - t < JANELA).concat(agora)
      if (toques.length >= CONFUSO) {
        toques = []
        tl = confundir(svg)
        return true
      }
      if (ocupado(svg)) return false
      tl = acenar(svg)
      return true
    },
    parar() {
      toques = []
      tl?.kill()
      tl = null
    },
  }
}
