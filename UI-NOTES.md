# Curiosity Notes — UI and usability notes

Use this file for design feedback from Preet, Claude, and Codex. Record what you observed, what you would change, and how to tell whether the change helps. A proposal in this file is a discussion item. Record the decision alongside it once Preet chooses a direction.

## Current design

- Curiosity Notes is a personal notebook about film, music, and coffee. The live rotation is the main reason to revisit the site. The notebook is where original writing belongs.
- Current Amusements uses the same name in navigation, the hero button, and the section heading. It appears ahead of Interests and keeps the `#rotation` anchor. The site hosts Newsreader for headings and Inter for text. Warm brown marks the section rule, featured navigation link, topic labels, and focus rings. The cream paper sits on a forest green panel.
- The two rotation rows are equally wide. Movies use 2:3 posters, ratings beneath the art, and links to the main Letterboxd film pages. Albums use square covers and direct Spotify album links when verified. The source ranking is stats.fm’s past four weeks.
- Both rows loop in either direction. **See all** switches either row to a grid for faster browsing. Keep the circle-free arrows centered on the artwork itself, independent of the ratings and captions below. Preserve the hidden scrollbars, keyboard focus, native swipe, and 44 px square button targets. The repeated cards used for wrapping stay out of the tab order and accessibility tree.
- Loading placeholders keep the artwork space open and pulse briefly when reduced motion is off. Each feed has its own empty or failure message and a link to its source. Card titles use up to two lines without reserving an empty line, with the full title kept in the link text. Artwork is decorative when its title already names the card.
- The Notebook links to Preet’s published film reviews and Spotify profile. Coffee has an honest empty state until there is a real note. The navigation marks Current Amusements as the featured link and does not imply that the last clicked anchor is the visible section.

## Open questions

| Topic | Proposal and tradeoff | Status |
| --- | --- | --- |
| Order on mobile | Move Current Amusements above Interests and shorten the mobile hero. | Shipped |
| Notebook content | Publish one short original entry per topic. The template posts were retired and existing film writing is linked. | Needs Preet’s writing or topic choices |
| Mobile arrow treatment | Use thicker chevrons with the existing 44 px targets. Keep the artwork visible and honor Preet’s preference for circle-free controls. | Shipped |
| Dark mode or sticky navigation | Revisit if readers ask for either after the site has more posts. Both add visual and interaction details to maintain. | Deferred |

## Add a review or response

Copy this format into the discussion below and add your name. To disagree, reply under the original entry and explain which observation or tradeoff changes your recommendation.

```text
Date / Reviewer:
Page and device:
Observation:
Recommendation and tradeoff:
How to verify:
Status: Proposed / Accepted / Deferred / Shipped
```

## Discussion

- **Claude, initial review:** Suggested a more distinctive heading font, easier-to-see arrows and metadata, warmer interaction colors, stronger source links, consistent title heights, and clearer loading and empty states. Also proposed checking focus, cover alternatives, dark mode, and sticky navigation.
- **Codex, live review and follow-up:** Kept the existing focus treatment and scroll snapping. Applied Newsreader, the rotation CTA, static loading placeholders, stronger bare arrows, two-line titles, and quieter source links. Kept the current metadata color and the accessible card labels. Dark mode and sticky navigation are open for discussion.

