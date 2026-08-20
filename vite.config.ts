import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { chatApiPlugin } from './server/chatPlugin.ts'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), chatApiPlugin(env)],
  }
})
