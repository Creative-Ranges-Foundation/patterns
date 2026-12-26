# Exercise queue

Keep one ID per teaching scenario. Reference the [pattern ledger](LEDGER.md). Record output checks separately from classroom review.

| ID | Patterns | Assignment | Acceptance | State |
|---|---|---|---|---|
| E001 | P01-001 | C major arpeggio at 80 bpm | C4 E4 G4 C5, four quarter notes | [Fixture](examples/arpeggio.json), file checks passed |
| E002 | P06-001 | C major broken diatonic triads at 80 bpm | Seven 3/4 bars, ending B4 D5 F5 | [Fixture](examples/triads.json), file checks passed |
| E003 | P06-001 | G major triads | F♯ spelling, B minor on iii, F♯ diminished on vii | Generator tested |
| E004 | P06-001 | C natural minor triads | Cm, Ddim, E♭, Fm, Gm, A♭, B♭ | Generator tested |
| E005 | P03-002, P22-007 | G major piano, both hands, two octaves, eighth-note triplets, legato, 80 bpm, three cycles | Check both directions and hand spacing. Label any single-line tile reduction | Proposed |
| E006 | P08-002, P18-037 | A minor pentatonic guitar, groups of four in fifth position, alternate picking, sixteenths, 90 bpm, four cycles over rock groove | Check fingering, stroke alternation and backing alignment | Proposed |
| E007 | P23-016 | Single paradiddle, sixteenths at 85 bpm, snare and toms, kick on quarters | RLRR LRLL with accents on strokes 1 and 5. Check independent kick | Proposed |
| E008 | P02-005 | Apply Alberti bass to D minor | D A F A, directly targets Dm. Contrast incidental Dm in E002 | [Generator tested](examples/alberti.json) |
| E009 | P06-001 | Play E002 as simultaneous block chords | Seven attacks with three pitches each. Require a chord-capable view | [Score only](examples/block.json) |
| E010 | P04-002 | G major in thirds | Seven pairs without harmony labels | [Example](examples/thirds.json) |
| E011 | P22-034 | Alternate hits and rests | Four hits and four rests | [Example](examples/rhythm.json) |
| E012 | P01-001, P22-034 | C major arpeggio with rests | Four chord tones and four rests | [Example](examples/with-rests.json) |
| E013 | P01-002 | D minor arpeggio | D4 F4 A4 D5 | [Example](examples/minor-arpeggio.json) |
| E014 | P01-010 | G dominant seventh | G4 B4 D5 F5 | [Example](examples/dominant-seventh.json) |
| E015 | P03-002 | C major groups of three | Seven groups ending B4 C5 D5 | [Example](examples/groups-three.json) |
| E016 | P03-003 | C major groups of four | Seven groups ending B4 C5 D5 E5 | [Example](examples/groups-four.json) |
| E017 | P05-003 | Five-note walk | Nine attacks, one G4, finish C4 | [Example](examples/walk.json) |
| E018 | P07-001 | C major diatonic sevenths | Seven chords ending Bm7b5 | [Example](examples/sevenths.json) |
| E019 | P22-007 | Four beats of eighth triplets | Twelve equal C4 attacks in one 4/4 bar | [Example](examples/triplets.json) |

