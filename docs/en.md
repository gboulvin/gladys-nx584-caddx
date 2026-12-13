# NX584 (Caddx)

Monitor and arm GE/Caddx alarm panels from Gladys, through an NX584 server on your local network.

## Requirements

A GE/Caddx panel (NX-4, NX-6, NX-8, NX-8E...) with a serial interface (NX-584 or the panel's built-in one), wired to a computer running the [pynx584](https://github.com/kk7ds/pynx584) server (`nx584_server`, port 5007 by default). The NX584 server has no authentication: keep it on your home network, never expose it to the Internet.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **NX584 (Caddx)** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

- **Server address** and **Port**: where the NX584 server answers.
- **Master PIN** (optional): only needed to disarm the panel. It is stored as a secret and never logged.
- **Refresh interval**: seconds between two reads of the panel (10 by default). It sets how fast scene triggers fire.

Use the **Test the connection** button, then open the **Discovery** tab: every partition and every zone of the panel is offered as a device.

## Devices

- **Zone**: an opening sensor, 1 while the zone is open (door, window, motion...). Zones are identified by their number on the panel.
- **Alarm partition**: an **Armed** switch (on = armed away, off = disarmed with the master PIN) and a read-only **Siren** sensor.

## Scenes and dashboards

Triggers: **Zone opened**, **Siren triggered**, **Alarm armed or disarmed** (one event per change, none for what is already open at startup).

Actions: **Arm the alarm** (away or stay), **Disarm the alarm** (master PIN required), **Read the panel now**.

Widget **Alarm status**: alarm state, open and bypassed zones, and arm shortcuts. There is deliberately no disarm button on the dashboard.

## Limits

The arm and disarm commands apply to the whole panel, whatever the partition. Zone bypass and panic buttons are not supported yet.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-nx584-caddx/issues).
