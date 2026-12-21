# One rule, several views

Keep the reusable pattern in typed JSON. Apply exercise inputs once to produce ordered groups and timed events. Generate each view directly from that result. The [v1 contract](SCHEMA.md) covers chord tones, scale stacks, sequences and pulse cells. Other families remain planned.

A full event should preserve part, voice, spelled pitch and octave or instrument action, exact fractional onset and duration, articulation, group ID and optional chord context. Equal onsets allow block chords. Keep rests explicit. Resolve transposing instruments separately for written and sounding pitch.

| View | Delivery format | Fidelity boundary |
|---|---|---|
| PepperScore | MusicXML score-partwise | Use for staff notation, voices, rests, ties, harmony and rhythmic detail. Check application support for specialist notation |
| Note·Tiles | Native SheetDoc JSON | Best for a single line with uniform pulses. Notes are pitch classes. Arrows guide register. Do not promise arbitrary octaves, simultaneous chords or unequal durations |
| Dottl | Native .dottl project JSON | Useful for layers, timing, sustain and visualising harmony. Require exact grid placement or report the mismatch |
| ABC | Optional text import or export | Useful for hand-written snippets. No ABC conversion step is required by these examples |

## Note·Tiles

The inspected SheetDoc has header fields, songKey, layout, display and fingering settings, bpm and ordered items. The item types are note, arrow, pause, break and section. The exported midi array is derived and discarded on import. Altering that array cannot correct a register error.

Start with the intended MIDI sequence, encode pitch classes and direction arrows, then serialise, reimport and compare playback against the intended pitches. If a line cannot be represented exactly, offer an explicitly labelled simplification or omit this output. Do not silently convert block chords to arpeggios. E002 already calls for broken chords. Its tile sheet carries the melody and pulse, while the score also shows metre and harmony.

## Dottl investigation

The inspected v7 project exporter writes version, projectName, bpm, divisor, beatsPerBar, transposition and layers. Optional project data includes timeSigChanges, chords, markers and sections. The divisor accepts 1, 2, 3 or 4. A layer supplies instrument and mix settings, placed notes and connecting lines. Notes include id, name, col, row, octave, isRoot and sustainCells, with optional isStartNote and stutter. Chord annotations use col and name with optional display text.

For E002, test a 3-beat grid at one cell per beat, 21 note placements and seven chord annotations at bar starts. For E009, try simultaneous tones. Resolve row, octave anchoring and sustain with the native editor and compare loaded playback before publishing files. Verify support for tuplets and changing subdivisions individually. No Dottl export is claimed yet.

## Reference checks

- E001 and E002 passed Note·Tiles SheetDoc serialisation, parseSheetJson and deriveMidi comparison against the expected pitches (4 and 21 notes respectively). The relevant source files matched revision 72c52d5.
- Verovio 6.4.1 loaded each MusicXML file and rendered one page with the expected note count. This checks the notation engine only. PepperScore UI and audio remain untested.
- Dottl v7 was inspected at revision 8311ccc. Recheck the native exporter before implementation.

## Repeating the optional integration check

The [check script](scripts/check-outputs.js) takes a temporary CommonJS build of Note·Tiles and the dist directory from Verovio 6.4.1. Run from this repo with TILES pointing to a Note·Tiles checkout with its TypeScript compiler installed and VEROVIO_DIST pointing to that dist directory.

```sh
build=$(mktemp -d)
(cd "$TILES" && node_modules/.bin/tsc --ignoreConfig --noCheck --outDir "$build" --module commonjs --target es2022 src/designer/json.ts)
node scripts/check-outputs.js "$build" "$VEROVIO_DIST"
```

The v1 matrix covers seven files, one triplet variant and 96 transpositions across four scales and two stack sizes. The check counts rendered notes on every page and compares native tile playback to the generated pitches and rests. A rejected sheet counts as skipped, never as a playback pass. The test does not exercise a browser or confirm visual layout.
