# Patterns

A public working catalogue for Creative Ranges Foundation teachers. A **pattern** gives a repeatable instruction such as “stack alternate scale notes on each degree”. An **exercise** supplies the scale, starting pitch, timing and playing instructions. A score or tile sheet shows one realisation.

- [Corpus plan](CORPUS.md) lays out the pilot, build waves and review criteria.
- [Pattern ledger](LEDGER.md) tracks 821 teaching ideas across 24 categories. The first planning target is 244 before merging duplicates.
- [Exercise queue](EXERCISES.md) tracks concrete teaching examples and their checks.
- [Collection design](COLLECTION.md) explains relationships, search, variants and storage.
- [Output formats](FORMATS.md) covers PepperScore, Note·Tiles, Dottl and ABC.

## Complete catalogue

The catalogue accounts for **821 ledger IDs** with **804 examples** and **17 aliases**. Every example awaits teacher review.

In the Explorer, choose **Browse all** and the **Musicianship and ear training** family for 54 listening, singing, writing and performance tasks. Play the prompt, answer, then reveal the score and explanation. Use Another when the exercise offers variants. `npm run wave12` writes `out/wave-12.zip`. `npm run review` writes `out/patterns-teacher-review.zip` with all wave packs and an instrument-grouped teacher checklist.

Synthesized notes and percussion illustrate pitch, timing and articulation. Teacher review still covers how the examples feel on real instruments or voices, practical range and breath, notation and the level of each task.

The branches build on each other. Merge `feat/pattern-wave-one` through `feat/pattern-wave-twelve` in wave order.

## Wave 9

Wave 9 contains 97 bass, keyboard, strumming and fingerpicking exercises.

Try [slap and pop octaves](examples/wave9/p14-048.json), [a two-bar montuno](examples/wave9/p15-037.json), [island strumming](examples/wave9/p16-021.json), [a forward banjo roll](examples/wave9/p17-022.json) or [fret-12 harmonics](examples/wave9/p17-032.json). Compatible strums offer Guitar and Ukulele. The island strum opens on Ukulele.

Run `npm run wave9` to write `out/wave9`, and `node scripts/check-outputs.js --wave9 out/wave9` to render and check the 194 scores. Against the built Explorer, run `npm run test:explorer:wave9` and `npm run test:explorer:wave9 -- http://127.0.0.1:5318 --staff` for the catalogue staff-size audit. Set `EXPLORER_RANGE` to split either check into batches. Dense measures scroll inside the notation panel at a fixed staff size.

## Wave 8

Wave 8 contains 75 studies in extended harmony, jazz and bebop, and pedals and ostinatos. Wave 8 brought the library to 482 examples and 17 aliases. All await teacher review.

Try [drop 2 voicings](examples/wave8/p07-013.json), [a minor ii–V–i line](examples/wave8/p12-018.json) or [the three-layer ostinato](examples/wave8/p13-019.json). Chord symbols carry slash basses where the written bass differs from the root. Tied pedals sustain through chord changes.

Run `npm run wave8` to write `out/wave8`. Run `node scripts/check-outputs.js --wave8 out/wave8` to check the 150 pack scores. Run `node scripts/check-engraving.js` to check drawn accidentals and collisions in the score library and sample transpositions. After building the Explorer, run `npm run test:explorer:wave8` against its preview to check both widths.

## Wave 7

Wave 7 contains 114 pitched studies. Eleven aliases lead to existing exercises. Wave 7 brought the library to 407 examples. Filter by family or search by name, alias or ID. A pattern ID in a link works in any case.

Try [the contrary-motion duet](examples/wave7/p04-014.json), [minor pentatonic box sequences](examples/wave7/p08-013.json), [twelve-bar walking blues](examples/wave7/p09-014.json) or [the major thirteenth arpeggio](examples/wave7/p01-032.json). The playing guide shows simultaneous parts and guitar frets. Single-line exercises support native Note·Tiles where the sheet can preserve the notes and timing.

