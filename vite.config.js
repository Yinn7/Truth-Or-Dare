import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // These variables deliberately omit the VITE_ prefix so Vite does not expose
  // the RapidAPI credential to the browser bundle.
  const rapidApiKey = env.RAPIDAPI_KEY
  const defaultJokesApiHost = 'jokes-api-dad-jokes-puns-programming-more.p.rapidapi.com'
  const configuredJokesApiHost = env.RAPIDAPI_JOKES_HOST
  const jokesApiHost = configuredJokesApiHost?.endsWith('.p.rapidapi.com')
    ? configuredJokesApiHost
    : defaultJokesApiHost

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
        '/api/jokes': {
          target: `https://${jokesApiHost}`,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/jokes/, ''),
          headers: {
            'X-RapidAPI-Key': rapidApiKey,
            'X-RapidAPI-Host': jokesApiHost,
          },
        },
      },
    },
  }
})
