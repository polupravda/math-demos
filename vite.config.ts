import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative paths, so the build works at any address, such as a GitHub Pages project site.
  base: './',
  plugins: [react()],
});
