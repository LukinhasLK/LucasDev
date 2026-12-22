// Mapa do site: que página aparece em cada endereço, com o título e o resumo
// que vão para a aba do navegador e para os buscadores.
import { projetos } from './data/perfil'
import Contato from './pages/Contato'
import Cursos from './pages/Cursos'
import Inicio from './pages/Inicio'
import Projeto from './pages/Projeto'
import Projetos from './pages/Projetos'
import Skills from './pages/Skills'
import Sobre from './pages/Sobre'
import Trajetoria from './pages/Trajetoria'

const NOME = 'Lucas Rodrigues'

export const ROTAS = {
  '/': {
    pagina: Inicio,
    titulo: `${NOME} · Desenvolvedor back-end`,
    resumo: 'Desenvolvedor back-end em Java. Me formei na UNASP, em São Paulo, e procuro estágio ou vaga júnior.',
  },
  '/sobre': {
    pagina: Sobre,
    titulo: `Sobre mim · ${NOME}`,
    resumo: 'Quem é o Lucas Rodrigues: o que faz, onde estuda e o que procura agora.',
  },
  '/trajetoria': {
    pagina: Trajetoria,
    titulo: `Trajetória · ${NOME}`,
    resumo: 'Três paradas, da faculdade ao primeiro sistema em uso.',
  },
  '/projetos': {
    pagina: Projetos,
    titulo: `Projetos · ${NOME}`,
    resumo: 'Park Flash, Sobra e Comanda Digital: os sistemas que o Lucas Rodrigues construiu.',
  },
  '/cursos': {
    pagina: Cursos,
    titulo: `Cursos · ${NOME}`,
    resumo: 'Seis cursos com certificado, mais de 160 horas de estudo e dois selos da Anthropic.',
  },
  '/skills': {
    pagina: Skills,
    titulo: `Skills · ${NOME}`,
    resumo: 'Seis coisas que o Lucas Rodrigues sabe fazer, explicadas sem palavra difícil.',
  },
  '/contato': {
    pagina: Contato,
    titulo: `Contato · ${NOME}`,
    resumo: 'Fale com o Lucas Rodrigues sobre vagas de estágio ou júnior em São Paulo.',
  },
}

// Cada projeto ganha a sua página em /projetos/nome-do-projeto.
for (const projeto of projetos) {
  ROTAS[`/projetos/${projeto.slug}`] = {
    pagina: Projeto,
    props: { projeto },
    titulo: `${projeto.nome} · ${NOME}`,
    resumo: projeto.pagina,
  }
}

// O site antigo era uma página só, com âncoras (#projetos, #contato...).
// Quem chega por um link antigo vai para a página nova que corresponde.
const ANTIGOS = {
  inicio: '/',
  sobre: '/sobre',
  trajetoria: '/trajetoria',
  projetos: '/projetos',
  'park-flash': '/projetos/park-flash',
  parkflash: '/projetos/park-flash',
  cursos: '/cursos',
  certificados: '/cursos',
  skills: '/skills',
  stack: '/skills',
  contato: '/contato',
}

export function corrigirEnderecoAntigo() {
  const { pathname, hash } = window.location
  if (pathname !== '/' || !hash) return
  const destino = ANTIGOS[hash.replace(/^#\/?/, '')]
  if (destino) history.replaceState(history.state, '', destino)
}
