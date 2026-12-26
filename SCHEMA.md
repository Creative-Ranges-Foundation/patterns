# Patterns v1

[JSON Schema draft 7](pattern.schema.json) describes a portable exercise document. Validate a reusable pattern on its own against `#/definitions/pattern`. Use `generate(document)` for complete validation, including musical constraints that depend on multiple fields. Unknown fields are errors. The document version is independent of the npm package version.

## Write a rule

Each rule has a stable ledger ID. Keep the ID when changing the key, tempo or exercise title. Position numbers and scale offsets have deliberately different meanings.

| Input | Operation | Meaning | Example |
|---|---|---|---|
| chord | chord-tones | One-based positions within a spelled chord, with a signed octave offset for each tone. Set quality to any for a reusable ordering or require a specific quality | [Alberti bass](examples/alberti.json) |
| tonic | degrees | Spell a melodic cell relative to a single tonic | [Chromatic enclosure](examples/wave2/p10-010.json) |
| scale | stack | Start on each degree once and stack zero-based offsets 0,2,4 or 0,2,4,6. Derive chord identities from the spelled intervals | [Diatonic triads](examples/triads.json) |
| scale | sequence | Apply ordered zero-based offsets at each degree, or use `starts: "tonic-only"` to play the [five-note walk](examples/walk.json) once. This does not assert harmony | [Thirds](examples/thirds.json) |
| rhythm | timed | Repeat a cell with per-step durations, rests, ties and accents | [Shuffle](examples/wave3/p22-015.json) |
| tonic | score | Written scale-relative pitched parts | [Contrary motion](examples/wave7/p04-014.json) |
| percussion | voices | Independent unpitched percussion lines | [Four limb coordination](examples/wave6/p23-054.json) |
| rhythm | pulse | Repeat a grid of hit and rest steps on a reference pitch | [Rhythm cell](examples/rhythm.json) |

A chord position of 3 means the fifth of a triad. A scale offset of 3 means the fourth member starting from the current degree. For a pentatonic sequence the octave repeats after five members. Stacks require seven degrees.

## Choose an exercise

Supply an ID, title, quarter-note bpm, meter pair, duration and texture. Use scientific pitch names such as C4, Bb3 or F#4. Chords need a matching root and symbol. Supported suffixes are empty (major), m, dim, aug, maj7, 7, m7, m7b5, dim7, mMaj7, aug7 and augMaj7. All 25 arpeggio qualities can be selected explicitly. Additional suffixes include sus2, sus4, majb5, 5, 7sus4, 7b5, 6, m6, 6/9, m6/9, add9, madd9 and maj9. Positions up to five index the actual chord tones, including suspensions and extensions. Scales need a tonic and scale name. Melodic minor uses its ascending form. Signatures must fit seven sharps or flats.

Use broken to play tones in order and block for simultaneous notes. For a standalone rhythm, choose a pitch and cycle count. To combine patterns, supply a rhythm rule in exercise.rhythm as in [E012](examples/with-rests.json). Each hit consumes one attack. Repeat complete cells within each group. A cell must include a hit and fit without splitting across groups. The group starts on its first pulse, including any leading rest.

The time unit for the pitched and timed rhythm rules is 12 ticks per quarter note. Uniform pulses may be half, quarter, eighth, 16th or eighth-triplet. Timed cells override the uniform grid. Pulses must divide the bar and triplets must be complete. A short final measure ends with the exercise. A note or tuplet must fit within a measure. Use a progression rule for independent parts.

## Read the result

- events contain zero-based onset, duration, one-based group and an array of spelled pitches with MIDI numbers. An empty array is a rest. Multiple pitches sound together.
- occurrences preserve chord, degree, onset and duration for every harmonic group. Search these for exercises containing a chord. No incidental chord inference occurs in sequences.
- focusChords defaults to the explicitly supplied chord or an empty list. An explicit list overrides this. Use this for learning objectives. Compatibility comes from the pattern input and quality.
- expected is optional fixture data. Generation ignores it. The tests compare independently generated groups and pitches against the original references.

## Export

