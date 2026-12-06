import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * GitHub Pages serves a project site from https://<user>.github.io/<repo>/,
 * so every asset URL must start with "/<repo>/".
 *
 * - The GitHub Actions workflow passes BASE_PATH (derived from the repository
 *   by actions/configure-pages), so renaming the repo or adding a custom domain
 *   needs no code change.
 * - Local `npm run build` / `npm run preview` fall back to the repo name below,
 *   which mirrors the real GitHub Pages URL.
 * - `npm run dev` serves from "/".
 */
const DEFAULT_REPO_BASE = '/LoveCounterbyAsh/';

function normalizeBase(value) {
  if (value === undefined || value === null || value.trim() === '') return null;
  const trimmed = value.trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}

export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  // `vite preview` must use the same base as the build it serves.
  base: normalizeBase(process.env.BASE_PATH) ?? (command === 'build' || isPreview ? DEFAULT_REPO_BASE : '/'),
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
}));
