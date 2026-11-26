# Auditoria completa: portfólio Lucas Rodrigues

**Data**: 26/11/2026
**Modo**: saúde geral do repositório (front-end em `src/`, `public/`, `index.html`)
**Lentes rodadas**: 9/10 (cada uma por um agente separado, em paralelo, somente leitura)
**Lente pulada**: Back-end (Rust/Tauri), porque o projeto é um site estático sem servidor

---

## Veredito geral: APROVAR COM MUDANÇAS

Não há vazamento de memória, erro de console nem falha de build. O site está coerente com o estilo Apple. Os problemas reais são quatro:

1. **A seção do Park Flash quebra para quem pede menos animação.** Os três textos aparecem sobrepostos, e o leitor de tela ouve só o primeiro passo. Apontado por 5 das 6 lentes.
2. **O conteúdo que ainda não apareceu na rolagem fica invisível para o teclado.** Isso inclui o botão de e-mail e os links.
3. **A rolagem fica pesada.** Há um filtro animado a cada quadro e dois atrasos de suavização somados.
4. **Os links do currículo em PDF não batem com o site.** O LinkedIn é diferente e o link do portfólio dá erro 404.

## Veredito por lente

| # | Lente | Veredito | Críticos | Recomendações |
|---|-------|----------|----------|---------------|
| 1 | Design | Aprovar com mudanças | 2 | 9 |
| 2 | Experiência de uso (UX) | Aprovar com mudanças | 3 | 10 |
| 3 | Front-end | Aprovar com mudanças | 1 | 7 |
| 4 | Back-end | Pulada | – | – |
| 5 | Estrutura | Aprovar com mudanças | 0 | 8 |
| 6 | Manutenção do repositório | Aprovar com mudanças | 3 | 10 |
| 7 | Prontidão para produção | Aprovar com mudanças | 3 | 5 |
| 8 | Experiência do desenvolvedor | Aprovar com mudanças | 0 | 5 |
| 9 | Desempenho | Aprovar com mudanças | 3 | 5 |
| 10 | Acessibilidade | Precisa retrabalho | 5 | 11 |

## Problemas críticos (deduplicados)

| # | Problema | Lentes | Arquivos | Impacto | Correção |
|---|----------|--------|----------|---------|----------|
| 1 | Com movimento reduzido, os passos do Park Flash ficam sobrepostos, o celular mostra a tela errada e os passos 2 e 3 ficam escondidos para o leitor de tela | Design, UX, Front-end, A11y | `styles.css` (`.tour-passo article`, `.is-static`), `Tour.jsx` | A seção principal fica ilegível | Modo estático com cada passo ao lado da sua própria tela, sem `aria-hidden` |
| 2 | `useRevela` usa `autoAlpha`: o elemento recebe `visibility:hidden` e sai da ordem do Tab | Design, A11y | `lib/revela.js`, `Stack.jsx` | Quem usa o teclado não alcança o e-mail nem os links | Animar `opacity` e revelar ao receber foco |
| 3 | `filter: brightness()` animado nas telas do celular | Desempenho | `Tour.jsx` | O computador redesenha as telas a cada quadro da seção fixa | Tirar o filtro da animação |
| 4 | O atraso da suavização (0,55 s) soma com o `scrub: 0.6` | Desempenho | `App.jsx`, `Tour.jsx`, `Hero.jsx` | Cerca de 1 s de atraso: sensação de site pesado | `scrub: true` quando a suavização está ligada |
| 5 | As bolinhas do Park Flash param no meio da troca, com duas telas pela metade | UX | `Tour.jsx` `irParaPasso` | O controle parece quebrado | Mirar no meio da pausa de cada tela |
| 6 | Os links do menu rolam a página, mas o foco não acompanha | A11y, UX | `Nav.jsx`, `Hero.jsx`, `lib/gsap.js` | Quem usa o teclado continua no menu | Mover o foco para a seção ao rolar |
| 7 | O menu some ao rolar mesmo quando está com o foco | A11y | `Nav.jsx` | O foco fica fora da tela | Mostrar o menu quando ele recebe foco |
| 8 | Azul `#0071e3` sobre o cinza `#f5f5f7` tem contraste de 4,31:1 | A11y | `styles.css` | Fica abaixo do mínimo de 4,5:1 | Usar `#0066cc` como cor de texto dos links |
| 9 | O site e o PDF apontam para perfis diferentes do LinkedIn | Produção | `perfil.js`, PDF | O recrutador cai num perfil diferente | **Decisão do Lucas** |
| 10 | O PDF aponta para `lukinhas-omega.vercel.app`, que dá 404 | Produção | PDF | Link morto no currículo | **Decisão do Lucas**: definir o domínio final |
| 11 | O site não tem tags Open Graph | Produção | `index.html` | Links compartilhados no LinkedIn e no WhatsApp aparecem sem imagem | Adicionar quando o domínio estiver definido |
| 12 | Dados e plugins mortos (diagramas, `logHero`, 5 plugins GSAP) | Manutenção, Front-end, Desempenho | `perfil.js`, `lib/gsap.js` | Cerca de 26 kB gzip a mais no JS | Remover |

