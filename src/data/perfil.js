// ─────────────────────────────────────────────────────────────
// TODO O CONTEÚDO DO SITE FICA AQUI.
// Para atualizar o portfólio, edite só este arquivo.
// Trechos marcados com "A CONFIRMAR" ainda precisam da sua revisão.
// ─────────────────────────────────────────────────────────────

export const perfil = {
  nome: 'Lucas Rodrigues',
  cargo: 'Desenvolvedor Back-end',
  frase: 'Construo APIs em Java e Spring Boot. Uma delas já roda em produção.',
  sobre:
    'Estudante de ADS na UNASP, em São Paulo. Trabalho com PostgreSQL, Docker e mensageria com Kafka e RabbitMQ, e busco estágio ou vaga júnior em back-end.',
  local: 'São Paulo, SP',
  disponivel: false, // true mostra "Disponível para novos projetos" na primeira tela
  email: 'lucasrodrigues.10@icloud.com',
  github: 'https://github.com/LukinhasLK',
  linkedin: 'https://www.linkedin.com/in/lucas-rodrigues-alves7/',
  // Currículo em PDF (versão sem telefone). Deixe vazio para esconder o botão.
  curriculo: '/curriculo-lucas-rodrigues.pdf',
}

// Diagrama da primeira tela, com a sua stack. Coordenadas no espaço 640 × 440.
export const arquiteturaHero = {
  nodes: [
    { kind: 'client', label: 'Cliente', x: 96, y: 110 },
    { kind: 'service', label: 'Spring Boot', x: 320, y: 110 },
    { kind: 'queue', label: 'Kafka', x: 544, y: 110 },
    { kind: 'db', label: 'PostgreSQL', x: 320, y: 330 },
    { kind: 'service', label: 'Quarkus', x: 544, y: 330 },
  ],
  edges: [
    [0, 1],
    [1, 2],
    [1, 3],
    [2, 4],
  ],
}

// Projetos. Cada um tem o próprio diagrama: até 5 blocos e 6 ligações.
// Nomes de bloco com até ~11 letras cabem melhor.
export const projetos = [
  {
    nome: 'Park Flash',
    selo: 'Projeto Integrador, em produção',
    resumo:
      'Sistema de gestão para estacionamentos e valet: caixa de cada turno, controle de veículos, pagamento da equipe e relatórios do mês, no computador e no celular.',
    stack: ['Java', 'Spring Boot', 'PostgreSQL', 'JWT', 'React'],
    metricas: [
      { valor: '3', legenda: 'perfis de acesso' },
      { valor: 'PDF e Excel', legenda: 'relatórios mensais' },
    ],
    link: 'https://hitmanpark.com/conheca',
    linkTexto: 'Conhecer o produto',
    arquitetura: {
      nodes: [
        { kind: 'client', label: 'App (PWA)', x: 90, y: 220 },
        { kind: 'service', label: 'API Spring', x: 310, y: 220 },
        { kind: 'db', label: 'PostgreSQL', x: 540, y: 220 },
        { kind: 'service', label: 'Relatórios', x: 310, y: 50 },
        { kind: 'client', label: 'Calendar', x: 310, y: 390 },
      ],
      edges: [
        [0, 1],
        [1, 2],
        [1, 3],
        [1, 4],
      ],
    },
  },
  {
    nome: 'Comanda Digital',
    selo: 'Fiz o site e o servidor',
    resumo:
      'Sistema para restaurantes: o garçom anota o pedido, a cozinha vê numa tela o que preparar e o caixa fecha a conta. Também controla estoque e mostra relatórios.',
    stack: ['Spring Boot', 'PostgreSQL', 'Flyway', 'JWT', 'Angular'],
    metricas: [
      { valor: '4', legenda: 'perfis de acesso' },
      { valor: 'Cozinha', legenda: 'tela que acompanha os pedidos' },
    ],
    link: 'https://github.com/LukinhasLK/Delivery---fullstack',
    linkTexto: 'Ver código no GitHub',
    arquitetura: {
      nodes: [
        { kind: 'client', label: 'Cliente', x: 90, y: 90 },
        { kind: 'client', label: 'Cozinha KDS', x: 90, y: 350 },
        { kind: 'service', label: 'Filtro JWT', x: 300, y: 220 },
        { kind: 'service', label: 'API Spring', x: 520, y: 220 },
        { kind: 'db', label: 'PostgreSQL', x: 520, y: 390 },
      ],
      edges: [
        [0, 2],
        [1, 2],
        [2, 3],
        [3, 4],
      ],
    },
  },
  {
    nome: 'Sobra',
    selo: 'Faculdade · em grupo',
    resumo:
      'App de celular para organizar o dinheiro do mês. Fiz a parte que guarda os gastos e faz as contas, com testes que conferem se tudo continua certo.',
    stack: ['Java 21', 'Spring Boot', 'PostgreSQL', 'Flyway', 'Docker'],
    metricas: [
      { valor: '22', legenda: 'ações que o app pode fazer' },
      { valor: '10', legenda: 'tabelas no banco' },
    ],
    link: 'https://github.com/LukinhasLK/Sobra-back-end',
    linkTexto: 'Ver código no GitHub',
    arquitetura: {
      nodes: [
        { kind: 'client', label: 'App Android', x: 100, y: 220 },
        { kind: 'service', label: 'API /v1', x: 320, y: 220 },
        { kind: 'service', label: 'Argon2id', x: 320, y: 50 },
        { kind: 'db', label: 'PostgreSQL', x: 540, y: 220 },
        { kind: 'service', label: 'Flyway', x: 540, y: 390 },
      ],
      edges: [
        [0, 1],
        [1, 2],
        [1, 3],
        [4, 3],
      ],
    },
  },
]

