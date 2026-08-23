import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

import './styles/base.css'
import './styles/board.css'
import './styles/notes.css'
import './styles/ui.css'
// last: the collage papers have to out-order a couple of rules in ui.css
import './styles/collage.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
