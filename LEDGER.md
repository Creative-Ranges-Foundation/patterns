# Pattern build ledger

The catalogue accounts for **821 ledger IDs** with **804 examples** and **17 aliases** across 24 categories. Every example awaits teacher review. The initial 244 was a planning target across 16 categories. A dash means no initial allocation.

[Wave 12](#wave-12) closes musicianship and ear training with 54 listening and response tasks. A teacher still needs to check musical accuracy, difficulty, playability, notation and the timing of prompts and responses. Playback uses synthesized tones and percussion. Merge the implementation branches in wave order from 1 through 12.

Numbers in compact runs are single degrees, with spaces between groups. In spaced formulas, 10 is a tenth. Accidentals modify major-scale degrees. Scale sequences index the chosen scale instead. P/i/m/a indicate picking fingers, D/U strokes, X a mute and - a skipped stroke. These are teaching sketches. Use explicit typed arrays for implementation.

| Category | Ideas | Initial target |
|---|---:|---:|
| [Arpeggios](#1-arpeggios) | 42 | 25 |
| [Broken chords](#2-broken-chords) | 17 | 12 |
| [Scale sequences](#3-scale-sequences) | 24 | 20 |
| [Intervals](#4-intervals) | 28 | 10 |
| [Five-finger foundations](#5-five-finger-foundations) | 20 | 12 |
| [Triads](#6-triads) | 28 | 10 |
| [Extended harmony](#7-extended-harmony) | 25 | — |
| [Pentatonic](#8-pentatonic) | 22 | 8 |
| [Blues](#9-blues) | 25 | 8 |
| [Chromatic](#10-chromatic) | 25 | 10 |
| [Digital cells](#11-digital-cells) | 19 | 10 |
| [Jazz and bebop](#12-jazz-and-bebop) | 29 | — |
| [Pedals and ostinatos](#13-pedals-and-ostinatos) | 22 | — |
| [Bass](#14-bass) | 49 | 15 |
| [Keyboard accompaniment](#15-keyboard-accompaniment) | 40 | 15 |
| [Guitar and ukulele strumming](#16-guitar-and-ukulele-strumming) | 30 | 12 |
| [Fingerpicking](#17-fingerpicking) | 32 | 12 |
| [Fretted technique](#18-fretted-technique) | 60 | — |
| [Keyboard technique](#19-keyboard-technique) | 37 | — |
| [Voice wind and brass](#20-voice-wind-and-brass) | 42 | — |
| [Bowed strings](#21-bowed-strings) | 32 | — |
| [Rhythm and subdivision](#22-rhythm-and-subdivision) | 63 | 25 |
| [Rudiments and sticking](#23-rudiments-and-sticking) | 56 | 40 |
| [Musicianship and ear training](#24-musicianship-and-ear-training) | 54 | — |
| Total | 821 | 244 |

## Planned

**Play-along assessment** · soon, needs a spec · requested 2026-12-29

The student plays a pattern and the app listens and decides whether it counts as mastered. Until then, **I've got it** is enough (becreative spec 0173, draft). Rules to define first:

- What qualifies: notes only, notes and tempo, or notes, rhythm and tempo. This may vary by pattern or level.
- How close is close enough: wrong or missed notes, timing and tuning.
- Tempo: the pattern's own, one set by the teacher, or any steady tempo.
- Input: microphone, MIDI or both, and what happens with chords, unpitched rhythm patterns and noisy rooms.
- Whether it replaces **I've got it** or sits beside it, and whether patterns already mastered stay mastered.

## 1 Arpeggios

| ID | Idea | Sketch | State |
|---|---|---|---|
| P01-001 | Major | `1 3 5 8` | [example](examples/arpeggio.json) |
| P01-002 | Minor | `1 b3 5 8` | [example](examples/minor-arpeggio.json) |
| P01-003 | Diminished | `1 b3 b5 8` | [example](examples/wave1/p01-003.json) |
| P01-004 | Augmented | `1 3 #5 8` | [example](examples/wave1/p01-004.json) |
| P01-005 | Sus2 | `1 2 5 8` | [example](examples/wave1/p01-005.json) |
| P01-006 | Sus4 | `1 4 5 8` | [example](examples/wave1/p01-006.json) |
| P01-007 | Major flat five | `1 3 b5 8` | [example](examples/wave1/p01-007.json) |
| P01-008 | Power chord | `1 5 8` | [example](examples/wave1/p01-008.json) |
| P01-009 | Major seventh | `1 3 5 7` | [example](examples/wave1/p01-009.json) |
| P01-010 | Dominant seventh | `1 3 5 b7` | [example](examples/dominant-seventh.json) |
| P01-011 | Minor seventh | `1 b3 5 b7` | [example](examples/wave1/p01-011.json) |
| P01-012 | Minor major seventh | `1 b3 5 7` | [example](examples/wave1/p01-012.json) |
| P01-013 | Half diminished | `1 b3 b5 b7` | [example](examples/wave1/p01-013.json) |
| P01-014 | Diminished seventh | `1 b3 b5 bb7` | [example](examples/wave1/p01-014.json) |
| P01-015 | Augmented major seventh | `1 3 #5 7` | [example](examples/wave1/p01-015.json) |
| P01-016 | Augmented seventh | `1 3 #5 b7` | [example](examples/wave1/p01-016.json) |
| P01-017 | Dominant 7sus4 | `1 4 5 b7` | [example](examples/wave1/p01-017.json) |
| P01-018 | Dominant 7b5 | `1 3 b5 b7` | [example](examples/wave1/p01-018.json) |
| P01-019 | Major sixth |  | [example](examples/wave1/p01-019.json) |
| P01-020 | Minor sixth |  | [example](examples/wave1/p01-020.json) |
| P01-021 | Major 6/9 |  | [example](examples/wave1/p01-021.json) |
| P01-022 | Minor 6/9 |  | [example](examples/wave1/p01-022.json) |
| P01-023 | Add 9 |  | [example](examples/wave1/p01-023.json) |
| P01-024 | Minor add 9 |  | [example](examples/wave1/p01-024.json) |
| P01-025 | Major ninth |  | [example](examples/wave1/p01-025.json) |
| P01-026 | Dominant ninth |  | [example](examples/wave7/p01-026.json) |
| P01-027 | Minor ninth |  | [example](examples/wave7/p01-027.json) |
| P01-028 | Minor major ninth |  | [example](examples/wave7/p01-028.json) |
| P01-029 | Dominant eleventh |  | [example](examples/wave7/p01-029.json) |
| P01-030 | Minor eleventh |  | [example](examples/wave7/p01-030.json) |
| P01-031 | Major 7#11 |  | [example](examples/wave7/p01-031.json) |
| P01-032 | Major thirteenth |  | [example](examples/wave7/p01-032.json) |
| P01-033 | Dominant thirteenth |  | [example](examples/wave7/p01-033.json) |
| P01-034 | Minor thirteenth |  | [example](examples/wave7/p01-034.json) |
| P01-035 | Dominant 7b9 |  | [example](examples/wave7/p01-035.json) |
| P01-036 | Dominant 7#9 |  | [example](examples/wave7/p01-036.json) |
| P01-037 | Dominant 7b13 |  | [example](examples/wave7/p01-037.json) |
| P01-038 | Dominant 7#11 |  | [example](examples/wave7/p01-038.json) |
| P01-039 | Continuous inversions |  | [example](examples/wave7/p01-039.json) |
| P01-040 | Open position |  | [example](examples/wave7/p01-040.json) |
| P01-041 | Spread triads |  | [example](examples/wave7/p01-041.json) |
| P01-042 | Diatonic arpeggios through a key |  | [example](examples/wave7/p01-042.json) |

## 2 Broken chords

| ID | Idea | Sketch | State |
|---|---|---|---|
| P02-001 | Basic triad | `1 3 5` | [example](examples/wave1/p02-001.json) |
| P02-002 | Descending triad | `5 3 1` | [example](examples/wave1/p02-002.json) |
| P02-003 | Rolling triad | `1 3 5 3` | [example](examples/wave1/p02-003.json) |
| P02-004 | Reverse roll | `5 3 1 3` | [example](examples/wave1/p02-004.json) |
| P02-005 | Alberti bass | `1 5 3 5` | [example](examples/alberti.json) |
| P02-006 | Reverse Alberti | `5 1 3 1` | [example](examples/wave1/p02-006.json) |
| P02-007 | Root fifth third | `1 5 3` | [example](examples/wave1/p02-007.json) |
| P02-008 | Third root fifth | `3 1 5` | [example](examples/wave1/p02-008.json) |
| P02-009 | Broken octave triad | `1 3 5 8` | alias of P01-001 |
| P02-010 | Pendulum (six-note broken chord) | `1 3 5 8 5 3` | [example](examples/wave1/p02-010.json) |
| P02-011 | Open fifth | `1 5 8 5` | [example](examples/wave1/p02-011.json) |
| P02-012 | Extended roll | `1 5 8 10 8 5` | [example](examples/wave1/p02-012.json) |
| P02-013 | Broken tenth | `1 5 10 5` | [example](examples/wave1/p02-013.json) |
| P02-014 | Alternating root | `1 3 1 5` | [example](examples/wave7/p02-014.json) |
| P02-015 | Alternating octave | `8 3 8 5` | [example](examples/wave7/p02-015.json) |
| P02-016 | Broken seventh | `1 3 5 7` | alias of P01-009 |
| P02-017 | Alternating seventh | `1 5 3 7` | [example](examples/wave7/p02-017.json) |

## 3 Scale sequences

| ID | Idea | Sketch | State |
|---|---|---|---|
| P03-001 | Groups of two | `12 23 34` | [example](examples/wave1/p03-001.json) |
| P03-002 | Groups of three | `123 234 345` | [example](examples/groups-three.json) |
| P03-003 | Groups of four | `1234 2345` | [example](examples/groups-four.json) |
| P03-004 | Groups of five | `12345 23456` | [example](examples/wave1/p03-004.json) |
| P03-005 | Groups of six | `123456 234567` | [example](examples/wave1/p03-005.json) |
| P03-006 | Groups of seven | `1234567 2345678` | [example](examples/wave1/p03-006.json) |
| P03-007 | Descending triples moving up | `321 432 543` | [example](examples/wave1/p03-007.json) |
| P03-008 | Descending fours moving up | `4321 5432` | [example](examples/wave1/p03-008.json) |
| P03-009 | Alternating triples | `123 432 345 654` | [example](examples/wave1/p03-009.json) |
| P03-010 | Alternating fours | `1234 5432 3456` | [example](examples/wave1/p03-010.json) |
| P03-011 | Three up one back | `1232 2343` | [example](examples/wave1/p03-011.json) |
| P03-012 | Four up two back | `123432 234543` | [example](examples/wave1/p03-012.json) |
| P03-013 | Five-note arch | `12321 23432` | [example](examples/wave1/p03-013.json) |
| P03-014 | Seven-note arch | `1234321 2345432` | [example](examples/wave1/p03-014.json) |
| P03-015 | Repeated start | `1123 2234` | [example](examples/wave1/p03-015.json) |
| P03-016 | Repeated end | `1233 2344` | [example](examples/wave1/p03-016.json) |
| P03-017 | Repeated middle | `1223 2334` | [example](examples/wave1/p03-017.json) |
| P03-018 | Skip and fill | `132 243` | [example](examples/wave1/p03-018.json) |
| P03-019 | Skip and extend | `1324 2435` | [example](examples/wave1/p03-019.json) |
| P03-020 | Alternating direction | `132 423 354 645` | [example](examples/wave1/p03-020.json) |
| P03-021 | Expanding | `12 123 1234` | [example](examples/wave7/p03-021.json) |
| P03-022 | Contracting | `12345 1234 123` | [example](examples/wave7/p03-022.json) |
| P03-023 | Displaced triples | `123 345 567` | [example](examples/wave7/p03-023.json) |
| P03-024 | Displaced fours | `1234 3456` | [example](examples/wave7/p03-024.json) |

## 4 Intervals

| ID | Idea | Sketch | State |
|---|---|---|---|
| P04-001 | Seconds |  | [example](examples/wave1/p04-001.json) |
| P04-002 | Thirds | `13 24 35 46` | [example](examples/thirds.json) |
| P04-003 | Fourths |  | [example](examples/wave1/p04-003.json) |
| P04-004 | Fifths |  | [example](examples/wave1/p04-004.json) |
| P04-005 | Sixths |  | [example](examples/wave1/p04-005.json) |
| P04-006 | Sevenths |  | [example](examples/wave1/p04-006.json) |
| P04-007 | Octaves |  | [example](examples/wave1/p04-007.json) |
| P04-008 | Ninths |  | [example](examples/wave1/p04-008.json) |
| P04-009 | Tenths |  | [example](examples/wave1/p04-009.json) |
| P04-010 | Alternating direction |  | [example](examples/wave1/p04-010.json) |
| P04-011 | Harmonic intervals |  | [example](examples/wave7/p04-011.json) |
| P04-012 | Compound intervals |  | [example](examples/wave7/p04-012.json) |
| P04-013 | Parallel motion |  | [example](examples/wave7/p04-013.json) |
| P04-014 | Contrary motion |  | [example](examples/wave7/p04-014.json) |
| P04-015 | Expanding |  | [example](examples/wave7/p04-015.json) |
| P04-016 | Contracting |  | [example](examples/wave7/p04-016.json) |
| P04-017 | Thirds and fourths |  | [example](examples/wave7/p04-017.json) |
| P04-018 | Thirds and fifths |  | [example](examples/wave7/p04-018.json) |
| P04-019 | Fourths and fifths |  | [example](examples/wave7/p04-019.json) |
| P04-020 | Seconds and thirds |  | [example](examples/wave7/p04-020.json) |
| P04-021 | Interval chains |  | [example](examples/wave7/p04-021.json) |
| P04-022 | Inversion pairs |  | [example](examples/wave7/p04-022.json) |
| P04-023 | Fixed chromatic intervals |  | [example](examples/wave7/p04-023.json) |
| P04-024 | Major third cycle |  | [example](examples/wave7/p04-024.json) |
| P04-025 | Minor third cycle |  | [example](examples/wave7/p04-025.json) |
| P04-026 | Fourth cycle |  | [example](examples/wave7/p04-026.json) |
| P04-027 | Fifth cycle |  | [example](examples/wave7/p04-027.json) |
| P04-028 | Tritone cycle |  | [example](examples/wave7/p04-028.json) |

## 5 Five-finger foundations

| ID | Idea | Sketch | State |
|---|---|---|---|
| P05-001 | Three-note walk | `12321` | [example](examples/wave1/p05-001.json) |
| P05-002 | Four-note walk | `1234321` | [example](examples/wave1/p05-002.json) |
| P05-003 | Five-note walk | `123454321` | [example](examples/walk.json) |
| P05-004 | Five-note ascent | `12345` | [example](examples/wave1/p05-004.json) |
| P05-005 | Five-note descent | `54321` | [example](examples/wave1/p05-005.json) |
| P05-006 | Neighbours | `12121` | [example](examples/wave1/p05-006.json) |
| P05-007 | Rocking | `1232` | [example](examples/wave1/p05-007.json) |
| P05-008 | Skips | `13531` | [example](examples/wave1/p05-008.json) |
| P05-009 | Step and skip | `12435` | [example](examples/wave1/p05-009.json) |
| P05-010 | Independence | `132435` | [example](examples/wave1/p05-010.json) |
| P05-011 | Lower anchor | `12131415` | [example](examples/wave1/p05-011.json) |
| P05-012 | Upper anchor | `54535251` | [example](examples/wave1/p05-012.json) |
| P05-013 | Middle anchor | `31323435` | [example](examples/wave7/p05-013.json) |
| P05-014 | Repeated pairs | `11 22 33 44 55` | [example](examples/wave7/p05-014.json) |
| P05-015 | Repeated triples | `111 222 333` | [example](examples/wave7/p05-015.json) |
| P05-016 | Outside in | `15243` | [example](examples/wave7/p05-016.json) |
| P05-017 | Inside out | `32415` | [example](examples/wave7/p05-017.json) |
| P05-018 | Pyramid | `1 12 123 1234 12345` | [example](examples/wave7/p05-018.json) |
| P05-019 | Major five-note |  | alias of P05-003 |
| P05-020 | Minor five-note |  | [example](examples/wave7/p05-020.json) |

## 6 Triads

| ID | Idea | Sketch | State |
|---|---|---|---|
| P06-001 | Diatonic ascent |  | [example](examples/triads.json) |
| P06-002 | Diatonic descent |  | [example](examples/wave1/p06-002.json) |
| P06-003 | Alternating directions |  | [example](examples/wave1/p06-003.json) |
| P06-004 | Diatonic first inversions |  | [example](examples/wave1/p06-004.json) |
| P06-005 | Diatonic second inversions |  | [example](examples/wave1/p06-005.json) |
| P06-006 | Inversion cycle |  | [example](examples/wave7/p06-006.json) |
| P06-007 | Closest inversion |  | [example](examples/wave7/p06-007.json) |
| P06-008 | Parallel major |  | [example](examples/wave7/p06-008.json) |
| P06-009 | Parallel minor |  | [example](examples/wave7/p06-009.json) |
| P06-010 | Chromatic ascent |  | [example](examples/wave7/p06-010.json) |
| P06-011 | Chromatic descent |  | [example](examples/wave7/p06-011.json) |
| P06-012 | Circle of fourths |  | [example](examples/wave7/p06-012.json) |
| P06-013 | Circle of fifths |  | [example](examples/wave7/p06-013.json) |
| P06-014 | Relative pairs |  | [example](examples/wave7/p06-014.json) |
| P06-015 | Parallel pairs |  | [example](examples/wave7/p06-015.json) |
| P06-016 | Alternating qualities |  | [example](examples/wave7/p06-016.json) |
| P06-017 | Open |  | [example](examples/wave1/p06-017.json) |
| P06-018 | Closed |  | [example](examples/wave7/p06-018.json) |
| P06-019 | Spread |  | [example](examples/wave7/p06-019.json) |
| P06-020 | Triad pairs |  | [example](examples/wave7/p06-020.json) |
| P06-021 | Upper structures |  | [example](examples/wave7/p06-021.json) |
| P06-022 | Pedal note |  | [example](examples/wave7/p06-022.json) |
| P06-023 | Permutation A | `135` | alias of P06-001 |
| P06-024 | Permutation B | `153` | [example](examples/wave1/p06-024.json) |
| P06-025 | Permutation C | `315` | [example](examples/wave1/p06-025.json) |
| P06-026 | Permutation D | `351` | [example](examples/wave1/p06-026.json) |
| P06-027 | Permutation E | `513` | [example](examples/wave1/p06-027.json) |
| P06-028 | Permutation F | `531` | alias of P06-002 |

## 7 Extended harmony

| ID | Idea | Sketch | State |
|---|---|---|---|
| P07-001 | Diatonic sevenths |  | [example](examples/sevenths.json) |
| P07-002 | Diatonic ninths |  | [example](examples/wave8/p07-002.json) |
| P07-003 | Seventh inversion cycles |  | [example](examples/wave8/p07-003.json) |
| P07-004 | Seventh permutations |  | [example](examples/wave8/p07-004.json) |
| P07-005 | Rootless arpeggios |  | [example](examples/wave8/p07-005.json) |
| P07-006 | Guide tones |  | [example](examples/wave8/p07-006.json) |
| P07-007 | Thirds and sevenths |  | [example](examples/wave8/p07-007.json) |
| P07-008 | Third seventh ninth |  | [example](examples/wave8/p07-008.json) |
| P07-009 | Seventh third thirteenth |  | [example](examples/wave8/p07-009.json) |
| P07-010 | Shell voicings |  | [example](examples/wave8/p07-010.json) |
| P07-011 | Root third seventh |  | [example](examples/wave8/p07-011.json) |
| P07-012 | Root seventh third |  | [example](examples/wave8/p07-012.json) |
| P07-013 | Drop 2 |  | [example](examples/wave8/p07-013.json) |
| P07-014 | Drop 3 |  | [example](examples/wave8/p07-014.json) |
| P07-015 | Drop 2 and 4 |  | [example](examples/wave8/p07-015.json) |
| P07-016 | Quartal |  | [example](examples/wave8/p07-016.json) |
| P07-017 | Quintal |  | [example](examples/wave8/p07-017.json) |
| P07-018 | Upper structures |  | [example](examples/wave8/p07-018.json) |
| P07-019 | Common-tone voice leading |  | [example](examples/wave8/p07-019.json) |
| P07-020 | Contrary voice leading |  | [example](examples/wave8/p07-020.json) |
| P07-021 | Chromatic inner voice |  | [example](examples/wave8/p07-021.json) |
| P07-022 | Diatonic inner voice |  | [example](examples/wave8/p07-022.json) |
| P07-023 | Dominant resolutions |  | [example](examples/wave8/p07-023.json) |
| P07-024 | Diminished passing chords |  | [example](examples/wave8/p07-024.json) |
| P07-025 | Chromatic approach chords |  | [example](examples/wave8/p07-025.json) |

## 8 Pentatonic

| ID | Idea | Sketch | State |
|---|---|---|---|
| P08-001 | Groups of three |  | [example](examples/wave2/p08-001.json) |
| P08-002 | Groups of four |  | [example](examples/wave2/p08-002.json) |
| P08-003 | Groups of five |  | [example](examples/wave2/p08-003.json) |
| P08-004 | Groups of six |  | [example](examples/wave2/p08-004.json) |
| P08-005 | Skips |  | [example](examples/wave2/p08-005.json) |
| P08-006 | Alternating skips |  | [example](examples/wave2/p08-006.json) |
| P08-007 | Double skips |  | [example](examples/wave2/p08-007.json) |
| P08-008 | Ascending pairs |  | [example](examples/wave2/p08-008.json) |
| P08-009 | Descending pairs |  | [example](examples/wave7/p08-009.json) |
| P08-010 | Triplet sequences |  | [example](examples/wave7/p08-010.json) |
| P08-011 | Four-note cells |  | [example](examples/wave7/p08-011.json) |
| P08-012 | String pairs |  | [example](examples/wave7/p08-012.json) |
| P08-013 | Box sequences |  | [example](examples/wave7/p08-013.json) |
| P08-014 | Position shifts |  | [example](examples/wave7/p08-014.json) |
| P08-015 | Position connections |  | [example](examples/wave7/p08-015.json) |
| P08-016 | Octave displacement |  | [example](examples/wave7/p08-016.json) |
| P08-017 | Major minor interchange |  | [example](examples/wave7/p08-017.json) |
| P08-018 | Double stops |  | [example](examples/wave7/p08-018.json) |
| P08-019 | Fourths |  | [example](examples/wave7/p08-019.json) |
| P08-020 | Pedal |  | [example](examples/wave7/p08-020.json) |
| P08-021 | Call and response |  | [example](examples/wave7/p08-021.json) |
| P08-022 | Target notes |  | [example](examples/wave7/p08-022.json) |

## 9 Blues

| ID | Idea | Sketch | State |
|---|---|---|---|
| P09-001 | Minor blues sequences |  | [example](examples/wave2/p09-001.json) |
| P09-002 | Major blues sequences |  | [example](examples/wave2/p09-002.json) |
| P09-003 | Major minor interchange |  | [example](examples/wave2/p09-003.json) |
| P09-004 | Flat fifth passing |  | [example](examples/wave2/p09-004.json) |
| P09-005 | Minor third to major third |  | [example](examples/wave2/p09-005.json) |
| P09-006 | Major third to minor third |  | [example](examples/wave2/p09-006.json) |
| P09-007 | Blues curl |  | [example](examples/wave7/p09-007.json) |
| P09-008 | Turnaround |  | [example](examples/wave7/p09-008.json) |
| P09-009 | Descending chromatic turnaround |  | [example](examples/wave7/p09-009.json) |
| P09-010 | Ascending chromatic turnaround |  | [example](examples/wave7/p09-010.json) |
| P09-011 | Contrary turnaround |  | [example](examples/wave7/p09-011.json) |
| P09-012 | Boogie bass |  | alias of P14-029 |
| P09-013 | Shuffle bass |  | alias of P14-030 |
| P09-014 | Walking blues |  | [example](examples/wave7/p09-014.json) |
| P09-015 | Root fifth sixth flat seventh |  | [example](examples/wave2/p09-015.json) |
| P09-016 | Dominant seventh fills |  | [example](examples/wave7/p09-016.json) |
| P09-017 | Double stops |  | [example](examples/wave7/p09-017.json) |
| P09-018 | Sixths |  | [example](examples/wave7/p09-018.json) |
| P09-019 | Thirds |  | [example](examples/wave7/p09-019.json) |
| P09-020 | Repeated triplets |  | [example](examples/wave2/p09-020.json) |
| P09-021 | Question and answer |  | [example](examples/wave7/p09-021.json) |
| P09-022 | Chord-tone targeting |  | [example](examples/wave7/p09-022.json) |
| P09-023 | Sequences over changes |  | [example](examples/wave7/p09-023.json) |
| P09-024 | Minor resolutions |  | [example](examples/wave7/p09-024.json) |
| P09-025 | Gospel movement |  | [example](examples/wave7/p09-025.json) |

## 10 Chromatic

| ID | Idea | Sketch | State |
|---|---|---|---|
| P10-001 | Ascent | `C C# D D# E` | [example](examples/wave2/p10-001.json) |
| P10-002 | Descent | `E Eb D Db C` | [example](examples/wave2/p10-002.json) |
| P10-003 | Lower neighbour | `C B C` | [example](examples/wave2/p10-003.json) |
| P10-004 | Upper neighbour | `C Db C` | [example](examples/wave2/p10-004.json) |
| P10-005 | Double neighbour | `C B Db C` | [example](examples/wave2/p10-005.json) |
| P10-006 | Approach below | `B C` | [example](examples/wave2/p10-006.json) |
| P10-007 | Approach above | `Db C` | [example](examples/wave2/p10-007.json) |
| P10-008 | Double below | `Bb B C` | [example](examples/wave2/p10-008.json) |
| P10-009 | Double above | `D Db C` | [example](examples/wave2/p10-009.json) |
| P10-010 | Enclosure | `Db B C` | [example](examples/wave2/p10-010.json) |
| P10-011 | Reverse enclosure | `B Db C` | [example](examples/wave7/p10-011.json) |
| P10-012 | Passing | `C C# D` | [example](examples/wave7/p10-012.json) |
| P10-013 | Side-slip | `C E G / Db F Ab / C E G` | [example](examples/wave7/p10-013.json) |
| P10-014 | Thirds |  | [example](examples/wave7/p10-014.json) |
| P10-015 | Fourths |  | [example](examples/wave7/p10-015.json) |
| P10-016 | Sixths |  | [example](examples/wave7/p10-016.json) |
| P10-017 | Octaves |  | [example](examples/wave7/p10-017.json) |
| P10-018 | Triads up |  | [example](examples/wave7/p10-018.json) |
| P10-019 | Triads down |  | [example](examples/wave7/p10-019.json) |
| P10-020 | Four-note groups |  | [example](examples/wave7/p10-020.json) |
| P10-021 | Wedge |  | [example](examples/wave7/p10-021.json) |
| P10-022 | Expansion and contraction |  | [example](examples/wave7/p10-022.json) |
| P10-023 | Approach chord tones |  | [example](examples/wave7/p10-023.json) |
| P10-024 | Approach scale degrees |  | [example](examples/wave7/p10-024.json) |
| P10-025 | Alternating approaches |  | [example](examples/wave7/p10-025.json) |

## 11 Digital cells

| ID | Idea | Sketch | State |
|---|---|---|---|
| P11-001 | Major | `1235` | [example](examples/wave2/p11-001.json) |
| P11-002 | Minor | `1 2 b3 5` | [example](examples/wave2/p11-002.json) |
| P11-003 | Permutation A | `1325` | [example](examples/wave2/p11-003.json) |
| P11-004 | Permutation B | `1532` | [example](examples/wave2/p11-004.json) |
| P11-005 | Permutation C | `3215` | [example](examples/wave2/p11-005.json) |
| P11-006 | Permutation D | `5321` | [example](examples/wave2/p11-006.json) |
| P11-007 | Triad with ninth | `1359` | alias of P01-023 |
| P11-008 | Seventh | `1357` | alias of P01-009 |
| P11-009 | Dominant | `1 3 5 b7` | alias of P01-010 |
| P11-010 | Minor seventh | `1 b3 5 b7` | alias of P01-011 |
| P11-011 | Major pentatonic | `1236` | [example](examples/wave2/p11-011.json) |
| P11-012 | Minor pentatonic | `1 b3 4 5` | [example](examples/wave2/p11-012.json) |
| P11-013 | Quartal | `1 4 b7 b10` | [example](examples/wave2/p11-013.json) |
| P11-014 | Suspended | `1245` | [example](examples/wave2/p11-014.json) |
| P11-015 | Ascending neighbour | `1213` | [example](examples/wave7/p11-015.json) |
| P11-016 | Descending neighbour | `3231` | [example](examples/wave7/p11-016.json) |
| P11-017 | Leap and resolve | `1543` | [example](examples/wave7/p11-017.json) |
| P11-018 | Enclosure | `2 7 1 3` | [example](examples/wave7/p11-018.json) |
| P11-019 | Tonic resolution | `3 2 7 1` | [example](examples/wave7/p11-019.json) |

## 12 Jazz and bebop

| ID | Idea | Sketch | State |
|---|---|---|---|
| P12-001 | Major bebop |  | [example](examples/wave8/p12-001.json) |
| P12-002 | Dominant bebop |  | [example](examples/wave8/p12-002.json) |
| P12-003 | Minor bebop |  | [example](examples/wave8/p12-003.json) |
| P12-004 | Passing tones between chord tones |  | [example](examples/wave8/p12-004.json) |
| P12-005 | Strong-beat chord tones |  | [example](examples/wave8/p12-005.json) |
| P12-006 | Bebop enclosures |  | [example](examples/wave8/p12-006.json) |
| P12-007 | Delayed resolution |  | [example](examples/wave8/p12-007.json) |
| P12-008 | Double chromatic approaches |  | [example](examples/wave8/p12-008.json) |
| P12-009 | Diatonic enclosures |  | [example](examples/wave8/p12-009.json) |
| P12-010 | Mixed enclosures |  | [example](examples/wave8/p12-010.json) |
| P12-011 | Arpeggio up scale down |  | [example](examples/wave8/p12-011.json) |
| P12-012 | Scale up arpeggio down |  | [example](examples/wave8/p12-012.json) |
| P12-013 | Descending sevenths |  | [example](examples/wave8/p12-013.json) |
| P12-014 | Ninth to root |  | [example](examples/wave8/p12-014.json) |
| P12-015 | Flat ninth to fifth |  | [example](examples/wave8/p12-015.json) |
| P12-016 | Guide-tone connections |  | [example](examples/wave8/p12-016.json) |
| P12-017 | Major ii V I |  | [example](examples/wave8/p12-017.json) |
| P12-018 | Minor ii V i |  | [example](examples/wave8/p12-018.json) |
| P12-019 | ii V sequences |  | [example](examples/wave8/p12-019.json) |
| P12-020 | Turnaround lines |  | [example](examples/wave8/p12-020.json) |
| P12-021 | Tritone substitution |  | [example](examples/wave8/p12-021.json) |
| P12-022 | Altered dominant |  | [example](examples/wave8/p12-022.json) |
| P12-023 | Diminished dominant |  | [example](examples/wave8/p12-023.json) |
| P12-024 | Whole-tone dominant |  | [example](examples/wave8/p12-024.json) |
| P12-025 | Triad pairs |  | [example](examples/wave8/p12-025.json) |
| P12-026 | Upper structure triads |  | [example](examples/wave8/p12-026.json) |
| P12-027 | Major third cycles |  | [example](examples/wave8/p12-027.json) |
| P12-028 | Approach permutations |  | [example](examples/wave8/p12-028.json) |
| P12-029 | Rhythmic displacement |  | [example](examples/wave8/p12-029.json) |

## 13 Pedals and ostinatos

| ID | Idea | Sketch | State |
|---|---|---|---|
| P13-001 | Tonic | `12131415` | [example](examples/wave8/p13-001.json) |
| P13-002 | Dominant | `51525354` | [example](examples/wave8/p13-002.json) |
| P13-003 | Upper tonic | `81828384` | [example](examples/wave8/p13-003.json) |
| P13-004 | Tonic dominant | `1515` | [example](examples/wave8/p13-004.json) |
| P13-005 | Moving upper | `13141516` | [example](examples/wave8/p13-005.json) |
| P13-006 | Moving lower | `18283848` | [example](examples/wave8/p13-006.json) |
| P13-007 | Broken fifth | `1585` | [example](examples/wave8/p13-007.json) |
| P13-008 | Three-note | `125` | [example](examples/wave8/p13-008.json) |
| P13-009 | Four-note | `1565` | [example](examples/wave8/p13-009.json) |
| P13-010 | Sustained bass |  | [example](examples/wave8/p13-010.json) |
| P13-011 | Sustained upper |  | [example](examples/wave8/p13-011.json) |
| P13-012 | Double pedal |  | [example](examples/wave8/p13-012.json) |
| P13-013 | Rhythmic pedal |  | [example](examples/wave8/p13-013.json) |
| P13-014 | Drone and melody |  | [example](examples/wave8/p13-014.json) |
| P13-015 | Chords over drone |  | [example](examples/wave8/p13-015.json) |
| P13-016 | Arpeggios over drone |  | [example](examples/wave8/p13-016.json) |
| P13-017 | Modal |  | [example](examples/wave8/p13-017.json) |
| P13-018 | Repeating bass |  | [example](examples/wave8/p13-018.json) |
| P13-019 | Repeating inner voice |  | [example](examples/wave8/p13-019.json) |
| P13-020 | Syncopated |  | [example](examples/wave8/p13-020.json) |
| P13-021 | Additive |  | [example](examples/wave8/p13-021.json) |
| P13-022 | Evolving |  | [example](examples/wave8/p13-022.json) |

## 14 Bass

| ID | Idea | Sketch | State |
|---|---|---|---|
| P14-001 | Roots |  | [example](examples/wave4/p14-001.json) |
| P14-002 | Repeated roots |  | [example](examples/wave9/p14-002.json) |
| P14-003 | Root fifth |  | [example](examples/wave4/p14-003.json) |
| P14-004 | Root octave |  | [example](examples/wave4/p14-004.json) |
| P14-005 | Root fifth octave |  | [example](examples/wave4/p14-005.json) |
| P14-006 | Root octave fifth |  | [example](examples/wave9/p14-006.json) |
| P14-007 | Root third fifth |  | [example](examples/wave4/p14-007.json) |
| P14-008 | Root fifth third fifth |  | [example](examples/wave9/p14-008.json) |
| P14-009 | Alternating root fifth |  | [example](examples/wave9/p14-009.json) |
| P14-010 | Alternating bass |  | [example](examples/wave9/p14-010.json) |
| P14-011 | Octave jumps |  | [example](examples/wave9/p14-011.json) |
| P14-012 | Octave displacement |  | [example](examples/wave9/p14-012.json) |
| P14-013 | Walking quarters |  | [example](examples/wave9/p14-013.json) |
| P14-014 | Two feel |  | [example](examples/wave4/p14-014.json) |
| P14-015 | Diatonic walking |  | [example](examples/wave4/p14-015.json) |
| P14-016 | Chromatic walking |  | [example](examples/wave4/p14-016.json) |
| P14-017 | Arpeggiated walking |  | [example](examples/wave9/p14-017.json) |
| P14-018 | Scalar walking |  | [example](examples/wave9/p14-018.json) |
| P14-019 | Root third fifth approach |  | [example](examples/wave4/p14-019.json) |
| P14-020 | Root second third approach |  | [example](examples/wave9/p14-020.json) |
| P14-021 | Chord-tone walking |  | [example](examples/wave9/p14-021.json) |
| P14-022 | Approach below |  | [example](examples/wave9/p14-022.json) |
| P14-023 | Approach above |  | [example](examples/wave9/p14-023.json) |
| P14-024 | Double chromatic approach |  | [example](examples/wave9/p14-024.json) |
| P14-025 | Diatonic approach |  | [example](examples/wave9/p14-025.json) |
| P14-026 | Passing bass |  | [example](examples/wave9/p14-026.json) |
| P14-027 | Leading-tone connections |  | [example](examples/wave9/p14-027.json) |
| P14-028 | Common tones |  | [example](examples/wave9/p14-028.json) |
| P14-029 | Boogie |  | [example](examples/wave4/p14-029.json) |
| P14-030 | Blues shuffle |  | [example](examples/wave4/p14-030.json) |
| P14-031 | Rock eighths |  | [example](examples/wave4/p14-031.json) |
| P14-032 | Pop syncopation |  | [example](examples/wave9/p14-032.json) |
| P14-033 | Disco octaves |  | [example](examples/wave4/p14-033.json) |
| P14-034 | Funk sixteenths |  | [example](examples/wave9/p14-034.json) |
| P14-035 | Reggae |  | [example](examples/wave9/p14-035.json) |
| P14-036 | Ska |  | [example](examples/wave9/p14-036.json) |
| P14-037 | Country |  | [example](examples/wave9/p14-037.json) |
| P14-038 | Rockabilly |  | [example](examples/wave9/p14-038.json) |
| P14-039 | Bossa nova |  | [example](examples/wave4/p14-039.json) |
| P14-040 | Samba |  | [example](examples/wave9/p14-040.json) |
| P14-041 | Tumbao |  | [example](examples/wave9/p14-041.json) |
| P14-042 | Tresillo |  | [example](examples/wave4/p14-042.json) |
| P14-043 | Gospel walk-up |  | [example](examples/wave9/p14-043.json) |
| P14-044 | Gospel walk-down |  | [example](examples/wave9/p14-044.json) |
| P14-045 | Lament |  | [example](examples/wave9/p14-045.json) |
| P14-046 | Pedal |  | [example](examples/wave9/p14-046.json) |
| P14-047 | Ostinato |  | [example](examples/wave9/p14-047.json) |
| P14-048 | Slap and pop |  | [example](examples/wave9/p14-048.json) |
| P14-049 | Muted notes |  | [example](examples/wave9/p14-049.json) |

## 15 Keyboard accompaniment

| ID | Idea | Sketch | State |
|---|---|---|---|
| P15-001 | Block chords |  | [example](examples/wave4/p15-001.json) |
| P15-002 | Single bass |  | [example](examples/wave9/p15-002.json) |
| P15-003 | Bass octaves |  | [example](examples/wave4/p15-003.json) |
| P15-004 | Alternating bass |  | [example](examples/wave9/p15-004.json) |
| P15-005 | Root fifth |  | [example](examples/wave9/p15-005.json) |
| P15-006 | Root fifth octave |  | [example](examples/wave4/p15-006.json) |
| P15-007 | Root fifth tenth |  | [example](examples/wave4/p15-007.json) |
| P15-008 | Alberti |  | [example](examples/wave9/p15-008.json) |
| P15-009 | Broken tenths |  | [example](examples/wave9/p15-009.json) |
| P15-010 | Walking |  | [example](examples/wave9/p15-010.json) |
| P15-011 | Boogie |  | [example](examples/wave4/p15-011.json) |
| P15-012 | Stride |  | [example](examples/wave4/p15-012.json) |
| P15-013 | Waltz |  | [example](examples/wave4/p15-013.json) |
| P15-014 | March |  | [example](examples/wave4/p15-014.json) |
| P15-015 | Rolling arpeggios |  | [example](examples/wave4/p15-015.json) |
| P15-016 | Open arpeggios |  | [example](examples/wave9/p15-016.json) |
| P15-017 | Repeated pulses |  | [example](examples/wave4/p15-017.json) |
| P15-018 | Syncopated bass |  | [example](examples/wave9/p15-018.json) |
| P15-019 | Pedal bass |  | [example](examples/wave9/p15-019.json) |
| P15-020 | Bass and blocks |  | [example](examples/wave4/p15-020.json) |
| P15-021 | Bass and broken chords |  | [example](examples/wave4/p15-021.json) |
| P15-022 | Alternating hands |  | [example](examples/wave9/p15-022.json) |
| P15-023 | Split arpeggios |  | [example](examples/wave9/p15-023.json) |
| P15-024 | Hand over hand |  | [example](examples/wave9/p15-024.json) |
| P15-025 | Melody and chord |  | [example](examples/wave9/p15-025.json) |
| P15-026 | Melody and broken chord |  | [example](examples/wave9/p15-026.json) |
| P15-027 | Melody and independent bass |  | [example](examples/wave9/p15-027.json) |
| P15-028 | Chordal melody |  | [example](examples/wave9/p15-028.json) |
| P15-029 | Four-way close |  | [example](examples/wave9/p15-029.json) |
| P15-030 | Gospel |  | [example](examples/wave9/p15-030.json) |
| P15-031 | Pop ballad |  | [example](examples/wave4/p15-031.json) |
| P15-032 | Pop eighths |  | [example](examples/wave9/p15-032.json) |
| P15-033 | Rock |  | [example](examples/wave9/p15-033.json) |
| P15-034 | Jazz shells |  | [example](examples/wave4/p15-034.json) |
| P15-035 | Rootless jazz |  | [example](examples/wave9/p15-035.json) |
| P15-036 | Bossa nova |  | [example](examples/wave9/p15-036.json) |
| P15-037 | Montuno |  | [example](examples/wave9/p15-037.json) |
| P15-038 | Reggae offbeats |  | [example](examples/wave4/p15-038.json) |
| P15-039 | Syncopated stabs |  | [example](examples/wave9/p15-039.json) |
| P15-040 | Pad and melody |  | [example](examples/wave9/p15-040.json) |

## 16 Guitar and ukulele strumming

| ID | Idea | Sketch | State |
|---|---|---|---|
| P16-001 | Quarter downs | `D D D D` | [example](examples/wave4/p16-001.json) |
| P16-002 | Eighth downs | `DDDDDDDD` | [example](examples/wave4/p16-002.json) |
| P16-003 | Alternating eighths | `DUDUDUDU` | [example](examples/wave4/p16-003.json) |
| P16-004 | Pop (down down up up down up) | `D-DU-UDU` | [example](examples/wave4/p16-004.json) |
| P16-005 | Upbeats | `-U-U-U-U` | [example](examples/wave4/p16-005.json) |
| P16-006 | Alternating accents | `>DU DU >DU DU` | [example](examples/wave4/p16-006.json) |
| P16-007 | Muted backbeat | `DUXUDUXU` | [example](examples/wave4/p16-007.json) |
| P16-008 | Waltz | `D-DUDU` | [example](examples/wave4/p16-008.json) |
| P16-009 | Sixteenths | `DUDU DUDU DUDU DUDU` | [example](examples/wave4/p16-009.json) |
| P16-010 | Straight eighths |  | [example](examples/wave9/p16-010.json) |
| P16-011 | Swung eighths |  | [example](examples/wave4/p16-011.json) |
| P16-012 | Shuffle |  | [example](examples/wave9/p16-012.json) |
| P16-013 | Funk sixteenths |  | [example](examples/wave9/p16-013.json) |
| P16-014 | Muted sixteenths |  | [example](examples/wave9/p16-014.json) |
| P16-015 | Chuck |  | [example](examples/wave9/p16-015.json) |
| P16-016 | Palm-muted eighths |  | [example](examples/wave9/p16-016.json) |
| P16-017 | Alternating bass |  | [example](examples/wave9/p16-017.json) |
| P16-018 | Boom chick |  | [example](examples/wave4/p16-018.json) |
| P16-019 | Bass strum up |  | [example](examples/wave9/p16-019.json) |
| P16-020 | Folk |  | [example](examples/wave9/p16-020.json) |
| P16-021 | Island |  | [example](examples/wave9/p16-021.json) |
| P16-022 | Reggae skank |  | [example](examples/wave9/p16-022.json) |
| P16-023 | Ska |  | [example](examples/wave9/p16-023.json) |
| P16-024 | Bossa nova |  | [example](examples/wave9/p16-024.json) |
| P16-025 | Rumba |  | [example](examples/wave9/p16-025.json) |
| P16-026 | 6/8 ballad |  | [example](examples/wave4/p16-026.json) |
| P16-027 | 12/8 ballad |  | [example](examples/wave9/p16-027.json) |
| P16-028 | Gallop |  | [example](examples/wave9/p16-028.json) |
| P16-029 | Reverse gallop |  | [example](examples/wave9/p16-029.json) |
| P16-030 | Anticipations |  | [example](examples/wave9/p16-030.json) |

## 17 Fingerpicking

| ID | Idea | Sketch | State |
|---|---|---|---|
| P17-001 | Thumb index | `P i` | [example](examples/wave4/p17-001.json) |
| P17-002 | Thumb index middle | `P i m` | [example](examples/wave4/p17-002.json) |
| P17-003 | Ascending | `P i m a` | [example](examples/wave4/p17-003.json) |
| P17-004 | Descending | `P a m i` | [example](examples/wave4/p17-004.json) |
| P17-005 | Forward reverse | `P i m a m i` | [example](examples/wave4/p17-005.json) |
| P17-006 | Alternating | `P m i a` | [example](examples/wave9/p17-006.json) |
| P17-007 | Inside out | `P m i a i m` | [example](examples/wave4/p17-007.json) |
| P17-008 | Six-note | `P i m P i m` | [example](examples/wave9/p17-008.json) |
| P17-009 | Alternating thumb | `P i P m` | [example](examples/wave4/p17-009.json) |
| P17-010 | Alternating thumb treble | `P i P m P a` | [example](examples/wave9/p17-010.json) |
| P17-011 | Pinch | `P+i m i m` | [example](examples/wave4/p17-011.json) |
| P17-012 | Repeated treble | `P i m i` | [example](examples/wave4/p17-012.json) |
| P17-013 | Eight-note | `P i m a P i m a` | [example](examples/wave9/p17-013.json) |
| P17-014 | Travis |  | [example](examples/wave4/p17-014.json) |
| P17-015 | Alternating bass |  | [example](examples/wave9/p17-015.json) |
| P17-016 | Independent thumb |  | [example](examples/wave9/p17-016.json) |
| P17-017 | Monotonic bass |  | [example](examples/wave9/p17-017.json) |
| P17-018 | Classical arpeggio |  | [example](examples/wave9/p17-018.json) |
| P17-019 | Classical tremolo |  | [example](examples/wave4/p17-019.json) |
| P17-020 | Reverse tremolo |  | [example](examples/wave9/p17-020.json) |
| P17-021 | Three-finger banjo |  | [example](examples/wave9/p17-021.json) |
| P17-022 | Forward banjo |  | [example](examples/wave9/p17-022.json) |
| P17-023 | Backward banjo |  | [example](examples/wave9/p17-023.json) |
| P17-024 | Forward reverse banjo |  | [example](examples/wave9/p17-024.json) |
| P17-025 | Alternating thumb banjo |  | [example](examples/wave9/p17-025.json) |
| P17-026 | Clawhammer |  | [example](examples/wave9/p17-026.json) |
| P17-027 | Percussive |  | [example](examples/wave9/p17-027.json) |
| P17-028 | Bossa nova |  | [example](examples/wave9/p17-028.json) |
| P17-029 | Folk |  | [example](examples/wave9/p17-029.json) |
| P17-030 | Waltz |  | [example](examples/wave4/p17-030.json) |
| P17-031 | Chord melody |  | [example](examples/wave9/p17-031.json) |
| P17-032 | Harmonics and fretted notes |  | [example](examples/wave9/p17-032.json) |

## 18 Fretted technique

| ID | Idea | Sketch | State |
|---|---|---|---|
| P18-001 | Finger order 1234 |  | [example](examples/wave10/p18-001.json) |
| P18-002 | Finger order 1243 |  | [example](examples/wave10/p18-002.json) |
| P18-003 | Finger order 1324 |  | [example](examples/wave10/p18-003.json) |
| P18-004 | Finger order 1342 |  | [example](examples/wave10/p18-004.json) |
| P18-005 | Finger order 1423 |  | [example](examples/wave10/p18-005.json) |
| P18-006 | Finger order 1432 |  | [example](examples/wave10/p18-006.json) |
| P18-007 | Finger order 2134 |  | [example](examples/wave10/p18-007.json) |
| P18-008 | Finger order 2143 |  | [example](examples/wave10/p18-008.json) |
| P18-009 | Finger order 2314 |  | [example](examples/wave10/p18-009.json) |
| P18-010 | Finger order 2341 |  | [example](examples/wave10/p18-010.json) |
| P18-011 | Finger order 2413 |  | [example](examples/wave10/p18-011.json) |
| P18-012 | Finger order 2431 |  | [example](examples/wave10/p18-012.json) |
| P18-013 | Finger order 3124 |  | [example](examples/wave10/p18-013.json) |
| P18-014 | Finger order 3142 |  | [example](examples/wave10/p18-014.json) |
| P18-015 | Finger order 3214 |  | [example](examples/wave10/p18-015.json) |
| P18-016 | Finger order 3241 |  | [example](examples/wave10/p18-016.json) |
| P18-017 | Finger order 3412 |  | [example](examples/wave10/p18-017.json) |
| P18-018 | Finger order 3421 |  | [example](examples/wave10/p18-018.json) |
| P18-019 | Finger order 4123 |  | [example](examples/wave10/p18-019.json) |
| P18-020 | Finger order 4132 |  | [example](examples/wave10/p18-020.json) |
| P18-021 | Finger order 4213 |  | [example](examples/wave10/p18-021.json) |
| P18-022 | Finger order 4231 |  | [example](examples/wave10/p18-022.json) |
| P18-023 | Finger order 4312 |  | [example](examples/wave10/p18-023.json) |
| P18-024 | Finger order 4321 |  | [example](examples/wave10/p18-024.json) |
| P18-025 | Spider |  | [example](examples/wave10/p18-025.json) |
| P18-026 | Reverse spider |  | [example](examples/wave10/p18-026.json) |
| P18-027 | Diagonal spider |  | [example](examples/wave10/p18-027.json) |
| P18-028 | Finger independence |  | [example](examples/wave10/p18-028.json) |
| P18-029 | Replacement |  | [example](examples/wave10/p18-029.json) |
| P18-030 | One per fret |  | [example](examples/wave10/p18-030.json) |
| P18-031 | Shifting |  | [example](examples/wave10/p18-031.json) |
| P18-032 | Two per string |  | [example](examples/wave10/p18-032.json) |
| P18-033 | Three per string |  | [example](examples/wave10/p18-033.json) |
| P18-034 | Four per string |  | [example](examples/wave10/p18-034.json) |
| P18-035 | Crossing |  | [example](examples/wave10/p18-035.json) |
| P18-036 | Skipping |  | [example](examples/wave10/p18-036.json) |
| P18-037 | Alternate picking |  | [example](examples/wave10/p18-037.json) |
| P18-038 | Inside picking |  | [example](examples/wave10/p18-038.json) |
| P18-039 | Outside picking |  | [example](examples/wave10/p18-039.json) |
| P18-040 | Economy picking |  | [example](examples/wave10/p18-040.json) |
| P18-041 | Sweep |  | [example](examples/wave10/p18-041.json) |
| P18-042 | Hybrid |  | [example](examples/wave10/p18-042.json) |
| P18-043 | Hammer-ons |  | [example](examples/wave10/p18-043.json) |
| P18-044 | Pull-offs |  | [example](examples/wave10/p18-044.json) |
| P18-045 | Hammer and pull |  | [example](examples/wave10/p18-045.json) |
| P18-046 | Legato groups |  | [example](examples/wave10/p18-046.json) |
| P18-047 | Trills |  | [example](examples/wave10/p18-047.json) |
| P18-048 | Slides |  | [example](examples/wave10/p18-048.json) |
| P18-049 | Bend release |  | [example](examples/wave10/p18-049.json) |
| P18-050 | Pre-bends |  | [example](examples/wave10/p18-050.json) |
| P18-051 | Unison bends |  | [example](examples/wave10/p18-051.json) |
| P18-052 | Vibrato pulses |  | [example](examples/wave10/p18-052.json) |
| P18-053 | Double stops |  | [example](examples/wave10/p18-053.json) |
| P18-054 | Tapping |  | [example](examples/wave10/p18-054.json) |
| P18-055 | Octave shapes |  | [example](examples/wave10/p18-055.json) |
| P18-056 | Chord transitions |  | [example](examples/wave10/p18-056.json) |
| P18-057 | Barre transitions |  | [example](examples/wave10/p18-057.json) |
| P18-058 | CAGED connections |  | [example](examples/wave10/p18-058.json) |
| P18-059 | Bass alternating fingers |  | [example](examples/wave10/p18-059.json) |
| P18-060 | Bass raking |  | [example](examples/wave10/p18-060.json) |

## 19 Keyboard technique

| ID | Idea | Sketch | State |
|---|---|---|---|
| P19-001 | Five-finger independence |  | [example](examples/wave11/p19-001.json) |
| P19-002 | Substitution |  | [example](examples/wave11/p19-002.json) |
| P19-003 | Crossings |  | [example](examples/wave11/p19-003.json) |
| P19-004 | Thumb under |  | [example](examples/wave11/p19-004.json) |
| P19-005 | Fingers over |  | [example](examples/wave11/p19-005.json) |
| P19-006 | Repeated fingers |  | [example](examples/wave11/p19-006.json) |
| P19-007 | Alternating fingers on repeated notes |  | [example](examples/wave11/p19-007.json) |
| P19-008 | Two-finger trills |  | [example](examples/wave11/p19-008.json) |
| P19-009 | Three-finger rotation |  | [example](examples/wave11/p19-009.json) |
| P19-010 | Double thirds |  | [example](examples/wave11/p19-010.json) |
| P19-011 | Double sixths |  | [example](examples/wave11/p19-011.json) |
| P19-012 | Double octaves |  | [example](examples/wave11/p19-012.json) |
| P19-013 | Broken octaves |  | [example](examples/wave11/p19-013.json) |
| P19-014 | Repeated octaves |  | [example](examples/wave11/p19-014.json) |
| P19-015 | Chromatic thirds |  | [example](examples/wave11/p19-015.json) |
| P19-016 | Chromatic sixths |  | [example](examples/wave11/p19-016.json) |
| P19-017 | Parallel |  | [example](examples/wave11/p19-017.json) |
| P19-018 | Contrary |  | [example](examples/wave11/p19-018.json) |
| P19-019 | Mirror |  | [example](examples/wave11/p19-019.json) |
| P19-020 | Octave apart |  | [example](examples/wave11/p19-020.json) |
| P19-021 | Two octaves apart |  | [example](examples/wave11/p19-021.json) |
| P19-022 | Third apart |  | [example](examples/wave11/p19-022.json) |
| P19-023 | Sixth apart |  | [example](examples/wave11/p19-023.json) |
| P19-024 | Tenth apart |  | [example](examples/wave11/p19-024.json) |
| P19-025 | Legato against staccato |  | [example](examples/wave11/p19-025.json) |
| P19-026 | Chords against scales |  | [example](examples/wave11/p19-026.json) |
| P19-027 | Alternating hands |  | [example](examples/wave11/p19-027.json) |
| P19-028 | Hand crossing |  | [example](examples/wave11/p19-028.json) |
| P19-029 | Chord inversions |  | [example](examples/wave11/p19-029.json) |
| P19-030 | Chord repetition |  | [example](examples/wave11/p19-030.json) |
| P19-031 | Chord rotation |  | [example](examples/wave11/p19-031.json) |
| P19-032 | Block to broken |  | [example](examples/wave11/p19-032.json) |
| P19-033 | Black keys |  | [example](examples/wave11/p19-033.json) |
| P19-034 | White keys |  | [example](examples/wave11/p19-034.json) |
| P19-035 | Mixed keys |  | [example](examples/wave11/p19-035.json) |
| P19-036 | Two against three |  | [example](examples/wave11/p19-036.json) |
| P19-037 | Three against four |  | [example](examples/wave11/p19-037.json) |

## 20 Voice wind and brass

| ID | Idea | Sketch | State |
|---|---|---|---|
| P20-001 | Three-note | `12321` | [example](examples/wave11/p20-001.json) |
| P20-002 | Five-note | `123454321` | [example](examples/wave11/p20-002.json) |
| P20-003 | Triad | `13531` | [example](examples/wave11/p20-003.json) |
| P20-004 | Octave arpeggio | `1358531` | [example](examples/wave11/p20-004.json) |
| P20-005 | Octave slide |  | [example](examples/wave11/p20-005.json) |
| P20-006 | Descending five | `54321` | [example](examples/wave11/p20-006.json) |
| P20-007 | Octave descent | `87654321` | [example](examples/wave11/p20-007.json) |
| P20-008 | Pitch matching | `1111` | [example](examples/wave11/p20-008.json) |
| P20-009 | Expansion | `12 13 14 15` | [example](examples/wave11/p20-009.json) |
| P20-010 | Major minor | `1 3 5 / 1 b3 5` | [example](examples/wave11/p20-010.json) |
| P20-011 | Humming |  | [example](examples/wave11/p20-011.json) |
| P20-012 | Lip trill |  | [example](examples/wave11/p20-012.json) |
| P20-013 | Tongue trill |  | [example](examples/wave11/p20-013.json) |
| P20-014 | Sirens |  | [example](examples/wave11/p20-014.json) |
| P20-015 | Vowels |  | [example](examples/wave11/p20-015.json) |
| P20-016 | Consonants |  | [example](examples/wave11/p20-016.json) |
| P20-017 | Staccato syllables |  | [example](examples/wave11/p20-017.json) |
| P20-018 | Legato syllables |  | [example](examples/wave11/p20-018.json) |
| P20-019 | Solfege |  | [example](examples/wave11/p20-019.json) |
| P20-020 | Melismas |  | [example](examples/wave11/p20-020.json) |
| P20-021 | Call and response |  | [example](examples/wave11/p20-021.json) |
| P20-022 | Harmony thirds |  | [example](examples/wave11/p20-022.json) |
| P20-023 | Harmony sixths |  | [example](examples/wave11/p20-023.json) |
| P20-024 | Drone and melody |  | [example](examples/wave11/p20-024.json) |
| P20-025 | Long tones |  | [example](examples/wave11/p20-025.json) |
| P20-026 | Repeated tonguing |  | [example](examples/wave11/p20-026.json) |
| P20-027 | Single tonguing |  | [example](examples/wave11/p20-027.json) |
| P20-028 | Double tonguing |  | [example](examples/wave11/p20-028.json) |
| P20-029 | Triple tonguing |  | [example](examples/wave11/p20-029.json) |
| P20-030 | Slur two tongue two |  | [example](examples/wave11/p20-030.json) |
| P20-031 | Tongue two slur two |  | [example](examples/wave11/p20-031.json) |
| P20-032 | Slur three tongue one |  | [example](examples/wave11/p20-032.json) |
| P20-033 | Groups of four |  | [example](examples/wave11/p20-033.json) |
| P20-034 | Register crossing |  | [example](examples/wave11/p20-034.json) |
| P20-035 | Octave slurs |  | [example](examples/wave11/p20-035.json) |
| P20-036 | Harmonic series |  | [example](examples/wave11/p20-036.json) |
| P20-037 | Lip slurs |  | [example](examples/wave11/p20-037.json) |
| P20-038 | Expanding lip slurs |  | [example](examples/wave11/p20-038.json) |
| P20-039 | Valve coordination |  | [example](examples/wave11/p20-039.json) |
| P20-040 | Slide positions |  | [example](examples/wave11/p20-040.json) |
| P20-041 | Breath points |  | [example](examples/wave11/p20-041.json) |
| P20-042 | Dynamic long tones |  | [example](examples/wave11/p20-042.json) |

## 21 Bowed strings

| ID | Idea | Sketch | State |
|---|---|---|---|
| P21-001 | Open strings |  | [example](examples/wave10/p21-001.json) |
| P21-002 | Adjacent crossings |  | [example](examples/wave10/p21-002.json) |
| P21-003 | Non-adjacent crossings |  | [example](examples/wave10/p21-003.json) |
| P21-004 | Three-string crossings |  | [example](examples/wave10/p21-004.json) |
| P21-005 | Four-string crossings |  | [example](examples/wave10/p21-005.json) |
| P21-006 | Broken chord crossings |  | [example](examples/wave10/p21-006.json) |
| P21-007 | Détaché |  | [example](examples/wave10/p21-007.json) |
| P21-008 | Legato |  | [example](examples/wave10/p21-008.json) |
| P21-009 | Martelé |  | [example](examples/wave10/p21-009.json) |
| P21-010 | Spiccato |  | [example](examples/wave10/p21-010.json) |
| P21-011 | Sautillé |  | [example](examples/wave10/p21-011.json) |
| P21-012 | Portato |  | [example](examples/wave10/p21-012.json) |
| P21-013 | Hooked bowing |  | [example](examples/wave10/p21-013.json) |
| P21-014 | Slurred pairs |  | [example](examples/wave10/p21-014.json) |
| P21-015 | Slurred threes |  | [example](examples/wave10/p21-015.json) |
| P21-016 | Slurred fours |  | [example](examples/wave10/p21-016.json) |
| P21-017 | Slurred eights |  | [example](examples/wave10/p21-017.json) |
| P21-018 | Two slurred two separate |  | [example](examples/wave10/p21-018.json) |
| P21-019 | One separate three slurred |  | [example](examples/wave10/p21-019.json) |
| P21-020 | Three separate one slurred |  | [example](examples/wave10/p21-020.json) |
| P21-021 | Long and short |  | [example](examples/wave10/p21-021.json) |
| P21-022 | Bow distribution |  | [example](examples/wave10/p21-022.json) |
| P21-023 | Finger placement |  | [example](examples/wave10/p21-023.json) |
| P21-024 | Shifts |  | [example](examples/wave10/p21-024.json) |
| P21-025 | Octave shifts |  | [example](examples/wave10/p21-025.json) |
| P21-026 | Double-stop thirds |  | [example](examples/wave10/p21-026.json) |
| P21-027 | Double-stop sixths |  | [example](examples/wave10/p21-027.json) |
| P21-028 | Double-stop octaves |  | [example](examples/wave10/p21-028.json) |
| P21-029 | Drone and fingered note |  | [example](examples/wave10/p21-029.json) |
| P21-030 | Vibrato pulses |  | [example](examples/wave10/p21-030.json) |
| P21-031 | Pizzicato |  | [example](examples/wave10/p21-031.json) |
| P21-032 | Arco and pizzicato |  | [example](examples/wave10/p21-032.json) |

## 22 Rhythm and subdivision

| ID | Idea | Sketch | State |
|---|---|---|---|
| P22-001 | Whole |  | [example](examples/wave3/p22-001.json) |
| P22-002 | Half |  | [example](examples/wave3/p22-002.json) |
| P22-003 | Quarter |  | [example](examples/wave3/p22-003.json) |
| P22-004 | Eighth |  | [example](examples/wave3/p22-004.json) |
| P22-005 | Sixteenth |  | [example](examples/wave3/p22-005.json) |
| P22-006 | Thirty-second |  | [example](examples/wave6/p22-006.json) |
| P22-007 | Eighth triplets |  | [example](examples/triplets.json) |
| P22-008 | Quarter triplets |  | [example](examples/wave3/p22-008.json) |
| P22-009 | Sixteenth triplets |  | [example](examples/wave3/p22-009.json) |
| P22-010 | Quintuplets |  | [example](examples/wave6/p22-010.json) |
| P22-011 | Sextuplets |  | [example](examples/wave6/p22-011.json) |
| P22-012 | Septuplets |  | [example](examples/wave6/p22-012.json) |
| P22-013 | Straight eighths |  | alias of P22-004 |
| P22-014 | Swung eighths |  | [example](examples/wave3/p22-014.json) |
| P22-015 | Shuffle |  | [example](examples/wave3/p22-015.json) |
| P22-016 | Long short |  | [example](examples/wave6/p22-016.json) |
| P22-017 | Short long |  | [example](examples/wave6/p22-017.json) |
| P22-018 | Dotted eighth sixteenth |  | [example](examples/wave3/p22-018.json) |
| P22-019 | Sixteenth dotted eighth |  | [example](examples/wave3/p22-019.json) |
| P22-020 | Eighth two sixteenths |  | [example](examples/wave3/p22-020.json) |
| P22-021 | Two sixteenths eighth |  | [example](examples/wave3/p22-021.json) |
| P22-022 | Sixteenth eighth sixteenth |  | [example](examples/wave3/p22-022.json) |
| P22-023 | Quarter two eighths |  | [example](examples/wave3/p22-023.json) |
| P22-024 | Two eighths quarter |  | [example](examples/wave3/p22-024.json) |
| P22-025 | Eighth quarter eighth |  | [example](examples/wave3/p22-025.json) |
| P22-026 | Eighth quarter quarter eighth |  | [example](examples/wave3/p22-026.json) |
| P22-027 | Gallop |  | alias of P22-020 |
| P22-028 | Reverse gallop |  | alias of P22-021 |
| P22-029 | Ties |  | [example](examples/wave3/p22-029.json) |
| P22-030 | Offbeat eighths |  | [example](examples/wave3/p22-030.json) |
| P22-031 | Offbeat sixteenths |  | [example](examples/wave3/p22-031.json) |
| P22-032 | Anticipation |  | [example](examples/wave6/p22-032.json) |
| P22-033 | Delay |  | [example](examples/wave6/p22-033.json) |
| P22-034 | Notes and rests |  | [example](examples/rhythm.json) |
| P22-035 | Groups of two |  | [example](examples/wave6/p22-035.json) |
| P22-036 | Groups of three |  | [example](examples/wave6/p22-036.json) |
| P22-037 | Groups of four |  | [example](examples/wave6/p22-037.json) |
| P22-038 | Groups of five |  | [example](examples/wave6/p22-038.json) |
| P22-039 | Groups of seven |  | [example](examples/wave6/p22-039.json) |
| P22-040 | 3+3+2 |  | [example](examples/wave3/p22-040.json) |
| P22-041 | 3+2+3 |  | [example](examples/wave3/p22-041.json) |
| P22-042 | 2+3+3 |  | [example](examples/wave6/p22-042.json) |
| P22-043 | 2+2+3 |  | [example](examples/wave6/p22-043.json) |
| P22-044 | 3+2+2 |  | [example](examples/wave6/p22-044.json) |
| P22-045 | 2+3+2 |  | [example](examples/wave6/p22-045.json) |
| P22-046 | 3+3+3+3+4 |  | [example](examples/wave6/p22-046.json) |
| P22-047 | Tresillo |  | [example](examples/wave6/p22-047.json) |
| P22-048 | Cinquillo |  | [example](examples/wave6/p22-048.json) |
| P22-049 | Hemiola |  | [example](examples/wave6/p22-049.json) |
| P22-050 | Displaced accents |  | [example](examples/wave6/p22-050.json) |
| P22-051 | Rotating accents |  | [example](examples/wave6/p22-051.json) |
| P22-052 | Additive |  | [example](examples/wave6/p22-052.json) |
| P22-053 | Subtractive |  | [example](examples/wave6/p22-053.json) |
| P22-054 | 2 against 3 |  | [example](examples/wave6/p22-054.json) |
| P22-055 | 3 against 2 |  | [example](examples/wave6/p22-055.json) |
| P22-056 | 3 against 4 |  | [example](examples/wave6/p22-056.json) |
| P22-057 | 4 against 3 |  | [example](examples/wave6/p22-057.json) |
| P22-058 | 5 against 4 |  | [example](examples/wave6/p22-058.json) |
| P22-059 | Cross-rhythms |  | [example](examples/wave6/p22-059.json) |
| P22-060 | Polymetric loops |  | [example](examples/wave6/p22-060.json) |
| P22-061 | Subdivision pyramid |  | [example](examples/wave6/p22-061.json) |
| P22-062 | Subdivision ladder |  | [example](examples/wave6/p22-062.json) |
| P22-063 | Metric modulation |  | [example](examples/wave6/p22-063.json) |

## 23 Rudiments and sticking

| ID | Idea | Sketch | State |
|---|---|---|---|
| P23-001 | Single stroke roll |  | [example](examples/wave5/p23-001.json) |
| P23-002 | Single stroke four |  | [example](examples/wave5/p23-002.json) |
| P23-003 | Single stroke seven |  | [example](examples/wave5/p23-003.json) |
| P23-004 | Multiple bounce roll |  | [example](examples/wave5/p23-004.json) |
| P23-005 | Triple stroke roll |  | [example](examples/wave5/p23-005.json) |
| P23-006 | Double stroke open roll |  | [example](examples/wave5/p23-006.json) |
| P23-007 | Five stroke roll |  | [example](examples/wave5/p23-007.json) |
| P23-008 | Six stroke roll |  | [example](examples/wave5/p23-008.json) |
| P23-009 | Seven stroke roll |  | [example](examples/wave5/p23-009.json) |
| P23-010 | Nine stroke roll |  | [example](examples/wave5/p23-010.json) |
| P23-011 | Ten stroke roll |  | [example](examples/wave5/p23-011.json) |
| P23-012 | Eleven stroke roll |  | [example](examples/wave5/p23-012.json) |
| P23-013 | Thirteen stroke roll |  | [example](examples/wave5/p23-013.json) |
| P23-014 | Fifteen stroke roll |  | [example](examples/wave5/p23-014.json) |
| P23-015 | Seventeen stroke roll |  | [example](examples/wave5/p23-015.json) |
| P23-016 | Single paradiddle |  | [example](examples/wave5/p23-016.json) |
| P23-017 | Double paradiddle |  | [example](examples/wave5/p23-017.json) |
| P23-018 | Triple paradiddle |  | [example](examples/wave5/p23-018.json) |
| P23-019 | Single paradiddle-diddle |  | [example](examples/wave5/p23-019.json) |
| P23-020 | Flam |  | [example](examples/wave5/p23-020.json) |
| P23-021 | Flam accent |  | [example](examples/wave5/p23-021.json) |
| P23-022 | Flam tap |  | [example](examples/wave5/p23-022.json) |
| P23-023 | Flamacue |  | [example](examples/wave5/p23-023.json) |
| P23-024 | Flam paradiddle |  | [example](examples/wave5/p23-024.json) |
| P23-025 | Single flammed mill |  | [example](examples/wave5/p23-025.json) |
| P23-026 | Flam paradiddle-diddle |  | [example](examples/wave5/p23-026.json) |
| P23-027 | Pataflafla |  | [example](examples/wave5/p23-027.json) |
| P23-028 | Swiss army triplet |  | [example](examples/wave5/p23-028.json) |
| P23-029 | Inverted flam tap |  | [example](examples/wave5/p23-029.json) |
| P23-030 | Flam drag |  | [example](examples/wave5/p23-030.json) |
| P23-031 | Drag |  | [example](examples/wave5/p23-031.json) |
| P23-032 | Single drag tap |  | [example](examples/wave5/p23-032.json) |
| P23-033 | Double drag tap |  | [example](examples/wave5/p23-033.json) |
| P23-034 | Lesson 25 |  | [example](examples/wave5/p23-034.json) |
| P23-035 | Single dragadiddle |  | [example](examples/wave5/p23-035.json) |
| P23-036 | Drag paradiddle 1 |  | [example](examples/wave5/p23-036.json) |
| P23-037 | Drag paradiddle 2 |  | [example](examples/wave5/p23-037.json) |
| P23-038 | Single ratamacue |  | [example](examples/wave5/p23-038.json) |
| P23-039 | Double ratamacue |  | [example](examples/wave5/p23-039.json) |
| P23-040 | Triple ratamacue |  | [example](examples/wave5/p23-040.json) |
| P23-041 | Alternating singles |  | alias of P23-001 |
| P23-042 | Alternating doubles |  | alias of P23-006 |
| P23-043 | Alternating triples |  | alias of P23-005 |
| P23-044 | Inverted paradiddles |  | [example](examples/wave6/p23-044.json) |
| P23-045 | Reverse paradiddles |  | [example](examples/wave6/p23-045.json) |
| P23-046 | Paradiddle permutations |  | [example](examples/wave6/p23-046.json) |
| P23-047 | Accented singles |  | [example](examples/wave6/p23-047.json) |
| P23-048 | Accented doubles |  | [example](examples/wave6/p23-048.json) |
| P23-049 | Right lead |  | [example](examples/wave6/p23-049.json) |
| P23-050 | Left lead |  | [example](examples/wave6/p23-050.json) |
| P23-051 | Hand to foot |  | [example](examples/wave6/p23-051.json) |
| P23-052 | Linear |  | [example](examples/wave6/p23-052.json) |
| P23-053 | Kick and hand |  | [example](examples/wave6/p23-053.json) |
| P23-054 | Four limbs |  | [example](examples/wave6/p23-054.json) |
| P23-055 | Around the kit |  | [example](examples/wave6/p23-055.json) |
| P23-056 | Rudiments over ostinato |  | [example](examples/wave6/p23-056.json) |

## 24 Musicianship and ear training

| ID | Idea | Sketch | State |
|---|---|---|---|
| P24-001 | Pitch matching |  | [example](examples/wave12/p24-001.json) |
| P24-002 | Ascending intervals |  | [example](examples/wave12/p24-002.json) |
| P24-003 | Descending intervals |  | [example](examples/wave12/p24-003.json) |
| P24-004 | Harmonic intervals |  | [example](examples/wave12/p24-004.json) |
| P24-005 | Interval inversion |  | [example](examples/wave12/p24-005.json) |
| P24-006 | Scale degrees |  | [example](examples/wave12/p24-006.json) |
| P24-007 | Tonic identification |  | [example](examples/wave12/p24-007.json) |
| P24-008 | Leading-note resolution |  | [example](examples/wave12/p24-008.json) |
| P24-009 | Tendency tones |  | [example](examples/wave12/p24-009.json) |
| P24-010 | Major minor |  | [example](examples/wave12/p24-010.json) |
| P24-011 | Major minor thirds |  | [example](examples/wave12/p24-011.json) |
| P24-012 | Triad quality |  | [example](examples/wave12/p24-012.json) |
| P24-013 | Seventh quality |  | [example](examples/wave12/p24-013.json) |
| P24-014 | Inversion recognition |  | [example](examples/wave12/p24-014.json) |
| P24-015 | Arpeggio identification |  | [example](examples/wave12/p24-015.json) |
| P24-016 | Scale completion |  | [example](examples/wave12/p24-016.json) |
| P24-017 | Missing note |  | [example](examples/wave12/p24-017.json) |
| P24-018 | Melodic echo |  | [example](examples/wave12/p24-018.json) |
| P24-019 | Melodic dictation |  | [example](examples/wave12/p24-019.json) |
| P24-020 | Continuation |  | [example](examples/wave12/p24-020.json) |
| P24-021 | Call and response |  | [example](examples/wave12/p24-021.json) |
| P24-022 | Question and answer |  | [example](examples/wave12/p24-022.json) |
| P24-023 | Motif repetition |  | [example](examples/wave12/p24-023.json) |
| P24-024 | Transposition |  | [example](examples/wave12/p24-024.json) |
| P24-025 | Inversion |  | [example](examples/wave12/p24-025.json) |
| P24-026 | Retrograde |  | [example](examples/wave12/p24-026.json) |
| P24-027 | Augmentation |  | [example](examples/wave12/p24-027.json) |
| P24-028 | Diminution |  | [example](examples/wave12/p24-028.json) |
| P24-029 | Tonic dominant tonic |  | [example](examples/wave12/p24-029.json) |
| P24-030 | Tonic subdominant tonic |  | [example](examples/wave12/p24-030.json) |
| P24-031 | Perfect cadence |  | [example](examples/wave12/p24-031.json) |
| P24-032 | Plagal cadence |  | [example](examples/wave12/p24-032.json) |
| P24-033 | Imperfect cadence |  | [example](examples/wave12/p24-033.json) |
| P24-034 | Interrupted cadence |  | [example](examples/wave12/p24-034.json) |
| P24-035 | Circle of fifths |  | [example](examples/wave12/p24-035.json) |
| P24-036 | Circle of fourths |  | [example](examples/wave12/p24-036.json) |
| P24-037 | Diatonic chord identification |  | [example](examples/wave12/p24-037.json) |
| P24-038 | Chord-tone singing |  | [example](examples/wave12/p24-038.json) |
| P24-039 | Guide-tone singing |  | [example](examples/wave12/p24-039.json) |
| P24-040 | Bass identification |  | [example](examples/wave12/p24-040.json) |
| P24-041 | Harmonise scale |  | [example](examples/wave12/p24-041.json) |
| P24-042 | Melody in thirds |  | [example](examples/wave12/p24-042.json) |
| P24-043 | Melody in sixths |  | [example](examples/wave12/p24-043.json) |
| P24-044 | Rhythm echo |  | [example](examples/wave12/p24-044.json) |
| P24-045 | Rhythm completion |  | [example](examples/wave12/p24-045.json) |
| P24-046 | Rhythm dictation |  | [example](examples/wave12/p24-046.json) |
| P24-047 | Pulse |  | [example](examples/wave12/p24-047.json) |
| P24-048 | Missing beat |  | [example](examples/wave12/p24-048.json) |
| P24-049 | Subdivision recognition |  | [example](examples/wave12/p24-049.json) |
| P24-050 | Accent recognition |  | [example](examples/wave12/p24-050.json) |
| P24-051 | Metre |  | [example](examples/wave12/p24-051.json) |
| P24-052 | Clap and count |  | [example](examples/wave12/p24-052.json) |
| P24-053 | Clap and sing |  | [example](examples/wave12/p24-053.json) |
| P24-054 | Independent pulse and melody |  | [example](examples/wave12/p24-054.json) |

<!-- pilot -->
## Twelve-pattern pilot

| Pattern | Reference exercise | Level | Review |
|---|---|---|---|
| P06-001 · Diatonic triads | [E002 · Diatonic triads in C major](examples/triads.json) | Intermediate | Awaiting teacher |
| P01-001 · Major arpeggio | [E001 · C major arpeggio](examples/arpeggio.json) | Beginner | Awaiting teacher |
| P01-002 · Minor arpeggio | [E013 · D minor arpeggio](examples/minor-arpeggio.json) | Beginner | Awaiting teacher |
| P01-010 · Dominant seventh arpeggio | [E014 · G dominant seventh arpeggio](examples/dominant-seventh.json) | Intermediate | Awaiting teacher |
| P02-005 · Alberti bass | [E008 · Alberti bass in D minor](examples/alberti.json) | Intermediate | Awaiting teacher |
| P03-002 · Groups of three | [E015 · C major in groups of three](examples/groups-three.json) | Beginner | Awaiting teacher |
| P03-003 · Groups of four | [E016 · C major in groups of four](examples/groups-four.json) | Intermediate | Awaiting teacher |
| P04-002 · Scale in thirds | [E010 · G major in thirds](examples/thirds.json) | Intermediate | Awaiting teacher |
| P05-003 · Five-note walk | [E017 · Five-note walk in C major](examples/walk.json) | Beginner | Awaiting teacher |
| P07-001 · Diatonic sevenths | [E018 · Diatonic sevenths in C major](examples/sevenths.json) | Intermediate | Awaiting teacher |
| P22-007 · Eighth-note triplets | [E019 · Four beats of eighth-note triplets](examples/triplets.json) | Beginner | Awaiting teacher |
| P22-034 · Notes and rests | [E011 · Alternating eighths and rests](examples/rhythm.json) | Beginner | Awaiting teacher |

## Wave 1 additions

| Pattern | Reference exercise | Level | Review |
|---|---|---|---|
| P01-003 · Diminished arpeggio | [E020 · Diminished arpeggio · Cdim](examples/wave1/p01-003.json) | Intermediate | Awaiting teacher |
| P01-004 · Augmented arpeggio | [E021 · Augmented arpeggio · Caug](examples/wave1/p01-004.json) | Intermediate | Awaiting teacher |
| P01-005 · Sus2 arpeggio | [E022 · Sus2 arpeggio · Csus2](examples/wave1/p01-005.json) | Intermediate | Awaiting teacher |
| P01-006 · Sus4 arpeggio | [E023 · Sus4 arpeggio · Csus4](examples/wave1/p01-006.json) | Intermediate | Awaiting teacher |
| P01-007 · Major flat five arpeggio | [E024 · Major flat five arpeggio · Cmajb5](examples/wave1/p01-007.json) | Intermediate | Awaiting teacher |
| P01-008 · Power chord arpeggio | [E025 · Power chord arpeggio · C5](examples/wave1/p01-008.json) | Intermediate | Awaiting teacher |
| P01-009 · Major seventh arpeggio | [E026 · Major seventh arpeggio · Cmaj7](examples/wave1/p01-009.json) | Intermediate | Awaiting teacher |
| P01-011 · Minor seventh arpeggio | [E027 · Minor seventh arpeggio · Cm7](examples/wave1/p01-011.json) | Intermediate | Awaiting teacher |
| P01-012 · Minor major seventh arpeggio | [E028 · Minor major seventh arpeggio · CmMaj7](examples/wave1/p01-012.json) | Advanced | Awaiting teacher |
| P01-013 · Half diminished arpeggio | [E029 · Half diminished arpeggio · Cm7b5](examples/wave1/p01-013.json) | Advanced | Awaiting teacher |
| P01-014 · Diminished seventh arpeggio | [E030 · Diminished seventh arpeggio · Bdim7](examples/wave1/p01-014.json) | Advanced | Awaiting teacher |
| P01-015 · Augmented major seventh arpeggio | [E031 · Augmented major seventh arpeggio · CaugMaj7](examples/wave1/p01-015.json) | Advanced | Awaiting teacher |
| P01-016 · Augmented seventh arpeggio | [E032 · Augmented seventh arpeggio · Daug7](examples/wave1/p01-016.json) | Advanced | Awaiting teacher |
| P01-017 · Dominant 7sus4 arpeggio | [E033 · Dominant 7sus4 arpeggio · C7sus4](examples/wave1/p01-017.json) | Advanced | Awaiting teacher |
| P01-018 · Dominant 7b5 arpeggio | [E034 · Dominant 7b5 arpeggio · C7b5](examples/wave1/p01-018.json) | Advanced | Awaiting teacher |
| P01-019 · Major sixth arpeggio | [E035 · Major sixth arpeggio · C6](examples/wave1/p01-019.json) | Intermediate | Awaiting teacher |
| P01-020 · Minor sixth arpeggio | [E036 · Minor sixth arpeggio · Cm6](examples/wave1/p01-020.json) | Intermediate | Awaiting teacher |
| P01-021 · Major 6/9 arpeggio | [E037 · Major 6/9 arpeggio · C6/9](examples/wave1/p01-021.json) | Advanced | Awaiting teacher |
| P01-022 · Minor 6/9 arpeggio | [E038 · Minor 6/9 arpeggio · Cm6/9](examples/wave1/p01-022.json) | Advanced | Awaiting teacher |
| P01-023 · Add 9 arpeggio | [E039 · Add 9 arpeggio · Cadd9](examples/wave1/p01-023.json) | Intermediate | Awaiting teacher |
| P01-024 · Minor add 9 arpeggio | [E040 · Minor add 9 arpeggio · Cmadd9](examples/wave1/p01-024.json) | Intermediate | Awaiting teacher |
| P01-025 · Major ninth arpeggio | [E041 · Major ninth arpeggio · Cmaj9](examples/wave1/p01-025.json) | Advanced | Awaiting teacher |
| P02-001 · Basic triad | [E042 · Basic triad · C major](examples/wave1/p02-001.json) | Beginner | Awaiting teacher |
| P02-002 · Descending triad | [E043 · Descending triad · C major](examples/wave1/p02-002.json) | Beginner | Awaiting teacher |
| P02-003 · Rolling triad | [E044 · Rolling triad · C major](examples/wave1/p02-003.json) | Beginner | Awaiting teacher |
| P02-004 · Reverse roll | [E045 · Reverse roll · C major](examples/wave1/p02-004.json) | Beginner | Awaiting teacher |
| P02-006 · Reverse Alberti | [E046 · Reverse Alberti · C major](examples/wave1/p02-006.json) | Beginner | Awaiting teacher |
| P02-007 · Root fifth third | [E047 · Root fifth third · C major](examples/wave1/p02-007.json) | Beginner | Awaiting teacher |
| P02-008 · Third root fifth | [E048 · Third root fifth · C major](examples/wave1/p02-008.json) | Beginner | Awaiting teacher |
| P02-010 · Pendulum (six-note broken chord) | [E049 · Pendulum (six-note broken chord) · C major](examples/wave1/p02-010.json) | Intermediate | Awaiting teacher |
| P02-011 · Open fifth | [E050 · Open fifth · C major](examples/wave1/p02-011.json) | Intermediate | Awaiting teacher |
| P02-012 · Extended roll | [E051 · Extended roll · C major](examples/wave1/p02-012.json) | Intermediate | Awaiting teacher |
| P02-013 · Broken tenth | [E052 · Broken tenth · C major](examples/wave1/p02-013.json) | Intermediate | Awaiting teacher |
| P03-001 · Groups of two | [E053 · Groups of two · C major](examples/wave1/p03-001.json) | Beginner | Awaiting teacher |
| P03-004 · Groups of five | [E054 · Groups of five · C major](examples/wave1/p03-004.json) | Intermediate | Awaiting teacher |
| P03-005 · Groups of six | [E055 · Groups of six · C major](examples/wave1/p03-005.json) | Intermediate | Awaiting teacher |
| P03-006 · Groups of seven | [E056 · Groups of seven · C major](examples/wave1/p03-006.json) | Intermediate | Awaiting teacher |
| P03-007 · Descending triples moving up | [E057 · Descending triples moving up · C major](examples/wave1/p03-007.json) | Intermediate | Awaiting teacher |
| P03-008 · Descending fours moving up | [E058 · Descending fours moving up · C major](examples/wave1/p03-008.json) | Intermediate | Awaiting teacher |
| P03-009 · Alternating triples | [E059 · Alternating triples · C major](examples/wave1/p03-009.json) | Intermediate | Awaiting teacher |
| P03-010 · Alternating fours | [E060 · Alternating fours · C major](examples/wave1/p03-010.json) | Intermediate | Awaiting teacher |
| P03-011 · Three up one back | [E061 · Three up one back · C major](examples/wave1/p03-011.json) | Intermediate | Awaiting teacher |
| P03-012 · Four up two back | [E062 · Four up two back · C major](examples/wave1/p03-012.json) | Intermediate | Awaiting teacher |
| P03-013 · Five-note arch | [E063 · Five-note arch · C major](examples/wave1/p03-013.json) | Intermediate | Awaiting teacher |
| P03-014 · Seven-note arch | [E064 · Seven-note arch · C major](examples/wave1/p03-014.json) | Intermediate | Awaiting teacher |
| P03-015 · Repeated start | [E065 · Repeated start · C major](examples/wave1/p03-015.json) | Intermediate | Awaiting teacher |
| P03-016 · Repeated end | [E066 · Repeated end · C major](examples/wave1/p03-016.json) | Intermediate | Awaiting teacher |
| P03-017 · Repeated middle | [E067 · Repeated middle · C major](examples/wave1/p03-017.json) | Intermediate | Awaiting teacher |
| P03-018 · Skip and fill | [E068 · Skip and fill · C major](examples/wave1/p03-018.json) | Intermediate | Awaiting teacher |
| P03-019 · Skip and extend | [E069 · Skip and extend · C major](examples/wave1/p03-019.json) | Intermediate | Awaiting teacher |
| P03-020 · Alternating direction | [E070 · Alternating direction · C major](examples/wave1/p03-020.json) | Intermediate | Awaiting teacher |
| P04-001 · Scale in seconds | [E071 · Scale in seconds · C major](examples/wave1/p04-001.json) | Beginner | Awaiting teacher |
| P04-003 · Scale in fourths | [E072 · Scale in fourths · C major](examples/wave1/p04-003.json) | Intermediate | Awaiting teacher |
| P04-004 · Scale in fifths | [E073 · Scale in fifths · C major](examples/wave1/p04-004.json) | Intermediate | Awaiting teacher |
| P04-005 · Scale in sixths | [E074 · Scale in sixths · C major](examples/wave1/p04-005.json) | Intermediate | Awaiting teacher |
| P04-006 · Scale in sevenths | [E075 · Scale in sevenths · C major](examples/wave1/p04-006.json) | Intermediate | Awaiting teacher |
| P04-007 · Scale in octaves | [E076 · Scale in octaves · C major](examples/wave1/p04-007.json) | Intermediate | Awaiting teacher |
| P04-008 · Scale in ninths | [E077 · Scale in ninths · C major](examples/wave1/p04-008.json) | Intermediate | Awaiting teacher |
| P04-009 · Scale in tenths | [E078 · Scale in tenths · C major](examples/wave1/p04-009.json) | Intermediate | Awaiting teacher |
| P04-010 · Alternating thirds | [E079 · Alternating thirds · C major](examples/wave1/p04-010.json) | Intermediate | Awaiting teacher |
| P05-001 · Three-note walk | [E080 · Three-note walk · C major](examples/wave1/p05-001.json) | Beginner | Awaiting teacher |
| P05-002 · Four-note walk | [E081 · Four-note walk · C major](examples/wave1/p05-002.json) | Beginner | Awaiting teacher |
| P05-004 · Five-note ascent | [E082 · Five-note ascent · C major](examples/wave1/p05-004.json) | Beginner | Awaiting teacher |
| P05-005 · Five-note descent | [E083 · Five-note descent · C major](examples/wave1/p05-005.json) | Beginner | Awaiting teacher |
| P05-006 · Neighbours | [E084 · Neighbours · C major](examples/wave1/p05-006.json) | Beginner | Awaiting teacher |
| P05-007 · Rocking | [E085 · Rocking · C major](examples/wave1/p05-007.json) | Beginner | Awaiting teacher |
| P05-008 · Skips | [E086 · Skips · C major](examples/wave1/p05-008.json) | Beginner | Awaiting teacher |
| P05-009 · Step and skip | [E087 · Step and skip · C major](examples/wave1/p05-009.json) | Beginner | Awaiting teacher |
| P05-010 · Independence | [E088 · Independence · C major](examples/wave1/p05-010.json) | Beginner | Awaiting teacher |
| P05-011 · Lower anchor | [E089 · Lower anchor · C major](examples/wave1/p05-011.json) | Beginner | Awaiting teacher |
| P05-012 · Upper anchor | [E090 · Upper anchor · C major](examples/wave1/p05-012.json) | Beginner | Awaiting teacher |
| P06-002 · Descending diatonic triads | [E091 · Descending diatonic triads · C major](examples/wave1/p06-002.json) | Intermediate | Awaiting teacher |
| P06-003 · Alternating diatonic triads | [E092 · Alternating diatonic triads · C major](examples/wave1/p06-003.json) | Intermediate | Awaiting teacher |
| P06-004 · First-inversion triads | [E093 · First-inversion triads · C major](examples/wave1/p06-004.json) | Intermediate | Awaiting teacher |
| P06-005 · Second-inversion triads | [E094 · Second-inversion triads · C major](examples/wave1/p06-005.json) | Intermediate | Awaiting teacher |
| P06-017 · Open diatonic triads | [E095 · Open diatonic triads · C major](examples/wave1/p06-017.json) | Intermediate | Awaiting teacher |
| P06-024 · Diatonic triads · 1–5–3 | [E096 · Diatonic triads · 1–5–3 · C major](examples/wave1/p06-024.json) | Intermediate | Awaiting teacher |
| P06-025 · Diatonic triads · 3–1–5 | [E097 · Diatonic triads · 3–1–5 · C major](examples/wave1/p06-025.json) | Intermediate | Awaiting teacher |
| P06-026 · Diatonic triads · 3–5–1 | [E098 · Diatonic triads · 3–5–1 · C major](examples/wave1/p06-026.json) | Intermediate | Awaiting teacher |
| P06-027 · Diatonic triads · 5–1–3 | [E099 · Diatonic triads · 5–1–3 · C major](examples/wave1/p06-027.json) | Intermediate | Awaiting teacher |

## Wave 2

| Pattern | Reference exercise | Level | Review |
|---|---|---|---|
| P08-001 · Pentatonic groups of three | [E100 · Pentatonic groups of three · C major pentatonic](examples/wave2/p08-001.json) | Beginner | Awaiting teacher |
| P08-002 · Pentatonic groups of four | [E101 · Pentatonic groups of four · D minor pentatonic](examples/wave2/p08-002.json) | Beginner | Awaiting teacher |
| P08-003 · Pentatonic groups of five | [E102 · Pentatonic groups of five · C major pentatonic](examples/wave2/p08-003.json) | Intermediate | Awaiting teacher |
| P08-004 · Pentatonic groups of six | [E103 · Pentatonic groups of six · C major pentatonic](examples/wave2/p08-004.json) | Intermediate | Awaiting teacher |
| P08-005 · Pentatonic skips | [E104 · Pentatonic skips · A minor pentatonic](examples/wave2/p08-005.json) | Intermediate | Awaiting teacher |
| P08-006 · Alternating pentatonic skips | [E105 · Alternating pentatonic skips · C major pentatonic](examples/wave2/p08-006.json) | Intermediate | Awaiting teacher |
| P08-007 · Pentatonic double skips | [E106 · Pentatonic double skips · C major pentatonic](examples/wave2/p08-007.json) | Intermediate | Awaiting teacher |
| P08-008 · Ascending pentatonic pairs | [E107 · Ascending pentatonic pairs · A minor pentatonic](examples/wave2/p08-008.json) | Beginner | Awaiting teacher |
| P09-001 · Minor blues sequence | [E108 · Minor blues sequence · C minor blues](examples/wave2/p09-001.json) | Intermediate | Awaiting teacher |
| P09-002 · Major blues sequence | [E109 · Major blues sequence · C major blues](examples/wave2/p09-002.json) | Intermediate | Awaiting teacher |
| P09-003 · Blues major and minor interchange | [E110 · Blues major and minor interchange · C](examples/wave2/p09-003.json) | Intermediate | Awaiting teacher |
| P09-004 · Blues flat fifth passing tone | [E111 · Blues flat fifth passing tone · C](examples/wave2/p09-004.json) | Intermediate | Awaiting teacher |
| P09-005 · Blues minor to major third | [E112 · Blues minor to major third · C](examples/wave2/p09-005.json) | Intermediate | Awaiting teacher |
| P09-006 · Blues major to minor third | [E113 · Blues major to minor third · C](examples/wave2/p09-006.json) | Intermediate | Awaiting teacher |
| P09-015 · Blues root, fifth, sixth and flat seventh | [E114 · Blues root, fifth, sixth and flat seventh · C](examples/wave2/p09-015.json) | Intermediate | Awaiting teacher |
| P09-020 · Repeated blues triplets | [E115 · Repeated blues triplets · C](examples/wave2/p09-020.json) | Intermediate | Awaiting teacher |
| P10-001 · Chromatic ascent | [E116 · Chromatic ascent · C](examples/wave2/p10-001.json) | Beginner | Awaiting teacher |
| P10-002 · Chromatic descent | [E117 · Chromatic descent · C](examples/wave2/p10-002.json) | Beginner | Awaiting teacher |
| P10-003 · Lower chromatic neighbour | [E118 · Lower chromatic neighbour · C](examples/wave2/p10-003.json) | Intermediate | Awaiting teacher |
| P10-004 · Upper chromatic neighbour | [E119 · Upper chromatic neighbour · C](examples/wave2/p10-004.json) | Intermediate | Awaiting teacher |
| P10-005 · Double chromatic neighbour | [E120 · Double chromatic neighbour · C](examples/wave2/p10-005.json) | Intermediate | Awaiting teacher |
| P10-006 · Approach from below | [E121 · Approach from below · F](examples/wave2/p10-006.json) | Beginner | Awaiting teacher |
| P10-007 · Approach from above | [E122 · Approach from above · C](examples/wave2/p10-007.json) | Beginner | Awaiting teacher |
| P10-008 · Double approach from below | [E123 · Double approach from below · G](examples/wave2/p10-008.json) | Intermediate | Awaiting teacher |
| P10-009 · Double approach from above | [E124 · Double approach from above · C](examples/wave2/p10-009.json) | Intermediate | Awaiting teacher |
| P10-010 · Chromatic enclosure | [E125 · Chromatic enclosure · F](examples/wave2/p10-010.json) | Intermediate | Awaiting teacher |
| P11-001 · Major digital cell | [E126 · Major digital cell · C](examples/wave2/p11-001.json) | Intermediate | Awaiting teacher |
| P11-002 · Minor digital cell | [E127 · Minor digital cell · C](examples/wave2/p11-002.json) | Intermediate | Awaiting teacher |
| P11-003 · Digital cell · 1–3–2–5 | [E128 · Digital cell · 1–3–2–5 · C](examples/wave2/p11-003.json) | Intermediate | Awaiting teacher |
| P11-004 · Digital cell · 1–5–3–2 | [E129 · Digital cell · 1–5–3–2 · C](examples/wave2/p11-004.json) | Intermediate | Awaiting teacher |
| P11-005 · Digital cell · 3–2–1–5 | [E130 · Digital cell · 3–2–1–5 · C](examples/wave2/p11-005.json) | Intermediate | Awaiting teacher |
| P11-006 · Digital cell · 5–3–2–1 | [E131 · Digital cell · 5–3–2–1 · C](examples/wave2/p11-006.json) | Intermediate | Awaiting teacher |
| P11-011 · Major pentatonic digital cell | [E132 · Major pentatonic digital cell · C](examples/wave2/p11-011.json) | Intermediate | Awaiting teacher |
| P11-012 · Minor pentatonic digital cell | [E133 · Minor pentatonic digital cell · C](examples/wave2/p11-012.json) | Intermediate | Awaiting teacher |
| P11-013 · Quartal digital cell | [E134 · Quartal digital cell · C](examples/wave2/p11-013.json) | Intermediate | Awaiting teacher |
| P11-014 · Suspended digital cell | [E135 · Suspended digital cell · C](examples/wave2/p11-014.json) | Intermediate | Awaiting teacher |

## Wave 3 additions

| Pattern | Reference exercise | Level | Review |
|---|---|---|---|
| P22-001 · Whole note | [E136 · Whole note · C](examples/wave3/p22-001.json) | Beginner | Awaiting teacher |
| P22-002 · Half notes | [E137 · Half notes · C](examples/wave3/p22-002.json) | Beginner | Awaiting teacher |
| P22-003 · Quarter notes | [E138 · Quarter notes · C](examples/wave3/p22-003.json) | Beginner | Awaiting teacher |
| P22-004 · Eighth notes | [E139 · Eighth notes · C](examples/wave3/p22-004.json) | Beginner | Awaiting teacher |
| P22-005 · Sixteenth notes | [E140 · Sixteenth notes · C](examples/wave3/p22-005.json) | Beginner | Awaiting teacher |
| P22-008 · Quarter-note triplets | [E141 · Quarter-note triplets · C](examples/wave3/p22-008.json) | Intermediate | Awaiting teacher |
| P22-009 · Sixteenth-note triplets | [E142 · Sixteenth-note triplets · C](examples/wave3/p22-009.json) | Intermediate | Awaiting teacher |
| P22-014 · Swung eighths | [E143 · Swung eighths · C](examples/wave3/p22-014.json) | Intermediate | Awaiting teacher |
| P22-015 · Shuffle with backbeat | [E144 · Shuffle with backbeat · C](examples/wave3/p22-015.json) | Intermediate | Awaiting teacher |
| P22-018 · Dotted eighth and sixteenth | [E145 · Dotted eighth and sixteenth · C](examples/wave3/p22-018.json) | Intermediate | Awaiting teacher |
| P22-019 · Sixteenth and dotted eighth | [E146 · Sixteenth and dotted eighth · C](examples/wave3/p22-019.json) | Intermediate | Awaiting teacher |
| P22-020 · Eighth and two sixteenths | [E147 · Eighth and two sixteenths · C](examples/wave3/p22-020.json) | Intermediate | Awaiting teacher |
| P22-021 · Two sixteenths and an eighth | [E148 · Two sixteenths and an eighth · C](examples/wave3/p22-021.json) | Intermediate | Awaiting teacher |
| P22-022 · Sixteenth, eighth, sixteenth | [E149 · Sixteenth, eighth, sixteenth · C](examples/wave3/p22-022.json) | Intermediate | Awaiting teacher |
| P22-023 · Quarter and two eighths | [E150 · Quarter and two eighths · C](examples/wave3/p22-023.json) | Beginner | Awaiting teacher |
| P22-024 · Two eighths and a quarter | [E151 · Two eighths and a quarter · C](examples/wave3/p22-024.json) | Beginner | Awaiting teacher |
| P22-025 · Eighth, quarter, eighth | [E152 · Eighth, quarter, eighth · C](examples/wave3/p22-025.json) | Intermediate | Awaiting teacher |
| P22-026 · Eighth, two quarters, eighth | [E153 · Eighth, two quarters, eighth · C](examples/wave3/p22-026.json) | Intermediate | Awaiting teacher |
| P22-029 · Tied eighths across the beat | [E154 · Tied eighths across the beat · C](examples/wave3/p22-029.json) | Intermediate | Awaiting teacher |
| P22-030 · Offbeat eighths | [E155 · Offbeat eighths · C](examples/wave3/p22-030.json) | Beginner | Awaiting teacher |
| P22-031 · Offbeat sixteenths | [E156 · Offbeat sixteenths · C](examples/wave3/p22-031.json) | Intermediate | Awaiting teacher |
| P22-040 · Accents in 3+3+2 | [E157 · Accents in 3+3+2 · C](examples/wave3/p22-040.json) | Intermediate | Awaiting teacher |
| P22-041 · Accents in 3+2+3 | [E158 · Accents in 3+2+3 · C](examples/wave3/p22-041.json) | Intermediate | Awaiting teacher |

## Wave 4

| Pattern | Reference exercise | Level | Review |
|---|---|---|---|
| P14-001 · Roots | [E159 · Roots](examples/wave4/p14-001.json) | Beginner | Awaiting teacher |
| P14-003 · Root fifth | [E160 · Root fifth](examples/wave4/p14-003.json) | Beginner | Awaiting teacher |
| P14-004 · Root octave | [E161 · Root octave](examples/wave4/p14-004.json) | Beginner | Awaiting teacher |
| P14-005 · Root fifth octave | [E162 · Root fifth octave](examples/wave4/p14-005.json) | Beginner | Awaiting teacher |
| P14-007 · Root third fifth | [E163 · Root third fifth](examples/wave4/p14-007.json) | Beginner | Awaiting teacher |
| P14-014 · Two feel | [E164 · Two feel](examples/wave4/p14-014.json) | Intermediate | Awaiting teacher |
| P14-015 · Diatonic walking | [E165 · Diatonic walking](examples/wave4/p14-015.json) | Intermediate | Awaiting teacher |
| P14-016 · Chromatic walking | [E166 · Chromatic walking](examples/wave4/p14-016.json) | Intermediate | Awaiting teacher |
| P14-019 · Root third fifth approach | [E167 · Root third fifth approach](examples/wave4/p14-019.json) | Intermediate | Awaiting teacher |
| P14-029 · Boogie | [E168 · Boogie](examples/wave4/p14-029.json) | Intermediate | Awaiting teacher |
| P14-030 · Blues shuffle | [E169 · Blues shuffle](examples/wave4/p14-030.json) | Intermediate | Awaiting teacher |
| P14-031 · Rock eighths | [E170 · Rock eighths](examples/wave4/p14-031.json) | Beginner | Awaiting teacher |
| P14-033 · Disco octaves | [E171 · Disco octaves](examples/wave4/p14-033.json) | Intermediate | Awaiting teacher |
| P14-039 · Bossa nova | [E172 · Bossa nova](examples/wave4/p14-039.json) | Intermediate | Awaiting teacher |
| P14-042 · Tresillo | [E173 · Tresillo](examples/wave4/p14-042.json) | Intermediate | Awaiting teacher |
| P15-001 · Block chords | [E174 · Block chords](examples/wave4/p15-001.json) | Beginner | Awaiting teacher |
| P15-003 · Bass octaves | [E175 · Bass octaves](examples/wave4/p15-003.json) | Beginner | Awaiting teacher |
| P15-006 · Keyboard root fifth octave | [E176 · Root fifth octave](examples/wave4/p15-006.json) | Beginner | Awaiting teacher |
| P15-007 · Root fifth tenth | [E177 · Root fifth tenth](examples/wave4/p15-007.json) | Beginner | Awaiting teacher |
| P15-011 · Keyboard boogie | [E178 · Boogie](examples/wave4/p15-011.json) | Intermediate | Awaiting teacher |
| P15-012 · Stride | [E179 · Stride](examples/wave4/p15-012.json) | Advanced | Awaiting teacher |
| P15-013 · Waltz | [E180 · Waltz](examples/wave4/p15-013.json) | Beginner | Awaiting teacher |
| P15-014 · March | [E181 · March](examples/wave4/p15-014.json) | Beginner | Awaiting teacher |
| P15-015 · Rolling arpeggios | [E182 · Rolling arpeggios](examples/wave4/p15-015.json) | Intermediate | Awaiting teacher |
| P15-017 · Repeated pulses | [E183 · Repeated pulses](examples/wave4/p15-017.json) | Beginner | Awaiting teacher |
| P15-020 · Bass and blocks | [E184 · Bass and blocks](examples/wave4/p15-020.json) | Beginner | Awaiting teacher |
| P15-021 · Bass and broken chords | [E185 · Bass and broken chords](examples/wave4/p15-021.json) | Beginner | Awaiting teacher |
| P15-031 · Pop ballad | [E186 · Pop ballad](examples/wave4/p15-031.json) | Intermediate | Awaiting teacher |
| P15-034 · Jazz shells | [E187 · Jazz shells](examples/wave4/p15-034.json) | Intermediate | Awaiting teacher |
| P15-038 · Reggae offbeats | [E188 · Reggae offbeats](examples/wave4/p15-038.json) | Intermediate | Awaiting teacher |
| P16-001 · Quarter downs | [E189 · Quarter downs](examples/wave4/p16-001.json) | Beginner | Awaiting teacher |
| P16-002 · Eighth downs | [E190 · Eighth downs](examples/wave4/p16-002.json) | Beginner | Awaiting teacher |
| P16-003 · Alternating eighths | [E191 · Alternating eighths](examples/wave4/p16-003.json) | Beginner | Awaiting teacher |
| P16-004 · Pop (down down up up down up) | [E192 · Pop (down down up up down up)](examples/wave4/p16-004.json) | Intermediate | Awaiting teacher |
| P16-005 · Upbeats | [E193 · Upbeats](examples/wave4/p16-005.json) | Beginner | Awaiting teacher |
| P16-006 · Alternating accents | [E194 · Alternating accents](examples/wave4/p16-006.json) | Beginner | Awaiting teacher |
| P16-007 · Muted backbeat | [E195 · Muted backbeat](examples/wave4/p16-007.json) | Intermediate | Awaiting teacher |
| P16-008 · Waltz strumming | [E196 · Waltz strumming](examples/wave4/p16-008.json) | Beginner | Awaiting teacher |
| P16-009 · Sixteenths | [E197 · Sixteenths](examples/wave4/p16-009.json) | Intermediate | Awaiting teacher |
| P16-011 · Swung strumming | [E198 · Swung strumming](examples/wave4/p16-011.json) | Beginner | Awaiting teacher |
| P16-018 · Boom chick | [E199 · Boom chick](examples/wave4/p16-018.json) | Beginner | Awaiting teacher |
| P16-026 · 6/8 ballad | [E200 · 6/8 ballad](examples/wave4/p16-026.json) | Beginner | Awaiting teacher |
| P17-001 · Thumb index | [E201 · Thumb index](examples/wave4/p17-001.json) | Beginner | Awaiting teacher |
| P17-002 · Thumb index middle | [E202 · Thumb index middle](examples/wave4/p17-002.json) | Beginner | Awaiting teacher |
| P17-003 · Ascending fingerpicking | [E203 · Ascending fingerpicking](examples/wave4/p17-003.json) | Beginner | Awaiting teacher |
| P17-004 · Descending fingerpicking | [E204 · Descending fingerpicking](examples/wave4/p17-004.json) | Beginner | Awaiting teacher |
| P17-005 · Forward reverse | [E205 · Forward reverse](examples/wave4/p17-005.json) | Beginner | Awaiting teacher |
| P17-007 · Inside out | [E206 · Inside out](examples/wave4/p17-007.json) | Intermediate | Awaiting teacher |
| P17-009 · Alternating thumb picking | [E207 · Alternating thumb picking](examples/wave4/p17-009.json) | Beginner | Awaiting teacher |
| P17-011 · Pinch | [E208 · Pinch](examples/wave4/p17-011.json) | Beginner | Awaiting teacher |
| P17-012 · Repeated treble | [E209 · Repeated treble](examples/wave4/p17-012.json) | Beginner | Awaiting teacher |
| P17-014 · Travis | [E210 · Travis](examples/wave4/p17-014.json) | Advanced | Awaiting teacher |
| P17-019 · Classical tremolo | [E211 · Classical tremolo](examples/wave4/p17-019.json) | Advanced | Awaiting teacher |
| P17-030 · Fingerpicked waltz | [E212 · Fingerpicked waltz](examples/wave4/p17-030.json) | Beginner | Awaiting teacher |

## Wave 5

| Pattern | Reference exercise | Level | Review |
|---|---|---|---|
| P23-001 · Single stroke roll | [E213 · Single stroke roll](examples/wave5/p23-001.json) | Beginner | Awaiting teacher |
| P23-002 · Single stroke four | [E214 · Single stroke four](examples/wave5/p23-002.json) | Beginner | Awaiting teacher |
| P23-003 · Single stroke seven | [E215 · Single stroke seven](examples/wave5/p23-003.json) | Intermediate | Awaiting teacher |
| P23-004 · Multiple bounce roll | [E216 · Multiple bounce roll](examples/wave5/p23-004.json) | Beginner | Awaiting teacher |
| P23-005 · Triple stroke roll | [E217 · Triple stroke roll](examples/wave5/p23-005.json) | Intermediate | Awaiting teacher |
| P23-006 · Double stroke open roll | [E218 · Double stroke open roll](examples/wave5/p23-006.json) | Beginner | Awaiting teacher |
| P23-007 · Five stroke roll | [E219 · Five stroke roll](examples/wave5/p23-007.json) | Intermediate | Awaiting teacher |
| P23-008 · Six stroke roll | [E220 · Six stroke roll](examples/wave5/p23-008.json) | Intermediate | Awaiting teacher |
| P23-009 · Seven stroke roll | [E221 · Seven stroke roll](examples/wave5/p23-009.json) | Intermediate | Awaiting teacher |
| P23-010 · Nine stroke roll | [E222 · Nine stroke roll](examples/wave5/p23-010.json) | Intermediate | Awaiting teacher |
| P23-011 · Ten stroke roll | [E223 · Ten stroke roll](examples/wave5/p23-011.json) | Intermediate | Awaiting teacher |
| P23-012 · Eleven stroke roll | [E224 · Eleven stroke roll](examples/wave5/p23-012.json) | Intermediate | Awaiting teacher |
| P23-013 · Thirteen stroke roll | [E225 · Thirteen stroke roll](examples/wave5/p23-013.json) | Advanced | Awaiting teacher |
| P23-014 · Fifteen stroke roll | [E226 · Fifteen stroke roll](examples/wave5/p23-014.json) | Advanced | Awaiting teacher |
| P23-015 · Seventeen stroke roll | [E227 · Seventeen stroke roll](examples/wave5/p23-015.json) | Advanced | Awaiting teacher |
| P23-016 · Single paradiddle | [E228 · Single paradiddle](examples/wave5/p23-016.json) | Beginner | Awaiting teacher |
| P23-017 · Double paradiddle | [E229 · Double paradiddle](examples/wave5/p23-017.json) | Intermediate | Awaiting teacher |
| P23-018 · Triple paradiddle | [E230 · Triple paradiddle](examples/wave5/p23-018.json) | Intermediate | Awaiting teacher |
| P23-019 · Single paradiddle-diddle | [E231 · Single paradiddle-diddle](examples/wave5/p23-019.json) | Intermediate | Awaiting teacher |
| P23-020 · Flam | [E232 · Flam](examples/wave5/p23-020.json) | Beginner | Awaiting teacher |
| P23-021 · Flam accent | [E233 · Flam accent](examples/wave5/p23-021.json) | Intermediate | Awaiting teacher |
| P23-022 · Flam tap | [E234 · Flam tap](examples/wave5/p23-022.json) | Intermediate | Awaiting teacher |
| P23-023 · Flamacue | [E235 · Flamacue](examples/wave5/p23-023.json) | Intermediate | Awaiting teacher |
| P23-024 · Flam paradiddle | [E236 · Flam paradiddle](examples/wave5/p23-024.json) | Intermediate | Awaiting teacher |
| P23-025 · Single flammed mill | [E237 · Single flammed mill](examples/wave5/p23-025.json) | Intermediate | Awaiting teacher |
| P23-026 · Flam paradiddle-diddle | [E238 · Flam paradiddle-diddle](examples/wave5/p23-026.json) | Intermediate | Awaiting teacher |
| P23-027 · Pataflafla | [E239 · Pataflafla](examples/wave5/p23-027.json) | Advanced | Awaiting teacher |
| P23-028 · Swiss army triplet | [E240 · Swiss army triplet](examples/wave5/p23-028.json) | Intermediate | Awaiting teacher |
| P23-029 · Inverted flam tap | [E241 · Inverted flam tap](examples/wave5/p23-029.json) | Advanced | Awaiting teacher |
| P23-030 · Flam drag | [E242 · Flam drag](examples/wave5/p23-030.json) | Intermediate | Awaiting teacher |
| P23-031 · Drag | [E243 · Drag](examples/wave5/p23-031.json) | Beginner | Awaiting teacher |
| P23-032 · Single drag tap | [E244 · Single drag tap](examples/wave5/p23-032.json) | Intermediate | Awaiting teacher |
| P23-033 · Double drag tap | [E245 · Double drag tap](examples/wave5/p23-033.json) | Intermediate | Awaiting teacher |
| P23-034 · Lesson 25 | [E246 · Lesson 25](examples/wave5/p23-034.json) | Intermediate | Awaiting teacher |
| P23-035 · Single dragadiddle | [E247 · Single dragadiddle](examples/wave5/p23-035.json) | Advanced | Awaiting teacher |
| P23-036 · Drag paradiddle 1 | [E248 · Drag paradiddle 1](examples/wave5/p23-036.json) | Intermediate | Awaiting teacher |
| P23-037 · Drag paradiddle 2 | [E249 · Drag paradiddle 2](examples/wave5/p23-037.json) | Advanced | Awaiting teacher |
| P23-038 · Single ratamacue | [E250 · Single ratamacue](examples/wave5/p23-038.json) | Intermediate | Awaiting teacher |
| P23-039 · Double ratamacue | [E251 · Double ratamacue](examples/wave5/p23-039.json) | Advanced | Awaiting teacher |
| P23-040 · Triple ratamacue | [E252 · Triple ratamacue](examples/wave5/p23-040.json) | Advanced | Awaiting teacher |

## Wave 6

| Pattern | Reference exercise | Level | Review |
|---|---|---|---|
| P22-006 · Thirty-second bursts | [E253 · Thirty-second bursts](examples/wave6/p22-006.json) | Advanced | Awaiting teacher |
| P22-010 · Quintuplets | [E254 · Quintuplets](examples/wave6/p22-010.json) | Advanced | Awaiting teacher |
| P22-011 · Sextuplets | [E255 · Sextuplets](examples/wave6/p22-011.json) | Advanced | Awaiting teacher |
| P22-012 · Septuplets | [E256 · Septuplets](examples/wave6/p22-012.json) | Advanced | Awaiting teacher |
| P22-016 · Compound long short | [E257 · Compound long short](examples/wave6/p22-016.json) | Intermediate | Awaiting teacher |
| P22-017 · Compound short long | [E258 · Compound short long](examples/wave6/p22-017.json) | Intermediate | Awaiting teacher |
| P22-032 · Barline anticipation | [E259 · Barline anticipation](examples/wave6/p22-032.json) | Intermediate | Awaiting teacher |
| P22-033 · Delayed attacks | [E260 · Delayed attacks](examples/wave6/p22-033.json) | Intermediate | Awaiting teacher |
| P22-035 · Accents in twos | [E261 · Accents in twos](examples/wave6/p22-035.json) | Intermediate | Awaiting teacher |
| P22-036 · Accents in threes | [E262 · Accents in threes](examples/wave6/p22-036.json) | Advanced | Awaiting teacher |
| P22-037 · Accents in fours | [E263 · Accents in fours](examples/wave6/p22-037.json) | Intermediate | Awaiting teacher |
| P22-038 · Accents in fives | [E264 · Accents in fives](examples/wave6/p22-038.json) | Advanced | Awaiting teacher |
| P22-039 · Accents in sevens | [E265 · Accents in sevens](examples/wave6/p22-039.json) | Advanced | Awaiting teacher |
| P22-042 · Two three three | [E266 · Two three three](examples/wave6/p22-042.json) | Intermediate | Awaiting teacher |
| P22-043 · Two two three | [E267 · Two two three](examples/wave6/p22-043.json) | Intermediate | Awaiting teacher |
| P22-044 · Three two two | [E268 · Three two two](examples/wave6/p22-044.json) | Intermediate | Awaiting teacher |
| P22-045 · Two three two | [E269 · Two three two](examples/wave6/p22-045.json) | Intermediate | Awaiting teacher |
| P22-046 · Four threes and a four | [E270 · Four threes and a four](examples/wave6/p22-046.json) | Intermediate | Awaiting teacher |
| P22-047 · Tresillo rhythm | [E271 · Tresillo](examples/wave6/p22-047.json) | Intermediate | Awaiting teacher |
| P22-048 · Cinquillo | [E272 · Cinquillo](examples/wave6/p22-048.json) | Intermediate | Awaiting teacher |
| P22-049 · Two-bar hemiola | [E273 · Two-bar hemiola](examples/wave6/p22-049.json) | Intermediate | Awaiting teacher |
| P22-050 · Displaced accents | [E274 · Displaced accents](examples/wave6/p22-050.json) | Intermediate | Awaiting teacher |
| P22-051 · Rotating accents | [E275 · Rotating accents](examples/wave6/p22-051.json) | Intermediate | Awaiting teacher |
| P22-052 · Additive note groups | [E276 · Additive note groups](examples/wave6/p22-052.json) | Intermediate | Awaiting teacher |
| P22-053 · Subtractive note groups | [E277 · Subtractive note groups](examples/wave6/p22-053.json) | Intermediate | Awaiting teacher |
| P22-054 · 2 against 3 | [E278 · 2 against 3](examples/wave6/p22-054.json) | Advanced | Awaiting teacher |
| P22-055 · 3 against 2 | [E279 · 3 against 2](examples/wave6/p22-055.json) | Advanced | Awaiting teacher |
| P22-056 · 3 against 4 | [E280 · 3 against 4](examples/wave6/p22-056.json) | Advanced | Awaiting teacher |
| P22-057 · 4 against 3 | [E281 · 4 against 3](examples/wave6/p22-057.json) | Advanced | Awaiting teacher |
| P22-058 · 5 against 4 | [E282 · 5 against 4](examples/wave6/p22-058.json) | Advanced | Awaiting teacher |
| P22-059 · Dotted eighth cross-rhythm | [E283 · Dotted eighth cross-rhythm](examples/wave6/p22-059.json) | Advanced | Awaiting teacher |
| P22-060 · Three and four eighth-note loops | [E284 · Three and four eighth-note loops](examples/wave6/p22-060.json) | Advanced | Awaiting teacher |
| P22-061 · Subdivision pyramid | [E285 · Subdivision pyramid](examples/wave6/p22-061.json) | Advanced | Awaiting teacher |
| P22-062 · Subdivision ladder | [E286 · Subdivision ladder](examples/wave6/p22-062.json) | Advanced | Awaiting teacher |
| P22-063 · Dotted eighth metric modulation | [E287 · Dotted eighth metric modulation](examples/wave6/p22-063.json) | Advanced | Awaiting teacher |
| P23-044 · Inverted paradiddles | [E288 · Inverted paradiddles](examples/wave6/p23-044.json) | Intermediate | Awaiting teacher |
| P23-045 · Reverse paradiddles | [E289 · Reverse paradiddles](examples/wave6/p23-045.json) | Intermediate | Awaiting teacher |
| P23-046 · Paradiddle permutations | [E290 · Paradiddle permutations](examples/wave6/p23-046.json) | Intermediate | Awaiting teacher |
| P23-047 · Accented singles | [E291 · Accented singles](examples/wave6/p23-047.json) | Intermediate | Awaiting teacher |
| P23-048 · Accented doubles | [E292 · Accented doubles](examples/wave6/p23-048.json) | Intermediate | Awaiting teacher |
| P23-049 · Right hand lead | [E293 · Right hand lead](examples/wave6/p23-049.json) | Intermediate | Awaiting teacher |
| P23-050 · Left hand lead | [E294 · Left hand lead](examples/wave6/p23-050.json) | Intermediate | Awaiting teacher |
| P23-051 · Hands to foot | [E295 · Hands to foot](examples/wave6/p23-051.json) | Intermediate | Awaiting teacher |
| P23-052 · Linear kit groove | [E296 · Linear kit groove](examples/wave6/p23-052.json) | Intermediate | Awaiting teacher |
| P23-053 · Kick and hand | [E297 · Kick and hand](examples/wave6/p23-053.json) | Intermediate | Awaiting teacher |
| P23-054 · Four limb coordination | [E298 · Four limb coordination](examples/wave6/p23-054.json) | Intermediate | Awaiting teacher |
| P23-055 · Around the kit | [E299 · Around the kit](examples/wave6/p23-055.json) | Intermediate | Awaiting teacher |
| P23-056 · Paradiddles over feet | [E300 · Paradiddles over feet](examples/wave6/p23-056.json) | Intermediate | Awaiting teacher |

## Wave 7

| Pattern | Reference exercise | Level | Review |
|---|---|---|---|
| P01-026 · Dominant ninth arpeggio | [E301 · Dominant ninth arpeggio](examples/wave7/p01-026.json) | Advanced | Awaiting teacher |
| P01-027 · Minor ninth arpeggio | [E302 · Minor ninth arpeggio](examples/wave7/p01-027.json) | Advanced | Awaiting teacher |
| P01-028 · Minor major ninth arpeggio | [E303 · Minor major ninth arpeggio](examples/wave7/p01-028.json) | Advanced | Awaiting teacher |
| P01-029 · Dominant eleventh arpeggio | [E304 · Dominant eleventh arpeggio](examples/wave7/p01-029.json) | Advanced | Awaiting teacher |
| P01-030 · Minor eleventh arpeggio | [E305 · Minor eleventh arpeggio](examples/wave7/p01-030.json) | Advanced | Awaiting teacher |
| P01-031 · Major 7#11 arpeggio | [E306 · Major 7#11 arpeggio](examples/wave7/p01-031.json) | Advanced | Awaiting teacher |
| P01-032 · Major thirteenth arpeggio | [E307 · Major thirteenth arpeggio](examples/wave7/p01-032.json) | Advanced | Awaiting teacher |
| P01-033 · Dominant thirteenth arpeggio | [E308 · Dominant thirteenth arpeggio](examples/wave7/p01-033.json) | Advanced | Awaiting teacher |
| P01-034 · Minor thirteenth arpeggio | [E309 · Minor thirteenth arpeggio](examples/wave7/p01-034.json) | Advanced | Awaiting teacher |
| P01-035 · Dominant 7b9 arpeggio | [E310 · Dominant 7b9 arpeggio](examples/wave7/p01-035.json) | Advanced | Awaiting teacher |
| P01-036 · Dominant 7#9 arpeggio | [E311 · Dominant 7#9 arpeggio](examples/wave7/p01-036.json) | Advanced | Awaiting teacher |
| P01-037 · Dominant 7b13 arpeggio | [E312 · Dominant 7b13 arpeggio](examples/wave7/p01-037.json) | Advanced | Awaiting teacher |
| P01-038 · Dominant 7#11 arpeggio | [E313 · Dominant 7#11 arpeggio](examples/wave7/p01-038.json) | Advanced | Awaiting teacher |
| P01-039 · Continuous arpeggio inversions | [E314 · Continuous arpeggio inversions](examples/wave7/p01-039.json) | Intermediate | Awaiting teacher |
| P01-040 · Open-position arpeggio | [E315 · Open-position arpeggio](examples/wave7/p01-040.json) | Intermediate | Awaiting teacher |
| P01-041 · Spread triad arpeggios | [E316 · Spread triad arpeggios](examples/wave7/p01-041.json) | Intermediate | Awaiting teacher |
| P01-042 · Diatonic arpeggios through a key | [E317 · Diatonic arpeggios through a key](examples/wave7/p01-042.json) | Intermediate | Awaiting teacher |
| P02-014 · Alternating root broken chord | [E318 · Alternating root broken chord](examples/wave7/p02-014.json) | Intermediate | Awaiting teacher |
| P02-015 · Alternating octave broken chord | [E319 · Alternating octave broken chord](examples/wave7/p02-015.json) | Intermediate | Awaiting teacher |
| P02-017 · Alternating seventh broken chord | [E320 · Alternating seventh broken chord](examples/wave7/p02-017.json) | Intermediate | Awaiting teacher |
| P03-021 · Expanding scale cells | [E321 · Expanding scale cells](examples/wave7/p03-021.json) | Intermediate | Awaiting teacher |
| P03-022 · Contracting scale cells | [E322 · Contracting scale cells](examples/wave7/p03-022.json) | Intermediate | Awaiting teacher |
| P03-023 · Displaced three-note cells | [E323 · Displaced three-note cells](examples/wave7/p03-023.json) | Intermediate | Awaiting teacher |
| P03-024 · Displaced four-note cells | [E324 · Displaced four-note cells](examples/wave7/p03-024.json) | Intermediate | Awaiting teacher |
| P04-011 · Harmonic thirds | [E325 · Harmonic thirds](examples/wave7/p04-011.json) | Intermediate | Awaiting teacher |
| P04-012 · Harmonic tenths | [E326 · Harmonic tenths](examples/wave7/p04-012.json) | Intermediate | Awaiting teacher |
| P04-013 · Parallel motion | [E327 · Parallel motion](examples/wave7/p04-013.json) | Intermediate | Awaiting teacher |
| P04-014 · Contrary motion | [E328 · Contrary motion](examples/wave7/p04-014.json) | Intermediate | Awaiting teacher |
| P04-015 · Expanding intervals | [E329 · Expanding intervals](examples/wave7/p04-015.json) | Intermediate | Awaiting teacher |
| P04-016 · Contracting intervals | [E330 · Contracting intervals](examples/wave7/p04-016.json) | Intermediate | Awaiting teacher |
| P04-017 · Thirds and fourths | [E331 · Thirds and fourths](examples/wave7/p04-017.json) | Intermediate | Awaiting teacher |
| P04-018 · Thirds and fifths | [E332 · Thirds and fifths](examples/wave7/p04-018.json) | Intermediate | Awaiting teacher |
| P04-019 · Fourths and fifths | [E333 · Fourths and fifths](examples/wave7/p04-019.json) | Intermediate | Awaiting teacher |
| P04-020 · Seconds and thirds | [E334 · Seconds and thirds](examples/wave7/p04-020.json) | Intermediate | Awaiting teacher |
| P04-021 · Interval chains | [E335 · Interval chains](examples/wave7/p04-021.json) | Intermediate | Awaiting teacher |
| P04-022 · Inversion pairs | [E336 · Inversion pairs](examples/wave7/p04-022.json) | Intermediate | Awaiting teacher |
| P04-023 · Fixed chromatic intervals | [E337 · Fixed chromatic intervals](examples/wave7/p04-023.json) | Intermediate | Awaiting teacher |
| P04-024 · Major third cycle | [E338 · Major third cycle](examples/wave7/p04-024.json) | Intermediate | Awaiting teacher |
| P04-025 · Minor third cycle | [E339 · Minor third cycle](examples/wave7/p04-025.json) | Intermediate | Awaiting teacher |
| P04-026 · Fourth cycle | [E340 · Fourth cycle](examples/wave7/p04-026.json) | Intermediate | Awaiting teacher |
| P04-027 · Fifth cycle | [E341 · Fifth cycle](examples/wave7/p04-027.json) | Intermediate | Awaiting teacher |
| P04-028 · Tritone cycle | [E342 · Tritone cycle](examples/wave7/p04-028.json) | Intermediate | Awaiting teacher |
| P05-013 · Middle anchor five-finger study | [E343 · Middle anchor five-finger study](examples/wave7/p05-013.json) | Beginner | Awaiting teacher |
| P05-014 · Repeated pairs five-finger study | [E344 · Repeated pairs five-finger study](examples/wave7/p05-014.json) | Beginner | Awaiting teacher |
| P05-015 · Repeated triples five-finger study | [E345 · Repeated triples five-finger study](examples/wave7/p05-015.json) | Beginner | Awaiting teacher |
| P05-016 · Outside in five-finger study | [E346 · Outside in five-finger study](examples/wave7/p05-016.json) | Beginner | Awaiting teacher |
| P05-017 · Inside out five-finger study | [E347 · Inside out five-finger study](examples/wave7/p05-017.json) | Beginner | Awaiting teacher |
| P05-018 · Pyramid five-finger study | [E348 · Pyramid five-finger study](examples/wave7/p05-018.json) | Beginner | Awaiting teacher |
| P05-020 · Minor five-note study | [E349 · Minor five-note study](examples/wave7/p05-020.json) | Beginner | Awaiting teacher |
| P06-006 · Triad inversion cycle | [E350 · Triad inversion cycle](examples/wave7/p06-006.json) | Intermediate | Awaiting teacher |
| P06-007 · Closest triad inversions | [E351 · Closest triad inversions](examples/wave7/p06-007.json) | Intermediate | Awaiting teacher |
| P06-008 · Parallel major triads | [E352 · Parallel major triads](examples/wave7/p06-008.json) | Intermediate | Awaiting teacher |
| P06-009 · Parallel minor triads | [E353 · Parallel minor triads](examples/wave7/p06-009.json) | Intermediate | Awaiting teacher |
| P06-010 · Chromatic ascending triads | [E354 · Chromatic ascending triads](examples/wave7/p06-010.json) | Intermediate | Awaiting teacher |
| P06-011 · Chromatic descending triads | [E355 · Chromatic descending triads](examples/wave7/p06-011.json) | Intermediate | Awaiting teacher |
| P06-012 · Triads around the circle of fourths | [E356 · Triads around the circle of fourths](examples/wave7/p06-012.json) | Intermediate | Awaiting teacher |
| P06-013 · Triads around the circle of fifths | [E357 · Triads around the circle of fifths](examples/wave7/p06-013.json) | Intermediate | Awaiting teacher |
| P06-014 · Relative major and minor triads | [E358 · Relative major and minor triads](examples/wave7/p06-014.json) | Intermediate | Awaiting teacher |
| P06-015 · Parallel major and minor pairs | [E359 · Parallel major and minor pairs](examples/wave7/p06-015.json) | Intermediate | Awaiting teacher |
| P06-016 · Alternating triad qualities | [E360 · Alternating triad qualities](examples/wave7/p06-016.json) | Intermediate | Awaiting teacher |
| P06-018 · Closed triads | [E361 · Closed triads](examples/wave7/p06-018.json) | Intermediate | Awaiting teacher |
| P06-019 · Spread triads | [E362 · Spread triads](examples/wave7/p06-019.json) | Intermediate | Awaiting teacher |
| P06-020 · Triad pairs | [E363 · Triad pairs](examples/wave7/p06-020.json) | Intermediate | Awaiting teacher |
| P06-021 · Upper-structure triad | [E364 · Upper-structure triad](examples/wave7/p06-021.json) | Intermediate | Awaiting teacher |
| P06-022 · Triads over a pedal note | [E365 · Triads over a pedal note](examples/wave7/p06-022.json) | Intermediate | Awaiting teacher |
| P08-009 · Descending pentatonic pairs | [E366 · Descending pentatonic pairs](examples/wave7/p08-009.json) | Intermediate | Awaiting teacher |
| P08-010 · Pentatonic triplet sequences | [E367 · Pentatonic triplet sequences](examples/wave7/p08-010.json) | Intermediate | Awaiting teacher |
| P08-011 · Pentatonic four-note cells | [E368 · Pentatonic four-note cells](examples/wave7/p08-011.json) | Intermediate | Awaiting teacher |
| P08-012 · Pentatonic string pairs | [E369 · Pentatonic string pairs](examples/wave7/p08-012.json) | Intermediate | Awaiting teacher |
| P08-013 · Pentatonic box sequences | [E370 · Pentatonic box sequences](examples/wave7/p08-013.json) | Intermediate | Awaiting teacher |
| P08-014 · Pentatonic position shift | [E371 · Pentatonic position shift](examples/wave7/p08-014.json) | Intermediate | Awaiting teacher |
| P08-015 · Connecting pentatonic boxes | [E372 · Connecting pentatonic boxes](examples/wave7/p08-015.json) | Intermediate | Awaiting teacher |
| P08-016 · Pentatonic octave displacement | [E373 · Pentatonic octave displacement](examples/wave7/p08-016.json) | Intermediate | Awaiting teacher |
| P08-017 · Major and minor pentatonic interchange | [E374 · Major and minor pentatonic interchange](examples/wave7/p08-017.json) | Intermediate | Awaiting teacher |
| P08-018 · Pentatonic double stops | [E375 · Pentatonic double stops](examples/wave7/p08-018.json) | Intermediate | Awaiting teacher |
| P08-019 · Pentatonic fourths | [E376 · Pentatonic fourths](examples/wave7/p08-019.json) | Intermediate | Awaiting teacher |
| P08-020 · Pentatonic pedal note | [E377 · Pentatonic pedal note](examples/wave7/p08-020.json) | Intermediate | Awaiting teacher |
| P08-021 · Pentatonic call and response | [E378 · Pentatonic call and response](examples/wave7/p08-021.json) | Intermediate | Awaiting teacher |
| P08-022 · Pentatonic chord-tone targets | [E379 · Pentatonic chord-tone targets](examples/wave7/p08-022.json) | Intermediate | Awaiting teacher |
| P09-007 · Blues curl | [E380 · Blues curl](examples/wave7/p09-007.json) | Intermediate | Awaiting teacher |
| P09-008 · Blues turnaround | [E381 · Blues turnaround](examples/wave7/p09-008.json) | Intermediate | Awaiting teacher |
| P09-009 · Descending chromatic blues turnaround | [E382 · Descending chromatic blues turnaround](examples/wave7/p09-009.json) | Intermediate | Awaiting teacher |
| P09-010 · Ascending chromatic blues turnaround | [E383 · Ascending chromatic blues turnaround](examples/wave7/p09-010.json) | Intermediate | Awaiting teacher |
| P09-011 · Blues turnaround in contrary motion | [E384 · Blues turnaround in contrary motion](examples/wave7/p09-011.json) | Intermediate | Awaiting teacher |
| P09-014 · Walking blues | [E385 · Walking blues](examples/wave7/p09-014.json) | Intermediate | Awaiting teacher |
| P09-016 · Blues dominant seventh fills | [E386 · Blues dominant seventh fills](examples/wave7/p09-016.json) | Intermediate | Awaiting teacher |
| P09-017 · Blues double stops | [E387 · Blues double stops](examples/wave7/p09-017.json) | Intermediate | Awaiting teacher |
| P09-018 · Blues sixths | [E388 · Blues sixths](examples/wave7/p09-018.json) | Intermediate | Awaiting teacher |
| P09-019 · Blues thirds | [E389 · Blues thirds](examples/wave7/p09-019.json) | Intermediate | Awaiting teacher |
| P09-021 · Blues question and answer | [E390 · Blues question and answer](examples/wave7/p09-021.json) | Intermediate | Awaiting teacher |
| P09-022 · Blues chord-tone targeting | [E391 · Blues chord-tone targeting](examples/wave7/p09-022.json) | Intermediate | Awaiting teacher |
| P09-023 · Blues sequences over changes | [E392 · Blues sequences over changes](examples/wave7/p09-023.json) | Intermediate | Awaiting teacher |
| P09-024 · Blues minor resolutions | [E393 · Blues minor resolutions](examples/wave7/p09-024.json) | Intermediate | Awaiting teacher |
| P09-025 · Gospel movement | [E394 · Gospel movement](examples/wave7/p09-025.json) | Intermediate | Awaiting teacher |
| P10-011 · Chromatic reverse enclosure | [E395 · Chromatic reverse enclosure](examples/wave7/p10-011.json) | Intermediate | Awaiting teacher |
| P10-012 · Chromatic passing tones | [E396 · Chromatic passing tones](examples/wave7/p10-012.json) | Beginner | Awaiting teacher |
| P10-013 · Chromatic side-slip | [E397 · Chromatic side-slip](examples/wave7/p10-013.json) | Intermediate | Awaiting teacher |
| P10-014 · Chromatic thirds | [E398 · Chromatic thirds](examples/wave7/p10-014.json) | Intermediate | Awaiting teacher |
| P10-015 · Chromatic fourths | [E399 · Chromatic fourths](examples/wave7/p10-015.json) | Intermediate | Awaiting teacher |
| P10-016 · Chromatic sixths | [E400 · Chromatic sixths](examples/wave7/p10-016.json) | Intermediate | Awaiting teacher |
| P10-017 · Chromatic octaves | [E401 · Chromatic octaves](examples/wave7/p10-017.json) | Intermediate | Awaiting teacher |
| P10-018 · Chromatic triads up | [E402 · Chromatic triads up](examples/wave7/p10-018.json) | Intermediate | Awaiting teacher |
| P10-019 · Chromatic triads down | [E403 · Chromatic triads down](examples/wave7/p10-019.json) | Intermediate | Awaiting teacher |
| P10-020 · Chromatic four-note groups | [E404 · Chromatic four-note groups](examples/wave7/p10-020.json) | Intermediate | Awaiting teacher |
| P10-021 · Chromatic wedge | [E405 · Chromatic wedge](examples/wave7/p10-021.json) | Intermediate | Awaiting teacher |
| P10-022 · Chromatic expansion and contraction | [E406 · Chromatic expansion and contraction](examples/wave7/p10-022.json) | Intermediate | Awaiting teacher |
| P10-023 · Chromatic approaches to chord tones | [E407 · Chromatic approaches to chord tones](examples/wave7/p10-023.json) | Intermediate | Awaiting teacher |
| P10-024 · Chromatic approaches to scale degrees | [E408 · Chromatic approaches to scale degrees](examples/wave7/p10-024.json) | Intermediate | Awaiting teacher |
| P10-025 · Chromatic alternating approaches | [E409 · Chromatic alternating approaches](examples/wave7/p10-025.json) | Intermediate | Awaiting teacher |
| P11-015 · Ascending neighbour digital cell | [E410 · Ascending neighbour digital cell](examples/wave7/p11-015.json) | Beginner | Awaiting teacher |
| P11-016 · Descending neighbour digital cell | [E411 · Descending neighbour digital cell](examples/wave7/p11-016.json) | Beginner | Awaiting teacher |
| P11-017 · Leap and resolve digital cell | [E412 · Leap and resolve digital cell](examples/wave7/p11-017.json) | Beginner | Awaiting teacher |
| P11-018 · Enclosure digital cell | [E413 · Enclosure digital cell](examples/wave7/p11-018.json) | Beginner | Awaiting teacher |
| P11-019 · Tonic resolution digital cell | [E414 · Tonic resolution digital cell](examples/wave7/p11-019.json) | Beginner | Awaiting teacher |

## Wave 8

| Pattern | Reference exercise | Level | Review |
|---|---|---|---|
| P07-002 · Diatonic ninth arpeggios | [E415 · Diatonic ninth arpeggios](examples/wave8/p07-002.json) | Intermediate | Awaiting teacher |
| P07-003 · Seventh-chord inversion cycle | [E416 · Seventh-chord inversion cycle](examples/wave8/p07-003.json) | Intermediate | Awaiting teacher |
| P07-004 · Seventh arpeggio permutations | [E417 · Seventh arpeggio permutations](examples/wave8/p07-004.json) | Intermediate | Awaiting teacher |
| P07-005 · Rootless ninth arpeggios | [E418 · Rootless ninth arpeggios](examples/wave8/p07-005.json) | Intermediate | Awaiting teacher |
| P07-006 · Guide-tone line | [E419 · Guide-tone line](examples/wave8/p07-006.json) | Intermediate | Awaiting teacher |
| P07-007 · Voice-led thirds and sevenths | [E420 · Voice-led thirds and sevenths](examples/wave8/p07-007.json) | Intermediate | Awaiting teacher |
| P07-008 · Third, seventh and ninth | [E421 · Third, seventh and ninth](examples/wave8/p07-008.json) | Intermediate | Awaiting teacher |
| P07-009 · Seventh, third and thirteenth | [E422 · Seventh, third and thirteenth](examples/wave8/p07-009.json) | Intermediate | Awaiting teacher |
| P07-010 · Alternating shell voicings | [E423 · Alternating shell voicings](examples/wave8/p07-010.json) | Intermediate | Awaiting teacher |
| P07-011 · Root–third–seventh voicings | [E424 · Root–third–seventh voicings](examples/wave8/p07-011.json) | Intermediate | Awaiting teacher |
| P07-012 · Root–seventh–third voicings | [E425 · Root–seventh–third voicings](examples/wave8/p07-012.json) | Intermediate | Awaiting teacher |
| P07-013 · Drop 2 major seventh | [E426 · Drop 2 major seventh](examples/wave8/p07-013.json) | Intermediate | Awaiting teacher |
| P07-014 · Drop 3 major seventh | [E427 · Drop 3 major seventh](examples/wave8/p07-014.json) | Intermediate | Awaiting teacher |
| P07-015 · Drop 2 and 4 major seventh | [E428 · Drop 2 and 4 major seventh](examples/wave8/p07-015.json) | Intermediate | Awaiting teacher |
| P07-016 · Diatonic quartal stacks | [E429 · Diatonic quartal stacks](examples/wave8/p07-016.json) | Intermediate | Awaiting teacher |
| P07-017 · Diatonic quintal stacks | [E430 · Diatonic quintal stacks](examples/wave8/p07-017.json) | Intermediate | Awaiting teacher |
| P07-018 · Upper structures over C7 | [E431 · Upper structures over C7](examples/wave8/p07-018.json) | Advanced | Awaiting teacher |
| P07-019 · Common-tone voice leading | [E432 · Common-tone voice leading](examples/wave8/p07-019.json) | Intermediate | Awaiting teacher |
| P07-020 · Contrary outer voices | [E433 · Contrary outer voices](examples/wave8/p07-020.json) | Intermediate | Awaiting teacher |
| P07-021 · Chromatic inner voice in minor | [E434 · Chromatic inner voice in minor](examples/wave8/p07-021.json) | Intermediate | Awaiting teacher |
| P07-022 · Diatonic descending bass | [E435 · Diatonic descending bass](examples/wave8/p07-022.json) | Intermediate | Awaiting teacher |
| P07-023 · Dominant resolutions around fourths | [E436 · Dominant resolutions around fourths](examples/wave8/p07-023.json) | Intermediate | Awaiting teacher |
| P07-024 · Diminished passing chords | [E437 · Diminished passing chords](examples/wave8/p07-024.json) | Intermediate | Awaiting teacher |
| P07-025 · Chromatic approach chords from above | [E438 · Chromatic approach chords from above](examples/wave8/p07-025.json) | Advanced | Awaiting teacher |
| P12-001 · Descending major bebop scale | [E439 · Descending major bebop scale](examples/wave8/p12-001.json) | Intermediate | Awaiting teacher |
| P12-002 · Descending dominant bebop scale | [E440 · Descending dominant bebop scale](examples/wave8/p12-002.json) | Intermediate | Awaiting teacher |
| P12-003 · Descending Dorian bebop scale | [E441 · Descending Dorian bebop scale](examples/wave8/p12-003.json) | Intermediate | Awaiting teacher |
| P12-004 · Passing tones through C7 | [E442 · Passing tones through C7](examples/wave8/p12-004.json) | Intermediate | Awaiting teacher |
| P12-005 · Strong-beat targets on G7 | [E443 · Strong-beat targets on G7](examples/wave8/p12-005.json) | Intermediate | Awaiting teacher |
| P12-006 · Enclose the root, third and fifth | [E444 · Enclose the root, third and fifth](examples/wave8/p12-006.json) | Intermediate | Awaiting teacher |
| P12-007 · Enclosure delayed to beat two | [E445 · Enclosure delayed to beat two](examples/wave8/p12-007.json) | Intermediate | Awaiting teacher |
| P12-008 · Double chromatic approaches | [E446 · Double chromatic approaches](examples/wave8/p12-008.json) | Intermediate | Awaiting teacher |
| P12-009 · Diatonic enclosures | [E447 · Diatonic enclosures](examples/wave8/p12-009.json) | Intermediate | Awaiting teacher |
| P12-010 · Mixed enclosures | [E448 · Mixed enclosures](examples/wave8/p12-010.json) | Advanced | Awaiting teacher |
| P12-011 · Arpeggio up, scale down | [E449 · Arpeggio up, scale down](examples/wave8/p12-011.json) | Intermediate | Awaiting teacher |
| P12-012 · Scale up, arpeggio down | [E450 · Scale up, arpeggio down](examples/wave8/p12-012.json) | Intermediate | Awaiting teacher |
| P12-013 · Descending diatonic seventh arpeggios | [E451 · Descending diatonic seventh arpeggios](examples/wave8/p12-013.json) | Intermediate | Awaiting teacher |
| P12-014 · Ninth resolving to the root | [E452 · Ninth resolving to the root](examples/wave8/p12-014.json) | Advanced | Awaiting teacher |
| P12-015 · Flat ninth falling to the fifth | [E453 · Flat ninth falling to the fifth](examples/wave8/p12-015.json) | Advanced | Awaiting teacher |
| P12-016 · Guide tones across the barline | [E454 · Guide tones across the barline](examples/wave8/p12-016.json) | Advanced | Awaiting teacher |
| P12-017 · Major ii–V–I bebop line | [E455 · Major ii–V–I bebop line](examples/wave8/p12-017.json) | Advanced | Awaiting teacher |
| P12-018 · Minor ii–V–i bebop line | [E456 · Minor ii–V–i bebop line](examples/wave8/p12-018.json) | Advanced | Awaiting teacher |
| P12-019 · Descending ii–V cells | [E457 · Descending ii–V cells](examples/wave8/p12-019.json) | Advanced | Awaiting teacher |
| P12-020 · Bebop turnaround through VI7 | [E458 · Bebop turnaround through VI7](examples/wave8/p12-020.json) | Advanced | Awaiting teacher |
| P12-021 · Tritone-substitute line | [E459 · Tritone-substitute line](examples/wave8/p12-021.json) | Advanced | Awaiting teacher |
| P12-022 · Altered dominant line | [E460 · Altered dominant line](examples/wave8/p12-022.json) | Advanced | Awaiting teacher |
| P12-023 · Half–whole diminished dominant | [E461 · Half–whole diminished dominant](examples/wave8/p12-023.json) | Advanced | Awaiting teacher |
| P12-024 · Whole-tone dominant line | [E462 · Whole-tone dominant line](examples/wave8/p12-024.json) | Advanced | Awaiting teacher |
| P12-025 · C and D triad pairs | [E463 · C and D triad pairs](examples/wave8/p12-025.json) | Advanced | Awaiting teacher |
| P12-026 · A and E-flat upper triads | [E464 · A and E-flat upper triads](examples/wave8/p12-026.json) | Advanced | Awaiting teacher |
| P12-027 · Major-third cycle through three tonics | [E465 · Major-third cycle through three tonics](examples/wave8/p12-027.json) | Advanced | Awaiting teacher |
| P12-028 · Four approaches to E | [E466 · Four approaches to E](examples/wave8/p12-028.json) | Advanced | Awaiting teacher |
| P12-029 · Three-beat motif across four | [E467 · Three-beat motif across four](examples/wave8/p12-029.json) | Advanced | Awaiting teacher |
| P13-001 · Tonic between scale notes | [E468 · Tonic between scale notes](examples/wave8/p13-001.json) | Beginner | Awaiting teacher |
| P13-002 · Dominant anchor | [E469 · Dominant anchor](examples/wave8/p13-002.json) | Beginner | Awaiting teacher |
| P13-003 · Upper tonic anchor | [E470 · Upper tonic anchor](examples/wave8/p13-003.json) | Beginner | Awaiting teacher |
| P13-004 · Tonic and dominant alternation | [E471 · Tonic and dominant alternation](examples/wave8/p13-004.json) | Beginner | Awaiting teacher |
| P13-005 · Moving upper notes over tonic | [E472 · Moving upper notes over tonic](examples/wave8/p13-005.json) | Beginner | Awaiting teacher |
| P13-006 · Moving lower notes under upper tonic | [E473 · Moving lower notes under upper tonic](examples/wave8/p13-006.json) | Beginner | Awaiting teacher |
| P13-007 · Broken fifth with octave | [E474 · Broken fifth with octave](examples/wave8/p13-007.json) | Beginner | Awaiting teacher |
| P13-008 · Three-note ostinato in 3/4 | [E475 · Three-note ostinato in 3/4](examples/wave8/p13-008.json) | Beginner | Awaiting teacher |
| P13-009 · Four-note ostinato | [E476 · Four-note ostinato](examples/wave8/p13-009.json) | Beginner | Awaiting teacher |
| P13-010 · Held tonic bass | [E477 · Held tonic bass](examples/wave8/p13-010.json) | Intermediate | Awaiting teacher |
| P13-011 · Held top note | [E478 · Held top note](examples/wave8/p13-011.json) | Intermediate | Awaiting teacher |
| P13-012 · Double pedal beneath melody | [E479 · Double pedal beneath melody](examples/wave8/p13-012.json) | Intermediate | Awaiting teacher |
| P13-013 · Rhythmic tonic pedal | [E480 · Rhythmic tonic pedal](examples/wave8/p13-013.json) | Intermediate | Awaiting teacher |
| P13-014 · Four-bar melody over a drone | [E481 · Four-bar melody over a drone](examples/wave8/p13-014.json) | Intermediate | Awaiting teacher |
| P13-015 · Triads over a tonic drone | [E482 · Triads over a tonic drone](examples/wave8/p13-015.json) | Intermediate | Awaiting teacher |
| P13-016 · Arpeggios over a tonic drone | [E483 · Arpeggios over a tonic drone](examples/wave8/p13-016.json) | Intermediate | Awaiting teacher |
| P13-017 · Dorian vamp over a D drone | [E484 · Dorian vamp over a D drone](examples/wave8/p13-017.json) | Intermediate | Awaiting teacher |
| P13-018 · Bass ostinato under changing chords | [E485 · Bass ostinato under changing chords](examples/wave8/p13-018.json) | Intermediate | Awaiting teacher |
| P13-019 · Repeating inner eighths | [E486 · Repeating inner eighths](examples/wave8/p13-019.json) | Advanced | Awaiting teacher |
| P13-020 · Offbeat ostinato | [E487 · Offbeat ostinato](examples/wave8/p13-020.json) | Intermediate | Awaiting teacher |
| P13-021 · Additive ostinato | [E488 · Additive ostinato](examples/wave8/p13-021.json) | Beginner | Awaiting teacher |
| P13-022 · Evolving ostinato | [E489 · Evolving ostinato](examples/wave8/p13-022.json) | Beginner | Awaiting teacher |

## Wave 9

| Pattern | Reference exercise | Level | Review |
|---|---|---|---|
| P14-002 · Repeated root quarters | [E490 · Repeated root quarters](examples/wave9/p14-002.json) | Beginner | Awaiting teacher |
| P14-006 · Root, octave and fifth | [E491 · Root, octave and fifth](examples/wave9/p14-006.json) | Beginner | Awaiting teacher |
| P14-008 · Root, fifth, third, fifth | [E492 · Root, fifth, third, fifth](examples/wave9/p14-008.json) | Beginner | Awaiting teacher |
| P14-009 · Root and fifth in half notes | [E493 · Root and fifth in half notes](examples/wave9/p14-009.json) | Beginner | Awaiting teacher |
| P14-010 · Alternating bass with lower fifth | [E494 · Alternating bass with lower fifth](examples/wave9/p14-010.json) | Beginner | Awaiting teacher |
| P14-011 · Root and octave jumps | [E495 · Root and octave jumps](examples/wave9/p14-011.json) | Beginner | Awaiting teacher |
| P14-012 · Octave-displaced scale | [E496 · Octave-displaced scale](examples/wave9/p14-012.json) | Intermediate | Awaiting teacher |
| P14-013 · Walking quarters through ii–V–I | [E497 · Walking quarters through ii–V–I](examples/wave9/p14-013.json) | Intermediate | Awaiting teacher |
| P14-017 · Arpeggios in walking time | [E498 · Arpeggios in walking time](examples/wave9/p14-017.json) | Intermediate | Awaiting teacher |
| P14-018 · Scalar walking through ii–V–I | [E499 · Scalar walking through ii–V–I](examples/wave9/p14-018.json) | Intermediate | Awaiting teacher |
| P14-020 · Root, second, third and approach | [E500 · Root, second, third and approach](examples/wave9/p14-020.json) | Intermediate | Awaiting teacher |
| P14-021 · Chord-tone walking with changing order | [E501 · Chord-tone walking with changing order](examples/wave9/p14-021.json) | Intermediate | Awaiting teacher |
| P14-022 · Semitone approach from below | [E502 · Semitone approach from below](examples/wave9/p14-022.json) | Intermediate | Awaiting teacher |
| P14-023 · Semitone approach from above | [E503 · Semitone approach from above](examples/wave9/p14-023.json) | Intermediate | Awaiting teacher |
| P14-024 · Two chromatic steps into the root | [E504 · Two chromatic steps into the root](examples/wave9/p14-024.json) | Intermediate | Awaiting teacher |
| P14-025 · Diatonic approaches to roots | [E505 · Diatonic approaches to roots](examples/wave9/p14-025.json) | Intermediate | Awaiting teacher |
| P14-026 · Passing notes between bass roots | [E506 · Passing notes between bass roots](examples/wave9/p14-026.json) | Intermediate | Awaiting teacher |
| P14-027 · Leading tones into bass roots | [E507 · Leading tones into bass roots](examples/wave9/p14-027.json) | Intermediate | Awaiting teacher |
| P14-028 · Common tones across bass changes | [E508 · Common tones across bass changes](examples/wave9/p14-028.json) | Intermediate | Awaiting teacher |
| P14-032 · Three-attack pop bass | [E509 · Three-attack pop bass](examples/wave9/p14-032.json) | Beginner | Awaiting teacher |
| P14-034 · Funk sixteenths with dead notes | [E510 · Funk sixteenths with dead notes](examples/wave9/p14-034.json) | Advanced | Awaiting teacher |
| P14-035 · One-drop bass exercise | [E511 · One-drop bass exercise](examples/wave9/p14-035.json) | Intermediate | Awaiting teacher |
| P14-036 · Ska walking eighths | [E512 · Ska walking eighths](examples/wave9/p14-036.json) | Intermediate | Awaiting teacher |
| P14-037 · Country bass and walk-ups | [E513 · Country bass and walk-ups](examples/wave9/p14-037.json) | Intermediate | Awaiting teacher |
| P14-038 · Rockabilly walking and slap clicks | [E514 · Rockabilly walking and slap clicks](examples/wave9/p14-038.json) | Advanced | Awaiting teacher |
| P14-040 · Samba root–fifth study | [E515 · Samba root–fifth study](examples/wave9/p14-040.json) | Intermediate | Awaiting teacher |
| P14-041 · Tumbao bass anticipation | [E516 · Tumbao bass anticipation](examples/wave9/p14-041.json) | Advanced | Awaiting teacher |
| P14-043 · Gospel walk-up to IV | [E517 · Gospel walk-up to IV](examples/wave9/p14-043.json) | Intermediate | Awaiting teacher |
| P14-044 · Gospel walk-down through I–vi–IV–V | [E518 · Gospel walk-down through I–vi–IV–V](examples/wave9/p14-044.json) | Intermediate | Awaiting teacher |
| P14-045 · Minor lament bass | [E519 · Minor lament bass](examples/wave9/p14-045.json) | Intermediate | Awaiting teacher |
| P14-046 · Tonic bass pedal under changes | [E520 · Tonic bass pedal under changes](examples/wave9/p14-046.json) | Beginner | Awaiting teacher |
| P14-047 · Bass ostinato over three chords | [E521 · Bass ostinato over three chords](examples/wave9/p14-047.json) | Intermediate | Awaiting teacher |
| P14-048 · Slap and pop octaves | [E522 · Slap and pop octaves](examples/wave9/p14-048.json) | Advanced | Awaiting teacher |
| P14-049 · Dead-note bass groove | [E523 · Dead-note bass groove](examples/wave9/p14-049.json) | Intermediate | Awaiting teacher |
| P15-002 · One bass note under each chord | [E524 · One bass note under each chord](examples/wave9/p15-002.json) | Beginner | Awaiting teacher |
| P15-004 · Alternating keyboard bass and chords | [E525 · Alternating keyboard bass and chords](examples/wave9/p15-004.json) | Beginner | Awaiting teacher |
| P15-005 · Root and fifth beneath keyboard chords | [E526 · Root and fifth beneath keyboard chords](examples/wave9/p15-005.json) | Beginner | Awaiting teacher |
| P15-008 · Alberti bass with a melody | [E527 · Alberti bass with a melody](examples/wave9/p15-008.json) | Intermediate | Awaiting teacher |
| P15-009 · Broken tenths in the left hand | [E528 · Broken tenths in the left hand](examples/wave9/p15-009.json) | Intermediate | Awaiting teacher |
| P15-010 · Walking left hand with jazz shells | [E529 · Walking left hand with jazz shells](examples/wave9/p15-010.json) | Intermediate | Awaiting teacher |
| P15-016 · Open left-hand arpeggios | [E530 · Open left-hand arpeggios](examples/wave9/p15-016.json) | Intermediate | Awaiting teacher |
| P15-018 · Syncopated keyboard bass | [E531 · Syncopated keyboard bass](examples/wave9/p15-018.json) | Intermediate | Awaiting teacher |
| P15-019 · Keyboard tonic pedal | [E532 · Keyboard tonic pedal](examples/wave9/p15-019.json) | Beginner | Awaiting teacher |
| P15-022 · Four-beat hand alternation | [E533 · Four-beat hand alternation](examples/wave9/p15-022.json) | Beginner | Awaiting teacher |
| P15-023 · Arpeggio divided between hands | [E534 · Arpeggio divided between hands](examples/wave9/p15-023.json) | Intermediate | Awaiting teacher |
| P15-024 · Hand over hand through three octaves | [E535 · Hand over hand through three octaves](examples/wave9/p15-024.json) | Advanced | Awaiting teacher |
| P15-025 · Eight-beat tune with held chords | [E536 · Eight-beat tune with held chords](examples/wave9/p15-025.json) | Beginner | Awaiting teacher |
| P15-026 · Eight-beat tune over broken chords | [E537 · Eight-beat tune over broken chords](examples/wave9/p15-026.json) | Intermediate | Awaiting teacher |
| P15-027 · Eight-beat tune with independent bass | [E538 · Eight-beat tune with independent bass](examples/wave9/p15-027.json) | Intermediate | Awaiting teacher |
| P15-028 · Eight-beat chordal melody | [E539 · Eight-beat chordal melody](examples/wave9/p15-028.json) | Intermediate | Awaiting teacher |
| P15-029 · Four-way close keyboard voicings | [E540 · Four-way close keyboard voicings](examples/wave9/p15-029.json) | Advanced | Awaiting teacher |
| P15-030 · Gospel keyboard passing chords | [E541 · Gospel keyboard passing chords](examples/wave9/p15-030.json) | Advanced | Awaiting teacher |
| P15-032 · Pop piano eighths | [E542 · Pop piano eighths](examples/wave9/p15-032.json) | Intermediate | Awaiting teacher |
| P15-033 · Rock piano with driving fifths | [E543 · Rock piano with driving fifths](examples/wave9/p15-033.json) | Intermediate | Awaiting teacher |
| P15-035 · Rootless A and B jazz voicings | [E544 · Rootless A and B jazz voicings](examples/wave9/p15-035.json) | Advanced | Awaiting teacher |
| P15-036 · Bossa nova keyboard comping | [E545 · Bossa nova keyboard comping](examples/wave9/p15-036.json) | Advanced | Awaiting teacher |
| P15-037 · Two-bar montuno in 2–3 son clave | [E546 · Two-bar montuno in 2–3 son clave](examples/wave9/p15-037.json) | Advanced | Awaiting teacher |
| P15-039 · Syncopated keyboard stabs | [E547 · Syncopated keyboard stabs](examples/wave9/p15-039.json) | Intermediate | Awaiting teacher |
| P15-040 · Soft chord pad under a melody | [E548 · Soft chord pad under a melody](examples/wave9/p15-040.json) | Intermediate | Awaiting teacher |
| P16-010 · Accented straight eighth strums | [E549 · Accented straight eighth strums](examples/wave9/p16-010.json) | Beginner | Awaiting teacher |
| P16-012 · Shuffle strum with muted backbeats | [E550 · Shuffle strum with muted backbeats](examples/wave9/p16-012.json) | Intermediate | Awaiting teacher |
| P16-013 · Funk sixteenths with muted strokes | [E551 · Funk sixteenths with muted strokes](examples/wave9/p16-013.json) | Advanced | Awaiting teacher |
| P16-014 · Continuous muted sixteenth strums | [E552 · Continuous muted sixteenth strums](examples/wave9/p16-014.json) | Intermediate | Awaiting teacher |
| P16-015 · Backbeat chuck | [E553 · Backbeat chuck](examples/wave9/p16-015.json) | Beginner | Awaiting teacher |
| P16-016 · Palm-muted root–fifth eighths | [E554 · Palm-muted root–fifth eighths](examples/wave9/p16-016.json) | Intermediate | Awaiting teacher |
| P16-017 · Alternating bass with strums | [E555 · Alternating bass with strums](examples/wave9/p16-017.json) | Intermediate | Awaiting teacher |
| P16-019 · Bass, downstroke and upstroke | [E556 · Bass, downstroke and upstroke](examples/wave9/p16-019.json) | Intermediate | Awaiting teacher |
| P16-020 · Folk strum with a held finish | [E557 · Folk strum with a held finish](examples/wave9/p16-020.json) | Beginner | Awaiting teacher |
| P16-021 · Island strum | [E558 · Island strum](examples/wave9/p16-021.json) | Intermediate | Awaiting teacher |
| P16-022 · Reggae backbeat skank | [E559 · Reggae backbeat skank](examples/wave9/p16-022.json) | Intermediate | Awaiting teacher |
| P16-023 · Ska offbeat upstrokes | [E560 · Ska offbeat upstrokes](examples/wave9/p16-023.json) | Intermediate | Awaiting teacher |
| P16-024 · Bossa nova bass and brush | [E561 · Bossa nova bass and brush](examples/wave9/p16-024.json) | Advanced | Awaiting teacher |
| P16-025 · Rumba strums with a muted stroke | [E562 · Rumba strums with a muted stroke](examples/wave9/p16-025.json) | Intermediate | Awaiting teacher |
| P16-027 · Ballad strum in 12/8 | [E563 · Ballad strum in 12/8](examples/wave9/p16-027.json) | Intermediate | Awaiting teacher |
| P16-028 · Gallop strums | [E564 · Gallop strums](examples/wave9/p16-028.json) | Intermediate | Awaiting teacher |
| P16-029 · Reverse gallop strums | [E565 · Reverse gallop strums](examples/wave9/p16-029.json) | Intermediate | Awaiting teacher |
| P16-030 · Chord anticipations across the barline | [E566 · Chord anticipations across the barline](examples/wave9/p16-030.json) | Advanced | Awaiting teacher |
| P17-006 · Alternating finger order p–m–i–a | [E567 · Alternating finger order p–m–i–a](examples/wave9/p17-006.json) | Beginner | Awaiting teacher |
| P17-008 · Six-note fingerpicking in 6/8 | [E568 · Six-note fingerpicking in 6/8](examples/wave9/p17-008.json) | Beginner | Awaiting teacher |
| P17-010 · Alternating thumb and treble fingers | [E569 · Alternating thumb and treble fingers](examples/wave9/p17-010.json) | Intermediate | Awaiting teacher |
| P17-013 · Eight-note fingerpicking with mobile thumb | [E570 · Eight-note fingerpicking with mobile thumb](examples/wave9/p17-013.json) | Intermediate | Awaiting teacher |
| P17-015 · Alternating bass with pinches | [E571 · Alternating bass with pinches](examples/wave9/p17-015.json) | Intermediate | Awaiting teacher |
| P17-016 · Independent thumb with syncopated treble | [E572 · Independent thumb with syncopated treble](examples/wave9/p17-016.json) | Advanced | Awaiting teacher |
| P17-017 · Steady thumb with a changing melody | [E573 · Steady thumb with a changing melody](examples/wave9/p17-017.json) | Intermediate | Awaiting teacher |
| P17-018 · A minor classical arpeggio study | [E574 · A minor classical arpeggio study](examples/wave9/p17-018.json) | Intermediate | Awaiting teacher |
| P17-020 · Reverse classical tremolo | [E575 · Reverse classical tremolo](examples/wave9/p17-020.json) | Advanced | Awaiting teacher |
| P17-021 · Three-finger banjo with pinches | [E576 · Three-finger banjo with pinches](examples/wave9/p17-021.json) | Intermediate | Awaiting teacher |
| P17-022 · Forward banjo roll | [E577 · Forward banjo roll](examples/wave9/p17-022.json) | Intermediate | Awaiting teacher |
| P17-023 · Backward banjo roll | [E578 · Backward banjo roll](examples/wave9/p17-023.json) | Intermediate | Awaiting teacher |
| P17-024 · Forward–reverse banjo roll | [E579 · Forward–reverse banjo roll](examples/wave9/p17-024.json) | Intermediate | Awaiting teacher |
| P17-025 · Alternating-thumb banjo roll | [E580 · Alternating-thumb banjo roll](examples/wave9/p17-025.json) | Intermediate | Awaiting teacher |
| P17-026 · Clawhammer bum-ditty | [E581 · Clawhammer bum-ditty](examples/wave9/p17-026.json) | Intermediate | Awaiting teacher |
| P17-027 · Fingerpicking with backbeat hand slaps | [E582 · Fingerpicking with backbeat hand slaps](examples/wave9/p17-027.json) | Advanced | Awaiting teacher |
| P17-028 · Bossa nova thumb and fingers | [E583 · Bossa nova thumb and fingers](examples/wave9/p17-028.json) | Advanced | Awaiting teacher |
| P17-029 · Folk picking with a bass run | [E584 · Folk picking with a bass run](examples/wave9/p17-029.json) | Intermediate | Awaiting teacher |
| P17-031 · Chord melody over C–Am–F–G | [E585 · Chord melody over C–Am–F–G](examples/wave9/p17-031.json) | Advanced | Awaiting teacher |
| P17-032 · Fret-12 harmonics and fretted answers | [E586 · Fret-12 harmonics and fretted answers](examples/wave9/p17-032.json) | Intermediate | Awaiting teacher |

## Wave 10

| Pattern | Reference exercise | Level | Review |
|---|---|---|---|
| P18-001 · Finger order 1234 | [E587 · Finger order 1234](examples/wave10/p18-001.json) | Beginner | Awaiting teacher |
| P18-002 · Finger order 1243 | [E588 · Finger order 1243](examples/wave10/p18-002.json) | Beginner | Awaiting teacher |
| P18-003 · Finger order 1324 | [E589 · Finger order 1324](examples/wave10/p18-003.json) | Beginner | Awaiting teacher |
| P18-004 · Finger order 1342 | [E590 · Finger order 1342](examples/wave10/p18-004.json) | Beginner | Awaiting teacher |
| P18-005 · Finger order 1423 | [E591 · Finger order 1423](examples/wave10/p18-005.json) | Beginner | Awaiting teacher |
| P18-006 · Finger order 1432 | [E592 · Finger order 1432](examples/wave10/p18-006.json) | Beginner | Awaiting teacher |
| P18-007 · Finger order 2134 | [E593 · Finger order 2134](examples/wave10/p18-007.json) | Beginner | Awaiting teacher |
| P18-008 · Finger order 2143 | [E594 · Finger order 2143](examples/wave10/p18-008.json) | Beginner | Awaiting teacher |
| P18-009 · Finger order 2314 | [E595 · Finger order 2314](examples/wave10/p18-009.json) | Beginner | Awaiting teacher |
| P18-010 · Finger order 2341 | [E596 · Finger order 2341](examples/wave10/p18-010.json) | Beginner | Awaiting teacher |
| P18-011 · Finger order 2413 | [E597 · Finger order 2413](examples/wave10/p18-011.json) | Beginner | Awaiting teacher |
| P18-012 · Finger order 2431 | [E598 · Finger order 2431](examples/wave10/p18-012.json) | Beginner | Awaiting teacher |
| P18-013 · Finger order 3124 | [E599 · Finger order 3124](examples/wave10/p18-013.json) | Beginner | Awaiting teacher |
| P18-014 · Finger order 3142 | [E600 · Finger order 3142](examples/wave10/p18-014.json) | Beginner | Awaiting teacher |
| P18-015 · Finger order 3214 | [E601 · Finger order 3214](examples/wave10/p18-015.json) | Beginner | Awaiting teacher |
| P18-016 · Finger order 3241 | [E602 · Finger order 3241](examples/wave10/p18-016.json) | Beginner | Awaiting teacher |
| P18-017 · Finger order 3412 | [E603 · Finger order 3412](examples/wave10/p18-017.json) | Beginner | Awaiting teacher |
| P18-018 · Finger order 3421 | [E604 · Finger order 3421](examples/wave10/p18-018.json) | Beginner | Awaiting teacher |
| P18-019 · Finger order 4123 | [E605 · Finger order 4123](examples/wave10/p18-019.json) | Beginner | Awaiting teacher |
| P18-020 · Finger order 4132 | [E606 · Finger order 4132](examples/wave10/p18-020.json) | Beginner | Awaiting teacher |
| P18-021 · Finger order 4213 | [E607 · Finger order 4213](examples/wave10/p18-021.json) | Beginner | Awaiting teacher |
| P18-022 · Finger order 4231 | [E608 · Finger order 4231](examples/wave10/p18-022.json) | Beginner | Awaiting teacher |
| P18-023 · Finger order 4312 | [E609 · Finger order 4312](examples/wave10/p18-023.json) | Beginner | Awaiting teacher |
| P18-024 · Finger order 4321 | [E610 · Finger order 4321](examples/wave10/p18-024.json) | Beginner | Awaiting teacher |
| P18-025 · Spider finger exchanges | [E611 · Spider finger exchanges](examples/wave10/p18-025.json) | Intermediate | Awaiting teacher |
| P18-026 · Descending spider | [E612 · Descending spider](examples/wave10/p18-026.json) | Intermediate | Awaiting teacher |
| P18-027 · Diagonal spider | [E613 · Diagonal spider](examples/wave10/p18-027.json) | Intermediate | Awaiting teacher |
| P18-028 · Lift one finger at a time | [E614 · Lift one finger at a time](examples/wave10/p18-028.json) | Intermediate | Awaiting teacher |
| P18-029 · Finger replacement on one fret | [E615 · Finger replacement on one fret](examples/wave10/p18-029.json) | Intermediate | Awaiting teacher |
| P18-030 · C major in fifth position | [E616 · C major in fifth position](examples/wave10/p18-030.json) | Beginner | Awaiting teacher |
| P18-031 · One-string A major with shifts | [E617 · One-string A major with shifts](examples/wave10/p18-031.json) | Intermediate | Awaiting teacher |
| P18-032 · A minor pentatonic two per string | [E618 · A minor pentatonic two per string](examples/wave10/p18-032.json) | Beginner | Awaiting teacher |
| P18-033 · G major three per string | [E619 · G major three per string](examples/wave10/p18-033.json) | Intermediate | Awaiting teacher |
| P18-034 · Chromatic sixteenths four per string | [E620 · Chromatic sixteenths four per string](examples/wave10/p18-034.json) | Intermediate | Awaiting teacher |
| P18-035 · Adjacent string crossings | [E621 · Adjacent string crossings](examples/wave10/p18-035.json) | Intermediate | Awaiting teacher |
| P18-036 · Skipping a string | [E622 · Skipping a string](examples/wave10/p18-036.json) | Intermediate | Awaiting teacher |
| P18-037 · Strict alternate picking | [E623 · Strict alternate picking](examples/wave10/p18-037.json) | Intermediate | Awaiting teacher |
| P18-038 · Inside picking | [E624 · Inside picking](examples/wave10/p18-038.json) | Intermediate | Awaiting teacher |
| P18-039 · Outside picking | [E625 · Outside picking](examples/wave10/p18-039.json) | Intermediate | Awaiting teacher |
| P18-040 · Economy picking across three strings | [E626 · Economy picking across three strings](examples/wave10/p18-040.json) | Intermediate | Awaiting teacher |
| P18-041 · A minor three-string sweep | [E627 · A minor three-string sweep](examples/wave10/p18-041.json) | Intermediate | Awaiting teacher |
| P18-042 · Hybrid picking with middle and ring | [E628 · Hybrid picking with middle and ring](examples/wave10/p18-042.json) | Intermediate | Awaiting teacher |
| P18-043 · Paired hammer-ons | [E629 · Paired hammer-ons](examples/wave10/p18-043.json) | Intermediate | Awaiting teacher |
| P18-044 · Paired pull-offs | [E630 · Paired pull-offs](examples/wave10/p18-044.json) | Intermediate | Awaiting teacher |
| P18-045 · Hammer-on and pull-off pairs | [E631 · Hammer-on and pull-off pairs](examples/wave10/p18-045.json) | Intermediate | Awaiting teacher |
| P18-046 · Three-note legato groups | [E632 · Three-note legato groups](examples/wave10/p18-046.json) | Intermediate | Awaiting teacher |
| P18-047 · Written sixteenth-note trill | [E633 · Written sixteenth-note trill](examples/wave10/p18-047.json) | Intermediate | Awaiting teacher |
| P18-048 · Slides up and back | [E634 · Slides up and back](examples/wave10/p18-048.json) | Intermediate | Awaiting teacher |
| P18-049 · Bend and release | [E635 · Bend and release](examples/wave10/p18-049.json) | Intermediate | Awaiting teacher |
| P18-050 · Pre-bend and release | [E636 · Pre-bend and release](examples/wave10/p18-050.json) | Intermediate | Awaiting teacher |
| P18-051 · Unison bend | [E637 · Unison bend](examples/wave10/p18-051.json) | Intermediate | Awaiting teacher |
| P18-052 · Counted guitar vibrato | [E638 · Counted guitar vibrato](examples/wave10/p18-052.json) | Intermediate | Awaiting teacher |
| P18-053 · Thirds and sixths double stops | [E639 · Thirds and sixths double stops](examples/wave10/p18-053.json) | Intermediate | Awaiting teacher |
| P18-054 · Two-hand tapped A minor triad | [E640 · Two-hand tapped A minor triad](examples/wave10/p18-054.json) | Advanced | Awaiting teacher |
| P18-055 · Octaves on three string pairs | [E641 · Octaves on three string pairs](examples/wave10/p18-055.json) | Intermediate | Awaiting teacher |
| P18-056 · Common fingers through C, Am, F and G | [E642 · Common fingers through C, Am, F and G](examples/wave10/p18-056.json) | Intermediate | Awaiting teacher |
| P18-057 · E-shape and A-shape barre changes | [E643 · E-shape and A-shape barre changes](examples/wave10/p18-057.json) | Intermediate | Awaiting teacher |
| P18-058 · C major through five CAGED shapes | [E644 · C major through five CAGED shapes](examples/wave10/p18-058.json) | Advanced | Awaiting teacher |
| P18-059 · Bass index and middle alternation | [E645 · Bass index and middle alternation](examples/wave10/p18-059.json) | Beginner | Awaiting teacher |
| P18-060 · Bass raking toward the lowest string | [E646 · Bass raking toward the lowest string](examples/wave10/p18-060.json) | Intermediate | Awaiting teacher |
| P21-001 · Open strings with separate bows | [E647 · Open strings with separate bows](examples/wave10/p21-001.json) | Beginner | Awaiting teacher |
| P21-002 · Adjacent bow crossings | [E648 · Adjacent bow crossings](examples/wave10/p21-002.json) | Beginner | Awaiting teacher |
| P21-003 · Bow crossings over a silent string | [E649 · Bow crossings over a silent string](examples/wave10/p21-003.json) | Beginner | Awaiting teacher |
| P21-004 · Bowing across three strings | [E650 · Bowing across three strings](examples/wave10/p21-004.json) | Beginner | Awaiting teacher |
| P21-005 · Bowing across four strings | [E651 · Bowing across four strings](examples/wave10/p21-005.json) | Beginner | Awaiting teacher |
| P21-006 · Broken G and D triads with crossings | [E652 · Broken G and D triads with crossings](examples/wave10/p21-006.json) | Intermediate | Awaiting teacher |
| P21-007 · Détaché on a D major phrase | [E653 · Détaché on a D major phrase](examples/wave10/p21-007.json) | Intermediate | Awaiting teacher |
| P21-008 · Legato on a D major phrase | [E654 · Legato on a D major phrase](examples/wave10/p21-008.json) | Intermediate | Awaiting teacher |
| P21-009 · Martelé on a D major phrase | [E655 · Martelé on a D major phrase](examples/wave10/p21-009.json) | Intermediate | Awaiting teacher |
| P21-010 · Spiccato on a D major phrase | [E656 · Spiccato on a D major phrase](examples/wave10/p21-010.json) | Intermediate | Awaiting teacher |
| P21-011 · Sautillé on a D major phrase | [E657 · Sautillé on a D major phrase](examples/wave10/p21-011.json) | Intermediate | Awaiting teacher |
| P21-012 · Portato on a D major phrase | [E658 · Portato on a D major phrase](examples/wave10/p21-012.json) | Intermediate | Awaiting teacher |
| P21-013 · Hooked dotted-eighth bowing | [E659 · Hooked dotted-eighth bowing](examples/wave10/p21-013.json) | Intermediate | Awaiting teacher |
| P21-014 · Two notes per bow | [E660 · Two notes per bow](examples/wave10/p21-014.json) | Intermediate | Awaiting teacher |
| P21-015 · Three notes per bow | [E661 · Three notes per bow](examples/wave10/p21-015.json) | Intermediate | Awaiting teacher |
| P21-016 · Four notes per bow | [E662 · Four notes per bow](examples/wave10/p21-016.json) | Intermediate | Awaiting teacher |
| P21-017 · Eight notes per bow | [E663 · Eight notes per bow](examples/wave10/p21-017.json) | Intermediate | Awaiting teacher |
| P21-018 · Two slurred and two separate | [E664 · Two slurred and two separate](examples/wave10/p21-018.json) | Intermediate | Awaiting teacher |
| P21-019 · One separate and three slurred | [E665 · One separate and three slurred](examples/wave10/p21-019.json) | Intermediate | Awaiting teacher |
| P21-020 · Three separate notes and one slurred beat | [E666 · Three separate notes and one slurred beat](examples/wave10/p21-020.json) | Intermediate | Awaiting teacher |
| P21-021 · One long bow and two short bows | [E667 · One long bow and two short bows](examples/wave10/p21-021.json) | Intermediate | Awaiting teacher |
| P21-022 · Whole, half and quarter bow lengths | [E668 · Whole, half and quarter bow lengths](examples/wave10/p21-022.json) | Intermediate | Awaiting teacher |
| P21-023 · Low and high second finger | [E669 · Low and high second finger](examples/wave10/p21-023.json) | Intermediate | Awaiting teacher |
| P21-024 · First to third position with a guide finger | [E670 · First to third position with a guide finger](examples/wave10/p21-024.json) | Intermediate | Awaiting teacher |
| P21-025 · Octave shift on one string | [E671 · Octave shift on one string](examples/wave10/p21-025.json) | Advanced | Awaiting teacher |
| P21-026 · Bowed double-stop thirds | [E672 · Bowed double-stop thirds](examples/wave10/p21-026.json) | Intermediate | Awaiting teacher |
| P21-027 · Bowed double-stop sixths | [E673 · Bowed double-stop sixths](examples/wave10/p21-027.json) | Intermediate | Awaiting teacher |
| P21-028 · Bowed double-stop octaves | [E674 · Bowed double-stop octaves](examples/wave10/p21-028.json) | Advanced | Awaiting teacher |
| P21-029 · Open-string drone under a melody | [E675 · Open-string drone under a melody](examples/wave10/p21-029.json) | Intermediate | Awaiting teacher |
| P21-030 · Counted bowed vibrato | [E676 · Counted bowed vibrato](examples/wave10/p21-030.json) | Intermediate | Awaiting teacher |
| P21-031 · Pizzicato broken triads | [E677 · Pizzicato broken triads](examples/wave10/p21-031.json) | Intermediate | Awaiting teacher |
| P21-032 · Alternating arco and pizzicato | [E678 · Alternating arco and pizzicato](examples/wave10/p21-032.json) | Intermediate | Awaiting teacher |

## Wave 11

| Pattern | Reference exercise | Level | Review |
|---|---|---|---|
| P19-001 · Five-finger independence | [E679 · Five-finger independence](examples/wave11/p19-001.json) | Intermediate | Awaiting teacher |
| P19-002 · Finger substitutions | [E680 · Finger substitutions](examples/wave11/p19-002.json) | Intermediate | Awaiting teacher |
| P19-003 · Third and fourth finger crossings | [E681 · Third and fourth finger crossings](examples/wave11/p19-003.json) | Intermediate | Awaiting teacher |
| P19-004 · Thumb under | [E682 · Thumb under](examples/wave11/p19-004.json) | Intermediate | Awaiting teacher |
| P19-005 · Fingers over on the descent | [E683 · Fingers over on the descent](examples/wave11/p19-005.json) | Intermediate | Awaiting teacher |
| P19-006 · Repeated notes with one finger | [E684 · Repeated notes with one finger](examples/wave11/p19-006.json) | Intermediate | Awaiting teacher |
| P19-007 · Finger changes on a repeated note | [E685 · Finger changes on a repeated note](examples/wave11/p19-007.json) | Intermediate | Awaiting teacher |
| P19-008 · Four pairs for two-finger trills | [E686 · Four pairs for two-finger trills](examples/wave11/p19-008.json) | Intermediate | Awaiting teacher |
| P19-009 · Three-finger trill rotation | [E687 · Three-finger trill rotation](examples/wave11/p19-009.json) | Intermediate | Awaiting teacher |
| P19-010 · Double thirds | [E688 · Double thirds](examples/wave11/p19-010.json) | Intermediate | Awaiting teacher |
| P19-011 · Double sixths | [E689 · Double sixths](examples/wave11/p19-011.json) | Intermediate | Awaiting teacher |
| P19-012 · Double octaves | [E690 · Double octaves](examples/wave11/p19-012.json) | Intermediate | Awaiting teacher |
| P19-013 · Broken octaves | [E691 · Broken octaves](examples/wave11/p19-013.json) | Intermediate | Awaiting teacher |
| P19-014 · Repeated octaves | [E692 · Repeated octaves](examples/wave11/p19-014.json) | Intermediate | Awaiting teacher |
| P19-015 · Chromatic minor thirds | [E693 · Chromatic minor thirds](examples/wave11/p19-015.json) | Intermediate | Awaiting teacher |
| P19-016 · Chromatic minor sixths | [E694 · Chromatic minor sixths](examples/wave11/p19-016.json) | Intermediate | Awaiting teacher |
| P19-017 · Parallel five-finger motion | [E695 · Parallel five-finger motion](examples/wave11/p19-017.json) | Intermediate | Awaiting teacher |
| P19-018 · Contrary five-finger motion | [E696 · Contrary five-finger motion](examples/wave11/p19-018.json) | Intermediate | Awaiting teacher |
| P19-019 · Mirror motion around D | [E697 · Mirror motion around D](examples/wave11/p19-019.json) | Intermediate | Awaiting teacher |
| P19-020 · One octave apart | [E698 · One octave apart](examples/wave11/p19-020.json) | Intermediate | Awaiting teacher |
| P19-021 · Two octaves apart | [E699 · Two octaves apart](examples/wave11/p19-021.json) | Intermediate | Awaiting teacher |
| P19-022 · A third apart | [E700 · A third apart](examples/wave11/p19-022.json) | Intermediate | Awaiting teacher |
| P19-023 · A sixth apart | [E701 · A sixth apart](examples/wave11/p19-023.json) | Intermediate | Awaiting teacher |
| P19-024 · A tenth apart | [E702 · A tenth apart](examples/wave11/p19-024.json) | Intermediate | Awaiting teacher |
| P19-025 · Legato against staccato | [E703 · Legato against staccato](examples/wave11/p19-025.json) | Intermediate | Awaiting teacher |
| P19-026 · Scales against chords | [E704 · Scales against chords](examples/wave11/p19-026.json) | Intermediate | Awaiting teacher |
| P19-027 · Alternating hands through one line | [E705 · Alternating hands through one line](examples/wave11/p19-027.json) | Intermediate | Awaiting teacher |
| P19-028 · Left hand crosses over | [E706 · Left hand crosses over](examples/wave11/p19-028.json) | Intermediate | Awaiting teacher |
| P19-029 · Triads in three inversions | [E707 · Triads in three inversions](examples/wave11/p19-029.json) | Intermediate | Awaiting teacher |
| P19-030 · Repeated blocked chords | [E708 · Repeated blocked chords](examples/wave11/p19-030.json) | Intermediate | Awaiting teacher |
| P19-031 · Rotation inside a triad | [E709 · Rotation inside a triad](examples/wave11/p19-031.json) | Intermediate | Awaiting teacher |
| P19-032 · Blocked then broken triad | [E710 · Blocked then broken triad](examples/wave11/p19-032.json) | Intermediate | Awaiting teacher |
| P19-033 · Five black keys | [E711 · Five black keys](examples/wave11/p19-033.json) | Intermediate | Awaiting teacher |
| P19-034 · White-key five-finger position | [E712 · White-key five-finger position](examples/wave11/p19-034.json) | Intermediate | Awaiting teacher |
| P19-035 · Mixed keys in E | [E713 · Mixed keys in E](examples/wave11/p19-035.json) | Intermediate | Awaiting teacher |
| P19-036 · Piano two against three | [E714 · Piano two against three](examples/wave11/p19-036.json) | Intermediate | Awaiting teacher |
| P19-037 · Piano three against four | [E715 · Piano three against four](examples/wave11/p19-037.json) | Intermediate | Awaiting teacher |
| P20-001 · Three-note vocal turn | [E716 · Three-note vocal turn](examples/wave11/p20-001.json) | Beginner | Awaiting teacher |
| P20-002 · Five-note vocal arch | [E717 · Five-note vocal arch](examples/wave11/p20-002.json) | Beginner | Awaiting teacher |
| P20-003 · Vocal triad on no | [E718 · Vocal triad on no](examples/wave11/p20-003.json) | Beginner | Awaiting teacher |
| P20-004 · Vocal octave arpeggio | [E719 · Vocal octave arpeggio](examples/wave11/p20-004.json) | Beginner | Awaiting teacher |
| P20-005 · Octave glide and return | [E720 · Octave glide and return](examples/wave11/p20-005.json) | Beginner | Awaiting teacher |
| P20-006 · Descending five on yah | [E721 · Descending five on yah](examples/wave11/p20-006.json) | Beginner | Awaiting teacher |
| P20-007 · Octave descent on zoh | [E722 · Octave descent on zoh](examples/wave11/p20-007.json) | Beginner | Awaiting teacher |
| P20-008 · Repeated pitch matching | [E723 · Repeated pitch matching](examples/wave11/p20-008.json) | Beginner | Awaiting teacher |
| P20-009 · Expanding vocal intervals | [E724 · Expanding vocal intervals](examples/wave11/p20-009.json) | Beginner | Awaiting teacher |
| P20-010 · Major and minor on the same root | [E725 · Major and minor on the same root](examples/wave11/p20-010.json) | Beginner | Awaiting teacher |
| P20-011 · Humming a three-note turn | [E726 · Humming a three-note turn](examples/wave11/p20-011.json) | Beginner | Awaiting teacher |
| P20-012 · Lip trill in rising thirds | [E727 · Lip trill in rising thirds](examples/wave11/p20-012.json) | Beginner | Awaiting teacher |
| P20-013 · Tongue trill around a neighbour | [E728 · Tongue trill around a neighbour](examples/wave11/p20-013.json) | Beginner | Awaiting teacher |
| P20-014 · Two short vocal sirens | [E729 · Two short vocal sirens](examples/wave11/p20-014.json) | Beginner | Awaiting teacher |
| P20-015 · Five vowels on a pitch and a scale | [E730 · Five vowels on a pitch and a scale](examples/wave11/p20-015.json) | Beginner | Awaiting teacher |
| P20-016 · Five consonant onsets | [E731 · Five consonant onsets](examples/wave11/p20-016.json) | Beginner | Awaiting teacher |
| P20-017 · Short ha arpeggio | [E732 · Short ha arpeggio](examples/wave11/p20-017.json) | Beginner | Awaiting teacher |
| P20-018 · Connected lah scale | [E733 · Connected lah scale](examples/wave11/p20-018.json) | Beginner | Awaiting teacher |
| P20-019 · Movable do scale and triad | [E734 · Movable do scale and triad](examples/wave11/p20-019.json) | Beginner | Awaiting teacher |
| P20-020 · Eight notes on ah | [E735 · Eight notes on ah](examples/wave11/p20-020.json) | Beginner | Awaiting teacher |
| P20-021 · Sing the call and response | [E736 · Sing the call and response](examples/wave11/p20-021.json) | Beginner | Awaiting teacher |
| P20-022 · Singing in thirds | [E737 · Singing in thirds](examples/wave11/p20-022.json) | Intermediate | Awaiting teacher |
| P20-023 · Singing in sixths | [E738 · Singing in sixths](examples/wave11/p20-023.json) | Intermediate | Awaiting teacher |
| P20-024 · Melody against a fifth drone | [E739 · Melody against a fifth drone](examples/wave11/p20-024.json) | Intermediate | Awaiting teacher |
| P20-025 · Four-, six- and eight-beat long tones | [E740 · Four-, six- and eight-beat long tones](examples/wave11/p20-025.json) | Intermediate | Awaiting teacher |
| P20-026 · Repeated da tonguing | [E741 · Repeated da tonguing](examples/wave11/p20-026.json) | Intermediate | Awaiting teacher |
| P20-027 · Single tonguing at three speeds | [E742 · Single tonguing at three speeds](examples/wave11/p20-027.json) | Intermediate | Awaiting teacher |
| P20-028 · Double tonguing ta-ka | [E743 · Double tonguing ta-ka](examples/wave11/p20-028.json) | Intermediate | Awaiting teacher |
| P20-029 · Triple tonguing ta-ta-ka | [E744 · Triple tonguing ta-ta-ka](examples/wave11/p20-029.json) | Intermediate | Awaiting teacher |
| P20-030 · Slur two, tongue two | [E745 · Slur two, tongue two](examples/wave11/p20-030.json) | Intermediate | Awaiting teacher |
| P20-031 · Tongue two, slur two | [E746 · Tongue two, slur two](examples/wave11/p20-031.json) | Intermediate | Awaiting teacher |
| P20-032 · Slur three, tongue one | [E747 · Slur three, tongue one](examples/wave11/p20-032.json) | Intermediate | Awaiting teacher |
| P20-033 · Slurred groups of four | [E748 · Slurred groups of four](examples/wave11/p20-033.json) | Intermediate | Awaiting teacher |
| P20-034 · Crossing registers | [E749 · Crossing registers](examples/wave11/p20-034.json) | Intermediate | Awaiting teacher |
| P20-035 · Brass octave slurs | [E750 · Brass octave slurs](examples/wave11/p20-035.json) | Intermediate | Awaiting teacher |
| P20-036 · One-valve-setting harmonic series | [E751 · One-valve-setting harmonic series](examples/wave11/p20-036.json) | Advanced | Awaiting teacher |
| P20-037 · Adjacent-partial lip slurs | [E752 · Adjacent-partial lip slurs](examples/wave11/p20-037.json) | Intermediate | Awaiting teacher |
| P20-038 · Widening lip slurs | [E753 · Widening lip slurs](examples/wave11/p20-038.json) | Advanced | Awaiting teacher |
| P20-039 · Chromatic trumpet valve changes | [E754 · Chromatic trumpet valve changes](examples/wave11/p20-039.json) | Intermediate | Awaiting teacher |
| P20-040 · Trombone slide positions in B-flat | [E755 · Trombone slide positions in B-flat](examples/wave11/p20-040.json) | Intermediate | Awaiting teacher |
| P20-041 · Breath points in a wind phrase | [E756 · Breath points in a wind phrase](examples/wave11/p20-041.json) | Intermediate | Awaiting teacher |
| P20-042 · Long-tone crescendo and diminuendo | [E757 · Long-tone crescendo and diminuendo](examples/wave11/p20-042.json) | Intermediate | Awaiting teacher |

## Wave 12

| Pattern | Reference exercise | Level | Review |
|---|---|---|---|
| P24-001 · Match one pitch | [E758 · Match one pitch](examples/wave12/p24-001.json) | Beginner | Awaiting teacher |
| P24-002 · Ascending interval recognition | [E759 · Ascending interval recognition](examples/wave12/p24-002.json) | Intermediate | Awaiting teacher |
| P24-003 · Descending interval recognition | [E760 · Descending interval recognition](examples/wave12/p24-003.json) | Intermediate | Awaiting teacher |
| P24-004 · Harmonic interval recognition | [E761 · Harmonic interval recognition](examples/wave12/p24-004.json) | Intermediate | Awaiting teacher |
| P24-005 · Interval pairs under inversion | [E762 · Interval pairs under inversion](examples/wave12/p24-005.json) | Intermediate | Awaiting teacher |
| P24-006 · Recognise the scale degree | [E763 · Recognise the scale degree](examples/wave12/p24-006.json) | Intermediate | Awaiting teacher |
| P24-007 · Find home from a phrase | [E764 · Find home from a phrase](examples/wave12/p24-007.json) | Intermediate | Awaiting teacher |
| P24-008 · Finish the leading note | [E765 · Finish the leading note](examples/wave12/p24-008.json) | Beginner | Awaiting teacher |
| P24-009 · Sing a tendency-tone resolution | [E766 · Sing a tendency-tone resolution](examples/wave12/p24-009.json) | Intermediate | Awaiting teacher |
| P24-010 · Hear the mode of a fragment | [E767 · Hear the mode of a fragment](examples/wave12/p24-010.json) | Beginner | Awaiting teacher |
| P24-011 · Tell two thirds apart | [E768 · Tell two thirds apart](examples/wave12/p24-011.json) | Beginner | Awaiting teacher |
| P24-012 · Recognise triad quality | [E769 · Recognise triad quality](examples/wave12/p24-012.json) | Intermediate | Awaiting teacher |
| P24-013 · Recognise seventh-chord quality | [E770 · Recognise seventh-chord quality](examples/wave12/p24-013.json) | Intermediate | Awaiting teacher |
| P24-014 · Hear the inversion | [E771 · Hear the inversion](examples/wave12/p24-014.json) | Intermediate | Awaiting teacher |
| P24-015 · Recognise an arpeggiated chord | [E772 · Recognise an arpeggiated chord](examples/wave12/p24-015.json) | Intermediate | Awaiting teacher |
| P24-016 · Finish the scale | [E773 · Finish the scale](examples/wave12/p24-016.json) | Beginner | Awaiting teacher |
| P24-017 · Name a silent scale or arpeggio note | [E774 · Name a silent scale or arpeggio note](examples/wave12/p24-017.json) | Intermediate | Awaiting teacher |
| P24-018 · Echo a short tune | [E775 · Echo a short tune](examples/wave12/p24-018.json) | Beginner | Awaiting teacher |
| P24-019 · Write a four-bar tune | [E776 · Write a four-bar tune](examples/wave12/p24-019.json) | Intermediate | Awaiting teacher |
| P24-020 · Carry a phrase forward | [E777 · Carry a phrase forward](examples/wave12/p24-020.json) | Intermediate | Awaiting teacher |
| P24-021 · Answer a musical call | [E778 · Answer a musical call](examples/wave12/p24-021.json) | Intermediate | Awaiting teacher |
| P24-022 · Give a phrase a closing answer | [E779 · Give a phrase a closing answer](examples/wave12/p24-022.json) | Intermediate | Awaiting teacher |
| P24-023 · Motif repetition | [E780 · Motif repetition](examples/wave12/p24-023.json) | Intermediate | Awaiting teacher |
| P24-024 · Move a motif to a new starting pitch | [E781 · Move a motif to a new starting pitch](examples/wave12/p24-024.json) | Intermediate | Awaiting teacher |
| P24-025 · Reflect a motif in the scale | [E782 · Reflect a motif in the scale](examples/wave12/p24-025.json) | Intermediate | Awaiting teacher |
| P24-026 · Put a motif in reverse order | [E783 · Put a motif in reverse order](examples/wave12/p24-026.json) | Intermediate | Awaiting teacher |
| P24-027 · Stretch a motif in time | [E784 · Stretch a motif in time](examples/wave12/p24-027.json) | Intermediate | Awaiting teacher |
| P24-028 · Compress a motif in time | [E785 · Compress a motif in time](examples/wave12/p24-028.json) | Intermediate | Awaiting teacher |
| P24-029 · Sing home after a dominant | [E786 · Sing home after a dominant](examples/wave12/p24-029.json) | Intermediate | Awaiting teacher |
| P24-030 · Hear the middle chord in a three-chord turn | [E787 · Hear the middle chord in a three-chord turn](examples/wave12/p24-030.json) | Intermediate | Awaiting teacher |
| P24-031 · Where does the harmony close? | [E788 · Where does the harmony close?](examples/wave12/p24-031.json) | Intermediate | Awaiting teacher |
| P24-032 · Name the last two chords by ear | [E789 · Name the last two chords by ear](examples/wave12/p24-032.json) | Intermediate | Awaiting teacher |
| P24-033 · Classify a phrase ending | [E790 · Classify a phrase ending](examples/wave12/p24-033.json) | Intermediate | Awaiting teacher |
| P24-034 · Follow the bass through the ending | [E791 · Follow the bass through the ending](examples/wave12/p24-034.json) | Intermediate | Awaiting teacher |
| P24-035 · Next root around the fifths | [E792 · Next root around the fifths](examples/wave12/p24-035.json) | Intermediate | Awaiting teacher |
| P24-036 · Next root around the fourths | [E793 · Next root around the fourths](examples/wave12/p24-036.json) | Intermediate | Awaiting teacher |
| P24-037 · Name the diatonic chord | [E794 · Name the diatonic chord](examples/wave12/p24-037.json) | Intermediate | Awaiting teacher |
| P24-038 · Sing each chord from the root | [E795 · Sing each chord from the root](examples/wave12/p24-038.json) | Intermediate | Awaiting teacher |
| P24-039 · Sing through a jazz cadence | [E796 · Sing through a jazz cadence](examples/wave12/p24-039.json) | Intermediate | Awaiting teacher |
| P24-040 · Name the sounding bass | [E797 · Name the sounding bass](examples/wave12/p24-040.json) | Intermediate | Awaiting teacher |
| P24-041 · Choose chords for scale notes | [E798 · Choose chords for scale notes](examples/wave12/p24-041.json) | Intermediate | Awaiting teacher |
| P24-042 · Add a third below | [E799 · Add a third below](examples/wave12/p24-042.json) | Intermediate | Awaiting teacher |
| P24-043 · Add a sixth below | [E800 · Add a sixth below](examples/wave12/p24-043.json) | Intermediate | Awaiting teacher |
| P24-044 · Echo a clapped rhythm | [E801 · Echo a clapped rhythm](examples/wave12/p24-044.json) | Beginner | Awaiting teacher |
| P24-045 · Fill a beat with the matching rhythm | [E802 · Fill a beat with the matching rhythm](examples/wave12/p24-045.json) | Intermediate | Awaiting teacher |
| P24-046 · Write two bars of claps | [E803 · Write two bars of claps](examples/wave12/p24-046.json) | Intermediate | Awaiting teacher |
| P24-047 · Find a steady pulse | [E804 · Find a steady pulse](examples/wave12/p24-047.json) | Beginner | Awaiting teacher |
| P24-048 · Find the gap in the beat | [E805 · Find the gap in the beat](examples/wave12/p24-048.json) | Beginner | Awaiting teacher |
| P24-049 · Hear the beat subdivision | [E806 · Hear the beat subdivision](examples/wave12/p24-049.json) | Beginner | Awaiting teacher |
| P24-050 · Locate the louder beat | [E807 · Locate the louder beat](examples/wave12/p24-050.json) | Beginner | Awaiting teacher |
| P24-051 · Hear how beats group | [E808 · Hear how beats group](examples/wave12/p24-051.json) | Beginner | Awaiting teacher |
| P24-052 · Clap and say the count | [E809 · Clap and say the count](examples/wave12/p24-052.json) | Beginner | Awaiting teacher |
| P24-053 · Clap while singing | [E810 · Clap while singing](examples/wave12/p24-053.json) | Intermediate | Awaiting teacher |
| P24-054 · Tap quarters under syncopation | [E811 · Tap quarters under syncopation](examples/wave12/p24-054.json) | Intermediate | Awaiting teacher |
<!-- /pilot -->
