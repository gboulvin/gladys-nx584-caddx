// Shared fakes: a scripted NX584 server, without any network.
export function fakeServer({ zones, partitions }) {
  const state = { zones, partitions, commands: [], down: false };
  const factory = () => ({
    async getZones() {
      if (state.down) throw new Error('down');
      return clone(state.zones);
    },
    async getPartitions() {
      if (state.down) throw new Error('down');
      return clone(state.partitions);
    },
    async arm(type) {
      state.commands.push(['arm', type]);
    },
    async disarm(pin) {
      state.commands.push(['disarm', pin]);
    },
  });
  return { state, factory };
}

export const ZONES = [
  { number: 1, name: 'Front door', open: false, bypassed: false },
  { number: 2, name: 'Garage', open: true, bypassed: true },
];
export const PARTITIONS = [
  { number: 1, armed: false, siren: false, entryDelay: false, exitDelay: false },
];
export const clone = (value) => JSON.parse(JSON.stringify(value));
