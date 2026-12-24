# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-13

### Added

- First version of the NX584 (Caddx) integration, created from the Gladys JavaScript template.
- Zones and alarm partitions of a GE/Caddx panel, read through an NX584 (pynx584) server on the local network, with an Armed switch and a Siren sensor.
- Scene triggers (zone opened, siren triggered, alarm armed or disarmed), scene actions (arm, disarm, read the panel) and an alarm status dashboard widget.
- Descriptions and texts in English, French, German and Spanish.

### Changed

- Removed the demo devices, the weather example and its tests from the template; the SDK is at its latest version (0.16.1).

[Unreleased]: https://github.com/gboulvin/gladys-nx584-caddx/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-nx584-caddx/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-nx584-caddx/releases/tag/v1.1.0
