import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { localAuthorized } from '../auth';
import { executeControlCommand, type ControlAction } from '../control';
import type { AdapterContext, BridgeAction, BridgeAdapter } from '../types';

const CONTROL_PATHS: Record<string, ControlAction> = {
  '/control/go-live': 'go-live',
  '/control/stop': 'stop',
  '/control/save-replay': 'save-replay',
  '/control/switch-camera': 'switch-camera',
};

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

/** Local authenticated HTTP adapter for Stream Deck Website/API buttons or phone shortcuts. */
export function createHttpAdapter(): BridgeAdapter {
  let server: Server | null = null;
  let ctx: AdapterContext | null = null;
  let secret = '';
  let dispatch: ((action: BridgeAction) => void) | undefined;

  return {
    id: 'http',
    configSchema: {
      type: 'object',
      properties: {
        host: { type: 'string', description: 'Bind host. Default 127.0.0.1' },
        port: { type: 'number', description: 'Bind port. Default 4488' },
      },
    },
    start(config, context) {
      ctx = context;
      secret = String(process.env.EVEQ_BRIDGE_LOCAL_SECRET || '');
      const host = String(config.host || '127.0.0.1');
      const port = Number(config.port) || 4488;
      server = createServer(async (req: IncomingMessage, res: ServerResponse) => {
        const controlAction = req.url ? CONTROL_PATHS[req.url] : undefined;
        if (req.method !== 'POST' || (req.url !== '/action' && !controlAction)) {
          res.writeHead(404).end();
          return;
        }
        if (!localAuthorized(req.headers.authorization, secret)) {
          res.writeHead(secret ? 401 : 404).end();
          return;
        }
        if (controlAction) {
          const rawControl = await readBody(req).catch(() => '');
          let controlBody: Record<string, unknown> = {};
          try {
            controlBody = rawControl ? (JSON.parse(rawControl) as Record<string, unknown>) : {};
          } catch {
            res.writeHead(400).end();
            return;
          }
          const result = await executeControlCommand({
            id: 'lan',
            action: controlAction,
            sessionId: 'lan',
            scene: typeof controlBody.scene === 'string' ? controlBody.scene : undefined,
          });
          res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(result));
          return;
        }
        const raw = await readBody(req).catch(() => '');
        let body: Record<string, unknown> = {};
        try {
          body = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
        } catch {
          res.writeHead(400).end();
          return;
        }
        const type = String(body.type ?? '') as BridgeAction['type'];
        if (!type) {
          res.writeHead(400).end();
          return;
        }
        const action: BridgeAction = { type, payload: body.payload && typeof body.payload === 'object' ? (body.payload as Record<string, unknown>) : undefined };
        dispatch?.(action);
        if (type === 'scene.switch' || type === 'stream.start' || type === 'stream.stop' || type === 'replay.save' || type === 'nowplaying.update' || type === 'alert.goLive') {
          ctx?.emit({ type, source: 'http', payload: action.payload });
        }
        res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ success: true }));
      });
      server.listen(port, host);
      context.log(`HTTP adapter listening on ${host}:${port}.`);
    },
    stop() {
      server?.close();
      server = null;
    },
  };
}

export function attachHttpDispatcher(adapter: BridgeAdapter, handler: (action: BridgeAction) => void) {
  (adapter as BridgeAdapter & { setDispatch?: typeof handler }).setDispatch = handler;
}
