import { reagir, segredo } from '../components/perdidinhoGestos'

// Ciclo de reações ao clique no Perdidinho (abertura e rodapé).
// Trava: clique durante uma reação não dispara outra (não empilha).
// Segredo: 5 cliques seguidos, cada um a menos de 2 s do anterior. TODO clique
// conta, inclusive os ignorados durante uma reação. Se o 5º cair no meio de uma
// reação, o segredo espera ela terminar (sem kill, então nenhum olho fica preso).
// Chame dentro de contextSafe; parar() mata a reação em curso (cleanup).
export function criarReacoes(svg) {
  let tl = null
  let indice = 0
  let seguidos = 0
  let ultimo = -Infinity
  let pendente = false
  return {
    ocupado: () => !!tl?.isActive(),
    clicar() {
      const agora = performance.now()
      seguidos = agora - ultimo < 2000 ? seguidos + 1 : 1
      ultimo = agora
      const ativo = !!tl?.isActive()
      if (seguidos >= 5) {
        seguidos = 0
        if (ativo) {
          if (!pendente) {
            pendente = true
            const atual = tl
            atual.then(() => {
              if (!pendente || tl !== atual) return
              pendente = false
              tl = segredo(svg)
            })
          }
          return false
        }
        tl = segredo(svg)
        return true
      }
      if (ativo || pendente) return false
      tl = reagir(svg, indice++)
      return true
    },
    parar() {
      pendente = false
      tl?.kill()
      tl = null
    },
  }
}
