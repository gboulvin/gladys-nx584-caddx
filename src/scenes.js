// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js. They never fire a scene event themselves: a scene bound to it would
// loop through the integration (the poller fires the real transitions).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { armPanel, disarmPanel } from './commands.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async arm_panel(gladys, { fields, config, panel }) {
    logger.info(`Scene action arm_panel <- ${fields.mode}`);
    await armPanel(config, fields.mode ?? 'away');
    await panel.refresh(gladys, config, { silent: true }).catch(() => {});
    return { sent: true };
  },

  async disarm_panel(gladys, { config, panel }) {
    logger.info('Scene action disarm_panel');
    await disarmPanel(config);
    await panel.refresh(gladys, config, { silent: true }).catch(() => {});
    return { sent: true };
  },

  // Reads the panel now instead of waiting for the next poll.
  async refresh_panel(gladys, { config, panel }) {
    const { zones } = await panel.refresh(gladys, config, { silent: true });
    return { open_zones: zones.filter((zone) => zone.open).length };
  },
};
