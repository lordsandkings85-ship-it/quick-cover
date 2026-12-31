import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Split large third-party libraries into stable vendor chunks so the initial
 * app shell stays small and long-term caching survives app-only deploys.
 * The 3D scene (three / @react-three) is still only fetched when the lazy
 * ShieldScene chunk is requested.
 */
function manualChunks(id: string) {
  const path = id.replace(/\\/g, '/')
  if (!path.includes('/node_modules/')) return undefined

  if (path.includes('/@react-three/') || path.includes('/three/') || path.includes('/three-stdlib/')) {
    return 'vendor-three'
  }
  if (
    path.includes('/recharts/') ||
    path.includes('/d3-') ||
    path.includes('/victory-vendor/') ||
    path.includes('/internmap/') ||
    path.includes('/delaunator/') ||
    path.includes('/robust-predicates/')
  ) {
    return 'vendor-charts'
  }
  if (
    path.includes('/framer-motion/') ||
    path.includes('/motion-dom/') ||
    path.includes('/motion-utils/')
  ) {
    return 'vendor-motion'
  }
  if (path.includes('/gsap/')) return 'vendor-gsap'
  if (path.includes('/@tanstack/')) return 'vendor-tanstack'
  if (path.includes('/lucide-react/')) return 'vendor-icons'
  if (path.includes('/react-hook-form/') || path.includes('/zod/') || path.includes('/@hookform/')) {
    return 'vendor-forms'
  }
  if (
    path.includes('/react-dom/') ||
    path.includes('/react/') ||
    path.includes('/scheduler/') ||
    path.includes('/use-sync-external-store/')
  ) {
    return 'vendor-react'
  }
  return undefined
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
  build: {
    // The lazy 3D vendor chunk (three + drei) is intentionally large and is
    // never part of the initial route; keep the warning meaningful for app code.
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: {
        manualChunks,
      },
    },
  },
})
