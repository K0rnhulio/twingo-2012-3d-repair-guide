import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAiConfig, runMechanicAiChat } from './aiHandler.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const DIST_DIR = path.join(__dirname, 'dist');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'training-state.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
};

const DEFAULT_STATE = {
  internName: 'Workshop Intern',
  vehicleVinOrPlate: '2012 Twingo II 1.2 16V',
  customizations: {},
};

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readState() {
  try {
    const raw = await fs.readFile(STATE_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.customizations) {
      return parsed;
    }
  } catch {
    // First boot or missing file — return default state
  }
  return DEFAULT_STATE;
}

async function writeState(payload) {
  await ensureDataDir();
  const tmpFile = `${STATE_FILE}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(payload, null, 2), 'utf-8');
  await fs.rename(tmpFile, STATE_FILE);
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

async function readJsonBody(req, maxBytes = 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error('Payload too large');
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf-8'));
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  // Coolify healthcheck endpoint
  if (urlPath === '/api/health' && req.method === 'GET') {
    const ai = getAiConfig();
    return sendJson(res, 200, {
      ok: true,
      service: 'twingo-2012-3d-repair-guide',
      aiConfigured: ai.configured,
      aiModel: ai.model,
    });
  }

  // Vertex AI Gemini status
  if (urlPath === '/api/ai/status' && req.method === 'GET') {
    const ai = getAiConfig();
    return sendJson(res, 200, { configured: ai.configured, model: ai.model });
  }

  // Vertex AI Gemini Mechanic Mentor chat + 3D stage director
  if (urlPath === '/api/ai/chat' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req, 512 * 1024);
      if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
        return sendJson(res, 400, { error: 'messages array is required' });
      }
      const reply = await runMechanicAiChat({
        messages: body.messages,
        context: body.context,
      });
      return sendJson(res, 200, reply);
    } catch (err) {
      const status = err && typeof err.statusCode === 'number' ? err.statusCode : 500;
      return sendJson(res, status, { error: err instanceof Error ? err.message : 'AI request failed' });
    }
  }

  // Persistent shared intern training state API
  if (urlPath === '/api/training') {
    if (req.method === 'GET') {
      const state = await readState();
      return sendJson(res, 200, state);
    }
    if (req.method === 'PUT') {
      try {
        const body = await readJsonBody(req);
        if (!body || typeof body !== 'object' || typeof body.customizations !== 'object') {
          return sendJson(res, 400, { error: 'Invalid training state payload' });
        }
        await writeState(body);
        return sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() });
      } catch (err) {
        return sendJson(res, 400, { error: err instanceof Error ? err.message : 'Bad request' });
      }
    }
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  // Static file serving from dist/ with SPA fallback
  try {
    const safeRel = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
    let filePath = path.join(DIST_DIR, safeRel === '/' || safeRel === '\\' ? 'index.html' : safeRel);

    let stat;
    try {
      stat = await fs.stat(filePath);
    } catch {
      filePath = path.join(DIST_DIR, 'index.html');
      stat = await fs.stat(filePath);
    }

    if (stat.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const isAsset = urlPath.startsWith('/assets/');
    const data = await fs.readFile(filePath);

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': isAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found — run npm run build first.');
  }
});

ensureDataDir()
  .then(() => {
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`Twingo 3D Repair Guide listening on http://0.0.0.0:${PORT}`);
      console.log(`Persistent training state file: ${STATE_FILE}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize server:', err);
    process.exit(1);
  });
