# Portfólio · Lucas Rodrigues

**Site no ar: [lucas-dev10.vercel.app](https://lucas-dev10.vercel.app)**

Site pessoal em React + Vite, sem biblioteca de animação: todo o movimento é CSS.
Cada área tem o seu endereço (`/sobre`, `/trajetoria`, `/projetos`, `/cursos`,
`/skills`, `/contato`) e a pessoa escolhe no menu o que quer ver.

## Rodar no computador

```bash
npm install
npm run dev
```

Abre em http://localhost:5173.

## Atualizar o conteúdo

Todo o texto do site fica em `src/data/perfil.js`: perfil, projetos, cursos,
trajetória, skills, perguntas e menus. Para mudar o site, edite só esse arquivo.

- Imagens das páginas e o filme de abertura: `public/midia/`.
- Telas do Park Flash: `public/telas/parkflash/`.
- Currículo: `public/curriculo-lucas-rodrigues.pdf` (versão sem telefone). O
  texto dele fica em `curriculo/curriculo.html`. Para atualizar, edite esse
  arquivo, abra-o no Chrome, escolha Imprimir, "Salvar como PDF", desmarque
  "Cabeçalhos e rodapés" e salve por cima do PDF em `public/`. Tem de caber em
  uma página.

## Onde fica cada coisa

| Pasta ou arquivo | O que tem |
| --- | --- |
| `src/data/perfil.js` | Todo o conteúdo |
| `src/rotas.js` | Que página abre em cada endereço, com título e resumo |
| `src/pages/` | Uma página por área do site |
| `src/components/` | Topo, rodapé, logo, filme de abertura e peças pequenas |
| `src/lib/` | Troca de página sem recarregar, pausa das animações, e-mail |
| `src/estilo.css` | Todos os estilos e animações |

## Movimento

As animações respeitam a opção "reduzir movimento" do sistema e o botão
"Pausar animações" do rodapé. Nos dois casos o site mostra tudo parado, sem
esconder nada. O filme de abertura toca uma vez por visita.

## Publicar

```bash
npm run build
```

Gera a pasta `dist/`, pronta para a Vercel. O arquivo `vercel.json` faz os
endereços das páginas (`/sobre`, `/cursos`...) abrirem direto, sem passar pelo
início. O endereço configurado nas tags de prévia (`index.html`), em
`src/App.jsx`, no `robots.txt` e no `sitemap.xml` é
`https://lucas-dev10.vercel.app`. Se o site for publicado em outro endereço,
troque nesses quatro lugares e no currículo.
