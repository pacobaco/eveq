export type PairingResult = {
  ok: boolean;
  bridgeSecret?: string;
  error?: string;
};

/** Exchange a pairing code for the bridge secret. Callers must store the secret and never print it. */
export async function pairWithEveq(options: {
  baseUrl: string;
  code: string;
  fetchImpl?: typeof fetch;
}): Promise<PairingResult> {
  const baseUrl = options.baseUrl.replace(/\/$/, '');
  const code = options.code.trim();
  if (!baseUrl || !code) return { ok: false, error: 'Host URL and pairing code are required.' };
  const fetchImpl = options.fetchImpl ?? fetch;
  try {
    const response = await fetchImpl(`${baseUrl}/api/live/bridge/pair`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    if (response.status === 404) return { ok: false, error: 'Pairing is closed on this host.' };
    if (response.status === 401) return { ok: false, error: 'That pairing code was not accepted.' };
    if (!response.ok) return { ok: false, error: 'Pairing failed.' };
    const payload = (await response.json()) as { ok?: boolean; bridgeSecret?: string };
    if (!payload.ok || !payload.bridgeSecret) return { ok: false, error: 'Pairing failed.' };
    return { ok: true, bridgeSecret: payload.bridgeSecret };
  } catch {
    return { ok: false, error: 'Could not reach the eveq host.' };
  }
}

export async function testBridgeConnection(options: {
  baseUrl: string;
  secret: string;
  fetchImpl?: typeof fetch;
}): Promise<{ ok: boolean; error?: string }> {
  const fetchImpl = options.fetchImpl ?? fetch;
  try {
    const response = await fetchImpl(`${options.baseUrl.replace(/\/$/, '')}/api/live/bridge/commands`, {
      headers: { authorization: `Bearer ${options.secret}` },
    });
    if (response.status === 404) return { ok: false, error: 'Bridge route is closed.' };
    if (response.status === 401) return { ok: false, error: 'Bridge secret was rejected.' };
    return { ok: response.ok };
  } catch {
    return { ok: false, error: 'Could not reach the eveq host.' };
  }
}
