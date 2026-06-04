import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
    <Toaster
      position="top-center"
      toastOptions={{
        style: {
          fontFamily: "'Sora', sans-serif",
          fontSize: '13px',
          fontWeight: 600,
          borderRadius: '14px',
          border: '1px solid #DBEAFE',
          background: '#fff',
          color: '#0F172A',
          boxShadow: '0 4px 16px rgba(37,99,235,0.14)',
        },
        success: { iconTheme: { primary: '#10B981', secondary: '#fff' } },
        error:   { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
      }}
    />
  </BrowserRouter>
)
