import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const rapidApiKey = env.RAPIDAPI_KEY || env.VITE_RAPIDAPI_KEY

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api/truth-or-dare': {
          target: 'https://api.it-bulls.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/truth-or-dare/, '/truth-or-dare/v1/truth-or-dare.php'),
          headers: {
            'X-RapidAPI-Key': rapidApiKey,
            'X-RapidAPI-Host': 'api.it-bulls.com',
          },
        },
      },
    },
  }
})
