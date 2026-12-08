# The Hollow Kingdom

A self-contained, side-scrolling pixel-art sword adventure through the Forgotten Forest, the Fallen Village and the Hollow Castle.

## Launch

Open **index.html** in a modern desktop browser and choose **Begin Journey**. Keep the `assets` and `js` directories beside the HTML file. The game works offline, including its artwork, music and sound effects.

The soundtrack starts after the first click or keypress. The bar under the game contains the master volume, mute and fullscreen controls. Settings also lets you switch off the score or screen shake and damage flashes. Touch controls appear during play on touch devices.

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

## Combat

Queue J during a slash to chain three cuts. A confirmed launcher can be jump-cancelled immediately. Follow with an aerial slash to keep a light enemy aloft, dash to reposition, then plunge. Slides travel low enough to pass underneath high arrows. Heavy attacks break knight guards. Rolls, air dashes, slides and launchers spend stamina.

A parry catches an incoming weapon or projectile during a 145 ms window. Success staggers the attacker, restores stamina and grants 18 Fury energy. A missed parry has a recovery period. Bosses brace against frontal attacks. Get behind them or punish the longer opening after a heavy move or successful parry.

The turquoise bar under health measures **Hollow Fury**. Confirmed sword hits build energy. Heavy hits and sustained hit chains build it faster. Taking damage breaks the chain. At full charge, press **L** for four spectral cuts around the player, with brief protection and slow motion. Against a boss each cut deals 11 damage. Fury spends the entire meter and its own hits generate no energy.

## The journey

Travel east through the Forgotten Forest, the Fallen Village and the Hollow Castle. Optional ledges carry coins and give access to archers. Red draughts restore up to 42 health. Falling into a pit costs health and returns you to safe ground.

| Encounter | What to watch |
| --- | --- |
| The Forest Guardian | Jump its ground waves, leave the marked root patches and punish its recovery. Below half health its charges lead into sweeps and its slams can lead into roots. |
| The Fallen Executioner | Watch the axe through the full wind-up. Its feint has a second tell before the real blow. Broken armour marks the faster second phase. |
| The Hollow King | Parry the monarch’s sword chains and respect his raised guard. The Corruption adds teleports, shadow volleys, leaps and attacking shades. In The Last King phase, enter a turquoise lane before Crownfall strikes. |

Gold cues identify parryable attacks. Ground markings show where a charge, root or landing will hit. The attack name appears above the fight. Crownfall’s safe lanes also have downward chevrons.

Sword shrines restore health and stamina and record progress. A dedicated shrine saves on the approach to each boss. **Retry Boss** starts a fresh encounter inside the arena, with full health and the Fury stored at that shrine. Defeating a mini-boss opens the eastern gate and records the victory.

**Continue Journey** restores the latest checkpoint in the same browser, including coins, defeated enemies and collected items. Earlier version-one checkpoints are accepted. Moving the folder, using private browsing or clearing browser data can affect browser storage. Completing the campaign clears the saved journey.

## Music and effects

Eight original sixteen-bar arrangements use the Web Audio clock. The forest pairs flute and plucked lute in triple metre. The village uses a slow cello lament and struck strings. The castle has low horns and sustained choir. Each mini-boss has its own percussion-driven arrangement. The King’s three cues share a motif and develop it with changing harmony, orchestration and tempo.

The score loops on its musical timeline. Cue changes overlap for roughly one second, and the King’s phase changes carry forward the bar position. Synthesized instruments have individual envelopes, stereo placement and a shared room response. Impacts briefly lower the music level. All audio works offline.

## Verification

Open **tests/gameplay.html**. The checks run locally and display individual pass/fail results. They exercise movement and attack chains, platform and projectile collisions, parries, Fury, saves, retries, boss patterns and a complete campaign using player inputs. Offline audio tests render all eight loop boundaries and crossfades, checking for silence and clipping. They do not play through the speakers or alter your saved game.

## Implementation

| File | Responsibility |
| --- | --- |
| `index.html`, `style.css` | Responsive game frame, menus, controls and HUD |
| `js/world.js` | Level geometry, encounters, items and enemy stats |
| `js/game.js` | Player actions, collision, ordinary enemy AI, resources and checkpoints |
| `js/bosses.js` | Boss state machines, attack chains, hazards and phase transitions |
| `js/art.js` | Pixel sprites, animated poses, arena warnings, parallax and hit effects |
| `js/score.js` | Compositions, instrument synthesis and crossfading transport |
| `js/audio.js` | Sound settings, effects, ambience and score routing |
| `js/app.js` | Keyboard, mouse and touch input, menus, local saves and the 120 Hz fixed-step simulation loop |

The renderer uses a 720 × 304 logical canvas, nearest-neighbour scaling and seeded terrain detail. Actors combine hand-authored pixel maps with animated limbs, weapons, cloth and attack arcs. The two raster art assets were generated for this game with the built-in image generation tool.

### Artwork prompts

- **assets/title-art.png** — A wide, finely detailed 16-bit pixel panorama of a blue moonlit alpine valley, a ruined pointed-tower castle, a red-caped swordsman and a warm campfire. Deep pine silhouettes at the left leave space for the title.
- **assets/realms.png** — Three equal panoramic strips of side-view pixel scenery. A moonlit forest and broken shrine, a twilight timber-framed village, and a Gothic castle hall with crimson banners and glowing braziers. Gameplay characters, platforms and interface are drawn separately.

All audio is generated at runtime. The game uses native browser APIs and system fonts.
