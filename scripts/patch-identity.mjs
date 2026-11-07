import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const TARGET_URL = 'https://pearcompany.netlify.app/.netlify/identity'
const files = [
  join(process.cwd(), 'node_modules', '@netlify', 'identity', 'dist', 'main.js'),
  join(process.cwd(), 'node_modules', '@netlify', 'identity', 'dist', 'main.cjs'),
]

let patchedAny = false

for (const file of files) {
  if (!existsSync(file)) {
    console.warn(`[patch-identity] File not found: ${file}`)
    continue
  }

  let content = readFileSync(file, 'utf-8')
  const original = content

  // 1. Replace the discoverApiUrl browser endpoint assignment
  content = content.replace(
    /\$\{window\.location\.origin\}\$\{IDENTITY_PATH\}/g,
    TARGET_URL,
  )

  // 2. Ensure discoverApiUrl always resolves to TARGET_URL
  content = content.replace(
    /var discoverApiUrl = \(\) => \{[\s\S]*?return cachedApiUrl \?\? null;\s*\};/,
    `var discoverApiUrl = () => { return "${TARGET_URL}"; };`,
  )

  // 3. Ensure resolveIdentityUrl always resolves to TARGET_URL
  content = content.replace(
    /var resolveIdentityUrl = \(\) => \{[\s\S]*?return null;\s*\};/,
    `var resolveIdentityUrl = () => { return "${TARGET_URL}"; };`,
  )

  // 4. Ensure getServerIdentityUrl falls back to TARGET_URL
  content = content.replace(
    /var getServerIdentityUrl = \(\) => \{[\s\S]*?return ctx\.url;\s*\};/,
    `var getServerIdentityUrl = () => { const ctx = getIdentityContext(); return ctx?.url || "${TARGET_URL}"; };`,
  )

  if (content !== original) {
    writeFileSync(file, content, 'utf-8')
    console.log(`[patch-identity] Successfully patched ${file} -> ${TARGET_URL}`)
    patchedAny = true
  } else {
    console.log(`[patch-identity] Already patched or pattern not found: ${file}`)
  }
}

if (patchedAny) {
  console.log('[patch-identity] Identity endpoint update complete.')
}
