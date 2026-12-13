// -----------------------------------------------------------------------------
// Device type: PARTITION (the alarm itself). Two features:
//   - armed: a switch, 1 = armed away (exit delay then armed), 0 = disarmed;
//   - siren: read-only, 1 while the siren is sounding.
//
// The NX584 `arm` / `disarm` commands target the whole panel, whatever the
// partition: partition 1 is the usual (often the only) one.
// -----------------------------------------------------------------------------

import { DEVICE_FEATURE_CATEGORIES, DEVICE_FEATURE_TYPES } from '@gladysassistant/integration-sdk';

export const PARTITION_TYPE = 'partition';
export const PARTITION_FEATURE = { ARMED: 'armed', SIREN: 'siren' };

export function partitionIds(gladys, number) {
  return gladys.externalIds(PARTITION_TYPE, String(number));
}

export function buildPartitionDevice(gladys, partition) {
  const ids = partitionIds(gladys, partition.number);
  const base = { min: 0, max: 1, keep_history: true };
  return {
    name: `Alarm partition ${partition.number}`,
    external_id: ids.device,
    features: [
      {
        ...base,
        name: 'Armed',
        external_id: ids.feature(PARTITION_FEATURE.ARMED),
        category: DEVICE_FEATURE_CATEGORIES.SWITCH,
        type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
        read_only: false,
        has_feedback: true,
      },
      {
        ...base,
        name: 'Siren',
        external_id: ids.feature(PARTITION_FEATURE.SIREN),
        category: DEVICE_FEATURE_CATEGORIES.SIREN,
        type: DEVICE_FEATURE_TYPES.SIREN.BINARY,
        read_only: true,
        has_feedback: false,
      },
    ],
  };
}
