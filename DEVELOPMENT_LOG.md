# The Hollow Kingdom · Development log

## Direction and recovery

Local project, 2026-12-11. Baseline `5a2f819` on main. Leave the unrelated untracked `assets.code-workspace` alone. Never push. Keep the static HTML build, supplied pixel artwork, original score, 120 Hz fixed step and offline play. No story expansion.

The route should teach the boss. Give each stretch a visible objective, a tactical choice and a payoff the player can carry forward. Keep optional enemies optional. A skilled player should be able to take the high road, use the scenery, break a guard, or turn the enemy's attack against them. Make the bosses reward those same decisions.

### Priorities

1. Four authored seals in each realm. Mark specific foes or a hanging bell, make the next landmark readable and teach one thing at a time. Forest teaches pursuit and breaking guard, village rewards vertical play and bell shockwaves, castle introduces safe lanes before the King.
2. At the second seal's shrine, stop safely and choose a permanent technique for this journey. Gold from kills and risky ledges protects against a future blow. Save once choices are made, retain direct boss retries and migrate older saves.
3. Make contact and timing matter. Buffer defense, distinguish goblins, knights and archers, reflect arrows, reward taking an opening, and let Fury finish its full sequence. Align enemy warnings, actual reach, sound and vulnerability.
4. Provide contextual controls, keyboard navigation and remapping, assist and reduced effects options, readable scaling, reliable pause and resumption. Keep screen space for enemies and terrain.
5. Test progression, saves, inputs, encounter fairness, upgrades, audio and browser rendering, then refine and document. Checkpoint tested stages locally.

## Discovery and design · complete

- Read the seven classic scripts, markup, CSS, documentation, tests and asset inventory. Canvas art uses a cached tile layer, authored actor poses, two supplied panoramas and parallax. Sound uses eight scheduled Web Audio arrangements. Input, DOM overlays and the fixed-step clock are in app.js, simulation in game.js, geometry in world.js and boss state machines in bosses.js.
- Baseline Chrome, isolated profile, direct file launch. All 20 simulation and 8 offline audio checks passed. The input campaign took 96 simulated seconds with 21 kills and a low of 44 HP. Verified the title and first forest encounter visually, walked up and defeated the first skeleton with J.
- Additional 120 Hz probes reached arena shrines by sprinting and jumping with zero kills and full health in 9.17, 9.89 and 6.90 seconds. Chasing with J alone beat even the King. The repeated pitfalls, unspent coins, invisible openings and complete heals make the road disposable. Fury dealt 44 damage to bosses, less than one exposed heavy.
- Mismatches include boss danger widths and opening thresholds, airborne stagger, identical melee approaches, aim tracking until arrow release, short inputs dropped during recovery, mute/duck scheduling and a stretched small-screen canvas. Current tests validate mechanics but allow bypassing most encounters.
- Work split by file. Boss logic, art and audio can change independently around shared contracts. Integrate with optional campaign state in the simulation. Keep all existing tests that remain applicable and adapt intentional balance and level changes explicitly.

## Current work

See the most recent milestone at the bottom of this log for the active state and next steps.

## Reproducible checks

Open `tests/gameplay.html` in a desktop browser for simulation and offline audio results. Git here is `C:\Program Files\Git\cmd\git.exe`. Bundled Node is under `$HOME\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin` with Playwright in the adjacent node_modules directory. Test with temporary browser profiles to protect player saves.

## Milestone 1 · combat readability and sound

Branch at checkpoint is `game-overhaul`, discovery saved as `9f38842`. Boss reach, travel and ground warnings share the same data. The Guardian can crash into walls, the Executioner feints backward, and the King teaches guard, shades and instant safe-lane pulses. Misses and parries open guards. Updated poses, warning shapes, hit timing, reduced motion and effects. Adaptive percussion follows nearby fights. Separate effects gain and a music gate keep ducking from overriding mute.

