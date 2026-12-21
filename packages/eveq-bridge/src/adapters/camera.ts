import type { BridgeAction, BridgeAdapter } from '../types';

/**
 * Experimental PTZ camera preset stub.
 * VISCA-over-IP and ONVIF are placeholders only. DroidCam and ordinary webcams
 * should be added as OBS sources; switch them with the OBS adapter scenes.
 */
export function createCameraAdapter(): BridgeAdapter {
  return {
    id: 'camera',
    configSchema: {
      type: 'object',
      properties: {
        protocol: { type: 'string', description: 'Placeholder: visca-ip or onvif. Experimental.' },
        host: { type: 'string', description: 'Camera host. Unused until a real PTZ driver is added.' },
      },
    },
    start(_config, ctx) {
      ctx.log('Camera adapter is experimental. PTZ VISCA/ONVIF calls are not implemented. Use OBS scenes for DroidCam and webcams.');
    },
    stop() {},
    handleAction(action: BridgeAction) {
      if (action.type !== 'camera.preset') return;
      // Intentionally unimplemented: experimental placeholder.
    },
  };
}
