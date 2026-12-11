import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

function keepBuildAssetsInBody() {
  return {
    name: 'keep-build-assets-in-body',
    transformIndexHtml: {
      order: 'post' as const,
      handler(html: string) {
        const assetTags: string[] = []
        const htmlWithoutHeadAssets = html
          .replace(/\s*<script\b[^>]*\bsrc=["'][^"']+["'][^>]*><\/script>/gi, (tag) => {
            assetTags.push(tag.trim())
            return ''
          })
          .replace(/\s*<link\b(?=[^>]*\brel=["']stylesheet["'])[^>]*>/gi, (tag) => {
            assetTags.push(tag.trim())
            return ''
          })

        return htmlWithoutHeadAssets.replace(
          '</body>',
          `    ${assetTags.join('\n    ')}\n  </body>`,
        )
      },
    },
  }
}

const outputDirectories: Record<string, string> = {
  '.css': 'css',
  '.png': 'images',
  '.jpg': 'images',
  '.jpeg': 'images',
  '.gif': 'images',
  '.webp': 'images',
  '.svg': 'images',
  '.avif': 'images',
  '.ico': 'images',
  '.woff': 'fonts',
  '.woff2': 'fonts',
  '.ttf': 'fonts',
  '.otf': 'fonts',
  '.eot': 'fonts',
  '.pdf': 'documents',
  '.json': 'documents',
  '.txt': 'documents',
  '.csv': 'documents',
  '.mp4': 'videos',
  '.webm': 'videos',
  '.ogv': 'videos',
  '.mov': 'videos',
}

export default defineConfig({
  base: './',
  plugins: [tailwindcss(), keepBuildAssetsInBody()],
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'js/[name]-[hash].js',
        chunkFileNames: 'js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const originalName = assetInfo.names[0] ?? assetInfo.originalFileNames[0]
          const extension = originalName.slice(originalName.lastIndexOf('.')).toLowerCase()
          const directory = outputDirectories[extension]

          if (!directory) {
            throw new Error(`Unsupported build asset: ${originalName}`)
          }

          return `${directory}/[name]-[hash][extname]`
        },
      },
    },
  },
})