Run `npm run wave7` for the review pack in `out/wave7`. Check all 228 scores and their references with `node scripts/check-outputs.js --wave7 out/wave7`. All exercises await teacher review.

## Wave 6

Wave 6 has 48 rhythm, sticking and kit exercises. Search for “drum kit” to find the six kit exercises. Try [quintuplets](examples/wave6/p22-010.json), [five against four](examples/wave6/p22-058.json) or [paradiddles over feet](examples/wave6/p23-056.json). Search an alias name or ID to find its original exercise. Use Tempo, Reverse and Loop with the beat grid, or play a bar on its own.

Run `npm run wave6` to write the teacher review pack to `out/wave6`, or supply a new destination after `--`. Run `node scripts/check-outputs.js --wave6 out/wave6` to render the 96 scores and check the [independent references](catalogue/wave6.json). The pack includes exercise JSON, timed events and MusicXML in both directions. Teacher review is pending.

## Wave 5

Wave 5 has 40 snare exercises, in the **Rudiments** family. Try the [five stroke roll](examples/wave5/p23-007.json), [flamacue](examples/wave5/p23-023.json) or [triple ratamacue](examples/wave5/p23-040.json). Figure buttons play the displayed sticking. Use Tempo, Reverse and Loop to practise with the two-hand guide.

Run `npm run wave5` to write a review pack to `out/wave5`, or pass a new folder after `--`. Run `node scripts/check-outputs.js --wave5 out/wave5` to compare both directions with [hand-written references](catalogue/wave5.json) and render all 80 MusicXML scores. The scores and guides include accents, buzzes, flams and drags. Teacher review is pending.

## Wave 4

Wave 4 has 54 accompaniment exercises. Each has a key stepper, tempo, loop and reverse. Chord buttons play one bar. The playing guide shows stroke directions, picking fingers or keyboard hands on a beat grid. Guitar guides also show the fretted shapes. Bass uses the pitch guide where possible.

| Family | Count | Try this |
|---|---:|---|
| Bass | 15 | [Lead into each new root from below](examples/wave4/p14-019.json) |
| Keyboard | 15 | [Hold a chord while the bass climbs](examples/wave4/p15-006.json) |
| Strumming | 12 | [Add a muted backbeat on two and four](examples/wave4/p16-007.json) |
| Fingerpicking | 12 | [Keep a Travis thumb pulse under the treble](examples/wave4/p17-014.json) |

Run `npm run wave4` for the review pack in `out/wave4`, or pass a new directory after `--`. Its 108 versions include MusicXML, exercises and timed parts. None of the default forward or reverse exercises qualify for native Note·Tiles export. Verify the pack with `node scripts/check-outputs.js --wave4 out/wave4`. The [reference performances](catalogue/wave4.json) await teacher review.

## Wave 3

