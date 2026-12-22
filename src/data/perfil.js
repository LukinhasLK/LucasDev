// Todo o conteúdo do site fica aqui. Para mudar um texto, um link ou um curso,
// edite só este arquivo: as páginas leem tudo daqui.

export const perfil = {
  // O endereço fica em duas partes e só é montado no clique (veja montarEmail).
  emailUsuario: 'lucasrodrigues.10',
  emailDominio: 'icloud.com',
  emailAssunto: 'Vaga, via portfólio',
  linkedin: 'https://www.linkedin.com/in/lucas-rodrigues-alves7/',
  github: 'https://github.com/LukinhasLK',
  curriculo: '/curriculo-lucas-rodrigues.pdf',
  procuro: 'Estágio ou vaga júnior em back-end, presencial ou híbrido, em São Paulo.',
}

export const montarEmail = () => [perfil.emailUsuario, perfil.emailDominio].join('@')

export const inicio = {
  titulo: 'Eu construo a parte do sistema que ninguém vê.',
  texto: 'Sou o Lucas Rodrigues, desenvolvedor back-end em Java. Me formei na UNASP, em São Paulo, e procuro estágio ou vaga júnior.',
  destaque: {
    titulo: 'Park Flash',
    texto: 'Carros, caixa e equipe do estacionamento num lugar só.',
    botao: 'Ver o projeto',
    href: '/projetos/park-flash',
    fora: { texto: 'Conhecer o produto', href: 'https://hitmanpark.com/conheca' },
  },
  mais: [
    { href: '/sobre', etiqueta: 'Quem sou', titulo: 'Sobre mim', texto: 'O que faço, onde estudei e o que procuro agora.', imagem: '/midia/sobre-600.jpg' },
    { href: '/trajetoria', etiqueta: '2024 até hoje', titulo: 'Trajetória', texto: 'Três paradas, da faculdade ao primeiro sistema em uso.', imagem: '/midia/trajetoria-600.jpg' },
    { href: '/cursos', etiqueta: 'Mais de 160 horas', titulo: 'Cursos', texto: 'Seis certificados e dois selos da Anthropic.', imagem: '/midia/cursos-600.jpg' },
    { href: '/skills', etiqueta: 'Seis ferramentas', titulo: 'Skills', texto: 'O que sei fazer, explicado sem palavra difícil.', imagem: '/midia/skills-600.jpg' },
  ],
}