## Problemas que aparecem em várias lentes

| Problema | Apontado por | Causa | Correção única |
|----------|--------------|-------|----------------|
| Movimento reduzido incompleto | Design, Front-end, A11y | O CSS só desliga as transições CSS; Magnetic, Logo e Nav usam GSAP | Checar `reduzMovimento` nesses três componentes |
| Peso do primeiro carregamento | Desempenho, Front-end, Produção | Plugins GSAP sem uso e Geist Mono com todos os alfabetos embutidos no CSS | Remover os plugins e as importações da Mono, que não é usada |
| Botão de e-mail | Design, UX, A11y, Front-end | O temporizador nunca é limpo, o texto troca de largura e não existe opção de abrir o e-mail | Guardar o temporizador numa ref, manter o endereço visível e adicionar "Escrever e-mail" |
| Código morto dos diagramas | Manutenção, Estrutura, UX | Sobras da remoção do `SystemDiagram` | Remover os dados e a classe `.arquitetura` |

## Recomendações principais

| # | Recomendação | Lente | Arquivos |
|---|--------------|-------|----------|
| 1 | O texto do passo troca antes da tela; usar `Math.floor` | UX | `Tour.jsx` |
| 2 | Uma única região `aria-live` escondida para anunciar o passo | A11y | `Tour.jsx` |
| 3 | `aria-current="step"` nas bolinhas e contraste melhor na bolinha inativa | A11y | `Tour.jsx`, `styles.css` |
| 4 | Números do projeto depois do nome, para quem lê de cima para baixo | UX | `Projetos.jsx` |
| 5 | Certificado sem data mostra "concluído" três vezes | UX, Design | `Certificados.jsx` |
| 6 | Setas `›` lidas pelo leitor de tela | A11y | `Hero`, `Projetos`, `Contato` |
| 7 | Bolinhas numeradas em azul diluem a cor de ação | Design | `styles.css` `.esp-num` |
| 8 | `tabular-nums` no contador de horas | Design | `styles.css` |
| 9 | Imagens de computador em 2560 px para um espaço de cerca de 600 px | Desempenho | `public/telas` (precisa de uma ferramenta para gerar as versões menores) |
| 10 | Menu sem Park Flash e sem links no celular | UX | `Nav.jsx` |
| 11 | Frase do contato fala com clientes, não com recrutadores | UX | `Contato.jsx` (muda o texto, então depende de pergunta) |
| 12 | `robots.txt`, página 404, `apple-touch-icon`, versão do Node em `engines`, README e lint | Produção, DX | raiz |
| 13 | O Park Flash é identificado por regex no nome; seria melhor um campo próprio | Estrutura | `Hero.jsx`, `Projetos.jsx` |

---

# Resumo de cada lente

