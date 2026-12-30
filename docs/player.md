# Pattern player

From the Patterns checkout, run the following commands with Node 22.12 or later.

```sh
npm ci
npm run build:player
npm run export:library
```

The build compiles the schema validator and uses `npm pack` to write
`out/creative-ranges-foundation-pattern-player-0.1.3.tgz`. Copy the tarball to the
consumer's `vendor/pattern-player-0.1.3.tgz` and install it as a file dependency.
React is the only peer. The consumer supplies its own viewer versions and assets.

```tsx
import { PatternPlayer } from '@creative-ranges-foundation/pattern-player'
import type { ScoreProps, TilesProps } from '@creative-ranges-foundation/pattern-player'
import '@creative-ranges-foundation/pattern-player/style.css'
import { PepperScore, type PepperScoreSettings } from 'pepperscore'
import 'pepperscore/style.css'
import { CrfTiles, type CrfTilesProps } from 'crftiles'
import 'crftiles/style.css'

const Score = ({ settings, ...props }: ScoreProps) => (
  <PepperScore {...props} settings={settings as PepperScoreSettings}
    audio={false} chrome="none" persist={false} verovioBaseUrl="/verovio/" />
)
const Tiles = ({ doc, ...props }: TilesProps) => (
  <CrfTiles {...props} doc={doc as CrfTilesProps['doc']}
    mode="static" chrome="none" audio={false} />
)

<PatternPlayer pattern={pattern} initialKey="D" initialBpm={85} Score={Score} Tiles={Tiles} />
```

Serve the mounted PepperScore version's `dist/verovio` assets at the URL in the
adapter. Both viewers get their data from the player. The Score adapter also
gets the clock that follows the player's audio. Starting playback in one
player stops the current pattern, listening prompt or answer elsewhere on the
page. Omit Score to show the animated pattern shape.
`patternText(pattern, key?, bpm?)` describes the pitched score and returns a
prompt-safe label and tempo for listening tasks. Listening tasks
show the approved story after the final Reveal. Changing tempo or reversing
starts a fresh listening attempt. Enter applies a typed tempo and keeps focus in
the field. Leaving the field also applies the value, and Escape restores the
last applied tempo. Values outside the supported range are clamped.

A transposed score and tile sheet use the selected key in their title. When the
catalogue name mentions a note or chord, the heading uses the pattern ID and
selected key to avoid carrying the authored pitches into the new key. The A and B
in Rootless A and B jazz voicings name voicing types and stay in the title.

Rudiment and percussion scores use the same fixed zoom as wide pitched scores.
On a narrow screen the notation pane follows active notes during playback.
It preserves manual scrolling while playback is stopped. Put width and margin
rules on the host wrapper's class. A global `main` rule also reaches
PepperScore's internal `main` and can change the engraved size or clipping.

`npm run export:library` writes `out/library.json`. Pass a different destination
after `--` if needed. Generate it from the committed revision you intend to sync
so `revision` identifies the source documents. The file has one entry per approved
ID, ordered by ID. `controls.keys` holds the valid spellings for a movable key.
`controls.tiles` records whether the authored exercise can export native tiles.
The player hides the tiles pane when this flag is false. A playing or sticking
guide can still appear in its place. The story carries the current pattern's
difference line when the story is approved.

## Verification

`npm run test:player` builds and installs the tarball in a scratch project under
`out/`. It uses this checkout's PepperScore 0.7.0 and the installed 0.4.1,
TypeScript and React declarations in `BECREATIVE_DIR`
(default `../becreative`, relative to the Patterns repository root). The script reads the policy from that
checkout's `origin/master`. Install Playwright Chromium or set `CHROMIUM` to
an installed executable.

Pre-squash implementation `f1cc2c7ef753cf0b091d74688658710e9e8c4f73` was tested with Node
26.12.0 and Playwright Chromium. The supplied library and package were rebuilt
from the final commit, which adds this verification record.

| Check | Result |
| --- | --- |
| `npm test` | 369 passed. Browser and Node validation produced the same 804 scores, MusicXML files and task data. The library tests covered approval, every offered key and learner score text. |
| `npm run test:player` | Five consecutive runs passed at 320, 390 and 1280 px with PepperScore 0.4.1 and 0.7.0. Both adapters type-checked, and the four packed files contained no catalogue, Ajv, `eval` or `new Function`. Each fixture page carried one pattern. The tests recorded zero violations under the full policy from BeCreative `ed6adc33886de1d9e3d0a0148f17b88238ae9a33`. |
| `npm run test:explorer -- http://127.0.0.1:5318` and `npm run test:explorer:discover` | Both passed at 320 and 1280 px. Discover also passed at 390 px. |
| `npm run build` | Passed. The existing preview on port 5318 served the rebuilt index. |
| `npm run export:library` | 804 approved patterns. Two exports from the final commit compared byte for byte. |

