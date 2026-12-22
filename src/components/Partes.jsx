// Peças pequenas usadas em várias páginas.
import { useNaTela } from '../lib/naTela'
import { Link } from '../lib/roteador'

const TRACOS = {
  seta: 'M2.5 8h11M9 3.5 13.5 8 9 12.5',
  fora: 'M4 12 12 4M5.5 4H12v6.5',
  baixo: 'm4 6 4 4 4-4',
  menu: 'M2 4.5h12M2 8h12M2 11.5h7',
  fechar: 'm3.5 3.5 9 9m0-9-9 9',
}

export function Icone({ nome, className = 'sv' }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true">
      <path d={TRACOS[nome]} />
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
  return item.fora ? (
    <LinkFora href={item.href} {...props}>
      {item.texto}
    </LinkFora>
  ) : (
    <Link href={item.href} {...props}>
      {item.texto}
    </Link>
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
