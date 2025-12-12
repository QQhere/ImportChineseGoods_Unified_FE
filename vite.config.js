import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import { resolve } from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    port: 3000,
  },
  plugins: [react()],
  resolve: {
    alias: {
      // New feature-based structure
      '@admin': resolve(__dirname, './src/features/admin'),
      '@customer': resolve(__dirname, './src/features/customer'),
      '@shared': resolve(__dirname, './src/shared'),

      // Backwards compatibility (to be removed gradually)
      '@components': resolve(__dirname, './src/shared/components'),
      '@helpers': resolve(__dirname, './src/shared/utils'),
      '@generals': resolve(__dirname, './src/shared'),
      '@api': resolve(__dirname, './src/api'),
      '@assets': resolve(__dirname, './src/assets'),
      '@': resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // React core
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          // Ant Design UI library
          'antd-vendor': ['antd', '@ant-design/icons'],
          // Charts library (heavy, separate chunk for lazy loading)
          'charts-vendor': ['@ant-design/charts'],
          // Utilities
          'utils-vendor': ['axios', 'moment', 'dompurify'],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
});
