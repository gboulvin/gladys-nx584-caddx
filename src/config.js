// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  host: '',
  port: 5007,
  // Only needed to disarm: arming works without it.
  master_pin: '',
  // Seconds between two reads of the panel (it also drives the scene triggers).
  poll_interval: 10,
};

/**
 * Merge the user config with the defaults and force the types (a form can send
 * numbers as strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const port = Number(raw.port ?? DEFAULT_CONFIG.port);
  const interval = Number(raw.poll_interval ?? DEFAULT_CONFIG.poll_interval);
  return {
    host: String(raw.host ?? DEFAULT_CONFIG.host).trim(),
    port: Number.isInteger(port) && port > 0 && port < 65536 ? port : DEFAULT_CONFIG.port,
    master_pin: String(raw.master_pin ?? DEFAULT_CONFIG.master_pin),
    poll_interval: Number.isFinite(interval)
      ? Math.min(300, Math.max(2, interval))
      : DEFAULT_CONFIG.poll_interval,
  };
}