export const skills = [
  { camada: 'Linguagens', itens: ['Java', 'Python'] },
  { camada: 'Frameworks', itens: ['Spring Boot', 'Quarkus', 'Spring Data JPA'] },
  { camada: 'Dados', itens: ['PostgreSQL', 'Flyway'] },
  { camada: 'Mensageria', itens: ['Kafka', 'RabbitMQ'] },
  { camada: 'Infra e ferramentas', itens: ['Docker', 'Git', 'GitHub'] },
  { camada: 'Segurança', itens: ['JWT', 'Argon2id'] },
]

// Da mais recente para a mais antiga. Deixe "periodo" vazio para não mostrar.
export const trajetoria = [
  {
    tipo: 'Formação',
    periodo: '2024 — 2026',
    titulo: 'Análise e Desenvolvimento de Sistemas',
    lugar: 'UNASP',
    descricao: 'Projetos de back-end e mobile, como a API do app Sobra.',
  },
  {
    tipo: 'Experiência',
    periodo: '2024 — 2025',
    titulo: 'Monitor de algoritmos',
    lugar: 'Monitoria',
    descricao: 'Aulas de reforço de lógica de programação e algoritmos para outros alunos.',
  },
]

// Cursos e certificados. "icone": java, spring, kotlin ou ia.
// "verificar" é o link público do certificado (deixe vazio se não tiver).
// "concluido: true" marca o curso como feito mesmo sem link.
export const cursos = [
  {
    nome: 'Spring Boot Expert: JPA, REST, JWT, OAuth2 com Docker e AWS',
    curto: 'Spring Boot Expert',
    onde: 'Udemy',
    instrutor: 'Dougllas Sousa',
    icone: 'spring',
    horas: null,
    data: '',
    verificar: '',
    concluido: true,
  },
  {
    nome: 'Java COMPLETO: Programação Orientada a Objetos + Projetos',
    curto: 'Java COMPLETO',
    onde: 'Udemy',
    instrutor: 'Nelio Alves',
    icone: 'java',
    horas: 54,
    data: 'jan 2026',
    verificar: 'https://ude.my/UC-42440c10-0691-4e39-959d-a6b2e27783ef',
  },
  {
    nome: 'Fundamentos do Spring Boot',
    curto: 'Fundamentos do Spring Boot',
    onde: 'Rocketseat',
    icone: 'spring',
    horas: 2,
    data: 'fev 2026',
    verificar: 'https://app.rocketseat.com.br/certificates/eccd25a9-a77a-4a63-bc9e-6252a8e4bc7b',
  },
  {
    nome: 'Fundamentos de Java',
    curto: 'Fundamentos de Java',
    onde: 'Rocketseat',
    icone: 'java',
    horas: 11,
    data: 'jan 2026',
    verificar: 'https://app.rocketseat.com.br/certificates/d5867dad-c9ed-45f5-bd59-0348aaf01c93',
  },
  {
    nome: 'Desenvolvimento de Aplicativos Android usando Kotlin',
    curto: 'Android com Kotlin',
    onde: 'Udemy',
    instrutor: 'Gabriel Ferrari',
    icone: 'kotlin',
    horas: 38.5,
    data: 'ago 2026',
    verificar: 'https://ude.my/UC-32dffb83-16ac-4513-915b-e7326a690dad',
  },
  {
    nome: 'Engenharia de Prompt',
    curto: 'Engenharia de Prompt',
    onde: 'Rocketseat',
    icone: 'ia',
    horas: 2,
    data: 'mar 2026',
    verificar: 'https://app.rocketseat.com.br/certificates/1baa56a5-93cc-4d30-803f-0cbdba448ef9',
  },
]

