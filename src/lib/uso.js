import { projetos, usoCurriculo } from '../data/perfil'

// "Java 21" conta como "Java" ao cruzar com a stack dos projetos.
const base = (t) => t.replace(/\s+\d+(\.\d+)*$/, '').toLowerCase()

// Nomes dos projetos em destaque cuja stack tem alguma das tecnologias (na ordem dos projetos).
// O que vem só do currículo (usoCurriculo) entra depois.
export function projetosCom(techs) {
  const alvo = techs.map((t) => t.toLowerCase())
  const nomes = projetos.filter((p) => p.stack.some((s) => alvo.includes(base(s)))).map((p) => p.nome)
  for (const t of techs) nomes.push(...(usoCurriculo[t] || []))
  return [...new Set(nomes)]
}
