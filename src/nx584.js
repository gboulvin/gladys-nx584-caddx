// -----------------------------------------------------------------------------
// Client of the NX584 server (pynx584) that fronts a GE/Caddx panel on the
// local network: a small HTTP/JSON API, port 5007 by default, no TLS and no
// authentication of its own (so it must stay on the home network).
//
//   GET /zones       -> { zones: [{ number, name, state, bypassed }] }
//   GET /partitions  -> { partitions: [{ number, armed, condition_flags }] }
//   GET /command?cmd=arm&type=stay|exit
//   GET /command?cmd=disarm&master_pin=1234
//
// `fetchImpl` is injectable so the tests never touch the network.
// -----------------------------------------------------------------------------

const REQUEST_TIMEOUT_MS = 8000;

export class Nx584Error extends Error {}

/**
 * @param {{ host: string, port: number }} config
 * @param {typeof fetch} [fetchImpl]
 */
export function createClient(config, fetchImpl = globalThis.fetch) {
  const host = String(config.host ?? '').trim();
  // A host is a name or an address: anything else (path, scheme, spaces) would
  // build a request to somewhere the user did not mean.
  if (!/^[A-Za-z0-9.\-_]+$/.test(host) && !/^\[[0-9A-Fa-f:]+\]$/.test(host)) {
    throw new Nx584Error('The NX584 server address is missing or invalid.');
  }
  const base = `http://${host}:${Number(config.port) || 5007}`;

  async function get(path, params) {
    const url = new URL(path, base);
    for (const [key, value] of Object.entries(params ?? {})) {
      url.searchParams.set(key, value);
    }
    let response;
    try {
      response = await fetchImpl(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    } catch (err) {
      throw new Nx584Error(`NX584 server unreachable at ${host}: ${err.message}`);
    }
    if (!response.ok) {
      throw new Nx584Error(`NX584 server answered HTTP ${response.status} on ${path}`);
    }
    return response.json();
  }

  return {
    async getZones() {
      const { zones } = await get('/zones');
      return (zones ?? []).map((zone) => ({
        number: Number(zone.number),
        name: String(zone.name ?? '').trim() || `Zone ${zone.number}`,
        // `state: true` means the zone is faulted (door open, motion...).
        open: zone.state === true,
        bypassed: zone.bypassed === true,
      }));
    },
    async getPartitions() {
      const { partitions } = await get('/partitions');
      return (partitions ?? []).map((partition) => {
        const flags = partition.condition_flags ?? [];
        return {
          number: Number(partition.number),
          armed: partition.armed === true || flags.includes('Armed'),
          siren: flags.includes('Siren on'),
          entryDelay: flags.includes('Entry delay'),
          exitDelay: flags.includes('Exit delay'),
        };
      });
    },
    /** @param {'stay' | 'exit'} type stay = home, exit = away (with exit delay) */
    arm(type) {
      return get('/command', { cmd: 'arm', type });
    },
    disarm(masterPin) {
      return get('/command', { cmd: 'disarm', master_pin: masterPin });
    },
  };
}
