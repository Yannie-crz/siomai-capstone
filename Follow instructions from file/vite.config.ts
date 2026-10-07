import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'
import { execSync } from 'child_process'

const enableVisualizer = process.env.ANALYZE === 'true'

function getBuildInfo() {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const dateStr = `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())}`

  let gitHash = process.env.VITE_GIT_COMMIT || process.env.GITHUB_SHA?.slice(0, 7) || ''
  if (!gitHash) {
    try {
      gitHash = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
    } catch {
      gitHash = ''
    }
  }

  const buildNumber = process.env.VITE_BUILD_NUMBER || `Build ${dateStr}${gitHash ? `-${gitHash}` : ''}`
  const appVersion = process.env.VITE_APP_VERSION || 'v2.5.0'

  return {
    buildNumber,
    appVersion,
  }
}

const buildInfo = getBuildInfo()

export default defineConfig({
  define: {
    __APP_BUILD_INFO__: JSON.stringify(buildInfo.buildNumber),
    __APP_VERSION__: JSON.stringify(buildInfo.appVersion),
  },
  plugins: [
    react(),
    tailwindcss(),
    ...(enableVisualizer ? [visualizer({ filename: 'dist/stats.html', open: false })] : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  assetsInclude: ['**/*.svg', '**/*.csv'],

  build: {
    // increase warning threshold so we don't get noise during analysis
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            const nm = id.split('node_modules/')[1]
            if (!nm) return 'vendor'
            const pkg = nm.startsWith('@') ? nm.split('/').slice(0, 2).join('/') : nm.split('/')[0]

            // Popular groups
            if (/^(react|react-dom|scheduler|prop-types)$/.test(pkg)) return 'vendor-react'
            if (/(chart\.js|echarts|highcharts)/.test(pkg)) return 'vendor-charts'
            if (/^(mapbox-gl|@mapbox)/.test(pkg)) return 'vendor-maps'

            // Fallback: create a per-package vendor chunk to avoid circular vendor aggregation
            return `vendor-${pkg.replace('@', '').replace('/', '-')}`
          }
        },
      },
    },
  },
})
