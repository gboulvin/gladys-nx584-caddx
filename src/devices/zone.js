// -----------------------------------------------------------------------------
// Device type: ZONE. One per zone of the panel (door, window, motion, smoke...):
// an opening sensor that is 1 while the zone is faulted (open).
//
// The platform id is the zone NUMBER, the only stable identifier the panel
// gives: the name is a label the installer can change. External ids are forever.
// -----------------------------------------------------------------------------

import { DEVICE_FEATURE_CATEGORIES, DEVICE_FEATURE_TYPES } from '@gladysassistant/integration-sdk';

export const ZONE_TYPE = 'zone';
export const ZONE_FEATURE = { OPEN: 'open' };

export function zoneIds(gladys, number) {
  return gladys.externalIds(ZONE_TYPE, String(number));
}

export function buildZoneDevice(gladys, zone) {
  const ids = zoneIds(gladys, zone.number);
  return {
    name: zone.name,
    external_id: ids.device,
    features: [
      {
        name: `${zone.name} (open)`,
        external_id: ids.feature(ZONE_FEATURE.OPEN),
        category: DEVICE_FEATURE_CATEGORIES.OPENING_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.BINARY,
        min: 0,
        max: 1,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
  };
}
