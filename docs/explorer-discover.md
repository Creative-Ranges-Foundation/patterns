# Pattern Explorer: a place to discover patterns

**Status:** approved by the owner on 2026-12-29.

## Why
Learners land on a settings form and an index of 804 names. Nothing says what a pattern is or why it matters. The Explorer should invite a child to find something new, understand it, change it a little, and then go looking for more.

## Approach
One story per idea, shared by its related patterns, stored as data beside the catalogue. The story also defines the order used by the related-pattern arrows. Not chosen: a story for every pattern (804 pieces of repeated text to write and check), or family-level text only (too general to explain Alberti bass).

## Stories
`catalogue/stories.json` is an array, in family order, of about 100 to 150 stories:

```json
{
  "id": "alberti-bass",
  "title": "Alberti bass",
  "patterns": ["P02-005", "P02-006", "P15-008"],
  "what": "…", "why": "…", "who": "…", "when": "…", "where": "…",
  "hear": [{ "work": "Piano Sonata in C, K. 545, first movement", "by": "Mozart", "note": "Listen to the left hand at the opening." }],
  "differences": { "P02-006": "Starts on the top note instead of the bottom." },
  "sources": [{ "title": "…", "url": "https://…", "supports": ["who", "hear"] }],
  "status": "awaiting-teacher"
}
```

- Every one of the 804 pattern IDs appears in exactly one story. No aliases. `patterns` runs in a sensible learning order. Stories may cross families when the idea is the same.
- `what`, `why`, `where` are required. `who`, `when`, `hear` are optional: leave out anything that is uncertain or that nobody is credited with. Never invent a name, date or piece.
- `differences` is required for each pattern after the first when a story has two or more patterns: one short line saying what changes.
- Any named person, date, tradition or piece needs a source that was actually opened and that supports it. Disputed origins are described as uncertain.
- Written for ages 9 to 14: short sentences, concrete, no filler, terms explained on first use. Total 50 to 110 words excluding differences. Australian spelling. Original wording.
- Traditions are described respectfully and specifically (country or community, not "exotic" or "island").
- Teacher review of stories stays separate from approval of patterns. A new story starts as `awaiting-teacher`. The owner approved all 169 on 2026-12-30.

## Screen
Order from the top, on phone and desktop:

1. **Try me** is the main action. A short spin (under a second, none with reduced motion) lands on a surprise pattern. Pick a random story first, then one of its patterns, so big families don't dominate. Skip the current story and recently seen ones. It never starts audio by itself. **Browse all** opens the index. Browser Back returns to the previous pattern.
2. **Pattern title**, with two steppers:
   - **Key** ◀ ▶ moves a semitone and wraps, for patterns with a movable key. It shows the spelling the score uses and, for a black key, the other name ("D♭ major, also called C♯"). It keeps tempo, instrument and other settings. Patterns with a fixed or no key don't show it.
   - **Related** ◀ ▶ moves through the story's patterns, shows the position ("2 of 3") and names the neighbours. Hidden for single-pattern stories. Where the next pattern allows it, the chosen key carries over.
3. **Play**, reverse, loop, tempo and the existing group cards.
4. **Story**: What is it? Why use it? Who and when? Where is it used? Hear it in. Show the current pattern's difference line. Omit empty headings. Sources sit in a small disclosure. The existing objective, instruction and prerequisite become "How to practise".
5. **Score** and **Tiles** toggles (the second is "Guide" when the pane is a playing guide). Both start on and are remembered on the device. Either or both can be off, and one pane alone uses the full width. Playback works with both off.
6. Scale, rhythm, texture, instrument and chord controls move into **More options**. Export and Copy link stay.

Ear-training exercises get Try me, Related and How to practise. Before Reveal, the story must not give away an answer, so show it only after Reveal, or show only fields that are safe.

**Index:** group results by story, inside families. Search also matches story titles and text. Remove build-wave, pilot and kit choices, pattern IDs may stay searchable. Keep the chord filters, inside a disclosure.

Existing links (`?pattern=…` and all settings) keep working. All touch targets are at least 44 px, everything works by keyboard, and there is no horizontal page scroll at 320 px.

## Not included
Saved progress, favourites, accounts, recordings, becreative changes, and changes to the notes of any pattern.
