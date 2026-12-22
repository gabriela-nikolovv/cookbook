import '@fontsource-variable/cormorant-garamond/index.css'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import '@fontsource/great-vibes/index.css'
import '@fontsource-variable/manrope/index.css'
import './styles/index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
