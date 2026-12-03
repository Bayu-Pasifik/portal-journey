import { createRoot } from 'react-dom/client'
import App from './App'
import '@fontsource/unbounded/latin-700.css'
import '@fontsource/unbounded/latin-800.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import './index.css'

// StrictMode dimatikan: efek ganda merusak koneksi event ScrollControls drei.
createRoot(document.getElementById('root')!).render(<App />)
