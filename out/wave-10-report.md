# Wave 10 review report

[feat/pattern-wave-ten](https://github.com/Creative-Ranges-Foundation/patterns/tree/feat/pattern-wave-ten) starts at Wave 9 commit `97cad81975019bf4ac0dc1d51263ebe900bec231`. The 92 new exercises run from E587 through E678. Implementation head `7441003` contains the final score and Explorer changes. All 92 exercises are awaiting teacher review. There are 671 examples and 17 existing aliases in the library. Wave 10 adds no aliases.

| Batch | Commit | Examples |
|---|---|---:|
| P18-001–012 | `2413c34` | 12 |
| P18-013–024 | `6b2c2e6` | 12 |
| P18-025–036 | `b5bd4ba` | 12 |
| P18-037–048 | `8b6aa39` | 12 |
| P18-049–060 | `5e11cd0` | 12 |
| P21-001–016 | `8eff19a` | 16 |
| P21-017–032 | `1551757` | 16 |

[Wave 10 pack](wave-10.zip) · [Requested screenshots and additional review renders](wave-10-shots/)

## Wave 9 corrections

- Bass guitar uses bass-8vb across the catalogue. Earlier Wave 4 bass already used this clef. Sounding pitches and playback were preserved. P09-014 still spans C3–F4, so its original register produces ledger lines in bass-8vb.
- Mixed attacks beam together within the beat. The bass X heads with no named string lie on the middle line. A named damped string can use its staff position. Rendered all nine older patterns that mix pitched and muted attacks in both directions.
- P17-014, P17-016 and P17-017 place the separate thumb voice's `p` below the staff. Clawhammer brushes print one `i`. Slap and Pop have a common baseline, with an S/P legend and compact labels over the notes. The strumming guide marks continuations Held, and the tumbao pickup card says Pickup.
- P15-024 descends after the opening G4 in bar 2. The right hand takes C5–G4–E4 and the left hand finishes C4–G3–E3–C3. P15-029 and P15-035 have a single staff and a single hand in the guide. P15-039 asks the learner to count a full bar first and play on the and of one and the and of three.

I generated the previous packs at the pinned base and compared them with the regenerated files. The pilot, Wave 1 additions, and Waves 1–3, 5, 6 and 8 matched byte for byte. The local review ZIPs for Waves 4, 7 and 9 were refreshed and checked against the regenerated packs. Their other members retained the same contents.

| Pack | Changed files |
|---|---|
| Wave 4 | Two P17-014 MusicXML files for thumb placement |
| Wave 7 | Two P09-014 MusicXML files for the bass clef |
| Wave 9 | 99 files. MusicXML in both directions for the 34 bass examples, P15-024/029/035, P16-013/014/025 and P17-016/017/026. Also the input and timed-event files in both directions for P15-024/029/035, and the review README |

The [archive inventory](wave-10-archive-diff.log) lists individual paths. The Wave 10 ZIP and screenshots are local review artifacts.

## Reverse and playback

Reverse rederives pick strokes, plucking fingers and bow directions. A hammer-on reverses to a pull-off and a slide travels in the other direction. Bend–release keeps its up-and-down shape, and one-way bends reverse as pre-bends with release or the corresponding rise. P18-054, P18-060 and P21-022 are forward-only. They teach a right-hand tap on specified notes, raking toward thicker strings, and a bow-portion sequence with a reset, respectively. The Explorer gives the reason and the pack omits the reverse files.

Bend arrows and size are printed as text in MusicXML. The guide supplies string and fret or finger. The playback model uses continuous pitch for slurs, slides, bends and vibrato and distinct gates and envelopes for separate bowing, short strokes and pizzicato. It approximates bow contact, rebound, tap dynamics, hand damping and instrument timbre with synthesis.

## Verification

- `npm test -- --test-concurrency=2` passed 338 tests. The production build and `git diff --check` passed.
- `npm run wave10` and the review ZIP passed. The pack rendered 181 scores with 2,623 noteheads. Previous pack checks rendered 108 Wave 4, 80 Wave 5, 96 Wave 6, 228 Wave 7, 150 Wave 8 and 194 Wave 9 scores.
- The engraving audit rendered 2,051 pitched scores, including available directions and sampled transpositions. It matched 3,250 drawn accidentals and found no ink collisions among 117 candidate intersections. The legacy staff audit measured 36 CSS pixels across 491 older pitched entries at each width.
- Checked the reference pitches and string assignments, finger orders, grips, pick paths at crossings, bow alternation and slur groups in both directions. Checked the violin, viola and cello variants, including adjacent-string double stops and the cello fingerings.
- The Explorer rendered 307 Wave 10 settings at each width, 390 and 1366 CSS pixels. This includes all instrument choices and available directions. The 14 requested screenshots are at 2×. I also inspected 49 additional Wave 10 renders across the families, including short and long bowings, viola and cello clefs, dyad finger placement, dense fretted slurs and older bass and piano corrections. The Wave 9 Explorer regression passed 440 score loads. The Wave 8 smoke test passed 48. The pilot and the Wave 4, Wave 5 and Wave 6 walkthroughs passed at both widths.
- Web Audio checks captured whole-step and half-step bend curves, the reversed release and two, three and four vibrato pulses per beat. They also checked single oscillator attacks through guitar slurs and legato bow groups, and shorter staccato, spiccato and pizzicato attacks. The legacy rhythm, strum, pedal, snare, kit and Wave 9 playback checks passed.

## Teacher review

- Guitar and bass. Try the spider grip, the full G-shape CAGED chord and both barre grips without extra pressure. Check bend support and unison intonation on the fretted pitches, the right-hand release into the last tapped A, and the rest stroke in the bass rake. Check whether to re-register P09-014 in a separate revision if the written ledger lines or high fret are a hindrance.
- Bowed strings. Confirm the cello's first-to-third fingering and thumb-plus-third octaves, especially on the highest pair. Try the one-string octave shift, first-position thirds and sixths, bow portion changes, and the sautillé tempo on a real bow.

The port 5318 server was left running and serves the rebuilt Explorer. Physical playing and teacher review are pending. No PR, merge or Directus changes.