Use `musicXML(result)` to export tempo, harmony and written durations. Pitched rules from the first three waves use one treble staff in concert pitch. Use tiles(result) for native SheetDoc JSON. Tile bpm is pulses per minute. Playback requires a starting pitch in C4–B4, all pitches within C3–C6, steps no larger than an octave, a supported accidental style and integral pulse tempo from 20 to 300. Note labels use native pitch classes. Meter, chord annotations and group boundaries stay in the score and event data.

An UnsupportedTilesError indicates that a sheet would be misleading. The CLI writes the reason beside the other outputs. Other errors fail the command. No files are sent to a server.

## Reverse order

Set `exercise.reverse` to true or run the CLI with `--reverse`. The default is forward. Reversal takes place after rhythm expansion. It reverses the order of groups and the pulses inside each group. A block chord remains one simultaneous attack. Original group IDs and scale degrees stay attached to the music, so a reversed sequence may start with group 7. Onsets and harmony markers are rebuilt from the new order.

The reverse of C4 E4 G4 C5 is C5 G4 E4 C4. File names use a single suffix before the format extension, for example `score_rev.musicxml`, `sheet_rev.tiles.json` and `events_rev.json`. The Explorer can show a static pitch guide with its own playback when the first reversed note falls outside the native tile starting octave. Such a guide cannot be downloaded as a playable tile sheet.


## Wave 1 rules

For a sequence, optional `alternateOffsets` replaces the offsets on every second starting degree. Both arrays must be the same length. For instance, [P03-009](examples/wave1/p03-009.json) plays 123, 432, 345 and so on. Reversing playback reverses the finished phrase.

For three-tone stacks only, optional `voicing` changes the order or register after determining the root and quality. Descending plays each chord high to low as the roots rise. Alternating changes direction on even groups. First inversion raises the root, second inversion raises the root and third, and open position moves the third above the fifth. The numbered permutations use chord degrees in the same register. An inverted C major triad still counts as C in the chord filter.

## Wave 2 rules

A sequence can restrict its scale choices with `allowedScales`. Offsets index the ordered notes of the chosen scale. The major blues scale uses 1, 2, ♭3, 3, 5, 6 and minor blues uses 1, ♭3, 4, ♭5, 5, ♭7. Both repeat at offset six. The pentatonic sequences repeat at offset five.

For a fixed melodic formula use `input: "tonic"`, `operation: "degrees"` and an array of strings. Degrees 1–15 refer to the major scale of the exercise tonic. Prefix a degree with `b` or `#` to lower or raise it by a semitone. For example, [P11-013](examples/wave2/p11-013.json) uses `["1", "4", "b7", "b10"]` to spell C4, F4, B♭4, E♭5. Optional `octaveOffsets` supplies one shift per degree, from −2 to 2. A seventh shifted down one octave approaches the tonic from below.

Use broken texture and supply a tonic without a scale or chord. Optional `cycles` repeats the cell 1–16 times, once by default. [P09-020](examples/wave2/p09-020.json) uses four cycles of three eighth-note triplets for one bar of 4/4. A melodic formula creates no chord occurrences.

## Wave 3 timing

Use `operation: "timed"` with a quarter-note unit in `exercise.duration`. Each step has a `value`. Whole, half, quarter, eighth and 16th notes last 48, 24, 12, 6 and 3 ticks respectively. A dotted eighth lasts 9. Quarter and sixteenth triplets use groups of three at 8 and 2 ticks per note. Swing uses `swing-long` and `swing-short` in pairs of 8 and 4 ticks. A reversed pair starts with the short note.

A step can set `rest`, `accent` or `tie` to true. A tie joins two unaccented pitched steps within a cell. The second step continues the same pitch without another attack. The score includes both written notes. Reversal swaps tie starts and stops and carries accents with their notes.

Copy the pattern object into a pitched exercise's `rhythm` to reuse it. The number of new attacks in a cell must divide the group length. For example, [P22-029](examples/wave3/p22-029.json) takes three attacks and writes four eighth notes. A C major triad becomes C, E tied to E, G. Onsets and harmony spans use the actual duration of each event. Native tile export requires equal durations and no accents or ties.


