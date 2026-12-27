import { mkdirSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { createShop } from './app.js'

const port = Number(process.env.PORT || 3220)
mkdirSync('data', { recursive: true })
const shop = createShop('data/shop.sqlite')

shop.listen(port, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${port}/`
  console.log('Mivechin is ready at ' + url)
  console.log('Keep this window open. Press Ctrl+C to stop the shop.')
  if (process.platform === 'win32' && process.argv.includes('--open')) {
    execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url])
  }
})
