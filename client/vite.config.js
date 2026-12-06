import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')

export default defineConfig({
  envDir: projectRoot,
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:4000' } },
})
