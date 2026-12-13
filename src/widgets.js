// -----------------------------------------------------------------------------
// Dashboard widget: the alarm status and an "arm" shortcut. There is NO disarm
// button on purpose: a dashboard can hang on a public wall, and the PIN-free
// disarm would then be one tap away. Disarm from the device or a scene.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { armPanel } from './commands.js';

const logger = createLogger({ name: 'widgets' });

export const PANEL_STATUS_WIDGET = 'panel_status';
const ACTIONS = { ARM_AWAY: 'arm_away', ARM_STAY: 'arm_stay' };

const text = (en, fr, de, es) => ({ en, fr, de, es });

function armingStatus(partitions) {
  if (partitions.some((p) => p.siren)) {
    return { value: text('Alarm!', 'Alarme !', 'Alarm!', '¡Alarma!'), color: WIDGET_COLORS.DANGER };
  }
  if (partitions.some((p) => p.exitDelay || p.entryDelay)) {
    return {
      value: text('Delay', 'Temporisation', 'Verzögerung', 'Retardo'),
      color: WIDGET_COLORS.WARNING,
    };
  }
  if (partitions.some((p) => p.armed)) {
    return { value: text('Armed', 'Armée', 'Scharf', 'Armada'), color: WIDGET_COLORS.SUCCESS };
  }
  return {
    value: text('Disarmed', 'Désarmée', 'Unscharf', 'Desarmada'),
    color: WIDGET_COLORS.NEUTRAL,
  };
}

export const WIDGETS = {
  [PANEL_STATUS_WIDGET]: {
    async get(gladys, { config, panel }) {
      logger.debug(`onWidgetGet <- ${PANEL_STATUS_WIDGET}`);
      const snapshot = await panel.refresh(gladys, config, { silent: true }).catch(() => null);
      if (!snapshot) {
        return {
          ttl_seconds: 30,
          components: [
            {
              type: 'status',
              items: [
                {
                  label: text('Panel', 'Centrale', 'Zentrale', 'Central'),
                  icon: 'shield',
                  value: text('Unreachable', 'Injoignable', 'Nicht erreichbar', 'Inaccesible'),
                  color: WIDGET_COLORS.DANGER,
                },
              ],
            },
          ],
        };
      }
      const open = snapshot.zones.filter((zone) => zone.open);
      const bypassed = snapshot.zones.filter((zone) => zone.bypassed);
      return {
        ttl_seconds: 30,
        components: [
          {
            type: 'status',
            items: [
              {
                label: text('Alarm', 'Alarme', 'Alarm', 'Alarma'),
                icon: 'shield',
                ...armingStatus(snapshot.partitions),
              },
              {
                label: text('Open zones', 'Zones ouvertes', 'Offene Zonen', 'Zonas abiertas'),
                icon: 'door-open',
                value:
                  open.length === 0 ? '0' : `${open.length}: ${open.map((z) => z.name).join(', ')}`,
                color: open.length === 0 ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.WARNING,
              },
              {
                label: text(
                  'Bypassed zones',
                  'Zones inhibées',
                  'Überbrückte Zonen',
                  'Zonas anuladas',
                ),
                icon: 'eye-off',
                value: String(bypassed.length),
                color: WIDGET_COLORS.NEUTRAL,
              },
            ],
          },
          {
            type: 'button',
            label: text('Arm (away)', 'Armer (absent)', 'Scharf (abwesend)', 'Armar (ausente)'),
            icon: 'lock',
            style: 'primary',
            action: { key: ACTIONS.ARM_AWAY },
          },
          {
            type: 'button',
            label: text('Arm (stay)', 'Armer (présent)', 'Scharf (anwesend)', 'Armar (en casa)'),
            icon: 'home',
            style: 'secondary',
            action: { key: ACTIONS.ARM_STAY },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${PANEL_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.ARM_AWAY || actionKey === ACTIONS.ARM_STAY) {
        await armPanel(config, actionKey === ACTIONS.ARM_AWAY ? 'away' : 'stay');
        return text(
          'Arming command sent.',
          'Commande d’armement envoyée.',
          'Befehl zum Scharfschalten gesendet.',
          'Orden de armado enviada.',
        );
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
