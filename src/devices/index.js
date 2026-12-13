// -----------------------------------------------------------------------------
// Dispatch of the commands Gladys sends to the devices. The devices themselves
// are discovered from the panel (see src/panel.js).
// -----------------------------------------------------------------------------

import { armPanel, disarmPanel } from '../commands.js';
import { PARTITION_FEATURE, PARTITION_TYPE } from './partition.js';

const ARMED_FEATURE = new RegExp(`:${PARTITION_TYPE}:\\d+:${PARTITION_FEATURE.ARMED}$`);

/**
 * Handle a user command on a feature. Only the partition "armed" switch is
 * controllable: 1 arms the panel (away, with exit delay), 0 disarms it.
 */
export async function handleSetValue({ feature, value, config }) {
  if (!ARMED_FEATURE.test(feature.external_id)) {
    throw new Error(`No command handler for ${feature.external_id}`);
  }
  if (Number(value) === 1) {
    await armPanel(config, 'away');
  } else {
    await disarmPanel(config);
  }
}
