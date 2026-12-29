# Collection design

The catalogue accounts for **821 ledger IDs** with **804 examples** and **17 aliases**. Every example was [approved](LEDGER.md#approval) on 2026-12-29.

## What belongs to what?

An arpeggio uses chord tones. A diatonic triad sequence uses a scale to generate a succession of chords. A song or progression may prescribe the chords explicitly. Keep those three relationships distinct.

| Question | Stored on | Example |
|---|---|---|
| What can this pattern use? | Pattern rule and optional compatibility constraints | Any seven-degree scale, or a major triad |
| What did the teacher choose? | Exercise inputs | C major scale starting at C4 |
| Which chords actually sound, in what order? | Derived exercise occurrences | D minor at degree 2, bar 2 |
| What is the student meant to learn? | Optional teaching focus | Recognise the diminished triad on degree 7 |

## Worked example

[P06-001](examples/triads.json) starts on each scale degree once. From each start take offsets 0, 2 and 4 in the scale, continuing into the next octave. Play each group low to high. These are scale steps, not semitones. E002 chooses C major. Its seven groups are as follows.

| Degree | Notes | Chord | Function |
|---|---|---|---|
| 1 | C4 E4 G4 | C | I |
| 2 | D4 F4 A4 | Dm | ii |
| 3 | E4 G4 B4 | Em | iii |
| 4 | F4 A4 C5 | F | IV |
| 5 | G4 B4 D5 | G | V |
| 6 | A4 C5 E5 | Am | vi |
| 7 | B4 D5 F5 | Bdim | vii° |

The pattern needs no seven manual chord links. Choosing G major gives G, Am, Bm, C, D, Em and F♯dim. Changing to C natural minor changes qualities as well as pitches. Infer quality from the spelled tones. Never assume the major-key sequence for every scale. A closing tonic is a separate option.

A teacher searching for **contains Dm** should find E002. **Practises Dm** should find only exercises with that focus or direct input. **Can be played over Dm** finds compatible patterns before any exercise exists. A D, F and A scattered through an unrelated melody do not establish a Dm occurrence.

## Proposed records

| Record | Fields and relationships |
|---|---|
| patterns | Stable ID, unique slug, name, aliases, teaching description, objective, family, versioned rule JSON, difficulty, review status |
| pattern categories | Many tags per pattern. One primary category for browsing |
| compatibility | Optional many-to-many links to scale types, chord qualities and instruments where genuinely restricted. Express broad requirements such as seven degrees as rules |
| exercises | Stable ID, title, pattern ID and revision, scale type and tonic or chord input, starting register, parameters, teacher instructions and status |
| exercise steps | Ordered pattern applications for composite exercises. A prescribed progression references its chord on each step, including repetitions and inversions |
| exercise focus | Optional explicit chord or scale learning targets, distinct from incidental occurrences |
| exercise chord occurrences | Optional rebuildable search index. Store exercise revision, group ordinal, onset, duration, degree, spelled root, quality, bass and resolved chord reference where available |
| exercise outputs | Exercise revision, format, adapter version, file, fidelity notes and verification state |

Start by deriving occurrences on demand. Add the index when cross-exercise search needs it. Preserve repeated occurrences. Match existing chord identities by musical attributes rather than display strings. If the catalogue stores qualities only, keep the root separately. Preserve unresolved spellings without inventing a catalogue record. Rebuild on rule, input or vocabulary changes. Keep personal assignments and progress outside this public catalogue.

## Rule vocabulary

Use a versioned, typed rule. Scale positions, chord positions, chromatic offsets, finger numbers and beat divisions have different meanings. The fixtures separate pattern, exercise and expected groups for testing. Expected groups are derived results. A future editor should change the rule or inputs and regenerate them.

- **Pitched rules** include scale-relative, chord-relative, interval formula, chromatic, voicing and harmonic movement. Use explicit octave changes, enharmonic spelling and one-based musical positions. Label zero-based offsets explicitly.
- **Performance rules** include rhythmic, fingering, picking, strumming, sticking and articulation. A finger order needs an instrument mapping before it implies notes.
- **Composite rules** combine independent parts such as a bass ostinato and melody. A notated exception can reference an authored score.
- **Modifiers** include key, scale, chord, direction, octave range, starting degree, inversion, rhythm, tempo, metre, articulation, dynamics, repetitions, transposition cycle, instrument, hand, motion, fingering, position, swing and backing.

A scale in thirds and pentatonic skips may share a rule when both mean every other member. A pentatonic skip is not always a third. Give distinct meanings separate definitions. Preserve alternative names and link specialised teaching applications back to the shared rule.

Exercises can later feed routines, lesson assignments, pathways, assessments, student toolkits and teacher updates. Verify existing collection names and key types before designing migrations.


## Review and merge order

Store learner views of listening tasks separately from teacher answer data. Each attempt uses the same exercise ID and a fixed variant number. The learner sheet shows the prompt and any permitted notation. The teacher pack includes the answer performance and text and a checklist of examples.

Teachers still need to verify level, instrument technique and the clarity of feedback. Audio is a synthesized reference with equal-tempered pitches and approximate technique and percussion sounds. Merge the implementation branches in wave order from 1 through 12.
