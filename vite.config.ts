import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { CHAVE_TEMA, NOME_APLICACAO, SLOGAN_APLICACAO } from './src/constants/aplicacao';

function identidadeNoHtml(): Plugin {
  return {
    name: 'identidade-no-html',
    transformIndexHtml: (html) =>
      html
        .replaceAll('{{nome}}', NOME_APLICACAO)
        .replaceAll('{{slogan}}', SLOGAN_APLICACAO)
        .replaceAll('{{chaveTema}}', CHAVE_TEMA),
  };
}

export default defineConfig({
  plugins: [react(), identidadeNoHtml()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5230,
    strictPort: true,
    proxy: { '/ArautoAPI': 'http://localhost:9019' },
  },
});
