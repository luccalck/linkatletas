import { defineConfig, type Connect } from 'vite'
import react from '@vitejs/plugin-react'

const serveLanding: Connect.NextHandleFunction = (request, _response, next) => {
  if (request.url === '/' || request.url?.startsWith('/?')) {
    request.url = '/inicio/index.html' + request.url.slice(1)
  }
  next()
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'linkatletas-landing',
      configureServer(server) {
        server.middlewares.use(serveLanding)
      },
      configurePreviewServer(server) {
        server.middlewares.use(serveLanding)
      },
    },
  ],
  build: {
    rollupOptions: { input: ['index.html', 'inicio/index.html'] },
  },
  server: {
    host: '127.0.0.1',
    port: Number(process.env.VITE_PORT || 5173),
    strictPort: true,
    watch: {
      ignored: [
        '**/docs/**',
        '**/mobile/**',
        '**/backups/**',
        '**/tmp/**',
        '**/trabalho-local/**',
      ],
    },
    proxy: {
      '/api': {
        target: `http://127.0.0.1:${process.env.API_PORT || 3001}`,
        ws: true,
      },
    },
  },
})