Chrome direct-file checks passed 31/31, including all 8 score transitions and three new offline PCM tests. The control-driven campaign completed in 101 s at minimum 27 HP. Confirmed first forest melee in the real renderer. Additional isolated checks covered 264 boss paths and 558 canvas draws including mock route effects. Those mocks still need integrated playtests. No listening evaluation yet.

Next work is the actual route, runes, ward, guard break, reflection and Fury changes. Then hook up settings and HUD, adapt the input campaign and verify the full game again.

## Milestone 2 · campaign integrated

The first local implementation checkpoint is `a842040`. Refined the plan to four seals per realm, two on either side of each shrine. This gives a bell and a guard encounter independent space to teach timing. The 12 optional feats grant 3 gold apiece. 12 gold earns one ward, excess pickups while protected add Fury. Each shrine offers a pair of runes, giving eight combinations per journey. HK.Road owns objective state, trials, migration and choices. HK.Guide reads the live input layout. New version 3 saves map old landmarks and use the first technique from past shrines for legacy players.

Implemented gates, bell pulses, trials, three rune pairs, differentiated ordinary enemies, buffered defense, reflected arrows, 72-damage boss Fury and extended finishers. Added keyboard remapping, assisted damage/parry timing, held combos, in-play help, pause settings, contextual death tips and separate effect level. A test found a safe-lane marker over a castle pit. The lane generator now excludes gaps.

Checks passed in Chrome using an isolated profile, direct-file loading, 42 gameplay and 11 offline audio checks. Both 120 Hz input campaigns cleared 12 seals, 4 bells and 3 bosses in 100/103 simulated seconds. Confirmed remapping J to X by triggering an attack, navigating settings, choosing Gale Step with arrow keys, reload/continue and rendering at 1366×850 and 390×844. Additional isolated runs covered all eight builds.

Remaining refinement. The perfect-timing bot loses very little HP. Check a less precise player against bosses, inspect the first few encounters with physical keys, verify small screens and practice recovery. Review legibility, hints, saves and edge cases, run cross-browser and subpath tests and update README before final checkpoint.

## Recovery · 2026-12-12

Verified branch `game-overhaul` and HEAD `62b71e1`. No tracked changes or partially written files survived outside the three checkpoints. The pre-existing workspace file remains untracked. Do not switch branches or push.

Before interruption, keyboard play in Chrome reached the ravine and screenshots covered all realms, the castle trial, Crownfall and Fury. A 320 px viewport cropped the title. All eight scripted builds reached victory after restoring 88 checkpoints in memory. A single plunge could retrigger Skybreaker on repeated jump taps. With a full meter and ward, chasing and mashing J plus Fury still won most fights. Held movement stopped across gates, double-tap state survived pause, and delayed boss attacks could give death advice for the wrong move.

Next close the plunge loophole, tune frontal blocking against varied timing, fix inputs and damage attribution, verify narrow layouts and all checkpoint paths, then refresh documentation and finish cross-browser and local subpath QA.

## Milestone 3 · combat exploits and recovery

Fixed duplicate landing damage, standardized the two plunge inputs, and made Skybreaker require a 30 px drop. New jumps can only cancel a landed plunge late in recovery. A shallow plunge deals half damage. Frontal hits into a braced boss now deal 12% of normal damage, or 44% on a committed heavy. Bosses turn back toward a player they caught. A shockwave or trap can close its own move's opening without incorrectly closing the next one. Real evasions and parries retain the full 130% punish. Fixed movement across realms, stale input after pausing, Fury into inactive enemies and misleading death advice from delayed attacks.

47/47 simulation checks passed in Node. Edge served at a local /hollow-kingdom/ subpath passed 58/58 including offline audio. Verified real key presses, movement and pause. In a separate 24-sample-per-boss simulation starting with a full meter and ward, repeated short plunges went from 24/24 wins against each boss to 3/0/0. Light-only wins were 12/7/0, imperfect defense 24/24/23 and precise defense 24/24/24. Every sampled King encounter using timed defense or lights with Fury reached Crownfall. These are scripted tests, not human win rates.

