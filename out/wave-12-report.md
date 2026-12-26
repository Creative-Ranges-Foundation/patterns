# Wave 12 teacher review

Wave 12 starts from `51c0dc5` on `feat/pattern-wave-eleven`. It adds 54 musicianship and ear-training examples, P24-001–054 and E758–E811, with 187 ordered attempts. The closed ledger accounts for 821 IDs with 804 examples and 17 aliases. All examples await teacher review. Wave 12 adds no aliases because each row asks for a distinct learner action.

| Commit | Work |
|---|---|
| `a2f5ba5` | Wave 11 correction pass |
| `5261b33` | Task engine, playback and learner and answer exports |
| `242bcc5` | P24-001–015, pitch, intervals and chord quality |
| `633bc29` | P24-016–034, melodic response, motifs and cadences |
| `4c3b1b0` | P24-035–054, harmony, rhythm and coordination |
| `668d122`, `297af24` | Ledger, review bundle and verification refinements |
| `5cdab07`, `94374bd`, `c63d921`, `acd4ca5` | Final vocal meter, browser checks and neutral writing sheets |

[Wave 12 ZIP](wave-12.zip) · [Teacher review ZIP](patterns-teacher-review.zip) · [Wave 11 ZIP](wave-11.zip) · [Wave 11 changed members](wave-12-archive-diff.log) · [Browser captures](wave-12-shots/)

## Wave 11 corrections

| Changed files | Result |
|---|---|
| P20-001–004, 006–010 source examples and Wave 11 catalogue references | The warmups use 4/4 or 12/8. The longer plain-meter exercises have two bars per key. Pitch, key order and syllables are preserved. Each sung phrase has at least one beat to breathe. Timed events, input files and scores follow the edited durations. |
| Wave 11 catalogue and pack README | P19-003 puts the thumb on E before 3 crosses to D and on C before 4 crosses to B-flat. |
| P20-022–024 MusicXML | Two separate vocal parts use a straight bracket. |
| P20-039 and P20-040 MusicXML, Explorer playing guide | Valve and slide labels align below the staff. The guide omits Action when the measure has no action labels. |

The refreshed Wave 11 ZIP has 605 files, 62 changed against the pinned base. The pilot, additions and Waves 1–10 matched the base file for file. The unified ZIP includes all packs and 804 checklist lines grouped by primary instrument or practice area.

Review follow-up: every cadence phrase in P24-031–034 now has four chords, so length no longer hints at the answer, and the P24-053 answer describes the beat-three clap correctly.

## Software verification

- The final Node suite passed 348 tests, including ledger and independent reference checks. The focused Wave 11, Wave 12 and ledger rerun passed all 10 tests.
- At 390 and 1366 CSS pixels, each of 187 attempts passed the learner view, reveal and export walkthrough. The library showed 54 Wave 12 entries at each width and no answer explanations on the cards. Saved 24 before and after screenshots at 2× scale.
- `npm run wave12`, `npm run review`, archive integrity and byte comparison, and `git diff --check` passed. The final Explorer build served from the existing server on port 5318. Vite reported chunk-size and dependency directive warnings.


Wave 12 MusicXML checks rendered 422 learner, answer and staged scores, including supported reversals. They counted 1,537 answer noteheads. The engraving audit found zero ink collisions in 208 Wave 12 answer settings. The prior packs rendered 108, 80, 96, 228, 150, 194, 181 and 151 directions for Waves 4–11 respectively. The prior engraving audit covered 2,654 settings with zero collisions. The final P20-003 meter change passed a four-setting rerun.

Earlier Explorer checks passed at both widths for the pilot and all Wave 4–11 entries covered by the existing scripts. At each width Waves 7–11 exercised 228, 150, 220, 307 and 275 score settings respectively. The prior staff-size audit checked all 662 pitched examples at 36 CSS pixels.

All 187 Web Audio prompt schedules matched the intended pitches, percussion onsets, count-in and timed response bars. Browser analyser readings also verified rendered audio for an interval, a triad and a percussion prompt. The authored vocal lines stay in C4–C5. Existing rhythm, string and study Web Audio checks passed. The browser exercises use separate learner and answer downloads. Before Reveal, the only answer labels present are the choices themselves. Listen-only learner sheets leave four neutral bars for writing and omit the reference meter. Keyboard activation, focus on the revealed result, live-region markup, Retry and Another are covered in the browser checks. The answer keys also have independent pitch, interval, bass, accent and subdivision checks. Four-part cadences pass the parallel fifth and octave test.

## Teacher decisions

- **Pitch and voice.** Try the C4–C5 singing range and the transition from the final prompt note to the response click. Check whether a learner can infer D in P24-007 before the answer. In P24-025, the reflection goes below middle C and the prompt asks the learner to play it.
- **Harmony.** Judge whether the fixed-root interval and chord sets should introduce more roots after the first pass. Try hearing the cadences through the bass and soprano separately. Check whether the interrupted ending is clear through small speakers and whether perfect and imperfect are the preferred classroom terms.
- **Dictation and creation.** Try the tempo in the four-bar dictation and the number of repetitions the learner needs. P24-019 reveals the first, second and third melody bars in order before the complete answer. Check whether the P24-020–022 criteria distinguish a musically valid response from the model clearly enough.
- **Time and coordination.** Try distinguishing 3/4 from 6/8 using the beat layer. Decide whether to remove that layer in a follow-up exercise. Check whether the written counts and percussion staff placement in P24-052–054 help the coordination tasks.
- **Playback and access.** Voices, chords and percussion are synthesized. Playback timings and accessible names were checked in software. Physical singing, acoustic playback through speakers, a dedicated screen reader and teacher approval remain pending.
