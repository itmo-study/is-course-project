import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const projectRoot = fileURLToPath(new URL('../', import.meta.url))
  const { FRONTEND_PORT } = loadEnv(mode, projectRoot, 'FRONTEND_PORT')
  const port = Number(FRONTEND_PORT || 8080)

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('FRONTEND_PORT должен быть целым числом от 1 до 65535')
  }

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api/': `http://127.0.0.1:${port}`
      }
    }
  }
})