Remaining work. Review feedback on optional objectives and environmental interactions, verify keyboard and mobile layouts, clean up documentation and rerun full browser checks before final checkpoint.

## Milestone 4 · route and presentation playtest

Local checkpoint `d5898cc` contains the combat recovery fixes. Added knockouts for foes pushed into pits, a safe rest until input at non-arena checkpoints, clearer feedback for missed feats, closer spacing for the dual-knight encounter, personal best feats across victories and responsive CSS. A new rest-state test waited 22 seconds at each start and middle shrine. The first run exposed two isolated parry fixtures that expected an attack while still sheltered. Those tests now give a movement input before measuring the attack. All 49 simulation checks passed.

A 120 Hz in-memory campaign earned every optional feat with normal controls in 108.76 simulated seconds. Responsive tests in isolated Chrome covered 184 layout scenarios plus 70 follow-ups. A separate Chrome run drove DOM keyboard events and clicked each rune choice, exercising the rendering loop for 6,055 frames with an accelerated clock and audio muted. It reached all seven boss phases, ended with 6 feats, 113 gold and 25 foes, cleared the active save and retained the personal best on reload. These timings do not measure display FPS.

Remaining. The previous realm's east gate prompt was visible behind the victory modal. Remove that stale message and make the chosen runes and results clearer. Then perform final verification on direct-file Chrome and locally hosted Edge, document how to play and test, and checkpoint.

### Milestone 4 verification

Victory now hides the gameplay HUD, displays each earned rune and records a local best. Chrome direct-file and Edge over an isolated localhost subpath each passed 60/60 (49 simulation + 11 audio). A second full run in Edge used the other rune choices, 6,148 synthetic display frames, all seven phases, 7 feats, a cleared checkpoint and a retained personal best. The new dependency-free Node runner passed 49/49. Chrome integration tests covered settings, remapping, held attack, blur, pause, assisted play, reduced motion, fullscreen, boss retry, restart confirmation, disabled storage and simulated touch. Fixed repeated touch labels found during visual inspection and rechecked phone layouts from 320×568 to 844×390.

Next refresh the old player guide, verify the final working tree and record release limitations. Do not publish or switch branches.

## Milestone 5 · completed locally on game-overhaul

Gameplay and responsive layout are in `052b713`. The final documentation and verification checkpoint contains this log, the updated README and a reproducible all-routes option. No remote writes. No change to the original untracked workspace file, artwork or deployment setup.

Final verification on 2026-12-12

- Chrome direct-file and Edge at a local /hollow-kingdom/ subpath passed 60/60 checks each, including offline audio. Both also completed the DOM input and rendering playthrough with the alternate rune builds described above.
- `node tests/run.cjs --all-routes` passed 63/63. All eight builds won uninterrupted in 96–101 simulated seconds and again with 11 JSON restores per run. All 88 restores preserved choices, kills, ward, gold progress, Fury and feats. The shorter runs reflect scripted play and instant arena retries. Neither duration nor success rate predicts the experience of a new player.
- `git diff --check 5a2f819` passed. No known blocking collision, input, persistence or progression bug remains.

No unfinished implementation tasks. Verification limits include Firefox and Safari, real touch hardware, speaker balance, prolonged low-end performance and subjective difficulty. Chrome and Edge share Chromium. No live GitHub Pages deployment was attempted. For legacy saves the first rune in each previously cleared pair is assigned automatically. The record and checkpoint are stored separately and remain local to the same browser origin.

For the next session, check `git status --short --branch` on game-overhaul, run `node tests/run.cjs --all-routes`, and open `tests/gameplay.html` in a browser. The highest-value next test is a cold human run. Observe discovery of the ravine parry, rooftop bell and final safe lanes before changing the numbers. Test on a real phone and a non-Chromium desktop browser before wider release. Future narrative hooks can use seal completion, shrine choice and boss phase events without changing the combat clock.
