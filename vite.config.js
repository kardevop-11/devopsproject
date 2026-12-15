import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/tmdb-api': {
        target: 'https://devopsproject-lake.vercel.app',
        changeOrigin: true,
        secure: true,
      },
      '/tmdb-img': {
        target: 'https://devopsproject-lake.vercel.app',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