// Tour do Park Flash: o celular troca de tela conforme a rolagem.
// Cada passo pode trocar a tela do celular e, se quiser, a do computador.
export const tourParkFlash = {
  titulo: 'Park Flash por dentro',
  lead: 'Do turno ao fechamento do caixa, direto do celular de quem opera.',
  url: 'hitmanpark.com',
  passos: [
    {
      titulo: 'Fichas por turno',
      texto:
        'Cada turno vira uma ficha com tickets, cancelamentos, recebimentos e equipe. Os totais do mês ficam no topo.',
      celular: '/telas/parkflash/celular-lista.webp',
      celularAlt: 'Lista de fichas no celular com totais de carros e faturamento',
      desktop: '/telas/parkflash/fichas.webp',
      desktopAlt: 'Painel de fichas do Park Flash no computador',
    },
    {
      titulo: 'Caixa conferido',
      texto:
        'Dinheiro, cartão, Pix, taxas e custo da equipe: o saldo final sai calculado e a ficha segue para conferência.',
      celular: '/telas/parkflash/celular-ficha.webp',
      celularAlt: 'Detalhe de uma ficha com caixa e saldo final',
      desktop: '/telas/parkflash/ficha-detalhe.webp',
      desktopAlt: 'Ficha aberta no computador com tickets, caixa e saldo final',
    },
    {
      titulo: 'Eventos e escalas',
      texto:
        'O calendário mostra os eventos de cada dia para planejar a equipe, e tudo aparece também no Google Calendar.',
      celular: '/telas/parkflash/celular-calendario.webp',
      celularAlt: 'Calendário de eventos do mês no celular',
    },
  ],
}

// Especialidades: a lista simples logo após a primeira tela.
// O que eu faço, explicado para quem não é da área.
export const especialidades = [
  {
    titulo: 'Faço o app conversar com o servidor',
    texto: 'Quando alguém toca num botão, é o back-end que recebe o pedido, faz as contas e devolve a resposta.',
    com: 'Spring Boot, Quarkus',
  },
  {
    titulo: 'Guardo os dados em ordem',
    texto: 'Fichas, pedidos e pagamentos ficam salvos num banco de dados organizado, sem nada se perder.',
    com: 'PostgreSQL, Flyway',
  },
  {
    titulo: 'Cuido de quem pode ver o quê',
    texto: 'Login com senha protegida e cada pessoa vendo só o que o cargo dela permite.',
    com: 'JWT, Argon2id',
  },
  {
    titulo: 'Organizo tarefas em fila',
    texto: 'Quando chega muita coisa ao mesmo tempo, as tarefas entram numa fila e são feitas uma a uma.',
    com: 'Kafka, RabbitMQ',
  },
  {
    titulo: 'Deixo pronto para publicar',
    texto: 'O sistema vai empacotado do mesmo jeito para qualquer servidor, sem o famoso “na minha máquina funciona”.',
    com: 'Docker',
  },
]

// Linhas do log simulado no painel da primeira tela (rotas reais dos projetos).
export const logHero = [
  ['GET', '/api/v1/saude', 200],
  ['POST', '/usuarios/login', 200],
  ['GET', '/mesa/list', 200],
  ['POST', '/usuarios/cadastro', 201],
  ['GET', '/usuarios/list', 200],
  ['PATCH', '/usuarios/desativar/7', 200],
  ['GET', '/api/v1/saude', 200],
  ['POST', '/usuarios/login', 401],
]

// Outros projetos públicos do GitHub (lista abaixo dos destaques).
export const outrosProjetos = [
  {
    nome: 'Mercado Financeiro',
    papel: 'Liderei o grupo',
    resumo:
      'Junta dados da Bolsa (B3), do Banco Central e da CVM num só lugar para responder perguntas sobre o mercado.',
    stack: ['SQL Server', 'ETL', 'Views', 'Stored procedures', 'Triggers'],
    link: 'https://github.com/LukinhasLK/Mercado-Financeiro',
  },
  {
    nome: 'Gestão de Restaurante',
    papel: 'Servidor do sistema',
    resumo: 'Controla mesas, cardápio, pedidos e pagamentos, com login separado para gerente e atendente.',
    stack: ['Java 21', 'Spring Boot', 'PostgreSQL', 'JWT'],
    link: 'https://github.com/LukinhasLK/Back-end-restaurant',
  },
  {
    nome: 'Impressora Elgin',
    papel: 'Sistema de caixa',
    resumo:
      'Faz a impressora de cupom da loja imprimir texto, QR Code e código de barras, emitir o cupom fiscal e abrir a gaveta do caixa.',
    stack: ['Java', 'JNA'],
    link: 'https://github.com/LukinhasLK/Impressora-',
  },
]