Wave 3 completes 25 rhythm exercises. The [23 additions](LEDGER.md#wave-3-additions) and two pilot rhythms bring the library to 151 patterns. Try [swung eighths](examples/wave3/p22-014.json), [ties across the beat](examples/wave3/p22-029.json) or [3+3+2 accents](examples/wave3/p22-040.json). Flip the passage to hear the durations and attacks in reverse.

To practise a melody with a different rhythm, select a major arpeggio and choose **Swung eighths** under **Rhythm**. Try **Tied eighths across the beat** on diatonic triads. The menu lists cells that fit each group of notes.

Run `npm run wave3` for the 25-pattern review pack. All 50 versions have MusicXML and timed events. The 22 uniform versions also have native Note·Tiles. Mixed durations, accents and ties use score playback with a visual guide and a notice in the pack. Teacher review is pending.

## Wave 2

Wave 2 has [36 exercises](LEDGER.md#wave-2) in the 128-pattern library. Choose a family or search for a formula such as `1235`. Use the flip button to practise the passage backwards.

| Family | Count | Try this |
|---|---:|---|
| Pentatonic | 8 | Switch [groups of four](examples/wave2/p08-002.json) between major and minor |
| Blues | 8 | Play [four beats of repeated triplets](examples/wave2/p09-020.json) |
| Chromatic | 10 | Change the target of an [enclosure](examples/wave2/p10-010.json) |
| Digital cells | 10 | Compare [1235](examples/wave2/p11-001.json) with [1325](examples/wave2/p11-003.json) |

Run `npm run wave2` to create a teacher review pack in `out/wave2`, or supply a new folder after `--`. All 72 versions include exercise JSON, events and MusicXML. Native Note·Tiles supports every forward example and 25 reverse versions. The other 11 begin above the supported starting octave. They include a notice in the pack and use a visual guide with Explorer playback. The [teaching notes and reference pitches](catalogue/wave2.json) await teacher review.

## Wave 1

The [80 additions](LEDGER.md#wave-1-additions) join nine Wave 1 pilot entries. The other three pilot entries are diatonic sevenths and two rhythm exercises.

| Family | Pilot | Added | Available | Target |
|---|---:|---:|---:|---:|
| Arpeggios | 3 | 22 | 25 | 25 |
| Broken chords | 1 | 11 | 12 | 12 |
| Scale sequences | 2 | 18 | 20 | 20 |
| Intervals | 1 | 9 | 10 | 10 |
| Foundations | 1 | 11 | 12 | 12 |
| Triads | 1 | 9 | 10 | 10 |
| Total | 9 | 80 | 89 | 89 |

The [new records](catalogue/wave1.json) include concert-pitch reference notes, teaching cues and prerequisites. Use `npm run additions` for just the 80 new entries or `npm run wave1` for all 89 Wave 1 entries. Both commands accept a new output folder after `--`. Each pack contains forward and reverse exercises, events and scores. Of the 160 new versions, 113 support exact native tile playback. The other 47 use a visual pitch guide in the Explorer and include a text notice in the pack. All teaching suggestions await teacher review.

## Twelve-pattern pilot

The pilot set up [12 reference exercises](LEDGER.md#twelve-pattern-pilot). Search by name, alias, level or instrument. The chord filter uses the starting exercise. **Contains Dm** finds the C major triads, D minor arpeggio and D minor Alberti bass. **Practises Dm** finds the latter two. **How to practise** gives a cue and a prerequisite. **Reset** restores the original settings.

The [catalogue](catalogue/pilot.json) contains the teaching metadata and independent expected performances. Each example supplies the rule, input and starting settings. Use `npm run catalogue` after editing to validate the records and refresh the browser index and ledger. Both tests and production builds check for drift. Run `npm run pilot` to create a fresh review pack in `out/pilot`, or pass a new directory after `--`. Each folder includes forward and reverse files. Eight reversed references cannot preserve the starting octave in native Tiles and include a notice instead.

All 12 are awaiting teacher review. Suggested levels and instruments are starting points. Adapt the register to the learner. For each ID, check the objective, playability, notation and reverse order, then record the reviewer, date, revision and corrections before publication.

## Pattern Explorer

Run `npm ci` and `npm run dev` with Node 22.12 or newer. Open the local URL Vite prints. For a static build, run `npm run build` and serve `explorer/dist` at the site root. Use `npm run preview` to check it locally.

Press **Try me** to land on a surprise pattern, or **Browse all** to search the index. Each pattern shows its title, a player, its story, how to practise it, and a score beside a tile sheet or playing guide.

- The **Key** arrows move a semitone at a time. Patterns with a fixed key or no key leave them out. The **Related** arrows step through the patterns that share a story.
- **Score** and **Tiles** hide or show each pane. The choice is remembered on the device.
- **More options** holds the scale, chord, rhythm, texture and instrument choices that suit the pattern.
- Listening tasks show their story after Reveal.

[Stories](catalogue/stories.json) explain one idea shared by related patterns, in learning order. The [design](docs/explorer-discover.md) lists the writing rules. `npm test` checks the stories that exist, and `npm run stories:check` also requires every pattern to have one. Pass draft files to check them together, e.g. `npm run stories:check -- a.json b.json`. Every story awaits teacher review.

The Explorer opens on the seven diatonic triads of C major. Select a different key or scale to see the derived chords. Click a chord to hear its group, or press Play for the whole exercise. Loop repeats the current selection. Playback uses a browser synthesizer shared by the PepperScore and Note·Tiles highlights. Changing a setting stops playback.

- Use **Reverse** beside Loop to reverse the entire passage. Flip again to restore it. A reversed link keeps the direction. Reversed downloads use the `_rev` suffix before the format extension.
- Choose triads, sevenths, arpeggios, Alberti bass, thirds, fourths, groups of three or four, a five-note walk, triplets or a pattern of notes and rests. The selectors offer compatible settings from the v1 rules. Starting pitches use octave 4.
- Block chords, certain accidentals, high registers and some tempos cannot be reproduced in Note·Tiles. The page explains the restriction and keeps the score available.
- Copy link stores the settings in the URL. On browsers without clipboard access, copy from the prompt. Links require access to the same running site.
- Export the exercise definition for the CLI, the timed events, MusicXML or an available native tile sheet. No account or database is required.

### Explorer verification

Run `npm test` for generator, selector and story tests. `npm run test:explorer:discover` checks Try me, the key and related arrows, stories, the score and tile toggles, listening tasks and the index at 320, 390 and 1366 px. It uses port 5318, or the URL you pass after `--`. After building, start `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`. In another terminal run `npx playwright install chromium` if needed and `npm run test:explorer`. Set CHROMIUM to a local executable to use an installed browser, or pass another preview URL after `--`. The browser test checks both viewers, playback highlights, looping, unavailable sheets, downloads and URL restoration at desktop and phone widths. Run `node scripts/check-rhythm-playback.js` with the same optional URL to check Web Audio attack times for swing, ties, graces, polyrhythm and metric modulation. These checks do not assess physical audio quality.

## Generate an exercise

Use Node 22.12 or newer. In a clean checkout run

```sh
npm ci
npm test
npm run generate -- examples/triads.json out/triads
npm run generate -- examples/triads.json out/triads_rev --reverse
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

Download the raw MusicXML for a score reader or import the raw tiles JSON into Note·Tiles. Both examples use one note per beat at 80 bpm. They are reference files for the v1 generator. The Explorer uses both viewers locally. Database integration and teacher sign-off remain open.

## Build order

1. Reconcile names and variants with teachers. Keep familiar search terms as aliases. Connect each planned exercise to its pattern IDs.
2. Check the first examples with teachers in both players. Resolve pitch, spelling, rhythm and layout discrepancies before expanding the catalogue.
3. Expand the validated chord, scale and rhythm families with new teaching examples. Keep testing transposition and register limits.
4. Add Dottl grid examples, then instrument techniques and composite exercises. Keep complete accompaniment grooves in a groove library.


## Wave 10

Wave 10 contains 60 fretted technique and 32 bowed string examples. The library has 671 examples and 17 aliases. Wave 10 awaits teacher review. Search for “finger order” to find all 24 permutations. Bowed studies offer Violin, Viola and Cello with instrument-specific clefs and fingerings.

Run `npm run wave10` to write the teacher pack in `out/wave10`. The review archive is `out/wave-10.zip`. Run `node scripts/check-outputs.js --wave10 out/wave10` to check the pack against the reference and render each score. Use `node scripts/explorer-wave10.js` against the built Explorer, optionally with `EXPLORER_RANGE=25-48`. `node scripts/check-string-playback.js` checks the Web Audio pitch curves and attacks.

## Wave 11

Wave 11 has 37 keyboard studies and 42 voice, wind and brass studies. The library has 750 examples and 17 existing aliases. All 79 new studies await teacher review.

Run `npm run wave11` to write the pack to `out/wave11`. Run `node scripts/check-outputs.js --wave11 out/wave11` to check its reference performances and render the scores. Run `node scripts/explorer-wave11.js` against the built Explorer and `node scripts/check-study-playback.js` to check its playback. The [Wave 11 report](out/wave-11-report.md) links the local review archive and screenshots.
