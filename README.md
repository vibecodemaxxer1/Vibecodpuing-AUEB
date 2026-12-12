# The Hollow Kingdom

A self-contained pixel-art sword adventure through the Forgotten Forest, the Fallen Village and the Hollow Castle.

## Play

Open **index.html** in a modern browser and choose **Begin Journey**. The game runs offline. Keep the HTML, CSS, `assets` and `js` together. All game resources use relative paths, including when hosted under a GitHub Pages project subdirectory. There is no build step, network service or package install.

**First encounter** — Move right with D toward the gold diamond. Tap J three times for a combo. On the next stretch, try parrying with F as the gold spark appears. Hold Space to jump higher and press again to clear the ravine.

## The journey

There are four seals in each realm. Defeat the marked enemies or strike a hanging bell with your sword to open the next barrier. A bell also sends a shockwave through nearby enemies. An arrow on the left edge points back to an objective you passed. The line under the objective is an **optional feat** worth three gold.

- In the **Forgotten Forest**, practice chaining cuts, parrying a pounce, ringing a bell in midair and breaking a shield.
- In the **Fallen Village**, take the rooftops to get above a patrol, turn an archer's shot against it and draw two knights under a bell.
- In the **Hollow Castle**, find a turquoise lane marked with a downward arrow before the floor flashes. You can fight and move inside the lane. The pulse happens once.

**Gold** builds a ward. Twelve gold blocks one enemy hit. Extra gold collected while protected builds Fury. A fall still costs health and returns you to safe ground. Push a foe into a pit to receive its gold and 12 bonus Fury. Red draughts restore up to 42 health.

**Sword shrines** after the second seal restore health and stamina. Pick a rune to save your progress. It stays active for the whole journey, even after a retry. Each pair offers a different way to fight.

| Shrine | First rune | Second rune |
| --- | --- | --- |
| Forest | **Echo Edge** adds a second impact to a connected third cut. | **Gale Step** cuts through enemies during a roll or air dash and grants Fury. |
| Village | **Reversal** adds 42 damage to your next sword hit within three seconds of a parry. | **Skybreaker** sends out a 30-damage landing shockwave if you plunge from at least your own height. |
| Castle | **Dawnfire** restores 30 health and all stamina on the last Fury cut. | **Eclipse** adds 36 damage to the last cut and clears nearby projectiles. |

## Controls

| Action | Keyboard input |
| --- | --- |
| Move | A / D or Left / Right |
| Sprint | Double-tap and hold a direction, or hold R while moving |
| Jump / double jump | Space or Up, then press again in the air |
| Sword combo / aerial slash | J. Left mouse also attacks |
| Heavy slash | K on the ground |
| Sliding strike | Hold S or Down and press J on the ground |
| Launcher | Hold S or Down and press K on the ground |
| Plunging strike | Hold S or Down and press J in the air, or press K in the air |
| Dodge roll | Either Shift on the ground |
| Air dash | Either Shift in the air. Aim with WASD, including diagonals, or dash forward with Shift alone |
| Parry | F just before a parryable hit lands |
| Hollow Fury | L when the turquoise meter is full |
| Pause / resume | Escape |

Hold jump for a higher arc. An early press near landing is buffered, and stepping off a ledge gives a short coyote-time window. Each landing restores one air jump and one air dash.

Navigate menus with arrow keys or Tab and Shift+Tab. Use Enter to choose and Escape to go back. Tab through sliders and use Left or Right to adjust them. Touch controls appear during play on devices with a coarse pointer. Landscape mode gives more room to see attack cues.

**Settings** includes key remapping, an optional held slash combo, combat tips, screen shake and flashes, background music, effects level, master volume and mute. **Assist** widens the parry window from 145 ms to 215 ms and reduces incoming damage by about 40%. The first visit honors the browser's reduced-motion preference. The soundtrack starts after a user gesture.

Use **Change keys** to choose an action and press its new key. Conflicting bindings swap. Arrows and right Shift remain available. Prompts use physical key positions, so letters can differ on other keyboard layouts. Escape cancels a binding change.

## Combat

