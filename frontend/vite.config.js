import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001,
    proxy: {
      '/timeBlock': 'http://localhost:3000',
      '/task':      'http://localhost:3000',
    }
  }
})
