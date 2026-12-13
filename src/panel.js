// -----------------------------------------------------------------------------
// Panel state: reads the NX584 server, publishes the feature states, and fires
// the scene triggers on the TRANSITIONS seen between two reads (the server has
// no push channel on its REST API, so the integration polls it).
//
// A scene event goes out once per transition (closed -> open, disarmed ->
// armed...), never per read, and never on the first read (no baseline yet:
// whatever is open at startup is not "an opening").
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { createClient } from './nx584.js';
import { ZONE_FEATURE, buildZoneDevice, zoneIds } from './devices/zone.js';
import { PARTITION_FEATURE, buildPartitionDevice, partitionIds } from './devices/partition.js';

const logger = createLogger({ name: 'panel' });

// Scene trigger keys, as declared in the manifest. Keys are forever.
export const TRIGGERS = {
  ZONE_OPENED: 'zone_opened',
  SIREN_TRIGGERED: 'siren_triggered',
  ARMING_CHANGED: 'arming_changed',
};
export const SCENE_TRIGGER_KEYS = Object.values(TRIGGERS);

export function createPanel(clientFactory = createClient) {
  let snapshot = null; // last read: { zones, partitions }
  let baseline = null; // last read the transitions are computed from
  let reachable = null;

  async function safe(promise, what) {
    try {
      await promise;
    } catch (err) {
      // The device may not be created in Gladys yet: not an error here.
      logger.debug(`${what} not published: ${err.message}`);
    }
  }

  async function reportReachable(gladys, value, message) {
    if (reachable === value) return;
    reachable = value;
    await gladys.setConnectionStatus(value, value ? undefined : message).catch(() => {});
  }

  async function fire(gladys, key, data) {
    await safe(gladys.publishSceneEvent(key, data), `scene event ${key}`);
  }

  async function emitTransitions(gladys, before, after) {
    for (const zone of after.zones) {
      const was = before.zones.find((z) => z.number === zone.number);
      if (was && !was.open && zone.open) {
        await fire(gladys, TRIGGERS.ZONE_OPENED, {
          device: zoneIds(gladys, zone.number).device,
          zone_name: zone.name,
          zone_number: zone.number,
        });
      }
    }
    for (const partition of after.partitions) {
      const was = before.partitions.find((p) => p.number === partition.number);
      if (!was) continue;
      const device = partitionIds(gladys, partition.number).device;
      if (!was.siren && partition.siren) {
        await fire(gladys, TRIGGERS.SIREN_TRIGGERED, { device, partition: partition.number });
      }
      if (was.armed !== partition.armed) {
        await fire(gladys, TRIGGERS.ARMING_CHANGED, {
          device,
          state: partition.armed ? 'armed' : 'disarmed',
        });
      }
    }
  }

  return {
    /** Last successful read, or null. */
    get snapshot() {
      return snapshot;
    },

    /** Read the panel. Throws when it is unreachable. */
    async read(config) {
      const client = clientFactory(config);
      const [zones, partitions] = await Promise.all([client.getZones(), client.getPartitions()]);
      return { zones, partitions };
    },

    /** The discovery payload: one device per partition and per zone. */
    async discover(gladys, config) {
      const { zones, partitions } = await this.read(config);
      return [
        ...partitions.map((p) => buildPartitionDevice(gladys, p)),
        ...zones.map((z) => buildZoneDevice(gladys, z)),
      ];
    },

    /**
     * Read the panel and publish every state. `silent` (used by the scene
     * action and the widget) publishes without moving the baseline, so a
     * transition seen there is still fired by the next poll: a trigger is never
     * a consequence of an action received from a scene.
     */
    async refresh(gladys, config, { silent = false } = {}) {
      let current;
      try {
        current = await this.read(config);
      } catch (err) {
        logger.warn(err.message);
        await reportReachable(gladys, false, {
          en: 'The NX584 server does not answer.',
          fr: 'Le serveur NX584 ne répond pas.',
          de: 'Der NX584-Server antwortet nicht.',
          es: 'El servidor NX584 no responde.',
        });
        throw err;
      }
      await reportReachable(gladys, true);
      for (const zone of current.zones) {
        await safe(
          gladys.publishState(
            zoneIds(gladys, zone.number).feature(ZONE_FEATURE.OPEN),
            zone.open ? 1 : 0,
          ),
          `zone ${zone.number}`,
        );
      }
      for (const p of current.partitions) {
        const ids = partitionIds(gladys, p.number);
        await safe(
          gladys.publishState(ids.feature(PARTITION_FEATURE.ARMED), p.armed ? 1 : 0),
          'armed',
        );
        await safe(
          gladys.publishState(ids.feature(PARTITION_FEATURE.SIREN), p.siren ? 1 : 0),
          'siren',
        );
      }
      snapshot = current;
      if (!silent) {
        if (baseline) await emitTransitions(gladys, baseline, current);
        baseline = current;
      }
      return current;
    },

    /** Start the polling loop; returns its cleanup function. */
    startPolling(gladys, getConfig) {
      let stopped = false;
      let timer;
      const tick = async () => {
        const config = getConfig();
        if (config.host) {
          await this.refresh(gladys, config).catch(() => {});
        }
        if (!stopped) timer = setTimeout(tick, config.poll_interval * 1000);
      };
      tick();
      return () => {
        stopped = true;
        clearTimeout(timer);
      };
    },
  };
}