## Wave 4 progression parts

Set `input: "progression"` and `operation: "parts"`. Choose `instrument` as `bass`, `piano` or `guitar`. Each named part has a clef (`F` or `G`), one or more written `bars` and an optional `ending` bar. Each bar fills the meter exactly. The bars cycle over the exercise's ordered `progression`, and the ending replaces the final bar. Use one spelled root with octave and chord quality per bar, a spelled `tonic`, `duration: "quarter"` and `texture: "broken"`. In two-hand piano name the parts `left` and `right`.

Steps use the Wave 3 values, rests, ties and accents, plus dotted quarters (18 ticks) and dotted halves (36 ticks). Ties join matching attacks within a bar. Pitched steps use `play` with an array of tones:

- `1`, `3`, `5`, `7` follow the chord spelling. The requested degree must exist in the quality.
- `2`, `4`, `6` and `b7` always mean a major second, perfect fourth, major sixth and minor seventh.
- Append apostrophes to raise a tone by octaves or commas to lower it.
- `n-` uses the letter and semitone below the next root, and `n+` uses the letter and semitone above it. Supply a final bar without approach tones, since playback and reversal use the written progression.

Guitar uses standard tuning from string 6 (low E) to string 1 (high E). A `strum: "D"` attacks every sounded string and a `strum: "U"` attacks the top four. Set `mute: true` to replace the pitched playback with a click and write x noteheads. Use `bass: "root"` or `"alt"` for a single bass attack. A `pick` lists pairs of `finger` (`p`, `i`, `m`, `a`) and `string` (`1`–`6`, `"bass"` or `"alt"`). The shape supplies the string, fret and spelling for major, minor, dominant and minor-seventh chords. The alternate bass can use a string omitted from the strum.

Each bar has one group and chord occurrence. The merged `events` array carries new pitches at each onset, with empty pitch lists at rest, mute or continuation steps that have no new pitched attacks. The `parts` array preserves written durations and individual notes with their guitar techniques. MusicXML uses two staves for two-hand piano, one for single hands and two voices on one staff for Travis picking. Bass and guitar use octave-transposing clefs with sounding pitches. Native Tiles requires a single line in one part and applies the existing register and timing limits.

Explorer transposition shifts the entire progression by one spelled interval. If needed the generator moves all played notes together by octaves to fit bass E1–G4 or piano A0–C8. Guitar chooses shapes for the new chords. Reverse mirrors each written note or rest over the full passage, swaps tie starts and stops, and keeps the string, fret and finger at the mirrored onset. A `strokes: "pendulum"` rule exchanges D and U while retaining the written notes and mute. A `"fixed"` rule keeps the direction.

Catalogue parts references list events in bar order. `12:C4+E4` is a quarter-note dyad, `6:-` is an eighth rest and `6:E4@1/0/a` is string 1, fret 0, played with the ring finger. `:D` and `:U` label strokes, `x` marks a mute, and `>` marks an accent.

Progression scores write the key signature from the exercise tonic, using minor when the tonic chord is minor. Short notes are beamed within each beat. In a two-voice guitar part the fingers are voice 1 with stems up and the thumb is voice 2 with stems down.

Every pitched score writes its accidentals explicitly, because readers such as Verovio draw only the signs a file asks for. A sign lasts to the barline on its own line or space, across all voices on that staff. Tied notes need no repeat.

## Wave 5 sticking

Set `input: "sticking"`, `operation: "rudiment"` and `alternate` on the pattern. Each step carries a written `value` and a `hand` of `R` or `L`. A rest carries only `value` and `rest: true`. The exercise takes an ID, title, quarter-note bpm, meter, repeat count and optional reverse. Each repeat is a group. The passage must fill whole bars and written strokes and tuplets must fit inside the bar.

