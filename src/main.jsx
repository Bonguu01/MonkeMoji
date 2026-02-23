import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css' // We'll paste global styles here

createRoot(document.getElementById('root')).render(
    <App />
)
