import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({ plugins: [react(), tailwindcss()], base: './',
  resolve: { alias: { '@': '/src' } }, build: { target: 'es2022' } })
