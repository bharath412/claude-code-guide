import { readFile, writeFile } from 'node:fs/promises'
import { render } from '../.prerender/entry-server.js'

const index = new URL('../dist/index.html', import.meta.url)
const document = await readFile(index, 'utf8')
const marker = '<!--field-guide-content-->'

if (!document.includes(marker)) {
  throw new Error('The HTML template is missing its prerender marker.')
}

await writeFile(index, document.replace(marker, () => render()))
