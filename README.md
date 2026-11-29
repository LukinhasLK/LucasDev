# Portfólio · Lucas Rodrigues

**Site no ar: [lucas-dev10.vercel.app](https://lucas-dev10.vercel.app)**

Site pessoal em React + Vite + GSAP, com o Perdidinho (o mascote do Park Flash)
na abertura, no logo e comentando cada seção enquanto a página rola.

## Rodar no computador

```bash
npm install
npm run dev
```

Abre em http://localhost:5173.

## Atualizar o conteúdo

Todo o texto do site fica em `src/data/perfil.js`: perfil, projetos, cursos,
trajetória e as telas do Park Flash. Para mudar o site, edite só esse arquivo.

Imagens ficam em `public/` (telas do Park Flash em `public/telas/parkflash/`).
O currículo é `public/curriculo-lucas-rodrigues.pdf` e não tem telefone.

## Publicar

```bash
npm run build
```

Gera a pasta `dist/`, pronta para a Vercel. O endereço configurado nas tags de
prévia (`index.html`), no `robots.txt` e no `sitemap.xml` é
`https://lucas-dev10.vercel.app`. Se o site for publicado em outro endereço,
troque nesses três lugares e no currículo.