// `tela` diz qual ilustração acompanha o projeto: 'parkflash', 'sobra' ou 'comanda'.
export const projetos = [
  {
    slug: 'park-flash',
    nome: 'Park Flash',
    tela: 'parkflash',
    etiquetas: ['Projeto Integrador', 'Em uso'],
    cartao: 'O sistema que estacionamentos e valets usam para controlar os carros, fechar o caixa de cada turno e pagar a equipe, no computador e no celular.',
    capa: 'O sistema que estacionamentos e valets usam para controlar os carros, fechar o caixa de cada turno e pagar a equipe.',
    pagina: 'Estacionamentos e valets usam o sistema para controlar os carros, fechar o caixa e pagar a equipe.',
    minhaParte: 'Entrada e relatórios',
    fora: { rotulo: 'Produto', texto: 'Conhecer', botao: 'Conhecer o produto', href: 'https://hitmanpark.com/conheca' },
    ver: 'Ver o Park Flash',
    colunas: [
      ['O que eu fiz', 'A entrada de cada tipo de usuário e os relatórios do mês em PDF e Excel.'],
      ['Quem usa', 'Três tipos de usuário, cada um com o seu acesso.'],
      ['Onde funciona', 'No computador do escritório e no celular de quem está no pátio.'],
      ['Como sei que funciona', '42 testes automáticos conferem as regras do sistema.'],
    ],
    fecho: { titulo: 'Próximo projeto: Sobra', texto: 'Um app que mostra quanto sobra da renda do mês.', botao: 'Ver o Sobra', href: '/projetos/sobra' },
  },
  {
    slug: 'sobra',
    nome: 'Sobra',
    tela: 'sobra',
    etiquetas: ['Faculdade', 'Em grupo'],
    cartao: 'Um app de celular que mostra quanto sobra da renda do mês e ajuda a guardar dinheiro para um objetivo.',
    capa: 'Um app de celular que mostra quanto sobra da renda do mês.',
    pagina: 'Um app de celular que mostra quanto sobra da renda do mês e ajuda a guardar dinheiro para um objetivo.',
    minhaParte: 'O servidor',
    fora: { rotulo: 'Código', texto: 'GitHub', botao: 'Ver o código', href: 'https://github.com/LukinhasLK/Sobra-back-end' },
    ver: 'Ver o Sobra',
    colunas: [
      ['O que eu fiz', 'O servidor: a parte que guarda os gastos e faz as contas.'],
      ['Com quem', 'Projeto da faculdade, feito em grupo.'],
      ['O que ele faz', '22 ações, como registrar um gasto ou criar um objetivo.'],
      ['Como sei que funciona', 'Testes conferem que ninguém vê os dados de outra pessoa.'],
    ],
    fecho: { titulo: 'Próximo projeto: Comanda Digital', texto: 'Do pedido na mesa à cozinha e ao caixa.', botao: 'Ver a Comanda', href: '/projetos/comanda-digital' },
  },
  {
    slug: 'comanda-digital',
    nome: 'Comanda Digital',
    tela: 'comanda',
    etiquetas: ['Restaurantes', 'Do pedido ao caixa'],
    etiquetasCapa: ['Restaurantes', 'Ilustração da tela'],
    cartao: 'O garçom anota o pedido, a cozinha vê numa tela o que preparar e o caixa fecha a conta.',
    capa: 'Do pedido na mesa à cozinha e ao caixa.',
    pagina: 'O garçom anota o pedido, a cozinha vê numa tela o que preparar e o caixa fecha a conta.',
    minhaParte: 'Site e servidor',
    fora: { rotulo: 'Código', texto: 'GitHub', botao: 'Ver o código', href: 'https://github.com/LukinhasLK/Delivery---fullstack' },
    ver: 'Ver a Comanda Digital',
    legenda: 'Ilustração da tela da cozinha.',
    colunas: [
      ['O que eu fiz', 'O site e o servidor.'],
      ['Quem usa', 'Quatro tipos de pessoa, cada uma com o seu acesso.'],
      ['O que ele faz', 'Leva o pedido da mesa à cozinha e fecha a conta no caixa.'],
      ['Além disso', 'Dá baixa no estoque a cada pedido e mostra relatórios.'],
    ],
    fecho: { titulo: 'Gostou do que viu?', texto: 'Procuro estágio ou vaga júnior em São Paulo.', botao: 'Falar comigo', href: '/contato' },
  },
]

export const paginaProjetos = {
  titulo: 'Projetos',
  bloco: {
    titulo: 'Em todos, cuidei da organização',
    texto: 'Cada informação chega, é conferida e vai para o lugar certo, como caixas numa esteira.',
    imagem: '/midia/projetos.jpg',
  },
  // O mesmo convite que fecha a página do último projeto.
  fecho: { titulo: 'Gostou do que viu?', texto: 'Procuro estágio ou vaga júnior em São Paulo.', botao: 'Falar comigo', href: '/contato' },
}

// Ilustração da tela da cozinha (Comanda Digital). `grande` só aparece na página do projeto.
export const cozinha = [
  { estado: 'Novo', cor: '#1F4FD1', pedidos: [['Mesa 4', '2 pratos do dia'], ['Mesa 9', '1 salada'], ['Mesa 11', '2 sucos, 1 café', 'grande']] },
  { estado: 'Fazendo', cor: '#C08A1E', pedidos: [['Mesa 7', '1 massa, 2 sucos'], ['Mesa 3', '4 lanches', 'grande']] },
  { estado: 'Pronto', cor: '#141413', pedidos: [['Mesa 2', '3 lanches'], ['Mesa 5', '1 prato do dia', 'grande']] },
]

