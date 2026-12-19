import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Bersihkan sisa tema gelap lama dari versi Clean Mode
try {
  localStorage.removeItem('finora_theme_v1')
} catch {
  /* localStorage tidak tersedia */
}
document.documentElement.classList.remove('dark')
document.documentElement.style.colorScheme = 'light'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

const isNativeShell = Boolean(
  (window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()
)

if ('serviceWorker' in navigator && import.meta.env.PROD && !isNativeShell) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(new URL('sw.js', document.baseURI), { scope: './', updateViaCache: 'none' })
      .then((registration) => registration.update())
      .catch(() => {
        /* Offline mode unavailable; the app keeps working online. */
      })
  })
}
