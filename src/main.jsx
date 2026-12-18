import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './index.css'

// A deploy replaces the hashed chunks; a tab opened before it fails to load
// lazy routes. Reload once (guarded) to fetch the new index.html.
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  try {
    if (sessionStorage.getItem('ch3d:chunk-reload')) return
    sessionStorage.setItem('ch3d:chunk-reload', '1')
  } catch {
    return // no storage: do not risk a reload loop
  }
  window.location.reload()
})
window.setTimeout(() => {
  try { sessionStorage.removeItem('ch3d:chunk-reload') } catch { /* ignore */ }
}, 10000)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
