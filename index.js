// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration.
//
// Role of this file: wire the SDK to the NX584 panel (src/panel.js). Handlers
// are registered BEFORE connect(); the connection, auth and reconnection are
// handled by the SDK.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { createClient } from './src/nx584.js';
import { createPanel } from './src/panel.js';
import { handleSetValue } from './src/devices/index.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const panel = createPanel();

let config = normalizeConfig();
let stopPolling = () => {};

// Discovery: the devices are the partitions and zones the panel reports.
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing discovered devices');
  await gladys.publishDiscoveredDevices(await panel.discover(gladys, config));
});

gladys.onSetValue(async (device, feature, value) => {
  logger.info(`onSetValue <- ${feature.external_id} = ${value}`);
  await handleSetValue({ feature, value, config });
  await panel.refresh(gladys, config, { silent: true }).catch(() => {});
});

// Configuration screen button: check that the NX584 server answers.
gladys.onAction('test_connection', async () => {
  const client = createClient(config);
  const [zones, partitions] = await Promise.all([client.getZones(), client.getPartitions()]);
  return {
    en: `Connected: ${partitions.length} partition(s), ${zones.length} zone(s).`,
    fr: `Connecté : ${partitions.length} partition(s), ${zones.length} zone(s).`,
    de: `Verbunden: ${partitions.length} Partition(en), ${zones.length} Zone(n).`,
    es: `Conectado: ${partitions.length} partición(es), ${zones.length} zona(s).`,
  };
});

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config, panel }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config, panel }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, config, panel }),
  );
}

function restartPolling() {
  stopPolling();
  stopPolling = panel.startPolling(gladys, () => config);
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  restartPolling();
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    if (!config.host) {
      await gladys.setConnectionStatus(false, {
        en: 'Enter the address of the NX584 server in the configuration.',
        fr: "Saisissez l'adresse du serveur NX584 dans la configuration.",
        de: 'Geben Sie die Adresse des NX584-Servers in der Konfiguration ein.',
        es: 'Introduzca la dirección del servidor NX584 en la configuración.',
      });
      return;
    }
    restartPolling();
    refreshWidgets(gladys);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.on('disconnected', () => stopPolling());

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
  stopPolling();
});

logger.info('Starting the NX584 (Caddx) integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
