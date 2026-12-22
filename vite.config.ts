import { fileURLToPath, URL } from 'node:url'
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

const RAIO_X_OG_TITLE = 'Raio-X do Ponto · Curitiba e RMC'
const RAIO_X_OG_DESCRIPTION =
  'Descubra se o ponto vale a pena antes de assinar o aluguel. Veja domicílios a pé, concorrência próxima, dinamismo comercial e zoneamento em Curitiba e RMC.'
const RAIO_X_OG_URL = 'https://silasogis.github.io/somap/raio-x'
const RAIO_X_OG_IMAGE = 'https://silasogis.github.io/somap/images/raio-x-og.jpg'

function injectRouteHead(html: string, title: string, extraMeta = ''): string {
  const withTitle = html.replace(/<title>.*?<\/title>/i, `<title>${title}</title>`)
  if (!extraMeta) return withTitle
  return withTitle.replace('</head>', `${extraMeta}\n  </head>`)
}

function githubPagesRaioXPlugin(): Plugin {
  let outDir = 'dist'

  return {
    name: 'github-pages-raio-x-static-routes',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const indexPath = resolve(outDir, 'index.html')
      if (!existsSync(indexPath)) return

      const baseHtml = readFileSync(indexPath, 'utf-8')

      // 1. Mantém dist/404.html como fallback da SPA no GitHub Pages
      writeFileSync(resolve(outDir, '404.html'), baseHtml, 'utf-8')

      // 2. Gera dist/raio-x/index.html com title e meta tags Open Graph (HTTP 200 no Pages)
      const raioXMeta = [
        `    <meta name="description" content="${RAIO_X_OG_DESCRIPTION}">`,
        `    <meta property="og:title" content="${RAIO_X_OG_TITLE}">`,
        `    <meta property="og:description" content="${RAIO_X_OG_DESCRIPTION}">`,
        `    <meta property="og:image" content="${RAIO_X_OG_IMAGE}">`,
        `    <meta property="og:image:type" content="image/jpeg">`,
        `    <meta property="og:image:width" content="1200">`,
        `    <meta property="og:image:height" content="630">`,
        `    <meta property="og:url" content="${RAIO_X_OG_URL}">`,
        `    <meta property="og:type" content="website">`,
        `    <meta property="og:locale" content="pt_BR">`,
        `    <meta name="twitter:card" content="summary_large_image">`,
        `    <meta name="twitter:title" content="${RAIO_X_OG_TITLE}">`,
        `    <meta name="twitter:description" content="${RAIO_X_OG_DESCRIPTION}">`,
        `    <meta name="twitter:image" content="${RAIO_X_OG_IMAGE}">`,
      ].join('\n')

      const staticRoutes: Array<{ dir: string; title: string; meta?: string }> = [
        { dir: 'raio-x', title: RAIO_X_OG_TITLE, meta: raioXMeta },
        {
          dir: 'raio-x/termos',
          title: 'Termos de Uso · Raio-X do Ponto',
          meta: '    <meta name="description" content="Termos de Uso e Política de Reembolso do Raio-X do Ponto.">',
        },
        {
          dir: 'raio-x/privacidade',
          title: 'Política de Privacidade · Raio-X do Ponto',
          meta: '    <meta name="description" content="Política de Privacidade e LGPD do Raio-X do Ponto.">',
        },
      ]

      for (const route of staticRoutes) {
        const targetDir = resolve(outDir, route.dir)
        mkdirSync(targetDir, { recursive: true })
        writeFileSync(
          resolve(targetDir, 'index.html'),
          injectRouteHead(baseHtml, route.title, route.meta),
          'utf-8',
        )
      }

      // 3. Remove dist/mockServiceWorker.js do build de produção
      const mswPath = resolve(outDir, 'mockServiceWorker.js')
      if (existsSync(mswPath)) {
        rmSync(mswPath, { force: true })
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/somap/',
  plugins: [
    vue(),
    vueDevTools(),
    githubPagesRaioXPlugin(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
