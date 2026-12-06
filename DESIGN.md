# Anakupto design notes

## Background: Facets (`src/components/ui/Facets.tsx`)
Angled gray glass panels used across the site. Each one has a main plane with a bent cut edge, a lighter fold, a sliver that floats at a different scroll speed (parallax), and an accent hairline drawn along the cut. Variants: `left`, `right`, `band`, `corner`, `corner-left`; tones: `strong` for feature sections, `soft` for supporting ones.

## Footer concept card
```
Idea:        The site's last "See the Sound": the wordmark is a mixing desk.
Metaphor:    Channel level meters on a desk, one per letter of ANAKUPTO.
Signature:   Letters fill from the bottom like levels, with an accent cap riding each level;
             they breathe at rest and run hot near the pointer.
Emotion:     The show is still playing when you reach the end of the page.
Motion verb: Rise and settle, like a meter.
Screenshot:  The full-width wordmark on the gray glass band, levels uneven, gold caps lit.
```

- Driver: one `useAnimationFrame` loop writes `--lvl` per letter (time + pointer). It pauses off screen.
- Reduced motion: levels freeze in a fixed waveform; nothing moves.
- Touch: the idle breathing only; nothing depends on hover.
- One accent for every meter cap: gold #e59500, the brand color.
- Link hover: gold underline draws in, the same treatment as the header nav. CTA arrows nudge in their direction.

## Selected work: "Side A"
```
Idea:        The home page work wall reads like a record's track list: A1 to A4, in order.
Signature:   A strip of level bars under each frame (same instrument as the footer) that plays
             with gold caps when the project is in focus; the image settles into full color.
Motion verb: Rise and settle.
```
- Wall: four frames with different spans and ratios (4:3, 4:5, 1:1, 16:10), staggered offsets.
- Bars breathe low at rest (one framer-motion clock, paused off screen), play on hover/focus,
  and give one burst when a card scrolls in (so touch screens see it too).
- Touch: images show in full color, since there is no hover to wait for.
- Reduced motion: bars frozen in each track's shape, no drift, title turns gold instead of rolling.

## Work page: "Side A" in full
- Header split: huge "Our work" left; Side A label, intro and a numbered track list (anchor links) right.
- Each project is a row split down the middle by a hairline. Left half: track number, kind,
  title, description, Sector / Format / Built with, Case study + Live site, pinned while the
  right half (cover, level strip, up to two gallery images) scrolls.
- The row crossing the middle of the screen is "playing": its stretch of the center line lights
  gold, its title rolls to gold, its cover settles into color and its level strip plays.
- Phones: one column, details above images, no center line.
- Shared pieces: `LevelStrip` (src/components/ui/LevelStrip.tsx) and `CoverFrame` (SelectedWork.tsx).

## About page: "Side B, the credits"
```
Idea:        The About page is the record's inner sleeve: who made it and how it was made.
Metaphor:    Liner notes and a mixing desk.
Signature:   "The session": a pinned four-channel desk. Scroll pushes each channel's fader up in
             turn (free call, quote, build, launch and care), the active meter plays, the step
             copy changes beside it.
Emotion:     A studio you can trust with your record.
Motion verb: Rise and settle (display lines rise out of their mask, the name rises above the
             surface line, faders rise).
Screenshot:  The desk with channel 3 lit, "Build" in gold beside it.
```
Sections, each a different layout family:
1. Credits hero: three-line display h1, intro, liner-notes credits block with dotted leaders,
   full-width level strip (idle motion).
2. The name: "anakypto" rises from under a gold surface line as the section arrives, with the
   Greek ἀνακύπτω and what it means for the work.
3. Approach: sticky heading left, prose and a pull quote right.
4. The session (signature). Phones, reduced motion and screen readers get the same four steps
   as a list with progress bars.
5. On the desk: index rows, tool and what it does.
6. Flip the record: sign-off that sends visitors to Side A (/work). The footer carries the CTA,
   so this section does not repeat it.

Assumptions to confirm: the name reading (Greek anakypto), "a few projects at a time", the tool
list, and the 30-minute free call. Copy lives in src/data/about.ts.
QA (production build): mobile LCP 1.1 s, CLS 0, no axe violations, no hidden text under reduced
motion, no overflow, every focus stop visible.