- `accent: true` makes a stroke louder. `buzz: true` adds a short sequence of rebounds.
- `double: true` splits the written value into two equal attacks of the same hand. An accent on the double belongs to its first attack. A doubled sixteenth writes two 32nds and a doubled eighth writes two sixteenths.
- `grace: 1` writes a flam and `grace: 2` writes a drag. The opposite hand plays each grace. Graces share the main stroke's tick with zero duration. The playback offsets them in real time with a short lead-in at the start and closer spacing when the preceding stroke is near.
- `alternate: true` swaps both main and grace hands on every second repeat. A reversed exercise mirrors all timed strokes and rests across the passage. Hands, accents and buzzes stay attached. Grace strokes remain just before their main strokes in both directions.
- Each main and grace stroke has a `voice` of `snare`. Pitch arrays are empty and there are no chord occurrences. MusicXML uses a single unpitched percussion line with hand letters. Native Tiles reports unpitched percussion as unsupported.

New results carry `resolution: 840` ticks per quarter. The timing helper defaults to 12 when `resolution` is absent. Older results retain their existing fields. Resolution 840 provides exact integer ticks for 32nds and subdivisions by three, five and seven.

Catalogue references describe one figure in `onset:duration:sticking` tokens using the 840-tick grid. For example, `420:210:>llR` is a right-hand accent at tick 420 with two left-hand graces at that tick, each of zero duration. A dash denotes a rest and `z` denotes a buzz. The independent reference also declares whether the repeat swaps hands.

## Wave 6 percussion voices

Set `input: "percussion"` and `operation: "voices"`. Supply an ordered array of voices. Each voice has a unique `name`, optional default `hand` of `R` or `L` and a list of `steps`. The names are `clap`, `pulse`, `right`, `left`, `snare`, `kick`, `hat`, `ride`, `tom1`, `tom2`, `floor` and `hatfoot`. Each name sets the score position, notehead and playback sound. The pulse uses a quiet click.

A normal step has a `value` from the Wave 5 values, including 32nds, and may override the hand or use a grace, double, buzz, accent or rest. A grace needs a hand so the opposite hand can play it. Use `tie: true` on every step that connects to the next step in that voice. A tie can cross a barline but the written notes on either side must fit their measures. The continuation must have the same hand and use no new attack marks. Rests carry no stroke marks.

For an explicit tuplet write `{ "tuplet": { "count": 5, "inTimeOf": 4, "value": "16th" }, "steps": [{}, {}, {}, {}, {}] }`. The child steps inherit the written duration and may carry stroke marks. The tuplet must fit wholly inside a bar. An explicit tuplet accepts straight or dotted written values. Triplet values used directly in a voice are grouped in threes. The generator starts at 840 ticks per quarter and chooses a larger multiple if a requested tuplet needs it. Tick resolution is limited to 1,000,000 per quarter.

Each exercise supplies ID, title, bpm, meter and optional reverse. The voice lengths must match and fill whole bars. An optional `bars` list gives the exact bar sequence. Each entry can override `meter`, supply additive beat `groups` in denominator units and specify `tempoRatio: [new, old]` at the barline. For example, `[4, 3]` turns a 60 bpm quarter into 80 bpm and gives the new quarter the duration of the old dotted eighth. Use the exercise bpm for the first bar. Later bars without a ratio retain the current tempo.

Results carry ordered voice names, an onset-sorted event list and bars with meter, optional beat groups, effective tempo and tick positions. Simultaneous strokes retain their voice order. Reversal mirrors each voice, reverses the bar and beat-group order, swaps tie and tuplet endpoints and inverts the tempo ratios at the mirrored barlines. An ornament on a tied attack follows the attack to the start of the reversed tie chain. Playback uses each bar's effective tempo and keeps grace strokes just before their parent stroke. MusicXML writes the voices on one five-line percussion staff. An inactive kit voice uses hidden rests when another voice plays during those rests. Native Tiles reports unpitched percussion voices as unsupported.

The Wave 6 references list independent attacks by voice and bar. `168R>` is an accented right-hand attack at tick 168 in its bar. `2940~1260` indicates an attack beginning at tick 2940 and holding for 1260 ticks, which may extend into the next bar. Blank text means no attacks in that bar.

## Scale-relative scores

