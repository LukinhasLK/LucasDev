import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
// Fontes servidas pelo próprio site (sem depender do Google Fonts).
import '@fontsource-variable/geist'
import '@fontsource/geist-mono/400.css'
import '@fontsource/geist-mono/500.css'
import './styles.css'

// A abertura sempre começa no topo da página.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.scrollTo(0, 0)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