export const telasSobra = [
  { src: '/midia/sobra-14-objetivos.jpg', alt: 'Objetivos de economia no app Sobra' },
  { src: '/midia/sobra-10-home.jpg', alt: 'Tela inicial do app Sobra' },
  { src: '/midia/sobra-18-simular.jpg', alt: 'Simulação de economia no app Sobra' },
]

export const sobre = {
  titulo: 'Aprendi de verdade quando comecei a ensinar',
  texto: 'Por dois anos expliquei Java para outros alunos. Foi procurando os erros no código deles que aprendi os fundamentos.',
  botao: 'Falar comigo',
  bloco: {
    titulo: 'Cada aluno, um projeto',
    texto: 'No reforço, eu acompanhava o projeto de cada um e procurava os erros no código.',
    imagem: '/midia/sobre.jpg',
  },
  colunas: [
    ['Formação', 'Análise e Desenvolvimento de Sistemas, na UNASP. Concluí em 2026.'],
    ['Ensino', 'Reforço de Java para outros alunos, de 2024 a 2025.'],
    ['Procuro', 'Estágio ou vaga júnior em back-end.'],
    ['Formato', 'Presencial ou híbrido, em São Paulo.'],
  ],
  parte: {
    titulo: 'A parte que ninguém vê',
    paragrafos: [
      'Gosto do que fica por trás da tela: a parte que guarda os dados, faz as contas e responde quando alguém toca num botão.',
      'Quando ela funciona bem, ninguém percebe. É esse o meu trabalho.',
    ],
  },
  fecho: { titulo: 'Quer ver como cheguei aqui?', texto: 'Três paradas, da faculdade ao primeiro sistema em uso.', botao: 'Ver a trajetória', href: '/trajetoria' },
}

export const trajetoria = {
  titulo: 'Três paradas até aqui',
  texto: 'Da primeira aula ao primeiro sistema em uso. A estrada acompanha você de uma parada à outra.',
  imagem: '/midia/trajetoria.jpg',
  paradas: [
    { ano: '2024', titulo: 'Comecei a faculdade', texto: 'Entrei em Análise e Desenvolvimento de Sistemas na UNASP, em São Paulo. Foi lá que nasceu o Sobra, um projeto em grupo.' },
    { ano: '2024', titulo: 'Comecei a ensinar', texto: 'Passei a dar reforço de Java para outros alunos. Procurando os erros no código deles, aprendi os fundamentos de verdade.' },
    { ano: '2026', titulo: 'Meu trabalho em uso', texto: 'O Park Flash já funciona em estacionamentos e valets, me formei e terminei seis cursos. Agora procuro estágio ou vaga júnior.' },
  ],
  fecho: { titulo: 'Seis cursos no caminho', texto: 'Mais de 160 horas de estudo com certificado.', botao: 'Abrir as gavetas', href: '/cursos' },
}

