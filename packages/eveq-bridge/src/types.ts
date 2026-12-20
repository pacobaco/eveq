/** Normalized hardware events emitted by adapters. */
export type BridgeEventType =
  | 'scene.switch'
  | 'stream.start'
  | 'stream.stop'
  | 'replay.save'
  | 'nowplaying.update'
  | 'alert.goLive';

/** Actions an adapter may consume. */
export type BridgeActionType =
  | 'scene.switch'
  | 'stream.start'
  | 'stream.stop'
  | 'replay.save'
  | 'nowplaying.update'
  | 'alert.goLive'
  | 'camera.preset'
  | 'lights.scene';

export type BridgeEvent = {
  type: BridgeEventType;
  source: string;
  at: string;
  payload?: Record<string, unknown>;
};

export type BridgeAction = {
  type: BridgeActionType;
  payload?: Record<string, unknown>;
};

export type AdapterConfigSchema = {
  type: 'object';
  required?: string[];
  properties: Record<string, { type: string; description: string }>;
};

export type AdapterContext = {
  emit: (event: Omit<BridgeEvent, 'at'> & { at?: string }) => void;
  log: (message: string) => void;
};

/** Plug-in adapter: start/stop, emit normalized events, optionally consume actions. */
export type BridgeAdapter = {
  id: string;
  configSchema: AdapterConfigSchema;
  start(config: Record<string, unknown>, ctx: AdapterContext): Promise<void> | void;
  stop(): Promise<void> | void;
  handleAction?(action: BridgeAction): Promise<void> | void;
};

export type MidiMapping = {
  notes?: Record<string, BridgeAction>;
  cc?: Record<string, BridgeAction>;
};
