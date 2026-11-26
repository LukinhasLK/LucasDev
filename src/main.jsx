import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
// Fontes servidas pelo próprio site (sem depender do Google Fonts).
// Só a fonte principal; o navegador baixa apenas o alfabeto que a página usa.
import '@fontsource-variable/geist/wght.css'
import './styles.css'

// A abertura sempre começa no topo da página.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.scrollTo(0, 0)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