export const cursos = {
  titulo: 'Mais de 160 horas de estudo',
  texto: 'Seis cursos com certificado e dois selos da Anthropic. Abra uma gaveta para ver o que aprendi em cada um.',
  imagem: '/midia/cursos.jpg',
  lista: [
    { nome: 'Spring Boot Expert', horas: '58 horas', onde: 'Udemy, com Dougllas Sousa, dezembro de 2026.', texto: 'O curso mais completo que fiz: como construir o servidor de um sistema de verdade, com login seguro, e deixar tudo funcionando na internet.', certificado: 'https://ude.my/UC-f5195ccf-7544-49c8-9901-ce39d1d4ee0a' },
    { nome: 'Java COMPLETO', horas: '54 horas', onde: 'Udemy, com Nelio Alves, janeiro de 2026.', texto: 'A base de tudo: como escrever programas organizados, com projetos do começo ao fim.', certificado: 'https://ude.my/UC-42440c10-0691-4e39-959d-a6b2e27783ef' },
    { nome: 'Android com Kotlin', horas: '38 horas e meia', onde: 'Udemy, com Gabriel Ferrari, agosto de 2026.', texto: 'Como fazer aplicativos de celular.', certificado: 'https://ude.my/UC-32dffb83-16ac-4513-915b-e7326a690dad' },
    { nome: 'Fundamentos de Java', horas: '11 horas', onde: 'Rocketseat, janeiro de 2026.', texto: 'Os primeiros conceitos da linguagem que mais uso.', certificado: 'https://app.rocketseat.com.br/certificates/d5867dad-c9ed-45f5-bd59-0348aaf01c93' },
    { nome: 'Fundamentos do Spring Boot', horas: '2 horas', onde: 'Rocketseat, fevereiro de 2026.', texto: 'Os primeiros passos para criar o servidor de um sistema.', certificado: 'https://app.rocketseat.com.br/certificates/eccd25a9-a77a-4a63-bc9e-6252a8e4bc7b' },
    { nome: 'Engenharia de Prompt', horas: '2 horas', onde: 'Rocketseat, março de 2026.', texto: 'Como pedir bem as coisas para uma inteligência artificial.', certificado: 'https://app.rocketseat.com.br/certificates/1baa56a5-93cc-4d30-803f-0cbdba448ef9' },
  ],
  // Selos de conclusão da Claude Academy (a escola da Anthropic). O link leva à página oficial que confirma o selo.
  selos: {
    titulo: 'Dois selos da Anthropic',
    texto: 'A Anthropic é a empresa que criou o Claude. Fiz dois cursos da escola dela para programar com a ajuda de inteligência artificial, e cada um me deu um selo.',
    // Gravura da roseta (a fita de prêmio) que fica atrás de cada selo.
    roseta: { imagem: '/midia/selos/roseta.jpg', largura: 720, altura: 992 },
    // `imagem` é o selo recortado, com fundo transparente; `cor` é o retalho de papel atrás dele.
    lista: [
      { nome: 'Claude Code 101', texto: 'Os primeiros passos para programar com a ajuda do Claude.', quando: 'Claude Academy, 8 de dezembro de 2026.', link: 'https://academy.claude.com/verify/9136fbb2d4827b0b4bda39add37a2a53', imagem: '/midia/selos/claude-code-101.png', largura: 640, altura: 642, cor: 'var(--argila)' },
      { nome: 'Claude Code in action', texto: 'O Claude na prática, dentro de um projeto de verdade.', quando: 'Claude Academy, 21 de dezembro de 2026.', link: 'https://academy.claude.com/verify/0ce4c0fac600b22b1d5e5f7afeda2ea4', imagem: '/midia/selos/claude-code-in-action.png', largura: 640, altura: 642, cor: 'var(--salvia)' },
    ],
  },
  fecho: { titulo: 'E o que faço com isso?', texto: 'Seis coisas que sei fazer, sem palavra difícil.', botao: 'Ver as skills', href: '/skills' },
}

// `cor` é o papel da folha; `largura` e `altura` são o tamanho original da gravura.
export const skills = {
  titulo: 'Seis coisas que sei fazer',
  texto: 'Sem palavra difícil. O nome da ferramenta fica na etiqueta, para quem quiser saber.',
  lista: [
    { nome: 'Escrever o sistema', texto: 'Escrevo as instruções que o computador segue. É a ferramenta que mais uso e a que ensino.', ferramenta: 'Java', cor: 'var(--argila)', imagem: '/midia/skills/escrever.jpg', largura: 800, altura: 710 },
    { nome: 'Atender os pedidos', texto: 'Alguém toca num botão, e esta parte recebe o pedido e responde.', ferramenta: 'Spring Boot', cor: 'var(--ceu)', imagem: '/midia/skills/atender.jpg', largura: 640, altura: 588 },
    { nome: 'Guardar as informações', texto: 'Fichas, gastos e pedidos ficam salvos, prontos para achar depois.', ferramenta: 'PostgreSQL', cor: 'var(--ocre)', imagem: '/midia/skills/guardar.jpg', largura: 626, altura: 640 },
    { nome: 'Cuidar de quem entra', texto: 'Cada pessoa entra com a sua senha e vê só o que pode ver.', ferramenta: 'JWT', cor: 'var(--salvia)', imagem: '/midia/skills/entrar.jpg', largura: 454, altura: 640 },
    { nome: 'Anotar cada mudança', texto: 'Quando muda o lugar onde as informações ficam, isso é anotado, em ordem.', ferramenta: 'Flyway', cor: '#E0D4BA', imagem: '/midia/skills/anotar.jpg', largura: 640, altura: 472 },
    { nome: 'Conferir antes de entregar', texto: 'Testes checam as regras antes de o sistema chegar às pessoas.', ferramenta: 'Testes automatizados', cor: 'var(--papel)', imagem: '/midia/skills/conferir.jpg', largura: 800, altura: 604 },
  ],
  fecho: { titulo: 'Quer ver isso funcionando?', texto: 'Um dos meus sistemas já está em uso.', botao: 'Ver os projetos', href: '/projetos' },
}

