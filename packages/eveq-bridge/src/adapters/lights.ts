import type { BridgeAction, BridgeAdapter } from '../types';
import { safeLog } from '../redact';

type HueMap = Record<string, string>;

/** Philips Hue local API adapter. Scene changes can follow OBS scene.switch events. */
export function createLightsAdapter(fetchImpl: typeof fetch = fetch): BridgeAdapter {
  let bridgeUrl = '';
  let username = '';
  let sceneMap: HueMap = {};

  async function recall(sceneId: string) {
    if (!bridgeUrl || !username || !sceneId) return;
    try {
      await fetchImpl(`${bridgeUrl.replace(/\/$/, '')}/api/${encodeURIComponent(username)}/groups/0/action`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ scene: sceneId }),
      });
    } catch (err) {
      safeLog('Hue scene recall failed.', { error: err instanceof Error ? err.message : 'unknown' });
    }
  }

  return {
    id: 'lights',
    configSchema: {
      type: 'object',
      required: ['bridgeUrl'],
      properties: {
        bridgeUrl: { type: 'string', description: 'Hue bridge base URL, e.g. http://127.0.0.1' },
        sceneMap: { type: 'object', description: 'OBS scene name to Hue scene id.' },
      },
    },
    start(config, ctx) {
      bridgeUrl = String(config.bridgeUrl || '');
      username = String(process.env.HUE_BRIDGE_USERNAME || '');
      sceneMap = config.sceneMap && typeof config.sceneMap === 'object' ? (config.sceneMap as HueMap) : {};
      ctx.log('Lights adapter ready. Pair the Hue bridge locally; the username stays in HUE_BRIDGE_USERNAME.');
    },
    stop() {
      bridgeUrl = '';
      username = '';
    },
    async handleAction(action: BridgeAction) {
      if (action.type === 'lights.scene' && action.payload?.scene) {
        await recall(String(action.payload.scene));
        return;
      }
      if (action.type === 'scene.switch' && action.payload?.scene) {
        const hueScene = sceneMap[String(action.payload.scene)];
        if (hueScene) await recall(hueScene);
      }
    },
  };
}
