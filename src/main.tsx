import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

// StrictMode dimatikan: efek ganda merusak koneksi event ScrollControls drei.
createRoot(document.getElementById('root')!).render(<App />)