export const contato = {
  titulo: 'Vamos conversar?',
  texto: 'Se você tem uma vaga de estágio ou júnior, me escreva. Moro em São Paulo.',
  imagem: '/midia/contato.jpg',
  perguntas: [
    ['O que você procura?', 'Estágio ou vaga júnior em back-end.'],
    ['Onde você mora?', 'Em São Paulo. Posso trabalhar presencial ou híbrido.'],
    ['Onde você estuda?', 'Na UNASP, em Análise e Desenvolvimento de Sistemas.'],
  ],
}

// Menus do topo e do rodapé. `fora: true` abre em nova aba.
export const menu = {
  pilulas: [
    { href: '/sobre', texto: 'Sobre mim' },
    { href: '/trajetoria', texto: 'Trajetória' },
    { href: '/cursos', texto: 'Cursos' },
    { href: '/skills', texto: 'Skills' },
  ],
  projetos: [
    { titulo: 'Em uso', links: [{ href: '/projetos/park-flash', texto: 'Park Flash' }] },
    { titulo: 'Também fiz', links: [{ href: '/projetos/sobra', texto: 'Sobra' }, { href: '/projetos/comanda-digital', texto: 'Comanda Digital' }] },
    { titulo: 'Ver tudo', links: [{ href: '/projetos', texto: 'Todos os projetos' }] },
  ],
  contato: [
    { titulo: 'Falar comigo', links: [{ href: '/contato', texto: 'Enviar mensagem', icone: 'email' }, { href: perfil.linkedin, texto: 'LinkedIn', fora: true, icone: 'linkedin' }] },
    { titulo: 'Conhecer', links: [{ href: perfil.curriculo, texto: 'Currículo', fora: true, icone: 'papel' }, { href: perfil.github, texto: 'GitHub', fora: true, icone: 'github' }] },
  ],
  completo: [
    { href: '/', texto: 'Início' },
    { href: '/sobre', texto: 'Sobre mim' },
    { href: '/trajetoria', texto: 'Trajetória' },
    { href: '/projetos', texto: 'Projetos' },
    { href: '/cursos', texto: 'Cursos' },
    { href: '/skills', texto: 'Skills' },
    { href: '/contato', texto: 'Contato' },
  ],
  rodape: [
    { titulo: 'Projetos', links: [{ href: '/projetos/park-flash', texto: 'Park Flash' }, { href: '/projetos/sobra', texto: 'Sobra' }, { href: '/projetos/comanda-digital', texto: 'Comanda Digital' }] },
    { titulo: 'Sobre mim', links: [{ href: '/sobre', texto: 'Quem sou' }, { href: '/trajetoria', texto: 'Trajetória' }] },
    { titulo: 'Cursos e skills', links: [{ href: '/cursos', texto: 'Cursos' }, { href: '/skills', texto: 'Skills' }] },
    { titulo: 'Contato', links: [{ href: '/contato', texto: 'Enviar mensagem' }, { href: perfil.curriculo, texto: 'Currículo', fora: true }] },
  ],
}