Use `input: "tonic"` and `operation: "score"` for a written passage with one or more parts. A part has a unique name, a G, F or C clef and ordered steps. Each step has a one-based group, a written value and either `tones` or `rest: true`. The matching group has a label and can have a chord with a degree root and a quality from the chord table. A chord may also carry a `bass` degree from 1–7 with an optional flat or sharp. For example, `{ root: "1", quality: "major", bass: "3" }` in C produces C/E. The bass degree is relative to the exercise tonic and labels the voicing without adding a note. Group boundaries agree across parts. Groups and measures are independent.

A tone uses the tonic's major-scale degree for its letter. Use `b3`, `#4`, `bb7`, `9`, `1'` or `1,` for altered, compound, raised or lowered degrees. `mode` sets the key signature. Changing `exercise.tonic` transposes the written intervals, using an enharmonic tonic if needed to stay within seven signature accidentals. An optional `range` gives inclusive MIDI limits. The engine can shift the entire passage by octaves to fit. Chromatic score studies can set `spelling: "simple"` to avoid double accidentals in transposed keys. The engine first tries to respell an affected simultaneous voicing together to preserve the written intervals.

Parts fill the same whole measures. An optional `exercise.pickup` lists note values that add up to the length of a short opening measure. Each step can use a whole through 32nd note, dotted half, quarter or eighth, triplets or swing. For other tuplets, supply the group, `tuplet: { count, inTimeOf, value }` and the same number of nested steps. The renderer places the tuplet in one measure.

Use `tie: true` to continue into the next identical attack. Optional slur endpoints are `start`, `stop` and `stop-start`. Reversing mirrors the parts, measures and groups together and exchanges tie and slur endpoints. Text and articulation travel with the original note. Add `string` and `fret` for a guitar note, or matching arrays for simultaneous tones. Set `fretTonic` to the key and octave in which those frets were authored. Alternate keys recalculate the frets on the specified strings. The guide shows fret numbers by string. A guitar score uses treble-8vb for a G clef and retains the supplied sounding pitches.


## Wave 9 written techniques and tunings

Use `instrument` to select bass, guitar, high-G ukulele or five-string banjo. From the highest numbered string to string 1, the tunings are bass E1–A1–D2–G2, guitar E2–A2–D3–G3–B3–E4, ukulele G4–C4–E4–A4 and banjo G4–D3–G3–B3–D4. Banjo string 5 is the short high string. The Wave 9 rolls use it open. Every written pitch must match the tuning plus its fret. Use `fingers` for one `p`, `i`, `m` or `a` per picked tone. Guitar scores with named `treble` and `thumb` parts share one staff.

A pitched step may use `stroke: "D"` or `"U"`, and may set `technique` to `palm-mute`, `slap`, `pop`, `harmonic`, `staccato` or `let-ring`. Fret-12 natural harmonics use the sounding octave and a diamond notehead. Use `technique: "dead"` or `"percussion"` without tones for an unpitched click with an x notehead. These events retain the same rhythmic values as pitched steps. Written reversals retain the stroke direction and keep the technique on its mirrored attack. A technique that starts a tied note moves to the new start of the reversed chain.

A group may span several bars. The guide repeats the active chord over continuation bars. For an anticipation, write the next chord on the pickup note and repeat those pitches on the far side of the barline without a new attack. The harmony label can still change on the downbeat. A short opening pickup becomes a short final measure in reverse.

The Explorer keeps Wave 9 fretted examples in their written key where they supply string and fret assignments. Compatible strumming examples can switch between the two C, F, G and Am shape sets while preserving rhythm and technique. The Island strum opens in high-G ukulele tuning. Reference tokens append the technique after a tilde, as in `12:E4@1/12/i~harmonic`. An unpitched example is `3:-~dead`. An equals sign marks the outward tie on references that check ties, such as `12:C2=`.


### Fretted and bowed gestures

In a written score, `left` gives the left-hand finger for each tone, using the same scalar or array layout as `string` and `fret`. Use 0 for the open string and `T` for the cello thumb. Bowed string offsets use the same semitone field as frets. The bowed MusicXML prints the finger and clef and the Explorer guide shows the string. A violin source can supply `celloLeft` overrides for a different cello hand frame. `celloOctave` puts the cello variant an octave higher for the thumb-position octave study.

`picking` derives alternate, inside, outside, economy, hybrid or bass plucking from the order of the attacks. `link` connects a fretted tone to the previous note on its string with `hammer`, `pull`, `slide` or `tap`. `bend` supplies its `shape` and its size in `semitones`, and the resulting event adds `targetMidi`. `vibrato` counts cycles in one written note. Bowed lines alternate directions at each new bow and share a bow through a `slur`. `portion` labels the bow distribution. A rule with `reverseReason` rejects reversed generation and the Explorer disables the control with the explanation.

## Keyboard, voice and wind studies

A piano step can supply `keys` with one finger number per pitch in low-to-high order. The values are strings from `"1"` to `"5"`. A single key may show a substitution such as `"1–3"`. Each finger can appear once in a simultaneous attack, and the pitches must fit within an octave. Right-hand numbers go above the staff and left-hand numbers below. The `right-holds` voice shares the right-hand staff for holding four keys while the fifth finger moves.

A monophonic step can supply `lyric` with `text` and optional `syllabic` set to `single`, `begin`, `middle` or `end`. A sustained vowel uses `extend: "start"` alongside the text and closes with `"stop"` on its final note. Intermediate notes can set `"continue"`. Tonguing uses the same syllable line. `breath` places a comma after the note, `fermata` marks a hold, and `glide` connects to the next single note. A glide uses a continuous pitch ramp. Use `articulation: "tenuto"` for a tenuto line.

Use `dynamic` for `p`, `mp`, `mf` or `f`. A `hairpin` of `rise` or `fall` starts a wedge. Set `wedgeEnd: true` at the next dynamic or endpoint. Tied notes sustain through these dynamic changes. Reverse swaps wedge endpoints and exchanges crescendo and diminuendo. It mirrors glides and moves the opening syllable of a melisma to the new start. Fixed text and call-and-response order can use `reverseReason`.

Wind instrument names are `trumpet`, `horn`, `trombone`, `flute`, `clarinet` and `alto`. Generated pitches carry concert pitch and a `written` pitch. MusicXML uses the written key and supplies the instrument transposition. The guide shows both registers for transposing instruments. Trumpet and trombone steps can supply `partial` to derive valves or slide position. Partials 2 through 6 and 8 are supported. The voice selector offers the written study in High and moves Low down a perfect fifth. The first warmup key is C in High and F in Low.

Native Tiles cannot preserve the markings in these studies. The Explorer uses MusicXML and its own playback.

## Learner tasks

A score or percussion exercise may include a `task` beside its tempo and meter.
The existing rule still describes the full reference performance. `kind` is
`identify`, `echo`, `complete`, `sing`, `perform` or `create`. `prompt` tells
the learner what to do. `heard` selects groups and named parts or percussion
voices. An optional `omit` entry names a group and the one-based event within
that group and part, to silence a note or beat in place.

`hidden: "notes"` keeps notation offscreen and gives the learner a neutral
writing sheet. `"unheard"` shows the sounding reference with the response
masked. `"labels"` shows the score without its chord or group labels.
`response.countIn` adds a bar of clicks. `response.bars` gives the learner
that many bars of counted response after the prompt. In compound meter the
click follows the dotted beat.

`answer.text` explains the result. Identify tasks supply `choices` and the
matching `answer.choice`. Create tasks supply `answer.criteria` and a sample
performance. Optional `stages` give successive sets of groups to reveal before
the full answer. `variants` are ordered overrides of existing score parts,
groups, voices, meter or tonic, with their own answer and optional heard
selection, choices or teaching set. Variant zero uses the main rule. A
`reverseReason` disables Reverse when the exercise depends on order.

`generate` returns the learner score. `generateTask(document, index)` returns
the learner score, prompt audio, response timing and an explicit answer with
its score and optional stages. Keep answer data out of pre-reveal interfaces.
The CLI writes a learner sheet and a separate `-answer.musicxml` sheet for each
variant. The teacher's events file contains both with answers under `answer`.
Microphone input, scoring, accounts and saved progress belong to the consuming
app.
