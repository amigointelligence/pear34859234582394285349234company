import { defineConfig, type Plugin } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import netlify from '@netlify/vite-plugin-tanstack-start'

function netlifyIdentityDevPlugin(): Plugin {
  return {
    name: 'netlify-identity-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url && req.url.startsWith('/.netlify/identity')) {
          try {
            const { handleIdentityApi } = await import('./src/lib/auth')
            const handled = await handleIdentityApi(req, res)
            if (!handled) next()
          } catch (e) {
            console.error('Identity handler error:', e)
            next()
          }
        } else {
          next()
        }
      })
    },
  }
}

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  plugins: [
    tailwindcss(),
    netlifyIdentityDevPlugin(),
    netlify(),
    tanstackStart(),
    viteReact(),
  ],
})

export default config
