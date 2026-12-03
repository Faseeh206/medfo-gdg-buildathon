import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import { HERO_VIDEO_POSTER } from './src/utils/heroVideo.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
  plugins: [react(), {
    name: 'hero-poster-preload',
    transformIndexHtml() {
      return [
        { tag: 'link', attrs: { rel: 'preload', as: 'image', href: env.VITE_HERO_MEDIA === 'frames' ? '/hero-frames/ezgif-frame-001.jpg' : HERO_VIDEO_POSTER, fetchpriority: 'high' }, injectTo: 'head' },
      ]
    },
  }],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    proxy: {
      '/api': {
        target: env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8000',
        changeOrigin: true,
        timeout: 125000,
        proxyTimeout: 125000,
      },
    },
  },
  }
})
