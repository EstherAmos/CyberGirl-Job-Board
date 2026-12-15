import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' keeps asset paths relative, so the built site works on GitHub Pages,
// Netlify, or any sub-folder without extra config.
export default defineConfig({
  plugins: [react()],
  base: './',
});
