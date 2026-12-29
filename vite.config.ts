import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'
import viteReact from '@vitejs/plugin-react'

// Ensure dev server binds to port 3000 even if environment supplies PORT=8080
process.env.PORT = '3000'

export default defineConfig(({ command }) => ({
  resolve: { tsconfigPaths: true },
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: true,
  },
  plugins: [
    tailwindcss(),
    tanstackStart(),
    nitro({
      prerender: {
        routes: ['/'],
      },
      devServer: {
        accessControl: false,
      },
    }),
    ...(command === 'serve' ? [viteReact()] : []),
  ],
}))
