import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import '@fontsource-variable/inter/wght.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './style.css'

const mount = document.getElementById('root')
if (mount.firstElementChild) {
  hydrateRoot(mount, <App />)
} else {
  createRoot(mount).render(<App />)
}
