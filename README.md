# Patterns

A public working catalogue for Creative Ranges Foundation teachers. A **pattern** gives a repeatable instruction such as “stack alternate scale notes on each degree”. An **exercise** supplies the scale, starting pitch, timing and playing instructions. A score or tile sheet shows one realisation.

- [Pattern ledger](LEDGER.md) tracks 821 teaching ideas across 24 categories. The first planning target is 244 before merging duplicates.
- [Exercise queue](EXERCISES.md) tracks concrete teaching examples and their checks.
- [Collection design](COLLECTION.md) explains relationships, search, variants and storage.
- [Output formats](FORMATS.md) covers PepperScore, Note·Tiles, Dottl and ABC.

## Try the first two examples

| Exercise | Pattern and expected pitches | PepperScore | Note·Tiles |
|---|---|---|---|
| C major arpeggio | [Four notes](examples/arpeggio.json) | [MusicXML](examples/arpeggio.musicxml) | [Sheet JSON](examples/arpeggio.tiles.json) |
| Diatonic triads in C major | [Seven broken chords](examples/triads.json) | [MusicXML](examples/triads.musicxml) | [Sheet JSON](examples/triads.tiles.json) |

Download the raw MusicXML for a score reader or import the raw tiles JSON into Note·Tiles. Both examples use one note per beat at 80 bpm. They are reference files for a future generator. No database, runtime integration or teacher sign-off is included.

## Build order

1. Reconcile names and variants with teachers. Keep familiar search terms as aliases. Connect each planned exercise to its pattern IDs.
2. Check the first examples with teachers in both players. Resolve pitch, spelling, rhythm and layout discrepancies before expanding the catalogue.
3. Define and validate one family of rules at a time. Start with chord tones, scale positions and rhythmic cells. Test transposition before repeating the work across keys.
4. Add Dottl grid examples, then instrument techniques and composite exercises. Keep complete accompaniment grooves in a groove library.