See the [pilot review list](LEDGER.md#twelve-pattern-pilot) for the examples awaiting a teacher check.

## Wave 1 additions

E020–E099 are listed with the corresponding pattern IDs in the [generated reference table](LEDGER.md#wave-1-additions). Each [catalogue record](catalogue/wave1.json) defines its reference pulses and chord expectations. Reverse versions reuse the same exercise ID.

## Wave 2

[E100–E135](LEDGER.md#wave-2) have [independent pitch and timing references](catalogue/wave2.json). E101 uses D minor pentatonic so all four-note groups fit the native tile range. E006 remains a separate guitar exercise with picking and backing requirements. Try E125 in C to hear D♭4, B3, C4, then flip it to hear C4, B3, D♭4.

## Wave 3

[E136–E158](LEDGER.md#wave-3-additions) join E011 and E019 in the 25-pattern rhythm pack. Each new reference is one bar on C4. E153 uses 3/4 and the others use 4/4. The [catalogue](catalogue/wave3.json) records the duration of each written note or rest in ticks. For E154 listen for three attacks per two beats, including a sustained sound across the beat. For E157 and E158 check that the accents move while the eighth notes remain even.


## Wave 4

[E159–E212](LEDGER.md#wave-4) cover bass, keyboard, strumming and fingerpicking. Each [reference](catalogue/wave4.json) records exact notes, written ticks and guitar technique per part. For E164, check the short approach notes and held final root. For E176, listen for a sustained chord over the bass figure. For E195, check the X strokes on beats two and four. For E210, listen for steady thumb quarters under treble syncopation. The pack includes both directions under each exercise ID. Review the performance and fingering with a teacher before publication.

## Wave 5

[E213–E252](LEDGER.md#wave-5) cover the 40 snare rudiments. The [independent references](catalogue/wave5.json) record the onset, duration, hand, accents and grace notes of each stroke in the first figure, plus lead alternation. Each exercise fills two bars at its starting tempo. Ask teachers to check the spacing of flams and drags, evenness of doubles and placement of accents on a pad or snare. Forward and reverse use the same exercise ID.

## Wave 6

[E253–E300](LEDGER.md#wave-6) cover the remaining rhythm, sticking and kit exercises. The [references](catalogue/wave6.json) record bar-relative onsets on the 840-tick grid, hands where assigned, accents and selected held durations. Each entry belongs to one voice. Empty bars in a reference have no new attacks.

Try E254 for five even taps to a beat, E282 for five right-hand taps over four left-hand beats, and E287 for the tempo change. Try E298 with the two feet first before adding ride and snare. For E300, balance the paradiddle accents against the kick and check that the hi-hat foot and the snare can land together. Forward and reverse use the same exercise IDs. Aliases point to the existing exercise.

## Wave 7

[E301–E414](LEDGER.md#wave-7) cover 114 pitched examples in ten families. The [reference pitches, frets and durations](catalogue/wave7.json) use the written starting key. Eleven [aliases](catalogue/wave7-aliases.json) reuse existing exercises. The twelve-bar walk is a single forward and reverse exercise. Guitar boxes carry string and fret positions. Teacher review is pending.

## Wave 8

[E415–E489](LEDGER.md#wave-8) cover 24 extended harmony studies, 29 original jazz lines and 22 pedals and ostinatos. The [references](catalogue/wave8.json) record pitches, chord symbols and durations. The jazz lines use straight written eighths and name accented tensions in the instructions. The pedal studies name each hand or layer and use ties for sustained notes across measures. Teacher review is pending.


## Wave 9

[E490–E586](LEDGER.md#wave-9) cover the remaining bass, keyboard, strumming and fingerpicking rows. The [references](catalogue/wave9.json) record the written starting key and separate parts or hands where they are used. Edited fretted versions use their written key and string positions. Review the short-fifth-string reach on banjo, hand independence on guitar and keyboard, and the feel of the stylistic reductions with a teacher.


## Wave 10

[E587–E678](LEDGER.md#wave-10) cover guitar finger orders, position studies, pick paths, slurs, bends, chord grips and bass plucking, then bowed strings through double stops and arco–pizzicato changes. Compare the D-major phrase in [P21-007 through P21-012](catalogue/wave10.json) to hear the bowing change. During teacher review, check the shape and pressure of the supported bends, the full G-shape CAGED grip and the cello thumb-position octaves.

## Wave 11

[E679–E757](LEDGER.md#wave-11) cover piano finger substitutions, intervals, hand coordination and polyrhythm, then singing, tonguing, register crossings, valve combinations and slide positions. Review the mirrored D exercise, the sustained ah melisma, and the trumpet and trombone charts in the [Wave 11 catalogue](catalogue/wave11.json).

## Wave 12

E758–E811 cover P24-001 through P24-054. Each listening task has a prompt and a separate answer. The worked scores show one possible response for the open-ended prompts. Teacher review is pending for every exercise.

Use `npm run wave12` for the Wave 12 ZIP and `npm run review` for all packs and the teacher checklist. After building the Explorer, run `node scripts/explorer-wave12.js` at the running preview. `EXPLORER_RANGE` and `EXPLORER_WIDTH` split the browser walkthrough.
