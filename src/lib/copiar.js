// Copia um texto para a área de transferência. Tenta a API moderna e,
// se ela falhar (HTTP, permissão), cai num textarea temporário.
export async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    const t = document.createElement('textarea')
    t.value = texto
    t.setAttribute('readonly', '')
    t.style.cssText = 'position:fixed;opacity:0;left:-9999px'
    document.body.appendChild(t)
    t.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
    t.remove()
    return ok
  }
}
