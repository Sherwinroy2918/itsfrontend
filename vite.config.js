import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5175, // Ensure Vite runs on port 5175
    open: true, // Automatically open the browser when dev server starts
  },
})
