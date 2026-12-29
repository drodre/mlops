import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { strataApi } from './strata-api.mjs';
import { basicAuth } from './basic-auth.mjs';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'NEXO_');
  return {
    plugins: [basicAuth(env), react(), strataApi(env)],
    server: { host: '127.0.0.1', port: 5173, strictPort: true },
    preview: { host: '127.0.0.1', port: 5173, strictPort: true },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react-vendor';
            if (/node_modules\/(react-markdown|remark-gfm|micromark|mdast-util)/.test(id)) return 'markdown';
          },
        },
      },
    },
  };
});
