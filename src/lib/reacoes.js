// ─────────────────────────────────────────────────────────────
// Barramento das reações do Perdidinho (sem React, sem dependências).
// Quem emite decide O QUE aconteceu; quem ouve (gestos) decide COMO reagir.
//
//   emitir(tipo, detalhe)  -> boolean (false se descartado pela antirrepetição)
//   ouvir(tipo, fn)        -> cancelar()  (chame no cleanup; seguro no StrictMode)
//
// Tipos:
//   'alegrar'    { destino: 'hero' | 'logo' | 'rodape' }
//                Copiar e-mail ok (rodape) | currículo no Contato (rodape),
//                no Hero (hero), no menu mobile (logo). 2 s de intervalo por
//                destino (cliques repetidos são descartados aqui, antes de chegar).
//                Quem ouve ainda deve ignorar se já estiver animando.
//                O guia do canto NUNCA ouve este tipo.
//   'olhar'      { el }  link [data-perdidinho-olha] sob ponteiro (mouse/caneta)
//                ou foco visível. Só chega com o guia visível e não silenciado.
//                Ouvinte: guia -> mov.olharLink(el). Emitido a cada link novo.
//   'olhar-fim'  {}      saiu do link (já com 250 ms de atraso, anti-tremor).
//                Ouvinte: guia -> mov.soltarOlhar().
//   'fim'        { quem: 'guia' | 'rodape' }  chegou ao #contato tendo passado
//                por >= 5 das outras 7 seções (uma vez por visita).
//                'guia': o guia comemora (gesto 'comemorar' via estado) e o
//                rodapé NÃO faz o aceno de chegada. 'rodape': guia silenciado,
//                o rodapé comemora sem fala. Não vem com `fim` já emitido.
//
// Nunca move o foco, nunca rola. Reduced motion é decisão de quem ouve.
// ─────────────────────────────────────────────────────────────
const INTERVALO = 2000 // ms entre 'alegrar' do mesmo destino

const ouvintes = new Map() // tipo -> Set<fn>
const ultimoAlegrar = new Map() // destino -> timestamp

export function ouvir(tipo, fn) {
  let set = ouvintes.get(tipo)
  if (!set) ouvintes.set(tipo, (set = new Set()))
  set.add(fn)
  return () => set.delete(fn)
}

export function emitir(tipo, detalhe = {}) {
  if (tipo === 'alegrar') {
    const agora = performance.now()
    const antes = ultimoAlegrar.get(detalhe.destino)
    if (antes !== undefined && agora - antes < INTERVALO) return false
    ultimoAlegrar.set(detalhe.destino, agora)
  }
  const set = ouvintes.get(tipo)
  if (!set) return true
  for (const fn of [...set]) {
    try {
      fn(detalhe)
    } catch (e) {
      console.error(e)
    }
  }
  return true
}