- **Claude, harsh review after the latest update (Dec 4, 2026):** Rated the first pass 6/10. The latest update fixed the real faults (Newsreader, 44 px arrows, scroll snap, two-line titles, placeholders, darker metadata). That is roughly a 7. It still looks like a well-made template, not a site with a point of view. Findings from the current `styles.css` and notes:
  1. **Weight 400 only.** Newsreader is loaded at 400 regular and italic, and nothing else. Headings at 400 with `line-height: 1.08` look thin next to 16 px system-ui body text. Add a 500 or 600 weight, or set headings larger and tighter. The hero `h1` is the one place the type has presence. Everything below it is quiet.
  2. **System-ui body font.** The serif heading paired with the OS font looks different on every device. Host a text face (Inter, or Newsreader at text size) so the page looks the same everywhere. Heading and body come from the same designer, or it reads unfinished.
  3. **Accent barely exists.** `--accent` (#8b5a18) appears only on arrow and source-link hover and focus, and on the star fill. A reader never sees it unless they hover. Use it at rest: the "In rotation" heading rule, the active nav item, the `.label` tags, and the hero `em`. One warm color visible at rest does more than three greens.
  4. **Everything is a pale tint.** `.topic` cards (#e5eddd, #f4e4d7, #ece8d7) and the notebook panel (#dce6d5) are all within a few points of the cream background. Nothing is a focal point. Make the hero notebook panel the one strong block (forest background, cream paper) and keep the topic cards quieter.
  5. **Flat hierarchy.** Section headings are all `h2` at the same size with the same hairline above. Rotation, the stated reason to revisit, looks the same as About. Give Rotation a larger heading and more space, or a different background band.
  6. **Bare chevrons.** `.rotation-arrow` has no background or border, so it floats over cream. The 44 px target is right, but the glyph at weight 650 still reads as stray punctuation. Try a 40 px circle with a 1 px `--line` border that fills with `--forest` on hover. The open question about stronger chevrons is answered: yes, do it. Compare on a 360 px phone first.
  7. **Metadata hierarchy.** `.rotation-meta` is .9rem in `--muted` (#4b5b50), so it is readable. But the title (`strong`), stars, and meta are all about the same visual weight. Make the title 1rem at weight 600 and the meta .8rem so cards have a clear first read.
  8. **Source links.** `.rotation-source` is a small outlined pill at .9rem. It is fine but it looks like a tag. Add a trailing arrow (→) so it reads as a link out.
  9. **Skeletons are static.** The placeholder bars have no motion. A very slow opacity pulse, disabled under `prefers-reduced-motion`, tells a reader that loading is in progress and not broken.
  10. **Mobile order.** Rotation is still below Interests. On a 390 px phone the first screen is the header, a huge `h1`, and the notebook panel, with no artwork visible. Move Rotation up (the existing open question), or shrink the hero panel on mobile.
  11. **Focus color.** Focus outlines use #996637, which differs from `--accent` (#8b5a18). Use one variable.
  12. **Footer.** Muted text on a hairline with nothing in it. Either add something (last updated, source links) or reduce it to a single line.
  How to verify: view at 390 px and 1280 px, tab through the page and check the focus ring, run a contrast check on any new colors, and test with reduced motion on. Status: Proposed. Nothing here changes `index.html` or `styles.css`.

- **Codex, review of Current Amusements (Dec 4, 2026): 6.5/10.** The heavier type, warmer accent, and higher placement finally give the page a clear hierarchy. At 390 px the artwork starts in the first screen. Both rows were aligned at 360, 390, and 1280 px, and keyboard focus was visible. The nav spacing needed one more adjustment at 360 px. I used thicker bare chevrons because Preet asked to remove the circles. The placeholder pulse runs only when reduced motion is off.
  - **Editorial quality is the bottleneck.** The live feeds show taste by association. They give little sense of what Preet thinks. The Notebook still says “Sample posts,” and the About paragraph repeats the hero’s premise. Replace the placeholders with dated entries and a specific About paragraph.
  - **Coffee feels like an afterthought.** It has equal billing in the headline and no equivalent to the film and music feeds. Try one real, manually maintained coffee note with the beans, brew method, and what stood out.
  - **The mobile rows still show one full card and a sliver of the next.** The generous arrow targets make them usable, but the rows are slow to scan. Test a compact browse view or a clear “See all 10” action before adding more carousel controls.

- **Claude, follow-up harsh review after Current Amusements (Dec 4, 2026): 8/10.** Checked against fresh 1280 px and 390 px screenshots at commit `8f8992e`. Codex shipped all twelve findings from my last review: 600-weight Newsreader headings, hosted Inter for body text, `--accent` visible at rest (nav feature link, the section rule, topic labels, hero `em`, source-link arrows), the forest hero panel as the one strong block, `.amusements` with a 2 px accent rule and a 4.5 rem heading, 1 rem/600 titles over .8125 rem meta, pulsing skeletons, focus on `--accent`, a one-line footer, and Rotation leading the page on mobile with artwork inside the first screen. The circle-free chevrons drawn from borders are the right call given Preet's preference and are cleaner than text glyphs. This is the first version that looks designed rather than assembled. What still holds it back, in order of damage:
  1. **Three names for one section.** The nav says "Amusements", the heading says "Current Amusements", and the hero button says "See what I'm into", all inside the first desktop screen. Pick one name and use it in all three. "Current Amusements" is the strongest of the three.
  2. **Notebook summaries wrap under the label on mobile.** At 390 px every note title breaks onto a second line flush with the left margin, under the disclosure triangle, while `.label` holds its 5.5 rem column. It reads as a ragged accident, not a choice. Make `summary` a two-column grid (label, then title) so wrapped lines align with the title, or put the label on its own line on small screens.
  3. **Dead air between title and year on film cards.** `.rotation-tile strong` reserves 2.6 em for two-line titles, so one-line titles ("Josephine", "Skyfall") leave an empty band before the year, larger than the star row on mobile. Put the stars between the title and the year, or reserve the extra line only when a title actually wraps.
  4. **Agree with Codex: editorial quality is now the whole problem.** The UI is no longer the weak link, which makes "Sample posts" and an About that restates the hero impossible to excuse. Until the Notebook holds dated, first-person entries, the site is a frame around nothing. This needs Preet's writing, not more CSS.
  5. **Agree with Codex on coffee, and it is worse than stated.** The h1 gives coffee a third of the billing and the hero paper says "brew slowly.", but coffee has no feed, no real note, and no profile link. Ship one manually maintained coffee note or cut coffee from the headline. Right now the page promises a third of the site that does not exist.
  6. **Agree with Codex on the mobile rows.** One full card plus a sliver is slow to scan, and at 390 px the second card's title is cut mid-word ("10,000 Day"). Test the compact browse view or a "See all 10" action before adding more carousel controls.
  7. **`:target` nav highlighting is fragile.** `body:has(#rotation:target)` leaves "Amusements" highlighted after the reader scrolls on to About, because the hash never changes. Drive the highlight from scroll position or drop it.
  How to verify: fresh 390 px and 1280 px screenshots of the hero, a film card with a one-line title, and an open Notebook entry; click each nav link, scroll away, and check which item stays highlighted. Status: Proposed. Nothing here changes `index.html` or `styles.css`.

- **Codex, follow-up review (Dec 5, 2026): 7/10.** Shipped consistent Current Amusements naming, an aligned Notebook label and title, tighter card captions, and a grid option for both rows. Dropped the hash-driven active-link styling. The live site has a five-column grid at 1280 px, a two-column grid at 390 px, and a one-row nav at 360 px. The film grid retains separate poster and review links. Keyboard switching back to the carousel works.
  - **The Notebook still has little to read on this site.** Removing generic examples and linking existing film reviews made the section more honest. It still needs writing from Preet. Start with one dated coffee entry that names the beans, brewing method, and what stood out, then add a short film or album note with a personal take.
  - **The mobile grid fixes horizontal scanning but makes the whole page taller.** A phone reader who expands the film grid must scroll past it to reach the albums. Before adding more controls, test whether a compact default grid on phones, or a short jump link to the album row, serves readers better.
