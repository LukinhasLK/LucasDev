// ─────────────────────────────────────────────────────────────
// TODO O CONTEÚDO DO SITE FICA AQUI.
// Para atualizar o portfólio, edite só este arquivo.
// ─────────────────────────────────────────────────────────────

export const perfil = {
  nome: 'Lucas Rodrigues',
  cargo: 'Desenvolvedor Back-end',
  frase: 'Construo APIs em Java e Spring Boot. Uma delas já roda em produção.',
  rotulo: 'Desenvolvedor back-end · Java e Spring Boot',
  prova: 'Park Flash, sistema de controle financeiro para estacionamentos.',
  sobre: 'Tecnólogo em ADS pela UNASP (2026), em São Paulo. Procuro vaga júnior ou trainee em back-end Java.',
  local: 'São Paulo, SP',
  // Atualizado em 11/12/2026: formado em 2026, procura vaga júnior ou trainee (estágio exige matrícula).
  disponivel: true, // true mostra "Disponível para novos projetos" na primeira tela
  // O endereço fica em duas partes e só é montado no clique (veja montarEmail).
  emailUsuario: 'lucasrodrigues.10',
  emailDominio: 'icloud.com',
  emailAssunto: 'Vaga — via portfólio',
  github: 'https://github.com/LukinhasLK',
  linkedin: 'https://www.linkedin.com/in/lucas-rodrigues-alves7/',
  // Currículo em PDF (versão sem telefone). Deixe vazio para esconder o botão.
  curriculo: '/curriculo-lucas-rodrigues.pdf',
}

// Primeira tela: a frase com palavras que o visitante pode trocar (clique, Enter ou Espaço).
// "frase" usa {troca}; as tecnologias viram chips e o "usado em" sai do cruzamento com os projetos.
export const hero = {
  prefixo: 'Construo',
  trocas: ['APIs REST', 'logins por perfil', 'relatórios em PDF e Excel'],
  tecnologias: ['Java', 'Spring Boot', 'PostgreSQL'],
  frase: 'Construo {troca} em Java e Spring Boot, com PostgreSQL.',
  subfrase: 'Uma delas já roda em produção.',
  dica: 'Toque numa palavra destacada para ver outra opção.',
  ctaProjetos: 'Ver projetos',
  ctaEmail: 'Enviar e-mail',
}

// Perguntas rápidas do Contato: só respostas que já estão no perfil.
export const faq = [
  { pergunta: 'Qual é a sua formação?', resposta: 'Tecnólogo em ADS pela UNASP, concluído em 2026.' },
  { pergunta: 'O que você procura?', resposta: 'Vaga júnior ou trainee em back-end Java, presencial, híbrida ou remota.' },
  { pergunta: 'Onde você mora?', resposta: 'São Paulo, SP.' },
]

// Monta o endereço em tempo de execução, para não deixá-lo escrito no HTML nem no bundle.
export const montarEmail = () => [perfil.emailUsuario, perfil.emailDominio].join('@')

// Seção "Sobre mim". Tudo vem do currículo e do que o site já dizia.
export const sobreMim = {
  // CONFIRMAR: papel exato no Park Flash (back-end inteiro? sozinho ou em grupo?).
  // Se foi em grupo: "Fiz parte do time que colocou o Park Flash em produção, cuidando de ...".
  abertura: 'Há dois anos explico Java para outros alunos. Foi depurando o código deles que aprendi os fundamentos de verdade.',
  paragrafos: [
    // Currículo: formação e foco. O Park Flash entra aqui, numa frase só.
    'Sou tecnólogo em Análise e Desenvolvimento de Sistemas pela UNASP, em São Paulo, formado em 2026. Meu foco é back-end: APIs REST, banco de dados relacional e código organizado em camadas. É esse o trabalho por trás do Park Flash.',
    // CONFIRMAR (pode entrar, consta no currículo): "Também fui supervisor de equipe no Hitman Park,
    // a operação onde o Park Flash roda hoje." Depende de o Lucas confirmar que o Park Flash foi feito para lá.
  ],
  fatos: [
    { rotulo: 'Formação', valor: 'ADS na UNASP, concluído em 2026' },
    { rotulo: 'Ensino', valor: 'Reforço de Java, de 2024 a 2026' },
    { rotulo: 'Moro em', valor: 'São Paulo, SP' },
    { rotulo: 'Procuro', valor: 'Vaga júnior ou trainee em back-end Java' },
    { rotulo: 'Formato', valor: 'Presencial ou híbrido em São Paulo, ou remoto' },
  ],
}

