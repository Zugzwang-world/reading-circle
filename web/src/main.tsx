import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/anek-latin/wdth.css'
import '@fontsource-variable/anek-devanagari/wdth.css'
import '@fontsource-variable/anek-bangla/wght.css'
import '@fontsource-variable/anek-tamil/wght.css'
import '@fontsource-variable/anek-telugu/wght.css'
import '@fontsource-variable/anek-gujarati/wght.css'
import '@fontsource-variable/anek-kannada/wght.css'
import '@fontsource-variable/anek-malayalam/wght.css'
import '@fontsource-variable/anek-gurmukhi/wght.css'
import '@fontsource-variable/anek-odia/wght.css'
import '@fontsource-variable/literata/wght.css'
import '@fontsource-variable/literata/wght-italic.css'
import './ui/tokens.css'
import './ui/base.css'
import App from './App'
import { tidyAddress } from './offline/try-again'

tidyAddress()
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
