# Working on Comet Garden

Use Node.js 20 or later. No package installation or web server is needed.

1. Run `node build.mjs` in the repository root.
2. Open `Comet-Garden-Journey.html` in a browser with local storage enabled.
3. Run `node tests/smoke.cjs` after building. This checks game logic with a simulated browser. Check visuals and input in a real browser as well.

The build bundles every image into one portable HTML file. Keep the same file path and browser profile to retain access to local saves. A new clone may have separate browser storage.

## Dividing work

Use a separate branch or worktree for each task. Keep the generated HTML out of commits. Coordinate changes to shared save fields and to the script order in `build.mjs`. The scripts share a single classic browser scope and run in build order.

| Area | Files |
| --- | --- |
| Screen layout, CSS and image placeholders | src/game.html |
| Opening story and construction lessons | src/tutorial.js |
| Save slots, menu and storage | src/saves.js |
| Character creation and journal | src/character.js |
| Player movement and controls | src/movement.js, src/input.js |
| Habitat and decorating | src/habitat.js |
| Greenhouse interior and farming | src/greenhouse.js |
| World, drawing and simulation | src/engine.js, src/world.js, src/render.js |
| Resources and survival | src/resources.js, src/interactions.js |
| Inventory, crafting and upgrades | src/inventory.js, src/crafting.js, src/upgrades.js |
| Pause and settings | src/pause.js |
| Areas beyond camp (glacier, wreck, village, cave) | src/zones.js |
| Tardigrade inhabitants and talking | src/tardigrades.js |
| Mossburrow market and quest stone | src/quests.js |
| Shardbacks, the raid, the spear, health and knock-outs | src/combat.js |
| HUD bars, vitals and hotbar | src/hud.js |
| Hopper liftoff, countdown and the locked star map (end of demo) | src/launch.js |
| Original game artwork | assets/ |
| Tardigrade and area pixel art generator | tools/tardigrade_art.py (`python3 tools/tardigrade_art.py` rebuilds assets/tardigrade.png and assets/areas.png) |

For a new image, add its PNG and a matching placeholder to the images object in src/game.html. Check that any sprite sheet dimensions and menu hit areas still match. For save changes, test an existing journey as well as a fresh slot.

The initial import reproduces the version 4 standalone file with SHA-256 `cb4944f1e4b04df028e927a606cfa1b2be0f3e6cddd5e11420fcd7c2e57ce583`.

## Windows playtest build

`desktop/` wraps the built game in Electron. The **Windows playtest build** workflow
(`.github/workflows/windows-build.yml`) runs on every push to `main` or a `claude/**`
branch, and can be started by hand from the Actions tab. It builds and smoke-tests the
game, packages it, and publishes two files to the `playtest-latest` pre-release
(also kept as a workflow artifact):

- `Comet-Garden-Playtest.exe`: portable, just run it.
- `Comet-Garden-Setup.exe`: one-click installer with a Start menu shortcut.

Saves live in the app's own storage, separate from any browser saves. F11 toggles
fullscreen; F12 opens dev tools.

To run it locally: `node build.mjs`, copy `Comet-Garden-Journey.html` to
`desktop/game/index.html`, then `cd desktop && npm install && npm start`.
