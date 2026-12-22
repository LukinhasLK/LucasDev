// Peças pequenas usadas em várias páginas.
import { perfil } from '../data/perfil'
import { enviarEmail } from '../lib/email'
import { useNaTela } from '../lib/naTela'
import { Link } from '../lib/roteador'

const TRACOS = {
  seta: 'M2.5 8h11M9 3.5 13.5 8 9 12.5',
  fora: 'M4 12 12 4M5.5 4H12v6.5',
  baixo: 'm4 6 4 4 4-4',
  menu: 'M2 4.5h12M2 8h12M2 11.5h7',
  fechar: 'm3.5 3.5 9 9m0-9-9 9',
  email: 'M2.5 4h11v8.5h-11zM3 4.6l5 4.1 5-4.1',
  papel: 'M4 2h5.5L12 4.5V14H4zM9.5 2v2.5H12M6 8h4M6 10.5h4',
}

// Logos de marca, preenchidos (Simple Icons, licença CC0).
const MARCAS = {
  github:
    'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  linkedin:
    'M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z',
}

// Ícone pequeno. Os de traço são desenhados em 16 por 16; os logos de marca, em 24 por 24.
export function Icone({ nome, className = 'sv' }) {
  const marca = MARCAS[nome]
  return (
    <svg className={marca ? `${className} cheio` : className} viewBox={marca ? '0 0 24 24' : '0 0 16 16'} aria-hidden="true">
      <path d={marca || TRACOS[nome]} />
    </svg>
  )
}

// Link que sai do site: abre em nova aba e avisa quem usa leitor de tela.
export function LinkFora({ children, ...props }) {
  return (
    <a target="_blank" rel="noopener noreferrer" {...props}>
      {children}
      <span className="sr"> (abre em nova aba)</span>
    </a>
  )
}

// Escolhe sozinho entre link interno e link que abre em nova aba.
export function LinkDoMenu({ item, ...props }) {
  const dentro = (
    <>
      {item.icone && <Icone nome={item.icone} />}
      {item.texto}
    </>
  )
  return item.fora ? (
    <LinkFora href={item.href} {...props}>
      {dentro}
    </LinkFora>
  ) : (
    <Link href={item.href} {...props}>
      {dentro}
    </Link>
  )
}

// LinkedIn, GitHub e e-mail, cada um com o seu logo. Aparece no rodapé e no menu de tela cheia.
export function Redes() {
  return (
    <div className="redes">
      <LinkFora href={perfil.linkedin}>
        <Icone nome="linkedin" />
        LinkedIn
      </LinkFora>
      <LinkFora href={perfil.github}>
        <Icone nome="github" />
        GitHub
      </LinkFora>
      <button type="button" onClick={enviarEmail}>
        <Icone nome="email" />
        E-mail
      </button>
    </div>
  )
}

// Mantém "back-end" inteiro na mesma linha, onde quer que apareça no texto.
export function semQuebra(texto) {
  return texto.split('back-end').flatMap((parte, i) =>
    i === 0
      ? [parte]
      : [
          <span className="nq" key={i}>
            back-end
          </span>,
          parte,
        ],
  )
}

// Bloco que aparece quando entra na tela. `como` escolhe a tag (div, section, dl...).
export function Sobe({ como: Tag = 'div', className = '', ...props }) {
  const [alvo, viu] = useNaTela()
  return <Tag ref={alvo} className={`sobe ${viu ? 'ok' : ''} ${className}`} {...props} />
}

// Abertura das páginas internas: título à esquerda, texto serifado à direita.
export function Abertura({ titulo, texto, children }) {
  return (
    <header className="abre">
      <h1 tabIndex={-1}>{titulo}</h1>
      <div>
        <p className="serif">{texto}</p>
        {children}
      </div>
    </header>
  )
}

// Lista de fatos em colunas (pares "rótulo, explicação").
export function Colunas({ itens }) {
  return (
    <Sobe como="dl" className="cols">
      {itens.map(([rotulo, texto]) => (
        <div key={rotulo}>
          <dt>{rotulo}</dt>
          <dd>{semQuebra(texto)}</dd>
        </div>
      ))}
    </Sobe>
  )
}

// Fecho da página: convida para a próxima área.
export function Fecho({ titulo, texto, botao, href }) {
  return (
    <section className="faixa">
      <div>
        <h2>{titulo}</h2>
        <p>{texto}</p>
      </div>
      <Link className="bt preto" href={href}>
        {botao}
      </Link>
    </section>
  )
}

// Imagem das páginas: ela se move bem devagar dentro da moldura.
export function Arte({ src, className = '', largura, altura }) {
  return (
    <div className={`arte deriva ${className}`} aria-hidden="true">
      <img src={src} alt="" width={largura} height={altura} loading="lazy" decoding="async" />
    </div>
  )
}
