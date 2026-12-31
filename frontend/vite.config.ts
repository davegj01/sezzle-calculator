import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Forward API calls to the Go backend. The browser only sees the Vite
      // origin, so the backend does not need CORS headers.
      '/api': 'http://localhost:8080',
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
    unstubGlobals: true,
    coverage: { include: ['src/**'] },
  },
})
