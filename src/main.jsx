import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './estilo.css'
import { corrigirEnderecoAntigo } from './rotas'

corrigirEnderecoAntigo()

// Espera as letras pedidas no index.html antes de desenhar a página, para o
// texto não mudar de lugar quando elas chegam. Se demorarem mais de 1,2 s,
// a página abre assim mesmo e a letra troca depois.
const limite = new Promise((seguir) => setTimeout(seguir, 1200))
await Promise.race([document.fonts.ready, limite])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
