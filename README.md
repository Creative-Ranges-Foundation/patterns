# Patterns

A public working catalogue for Creative Ranges Foundation teachers. A **pattern** gives a repeatable instruction such as “stack alternate scale notes on each degree”. An **exercise** supplies the scale, starting pitch, timing and playing instructions. A score or tile sheet shows one realisation.

- [Pattern ledger](LEDGER.md) tracks 821 teaching ideas across 24 categories. The first planning target is 244 before merging duplicates.
- [Exercise queue](EXERCISES.md) tracks concrete teaching examples and their checks.
- [Collection design](COLLECTION.md) explains relationships, search, variants and storage.
- [Output formats](FORMATS.md) covers PepperScore, Note·Tiles, Dottl and ABC.

## Generate an exercise

Use Node 22.12 or newer. In a clean checkout run

```sh
npm ci
npm test
npm run generate -- examples/triads.json out/triads
```

Use a new output directory each time. Open score.musicxml in a notation reader or import sheet.tiles.json into Note·Tiles. Inspect events.json for the notes and timed chord occurrences. For block chords and other unsupported tile cases the command writes tiles-unavailable.txt instead of a sheet.

The [v1 schema guide](SCHEMA.md) describes the rules, exercise settings and limits. For programmatic use from the repository root

```js
import { generate, musicXML, tiles } from './src/index.js'
import input from './examples/triads.json' with { type: 'json' }

const result = generate(input)
console.log(result.occurrences.map(group => group.chord))
const score = musicXML(result)
const sheet = tiles(result)
```

## Try the first two examples

| Exercise | Pattern and expected pitches | PepperScore | Note·Tiles |
|---|---|---|---|
| C major arpeggio | [Four notes](examples/arpeggio.json) | [MusicXML](examples/arpeggio.musicxml) | [Sheet JSON](examples/arpeggio.tiles.json) |
| Diatonic triads in C major | [Seven broken chords](examples/triads.json) | [MusicXML](examples/triads.musicxml) | [Sheet JSON](examples/triads.tiles.json) |

Download the raw MusicXML for a score reader or import the raw tiles JSON into Note·Tiles. Both examples use one note per beat at 80 bpm. They are reference files for the v1 generator. No database, runtime integration or teacher sign-off is included.

## Build order

1. Reconcile names and variants with teachers. Keep familiar search terms as aliases. Connect each planned exercise to its pattern IDs.
2. Check the first examples with teachers in both players. Resolve pitch, spelling, rhythm and layout discrepancies before expanding the catalogue.
3. Expand the validated chord, scale and rhythm families with new teaching examples. Keep testing transposition and register limits.
4. Add Dottl grid examples, then instrument techniques and composite exercises. Keep complete accompaniment grooves in a groove library.
