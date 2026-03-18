/**
 * Robust env loader — finds .env.local no matter where you run from.
 */
import { config } from 'dotenv'
import { resolve } from 'path'
import { existsSync } from 'fs'

// ✅ Fix for ESM (__dirname replacement)
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const candidates = [
  resolve(__dirname, '../../../.env.local'),
  resolve(__dirname, '../../.env.local'),
  resolve(__dirname, '../.env.local'),
  resolve(__dirname, '.env.local'),
  resolve(process.cwd(), '.env.local'),
  resolve(process.cwd(), '../.env.local'),
  resolve(process.cwd(), '../../.env.local'),
  resolve(process.cwd(), '../../../.env.local'),
]

let loaded = false
for (const p of candidates) {
  if (existsSync(p)) {
    const result = config({ path: p, override: true })
    if (!result.error) {
      console.log(`  ● Env file:     ${p}`)
      loaded = true
      break
    }
  }
}

if (!loaded) {
  config({ override: true })
} 

// fallback
config({ override: false })