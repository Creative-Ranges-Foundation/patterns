# Building the teaching corpus

The [ledger](LEDGER.md) lists 821 ideas in 24 categories. Preserve every ID. The first 244 targets are provisional teaching priorities. Some ideas will share a definition, and some need an instrument, an exercise or a teacher prompt to make sense.

## Start with a pilot

Take 12 contrasting items through the complete process before authoring in bulk. Use major, minor and dominant seventh arpeggios, Alberti bass, groups of three and four, thirds, a five-note walk, diatonic triads and sevenths, eighth triplets and alternating notes and rests. Reuse existing examples. Include both a directly assigned D minor chord and the Dm that occurs in C major triads. Ask teachers to check whether both are easy to find for the right reason.

Move the Explorer's hand-coded choices into a validated catalogue. Each record should identify its ledger ID, names and aliases, learning objective, prerequisites, compatible instruments and inputs, rule or exercise reference, suggested starting settings, example and review state. Generate the browser index and ledger summary from these records so the two cannot drift. Keep catalogue metadata separate from the v1 rule schema.

## Wave 1 progress

All 89 planned Wave 1 examples are available for teacher review. The [80 additions](LEDGER.md#wave-1-additions) join nine entries from the original pilot in categories 01–06. The final three permutations are P06-025 (3–1–5), P06-026 (3–5–1) and P06-027 (5–1–3). The other three pilot entries belong to categories 07 and 22, bringing the library to 92 before Wave 2.

## Wave 2 progress

The [36 references](LEDGER.md#wave-2) bring the library to 128 distinct IDs pending teacher review. The selection covers pentatonic groups and skips (P08-001–008), blues sequences, third inflections, a bass figure and triplets (P09-001–006, 015, 020), chromatic approaches and neighbours (P10-001–010) and digital cells (P11-001–006, 011–014). The last four digital cells add pentatonic, quartal and suspended sounds. P11-007–010 remain in the backlog because their chord-tone formulas overlap the arpeggio collection.

## Wave 3 progress

The 25 rhythm patterns include pilot P22-007 and P22-034 plus [23 additions](LEDGER.md#wave-3-additions). There are 151 distinct patterns awaiting teacher review. P07-001 sits outside the five planned waves. Wave 4 adds the first 54 instrument patterns. The 40 rudiments in Wave 5 remain open. Thirty-second notes, quintuplets and septuplets need finer timing resolution than 12 ticks per quarter.

## Wave 4 progress

[54 references](LEDGER.md#wave-4) bring the library to 205 patterns. Selection prioritised accompaniment over full grooves, using reusable chord changes, common guitar shapes and exercises that isolate one playing skill. Ukulele players can practise the stroke rhythm on muted strings. Fretted shape references are for guitar.

The following IDs stay proposed. Ranges use the family prefix named in each row.

| Family | Proposed IDs | Reason |
|---|---|---|
| Bass (P14) | 002, 006, 008–013, 017–018, 020–028 | Closely related root, octave, walking and approach variations. The selected examples establish the vocabulary first. |
| Bass (P14) | 032, 034–038, 040–041, 043–049 | Additional groove contexts, bass pedals and specialised articulation need separate teaching cues or technique support. |
| Keyboard (P15) | 002, 004–005, 008–010, 016, 018–019, 032–033 | Variants of selected bass, arpeggio and pulse studies. Alberti (P15-008) overlaps P02-005. |
| Keyboard (P15) | 022–030, 035–037, 039–040 | Further hand coordination, melody, harmony voicings and style studies need separate musical examples. |
| Strumming (P16) | 010, 012–017, 019–025, 027–030 | Some overlap the straight and swung examples. Others need more style, articulation or metre-specific studies. Ukulele shape voicings need their own tuning and shape tables. |
| Fingerpicking (P17) | 006, 008, 010, 013, 015–018, 020 | Variations of selected picking orders, alternating bass and treble repetition. |
| Fingerpicking (P17) | 021–029, 031–032 | Banjo tuning and technique, percussion, harmonics, and further style and chord-melody examples require their own exercises. |

## Work through the queue

| Wave | Ledger categories | Initial allocation | Work needed |
|---|---|---:|---|
| 1 | 01–06 | 89 | Chord vocabulary, inversion and range, sequences, intervals, beginner applications and triads |
| 2 | 08–11 | 36 | Pentatonic indexing, blues inflections, chromatic approaches and short melodic cells |
| 3 | 22 | 25 | Mixed durations, accents, rests, ties and subdivision rules |
| 4 | 14–17 | 54 | Bass and keyboard parts, strings, stroke direction and picking fingers |
| 5 | 23 | 40 | Rudiment sticking, ornaments, accents and percussion playback |
| Expansion | 07, 12–13, 18–21, 24 plus all remaining rows | Open | Extended harmony, improvisation, pedals, instrument techniques and listening tasks |

Work in batches of 10–20 related ideas after the pilot. Prioritise shared rules and teacher demand. Keep a backlog of required schema or renderer extensions. A fingering order cannot produce a score until it has an instrument, position and pitch mapping. Ear training needs a prompt, answer and reveal behaviour. Record these gaps explicitly.

## Author, generate and review

1. Classify every ID as an independent rule, alias, variation, applied exercise or teaching prompt. Link related IDs. Merge only when both the musical behaviour and teaching purpose match.
2. Write an original reference exercise, short teacher instruction and independently checked expected notes, timing or actions. Specify the permitted range and which inputs are meaningful.
3. Generate keys and directions on demand. Reverse time groups and the attacks inside them, carrying rests and simultaneous notes correctly. Keep the same catalogue ID. For future articulations, pickups, ties, fingerings and prompts, check what reversal means before enabling it.
4. Test transposition, spellings, duration, chord occurrences, forward and reverse order and valid instrument ranges. Run the actual output readers. Record unsupported exports separately. Compare generated output with the reference.
5. Have a teacher play or sing the exercise and check the intended skill, level, notation and practical technique. Record reviewer, date, revision, supported views and corrections. Recheck affected examples when a rule changes.
6. Publish reviewed batches. Track how many ledger IDs are accounted for, how many distinct rules exist and how many exercises have passed review. Never count different keys, files or reverse versions as new teaching ideas.

The corpus is accounted for when every ledger ID has a reviewed implementation, a documented link to one, or an explicit disposition. Open gaps remain visible. Directus integration and publication are separate work.
