import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = join(__dirname, '..')
const outputPublicDir = join(rootDir, '.output', 'public')
const distDir = join(rootDir, 'dist')

async function run() {
  console.log('Preparing build artifacts for deployment...')

  if (existsSync(distDir)) {
    rmSync(distDir, { recursive: true, force: true })
  }
  mkdirSync(distDir, { recursive: true })

  // 1. Copy all static client bundles and media into dist/
  if (existsSync(outputPublicDir)) {
    cpSync(outputPublicDir, distDir, { recursive: true })
    console.log('✓ Copied .output/public static assets into dist/')
  }

  const serverEntry = join(rootDir, '.output', 'server', 'index.mjs')
  if (!existsSync(serverEntry)) {
    console.warn('! Server entry not found (.output/server/index.mjs), keeping existing assets.')
    return
  }

  // 2. Spin up ephemeral server to prerender routes
  const port = 3019
  console.log(`Starting background server on port ${port} for prerendering...`)
  const server = spawn('node', [serverEntry], {
    cwd: rootDir,
    env: { ...process.env, PORT: String(port), NODE_ENV: 'production' },
    stdio: 'ignore',
  })

  // Poll until server is ready
  let ready = false
  for (let i = 0; i < 35; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/`)
      if (res.ok) {
        ready = true
        break
      }
    } catch {
      // Server still initializing
    }
    await new Promise((r) => setTimeout(r, 200))
  }

  if (!ready) {
    console.error('Prerender server failed to become responsive. Terminating process.')
    server.kill()
    return
  }

  // 3. Gather routes to prerender
  const routes = new Set([
    '/',
    '/store',
    '/support',
    '/bag',
    '/checkout',
    '/orders',
    '/account',
    '/account/create',
    '/account/sign-in',
    '/cellular',
    '/cellular/phones',
    '/cellular/plans',
    '/cellular/coverage',
    '/cellular/switch',
    '/cellular/support',
  ])

  // Add content pages
  try {
    const pagesJsonPath = join(rootDir, 'src', 'content', 'pages.json')
    if (existsSync(pagesJsonPath)) {
      const pagesData = JSON.parse(readFileSync(pagesJsonPath, 'utf-8'))
      const keys = Object.keys(pagesData.pages || {})
      for (const key of keys) {
        if (key) {
          routes.add('/' + key.replace(/^\//, ''))
        }
      }
    }
  } catch (err) {
    console.warn('Could not read pages.json for route collection:', err)
  }

  // Add buy products
  const productSlugs = [
    'pearphone-11-pro',
    'pearphone-11',
    'pearphone-mini',
    'ophone-14-pro',
    'banana-13-pro',
    'pearbook-pro',
    'pearbook-air',
    'pearbook',
    'ipear',
    'pearpad',
    'pearpad-air',
    'pro-display',
    'peartag',
    'pearphone-11-pro-clear-case',
    'pearphone-11-clear-case',
    'spatial-keyboard',
    'pearpod-headphones',
    'magsnap-charger',
    'pear-tv',
    'pearpod',
    'airbuds',
    'universal-disk-drive',
  ]
  for (const slug of productSlugs) {
    routes.add(`/buy/${slug}`)
  }

  // 4. Prerender all collected routes
  let count = 0
  for (const route of routes) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}${route}`)
      if (res.ok) {
        const html = await res.text()
        const targetPath =
          route === '/'
            ? join(distDir, 'index.html')
            : join(distDir, route.replace(/^\//, ''), 'index.html')

        mkdirSync(dirname(targetPath), { recursive: true })
        writeFileSync(targetPath, html, 'utf-8')
        count++

        if (route === '/') {
          writeFileSync(join(distDir, '200.html'), html, 'utf-8')
          writeFileSync(join(distDir, '404.html'), html, 'utf-8')
        }
      } else {
        console.warn(`! Route ${route} returned status ${res.status}`)
      }
    } catch (err) {
      console.warn(`! Failed to prerender ${route}:`, err)
    }
  }

  server.kill()
  console.log(`✓ Prerendered ${count} pages into dist/`)
  console.log('✓ Build artifacts successfully assembled in dist/ for deployment upload.')
}

run().catch((err) => {
  console.error('Fatal error preparing dist artifacts:', err)
  process.exit(1)
})
