# Vendored balance widget

This directory contains a local fork of [DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) 0.4.3, embedded in Hoshino On Watch 1.1.0.

- `lib/index.js` and `lib/accounting.mjs`: Host code. The skin Host imports and applies this plugin on its own context, so disabling the skin disables the balance widget too.
- `assets/`: runtime whale images, bubble GIFs, sounds and `whale-widget.js`. The client's Hoshino role now uses the skin's shared Live2D viewer/model under `/skin-assets/hoshino-on-watch/live2d/`; the duplicate Hoshino asset directory was removed. The standalone npm update check is also disabled.
- The client and Host report version `1.1.0`, matching the skin bundle.
- `LICENSE`: upstream MIT license for the code.
- `PROVENANCE.md`: upstream artwork/audio provenance and license scope. Those assets are **not** MIT-licensed; see that file.

Omitted from this vendored copy: the standalone `package.json`, `cordis.patch.yml`, `README.md`, `icon.png`, `DSH2.png`, `HOSHINO-NOTICE.md`, and the duplicated `assets/hoshino-live2d/` tree. Notices for the shared Hoshino assets and the integration are in the skin root's `NOTICE.md`.

Do not enable the standalone `dsh-whale-widget` plugin at the same time as this skin: its `/dsh-whale/*` route names would collide.
