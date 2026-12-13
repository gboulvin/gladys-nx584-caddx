// Commands sent to the panel, shared by the device switch, the scene actions
// and the dashboard widget.

import { createClient } from './nx584.js';

// Manifest/scene vocabulary -> NX584 arm type.
export const ARM_MODES = { away: 'exit', stay: 'stay' };

export async function armPanel(config, mode = 'away', clientFactory = createClient) {
  const type = ARM_MODES[mode];
  if (!type) throw new Error(`Unknown arming mode: ${mode}`);
  await clientFactory(config).arm(type);
}

export async function disarmPanel(config, clientFactory = createClient) {
  if (!config.master_pin) {
    throw new Error('Set the master PIN in the integration configuration to disarm the panel.');
  }
  await clientFactory(config).disarm(config.master_pin);
}
