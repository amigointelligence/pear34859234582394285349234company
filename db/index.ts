import { drizzle } from 'drizzle-orm/netlify-db'
import * as schema from './schema.js'

/** Netlify Database client. The connection is configured automatically on Netlify and in `netlify dev`. */
export const db = drizzle({ schema })
