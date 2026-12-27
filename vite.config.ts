import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
// @ts-expect-error ESM helper shared with server.mjs
import { getAiConfig, runMechanicAiChat } from './aiHandler.mjs';

function mechanicAiDevPlugin(): Plugin {
  return {
    name: 'mechanic-ai-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url || '/').split('?')[0];

        if (urlPath === '/api/ai/status' && req.method === 'GET') {
          const ai = getAiConfig();
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ configured: ai.configured, model: ai.model }));
          return;
        }

        if (urlPath === '/api/ai/chat' && req.method === 'POST') {
          try {
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            }
            const body = JSON.parse(Buffer.concat(chunks).toString('utf-8'));
            const reply = await runMechanicAiChat({
              messages: body.messages,
              context: body.context,
            });
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify(reply));
          } catch (err: unknown) {
            const status =
              err && typeof err === 'object' && 'statusCode' in err && typeof (err as { statusCode: unknown }).statusCode === 'number'
                ? (err as { statusCode: number }).statusCode
                : 500;
            res.statusCode = status;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'AI request failed' }));
          }
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), mechanicAiDevPlugin()],
  server: {
    port: 5173,
    host: true,
  },
});