### Review findings for 0.1.3

Playback checks sampled frames with active notes at 320 and 390 px with
PepperScore 0.4.1 and 0.7.0. The same scoped fixture ran against the original
player at pre-squash commit `d30b945` and the fixed player. Counts cover both renderers and widths.

| Pattern | Hidden frames before | Hidden frames after |
| --- | ---: | ---: |
| P23-016, looping | 131/678 | 0/676 |
| P22-006, reversed | 40/352 | 0/352 |
| P22-005, pitched | 99/324 | 0/322 |
| Total | 270/1,354 | 0/1,350 |

The Explorer also passed the looping playback check at both phone widths.
Playback kept the page still under reduced motion, and a manual scroll stayed
put when playback stopped. The fixture waits for score rendering before
measuring the staff inside the notation pane. Five consecutive full runs
completed without a sizing error or a hidden note across 6,760 sampled frames.

With the fixture width rule scoped to its wrapper, the P23-016 staff measured
59.4 px high at 320 px in both renderers. The P24-049 fixture revealed the
answer and rendered its score at 320 px while the document stayed 320 px wide.
The cleanup removed temporary clip diagnostics. K1 and K2 are unchanged.

### Review findings for 0.1.2

On pre-squash commit `e23b7f0`, pressing Enter dropped focus in P24-004 and P02-005. The
P01-003 check also reproduced the mixed double-flat spelling.

| Finding | Evidence |
| --- | --- |
| 1. Typed tempo | Enter kept focus with both unchanged and edited values in P24-004 and P02-005. The packed fixture also tested clamping, empty input, Escape, blur and syncing the field after a step. |
| 2. Double flats | P01-003 in D♭ announced and displayed A♭♭. The unit sweep checked text equivalents and labels across all 5,124 offered keys. |
| 3. Fallback shape | The fixture found a named image for the shape without a Score adapter and a labelled group with the engraved score. |
| 4. Voicing title | P15-035 kept Rootless A and B jazz voicings in every offered key. |
| 5. Tile notice | P01-003 in D♭ displayed “Tiles aren't available in this key.” |
| 6. Explorer title | P12-004 used the neutral pattern heading and browser title in D♭ and restored the authored title in C. |
| 7. Rhythm sizing | P23-016's staff measures 59.4 px high at a 320 px viewport in the scoped 0.1.3 fixture. The 296 px notation pane scrolls with the keyboard and the page stays 320 px wide. |

The cleanup reused the wide-bar engraving settings for rhythm scores and kept
title formatting shared. All checks ran after the cleanup. K1 and K2 are
unchanged. The browser tests covered accessibility markup and keyboard actions.
Physical audio and screen-reader testing were outside this run.

### Earlier review findings for 0.1.1

The regressions for titles, focus and overlapping audio failed on pre-squash commit `56f9517`
before the implementation changes.

| Finding | Evidence |
| --- | --- |
| 1. Transposed titles | The score and tile headings previously retained the authored title. The packed fixture now checks both rendered headings after a key press. The unit sweep checked 5,124 keys across 427 movable patterns. |
| 2. Keyboard focus | Faster previously moved focus to the page body. Faster, Slower and Reverse now keep focus in the fixture, including a tempo limit. The Explorer test checks that a tempo change keeps focus and clears the revealed answer. |
| 3. Learner notation | All six tasks with visible learner notation receive written note and rest descriptions. The fixture verifies the clapping rhythm description before Reveal and checks that the answer and story remain hidden. |
| 4. Ties | The P13-010 text describes 13 attacks. Its three held continuations add no extra attacks. |
| 5. Tiles and guides | A pattern with tiles disabled has no Tiles pane or toggle. The fixture also checks playing and sticking guides and the Explorer keeps its own export and texture hints. |
| 6. Exclusive playback | The second player previously left the first playing. The fixture now observes the first return to Play and its scheduled audio stop when the second starts. |
| 7. Score access | The scroll region is focusable inside a labelled group. The guide fixture retains dark text on a white background inside a dark host. |
