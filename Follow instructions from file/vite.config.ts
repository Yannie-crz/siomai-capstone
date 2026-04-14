import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'

const enableVisualizer = process.env.ANALYZE === 'true'

export default defineConfig({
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