// Projetos principais. "metricas" são os dois números do cartão.
export const projetos = [
  {
    nome: 'Park Flash',
    selo: 'Projeto Integrador',
    // CONFIRMAR: papel e decisões técnicas (modelo: "Fiz [o back-end inteiro] em Java e Spring Boot: [decisão 1],
    // [decisão 2]. Está no ar desde [data]."). Até lá, só o que o site já afirmava.
    papel: 'Parte do servidor (back-end): o login de cada tipo de usuário e os relatórios do mês em PDF e Excel.',
    resumo:
      'Sistema de controle financeiro para estacionamentos e valet: caixa de cada turno, controle de veículos, pagamento da equipe e relatórios do mês, no computador e no celular.',
    // O front-end do Park Flash é Angular 19 (package.json do repositório), não React.
    stack: ['Java', 'Spring Boot', 'PostgreSQL', 'JWT', 'Angular'],
    // Números medidos na árvore de trabalho do back-end (ParkFlash/backend), em 2026-11-30:
    // 81 = linhas com @Get/Post/Put/Delete/PatchMapping nos 11 controllers (src/main);
    // 16 = arquivos .sql em src/main/resources/db/migration (Flyway; o "32" inicial contava target/ também);
    // Reconferido em 2026-12-11 no commit 44df66e (main do ParkFlash): 81 endpoints, 16 migrations e 42 testes, tudo commitado.
    // 42 = anotações @Test em src/test (JUnit 5, AssertJ, Mockito/MockMvc), em 5 classes.
    metricas: [
      // Legendas em português simples (para quem não é da área): 81 endpoints REST, 16 migrations Flyway,
      // 42 testes automatizados. "Ações que ... pode fazer" é o mesmo termo usado no Sobra.
      { valor: '81', legenda: 'ações que o sistema pode fazer' },
      { valor: '16', legenda: 'atualizações seguras no banco de dados' },
      { valor: '42', legenda: 'testes que conferem se tudo funciona' },
      { valor: 'PDF e Excel', legenda: 'relatórios do mês' },
    ],
    link: 'https://hitmanpark.com/conheca',
    linkTexto: 'Conhecer o produto',
    // Painel "configurações" do mosaico (só fatos do projeto). "ligado" vira o interruptor.
    configuracoes: [
      { rotulo: 'Cada um vê só o que pode', ligado: true },
      { rotulo: 'Tipos de usuário', valor: '3' },
      { rotulo: 'Relatórios do mês', valor: 'PDF · Excel' },
      { rotulo: 'Onde roda', valor: 'computador e celular' },
    ],
  },
  {
    nome: 'Comanda Digital',
    selo: 'Fiz o site e o servidor',
    resumo:
      'Sistema para restaurantes: o garçom anota o pedido, a cozinha vê numa tela o que preparar e o caixa fecha a conta. Também controla estoque e mostra relatórios.',
    stack: ['Spring Boot', 'PostgreSQL', 'Flyway', 'JWT', 'Angular'],
    metricas: [
      { valor: '4', legenda: 'tipos de usuário, cada um com seu acesso' },
      { valor: 'Cozinha', legenda: 'tela que acompanha os pedidos' },
    ],
    link: 'https://github.com/LukinhasLK/Delivery---fullstack',
    linkTexto: 'Ver código no GitHub',
  },
  {
    nome: 'Sobra',
    selo: 'Faculdade · em grupo',
    // CONFIRMAR: os testes são JUnit? quantos? As "22 ações" são 22 endpoints? Só então entra uma linha "Testes automatizados".
    resumo:
      'App Android, feito para o Google Play, que ajuda as pessoas a controlar os gastos. Fiz a parte que guarda os gastos e faz as contas, com testes que conferem se tudo continua certo.',
    stack: ['Java 21', 'Spring Boot', 'PostgreSQL', 'Flyway', 'Docker'],
    metricas: [
      { valor: '22', legenda: 'ações que o app pode fazer' },
      { valor: '10', legenda: 'tabelas que guardam os dados do app' },
    ],
    link: 'https://github.com/LukinhasLK/Sobra-back-end',
    linkTexto: 'Ver código no GitHub',
  },
]

