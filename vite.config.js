import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/login': {
        target: 'http://172.27.172.27:3000',
        changeOrigin: true,
        secure: false,
      },
      '/register': {
        target: 'http://172.27.172.27:3000',
        changeOrigin: true,
        secure: false,
      },
      '/forgot-password': {
        target: 'http://172.27.172.27:3000',
        changeOrigin: true,
        secure: false,
      },
      '/struclv1': {
        target: 'http://172.27.172.27:3000',
        changeOrigin: true,
        secure: false,
      },
      '/struclv2': {
        target: 'http://172.27.172.27:3000',
        changeOrigin: true,
        secure: false,
      },
      '/struclv3': {
        target: 'http://172.27.172.27:3000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
