import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuração do Vite em formato ESM (compatível com o plugin React)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true
  }
})