// Skills com logo: só aparecem em "Uso em projeto" se estiverem na stack de algum projeto.
// Spring Data JPA não está na stack dos cartões, mas consta no currículo (veja usoCurriculo).
export const skills = [
  { camada: 'Linguagens', itens: ['Java'] },
  { camada: 'Frameworks', itens: ['Spring Boot', 'Spring Data JPA'] },
  { camada: 'Dados', itens: ['PostgreSQL', 'Flyway'] },
  { camada: 'Infra e ferramentas', itens: ['Docker'] },
  { camada: 'Segurança', itens: ['JWT'] },
]

// Skills do currículo sem projeto na stack dos cartões: nome do projeto onde aparecem.
export const usoCurriculo = {
  'Spring Data JPA': ['Gestão de Restaurante'],
}

// Currículo: "Ferramentas", "Frameworks e bibliotecas" e "Bancos de dados".
export const tambemUso = [
  'Spring Web', 'Spring Security', 'Hibernate', 'Bean Validation', 'Maven', 'MySQL', 'SQL', 'REST',
  'Git', 'GitHub', 'Postman', 'Insomnia', 'IntelliJ IDEA',
]

// Currículo: "Conceitos".
export const conceitos = ['POO', 'SOLID', 'MVC', 'Arquitetura em camadas', 'Clean Code', 'Scrum']

// Currículo: "Em estudo" (Kotlin, MongoDB, T-SQL) mais o que aparecia no site sem projeto nem currículo.
// CONFIRMAR: nível em Python, Quarkus, Kafka, RabbitMQ e Argon2id (usou em projeto ou só estudou?).
// CONFIRMAR: JUnit, Mockito, CI, Swagger e AWS só entram se ele confirmar.
export const estudando = ['Kotlin', 'MongoDB', 'T-SQL', 'Python', 'Quarkus', 'Kafka', 'RabbitMQ', 'Argon2id']

// Da mais recente para a mais antiga. Deixe "periodo" vazio para não mostrar.
export const trajetoria = [
  {
    tipo: 'Formação',
    periodo: '2024 — 2026',
    titulo: 'Análise e Desenvolvimento de Sistemas',
    lugar: 'UNASP',
    descricao: 'Tecnólogo, concluído em 2026. Projetos de back-end e mobile, como a API do app Sobra.',
  },
  {
    // Do currículo de 11/12/2026 (jan/2025 a jun/2026).
    tipo: 'Experiência',
    periodo: '2025 — 2026',
    titulo: 'Supervisor',
    lugar: 'Hitman Park',
    descricao: 'Supervisão da equipe, organização de rotinas e distribuição de tarefas na operação.',
  },
  {
    tipo: 'Experiência',
    // CONFIRMAR: título, instituição e período do reforço (o site dizia "Monitor de algoritmos, 2024 a 2025";
    // o currículo diz "Professor de Reforço, Programação Java, 2024 a 2026"). Aqui vale o currículo.
    periodo: '2024 — 2026',
    titulo: 'Professor de reforço, Programação Java',
    lugar: 'Alunos de graduação',
    descricao: 'Lógica de programação, POO, estruturas de dados e Java, com acompanhamento individual de projetos.',
  },
]