## 1. Design: Aprovar com mudanças
- A alternância branco/cinza e os tokens `--superficie` estão corretos em todas as seções.
- Problemas críticos: o Park Flash com movimento reduzido e o `autoAlpha` na revelação.
- Recomendações:
  - GSAP sem checar movimento reduzido (Magnetic, Logo, Nav).
  - Revelação com `power1.inOut` em vez de uma curva de saída.
  - Azul decorativo nos números.
  - Botão de e-mail muda de largura.
  - Sem `tabular-nums` no contador.
  - "concluído" triplicado.
  - Bolinhas animam `width`.
  - Geist Mono sem uso.
  - Cores fixas fora dos tokens.
- Nota: modo escuro não se aplica, porque o site é só claro por escolha.

## 2. Experiência de uso: Aprovar com mudanças
- Mapa da jornada: a cortina, a primeira tela e "O que eu faço" estão OK. O Park Flash com movimento reduzido FALHA. As bolinhas param no meio da troca. O menu não tem o Park Flash e, no celular, não tem links de seção.
- O contato só copia o e-mail. O certificado sem data repete "concluído". Os números do projeto vêm antes do nome.

## 3. Front-end: Aprovar com mudanças
- O caminho de renderização está saudável. Só o Tour re-renderiza na rolagem, e só quando o passo muda.
- O padrão `fromTo` é seguido em todo o código.
- Crítico: o Tour com movimento reduzido.
- Recomendações: plugins sem uso, Nav/Magnetic/Logo sem checar movimento reduzido, temporizador do e-mail, imagens `eager`, fontes embutidas no CSS, `effects: true` sem uso.

## 5. Estrutura: Aprovar com mudanças
- Não há ciclos de importação. Ainda assim, existe acoplamento por texto:
  - regex com o nome do Park Flash;
  - ids de seção espalhados em vários arquivos;
  - o Tour seleciona elementos internos do Celular;
  - os nomes da stack ligam `perfil.js` a `icones.js`.
- O rodapé fica dentro do Contato. Um componente `<Capitulo>` seria reaproveitável.

## 6. Manutenção do repositório: Aprovar com mudanças
- Código morto:
  - `arquiteturaHero`, `projetos[].arquitetura` e `logHero`;
  - plugins GSAP sem uso;
  - `.mono` e `.arquitetura`;
  - a ref `navLogo`;
  - ícones `spring`/`kotlin`/`ia`.
- O favicon ainda usa as cores antigas. Faltam README, lint e `engines`.

## 7. Prontidão para produção: Aprovar com mudanças
- O PDF não tem telefone (verificado).
- O LinkedIn do PDF é diferente do LinkedIn do site, e o link do portfólio no PDF dá 404.
- Faltam Open Graph, `robots.txt`, página 404, `apple-touch-icon` e `noscript`.
- O build passa sem avisos e o console fica limpo.
- Todos os links do GitHub e do Park Flash respondem 200. A Udemy e o LinkedIn do site bloqueiam robôs, então precisam ser conferidos à mão.

## 8. Experiência do desenvolvedor: Aprovar com mudanças
- Faltam README e lint.
- Um erro de digitação no nome de uma tecnologia some sem aviso.
- O PDF não é gerado a partir do `perfil.js`.

## 9. Desempenho: Aprovar com mudanças
- JS: 467 kB (164 kB gzip). CSS: 56 kB, com fontes embutidas.
- Na rolagem pesam três coisas: o filtro animado, o atraso somado e as imagens de 2560 px.
- Não há vazamentos. Todos os listeners são limpos.

## 10. Acessibilidade: Precisa retrabalho
- Teclado:
  - o conteúdo ainda não revelado fica fora da ordem do Tab;
  - o foco não segue os links do menu;
  - o menu fica escondido mesmo com foco.
- Leitor de tela:
  - o Park Flash com movimento reduzido esconde passos;
  - o `aria-live` não anuncia a troca de passo;
  - todas as imagens do celular são lidas de uma vez;
  - o nome do logo aparece duplicado.
- Contraste: azul sobre cinza dá 4,31:1 e a bolinha inativa dá 1,38:1.
- Movimento: Magnetic, Logo e Nav não respeitam o movimento reduzido.
