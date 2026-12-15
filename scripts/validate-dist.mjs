import { readdir } from 'node:fs/promises'
import { extname, relative, resolve, sep } from 'node:path'

const distDirectory = resolve('dist')

const allowedRootFiles = new Set(['index.html', '401.html', '404.html'])
const allowedExtensions = {
  css: new Set(['.css']),
  js: new Set(['.js']),
  images: new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.avif', '.ico']),
  icons: new Set(['.svg']),
  fonts: new Set(['.woff', '.woff2', '.ttf', '.otf', '.eot', '.svg']),
  documents: new Set([
    '.pdf', '.json', '.txt', '.csv', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.avif', '.ico',
  ]),
  videos: new Set([
    '.mp4', '.webm', '.ogv', '.mov', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.avif', '.ico',
  ]),
}

async function getFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = await Promise.all(
    entries.map((entry) => {
      const path = resolve(directory, entry.name)
      return entry.isDirectory() ? getFiles(path) : path
    }),
  )

  return files.flat()
}

const files = await getFiles(distDirectory)
const errors = []

for (const file of files) {
  const path = relative(distDirectory, file).split(sep).join('/')
  const segments = path.split('/')

  if (segments.length === 1) {
    if (!allowedRootFiles.has(path)) errors.push(`Unsupported root file: ${path}`)
    continue
  }

  const [directory] = segments
  const extensions = allowedExtensions[directory]

  if (!extensions) {
    errors.push(`Unsupported directory: ${path}`)
  } else if (!extensions.has(extname(path).toLowerCase())) {
    errors.push(`Unsupported file type: ${path}`)
  }
}

if (!files.some((file) => relative(distDirectory, file) === 'index.html')) {
  errors.push('Missing required root file: index.html')
}

if (errors.length > 0) {
  console.error(['Invalid dist output:', ...errors.map((error) => `- ${error}`)].join('\n'))
  process.exitCode = 1
} else {
  console.log(`Validated ${files.length} allowed file(s) in dist/.`)
}
