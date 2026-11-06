import { defineEventHandler } from 'h3'
import { handleIdentityApi } from '../../src/lib/auth'
import type { IncomingMessage, ServerResponse } from 'node:http'

export default defineEventHandler(async (event) => {
  const req = event.node?.req as unknown as IncomingMessage
  const res = event.node?.res as unknown as ServerResponse
  if (req && res) {
    const url = req.url || ''
    if (url.startsWith('/.netlify/identity')) {
      const handled = await handleIdentityApi(req, res)
      if (handled) {
        return res
      }
    }
  }
})
