# Writing an adapter

```ts
import { registerAdapter } from 'eveq-bridge';

registerAdapter({
  id: 'example',
  configSchema: { type: 'object', properties: {} },
  start(config, ctx) {
    ctx.emit({ type: 'scene.switch', source: 'example', payload: { scene: 'Wide' } });
  },
  stop() {},
  handleAction(action) {},
});
```

Keep secrets in env. Do not log them. Do not post to social platforms. Talk to eveq only through `/api/live/bridge`.