// Cursos e certificados. "area": backend (Java e Spring) ou outros. "icone": java, spring, kotlin ou ia.
// "verificar" é o link público do certificado (deixe vazio se não tiver).
// "concluido: true" marca o curso como feito mesmo sem link.
export const cursos = [
  {
    nome: 'Spring Boot Expert: JPA, REST, JWT, OAuth2 com Docker e AWS',
    curto: 'Spring Boot Expert',
    area: 'backend',
    onde: 'Udemy',
    instrutor: 'Dougllas Sousa',
    icone: 'spring',
    // CONFIRMAR: data, horas, link de verificação e se foi concluído (não consta no currículo).
    // Se não foi concluído, trocar concluido para false e o texto vira "Em andamento".
    horas: null,
    data: '',
    verificar: '',
    concluido: true,
  },
  {
    nome: 'Java COMPLETO: Programação Orientada a Objetos + Projetos',
    curto: 'Java COMPLETO',
    area: 'backend',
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
    area: 'backend',
    onde: 'Rocketseat',
    icone: 'spring',
    horas: 2,
    data: 'fev 2026',
    verificar: 'https://app.rocketseat.com.br/certificates/eccd25a9-a77a-4a63-bc9e-6252a8e4bc7b',
  },
  {
    nome: 'Fundamentos de Java',
    curto: 'Fundamentos de Java',
    area: 'backend',
    onde: 'Rocketseat',
    icone: 'java',
    horas: 11,
    data: 'jan 2026',
    verificar: 'https://app.rocketseat.com.br/certificates/d5867dad-c9ed-45f5-bd59-0348aaf01c93',
  },
  {
    nome: 'Desenvolvimento de Aplicativos Android usando Kotlin',
    curto: 'Android com Kotlin',
    area: 'outros',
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
    area: 'outros',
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
  titulo: 'Park Flash no celular',
  lead: 'Do turno ao fechamento do caixa, direto do celular de quem opera.',
  url: 'hitmanpark.com',
  passos: [
    {
      titulo: 'Fichas por turno',
      texto:
        'Cada turno vira uma ficha com tickets, cancelamentos, recebimentos e equipe. Os totais do mês ficam no topo.',
      celular: '/telas/parkflash/celular-lista.webp',
      celularAlt: 'Lista de fichas no celular com totais de carros e faturamento',
      legendaCurta: 'no celular',
      desktop: '/telas/parkflash/fichas.webp',
      desktopAlt: 'Painel de fichas do Park Flash no computador',
    },
    {
      titulo: 'Caixa conferido',
      texto:
        'Dinheiro, cartão, Pix, taxas e custo da equipe: o saldo final sai calculado e a ficha segue para conferência.',
      celular: '/telas/parkflash/celular-ficha.webp',
      celularAlt: 'Detalhe de uma ficha com caixa e saldo final',
      legendaCurta: 'saldo final calculado',
      desktop: '/telas/parkflash/ficha-detalhe.webp',
      desktopAlt: 'Ficha aberta no computador com tickets, caixa e saldo final',
    },
    {
      titulo: 'Eventos e escalas',
      texto:
        'O calendário mostra os eventos de cada dia para planejar a equipe, e tudo aparece também no Google Calendar.',
      celular: '/telas/parkflash/celular-calendario.webp',
      celularAlt: 'Calendário de eventos do mês no celular',
      legendaCurta: 'no Google Calendar',
    },
  ],
}

// O que eu faço, explicado para quem não é da área.
// "com": tecnologias usadas na prática (os projetos são cruzados com a stack no componente).
// Kafka e RabbitMQ ficam só em "estudando" (Stack); se virarem prática, CONFIRMAR e voltar aqui com "com".
export const especialidades = [
  {
    titulo: 'Faço o app conversar com o servidor',
    texto: 'Quando alguém toca num botão, é o back-end que recebe o pedido, faz as contas e devolve a resposta.',
    com: ['Spring Boot'],
  },
  {
    titulo: 'Guardo os dados em ordem',
    texto: 'Fichas, pedidos e pagamentos ficam salvos num banco de dados organizado, sem nada se perder.',
    com: ['PostgreSQL', 'Flyway'],
  },
  {
    titulo: 'Cuido de quem pode ver o quê',
    texto: 'Login com senha protegida e cada pessoa vendo só o que o cargo dela permite.',
    com: ['JWT'],
  },
  {
    titulo: 'Deixo pronto para publicar',
    texto: 'O sistema vai empacotado do mesmo jeito para qualquer servidor, sem o famoso “na minha máquina funciona”.',
    com: ['Docker'],
  },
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
    // CONFIRMAR: é o mesmo sistema da Comanda Digital em outra fase? Se sim, sai desta lista.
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
