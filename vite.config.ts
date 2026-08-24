import { defineConfig } from 'vite';

export default defineConfig({
  // Caminhos relativos funcionam tanto em usuario.github.io/repositorio/
  // quanto em domínio próprio apontado para o GitHub Pages.
  base: './',
  server: {
    host: true,
    port: 5173
  },
  preview: {
    host: true,
    port: 4173
  },
  build: {
    target: 'es2022',
    sourcemap: true
  }
});