- Queue the next slash during a swing. Heavy attacks break frontal knight guards. Jump immediately after a launcher connects to follow with an aerial slash. A slide can pass below a high arrow.
- The green bar pays for heavy cuts, rolls, dashes, slides and launches. Release the attack to recover stamina. A short buffer carries defensive taps across recovery.
- A gold spark marks the parry window. Parrying restores stamina, gives 18 Fury and interrupts the attacker. Parry an arrow just before it arrives to send it back. A red cross warns of an attack you must evade.
- The turquoise bar fills with hits, parries, seal breaks and other rewards. Taking damage breaks the combo. Press L in range to spend a full meter on **Hollow Fury**. Three spectral cuts lead into a wider fourth hit. The attack protects you and deals up to 72 boss damage before runes. Pressing L with no eligible target in reach keeps the charge.
- Bosses absorb most frontal damage while braced. Get behind them or make their last swing miss. Twin chevrons mark an opening for extra damage. A parry also creates one.

| Encounter | What to watch |
| --- | --- |
| Forest Guardian | Jump the ground waves. Move away from root marks. Dodge a charge near a wall to stun the Guardian and interrupt its follow-up. |
| Fallen Executioner | Wait out the backward feint. Look for the real swing, then parry. Jump just before a vault lands to clear the ground wave. |
| Hollow King | Hold your strike during Royal Guard. Parry a shade to dispel the pair. In the last phase, reach a marked lane before Crownfall, then close in as the light fades. |

## Checkpoints and replay

**Continue Journey** resumes the latest checkpoint in the same browser. Non-arena starts stay quiet until you act. Each arena shrine restores health and saves a direct boss retry with your build, ward and stored Fury. After defeating a guardian, leave through the east gate. Victory clears the active journey and keeps your highest number of feats in one completed run. Starting over from the title asks for confirmation.

Version 1 and 2 saves are mapped to the corresponding new landmarks. They receive the first rune from each shrine already passed. Saves and preferences are local to the browser and location. Moving the folder, changing the hosting origin or using private browsing can affect persistence. When browser storage is disabled, checkpoints still work until the tab closes.

## Verification

- Open **tests/gameplay.html** for the complete browser suite. The simulation tests include two full input-driven campaigns. Offline Web Audio checks render loop boundaries, transitions, combat percussion, loud simultaneous effects and mute behavior without playing through speakers. They do not change your save.
- Run `node tests/run.cjs` for the deterministic simulation checks alone. It uses only Node's built-in modules and returns a failing exit code on a test failure.
- Run `node tests/run.cjs --all-routes` to play all eight rune combinations with scripted inputs, then repeat each run while restoring from JSON at every checkpoint.

## Implementation

| File | Responsibility |
| --- | --- |
| `index.html`, `style.css` | Responsive frame, menus, controls, touch layout and HUD |
| `js/world.js` | Realms, geometry, seal objectives, enemy placement and stats |
| `js/road.js` | Feats, wards, bell pulses, safe lanes, rune choices and save migration |
| `js/game.js` | Player actions, collision, ordinary enemy AI, resources and checkpoints |
| `js/bosses.js` | Boss states, shared warning geometry, hazards and phases |
| `js/art.js` | Pixel sprites, poses, rune icons, attack cues, parallax and hit effects |
| `js/score.js`, `js/audio.js` | Eight synthesized arrangements, combat percussion, crossfades, mix and effects |
| `js/keys.js`, `js/guide.js` | Remapping, live prompts, progress and death advice |
| `js/app.js` | Input routing, menus, local storage and the 120 Hz fixed-step loop |

The renderer uses a 720 × 304 logical canvas, nearest-neighbour scaling and seeded terrain detail. Actors combine hand-authored pixel maps with animated limbs, weapons, cloth and attack arcs. The two raster art assets were generated for this game with the built-in image generation tool.

### Artwork prompts

- **assets/title-art.png** — A wide, finely detailed 16-bit pixel panorama of a blue moonlit alpine valley, a ruined pointed-tower castle, a red-caped swordsman and a warm campfire. Deep pine silhouettes at the left leave space for the title.
- **assets/realms.png** — Three equal panoramic strips of side-view pixel scenery. A moonlit forest and broken shrine, a twilight timber-framed village, and a Gothic castle hall with crimson banners and glowing braziers. Gameplay characters, platforms and interface are drawn separately.

All audio is generated at runtime. The game uses native browser APIs and system fonts.
