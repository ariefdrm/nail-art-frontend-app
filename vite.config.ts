import tailwindcss from '@tailwindcss/vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

import type { Plugin } from 'vite'

/**
 * The SPA shell is prerendered through a Vite preview server. TanStack Start asks for port 0 (any free port), but
 * Nitro turns that into 3000, which clashes with a backend running locally. Ask for a free port again, last.
 */
const previewOnFreePort: Plugin = {
  name: 'preview-on-free-port',
  enforce: 'post',
  config: (_config, env) => (env.isPreview ? { preview: { port: 0 } } : undefined),
}

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  // The backend allows http://localhost:5173 in CORS_ORIGINS: fail instead of drifting to another port.
  server: { port: 5173, strictPort: true },
  plugins: [
    devtools(),
    nitro({ rollupConfig: { external: [/^@sentry\//] } }),
    tailwindcss(),
    // SPA mode: the build also writes a static shell (.output/public/_shell.html), so the site can be served
    // as static files with every path rewritten to the shell (vercel.json).
    tanstackStart({ spa: { enabled: true } }),
    viteReact(),
    previewOnFreePort,
  ],
})

export default config
