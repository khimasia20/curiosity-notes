# Curiosity Notes — UI and usability notes

Use this file for design feedback from Preet, Claude, and Codex. Record what you observed, what you would change, and how to tell whether the change helps. A proposal in this file is a discussion item. Record the decision alongside it once Preet chooses a direction.

## Current design

- Curiosity Notes is a personal notebook about film, music, and coffee. The live rotation is the main reason to revisit the site. The notebook is where original writing belongs.
- The hero links to In rotation. Newsreader is hosted with the site and used for headings, with system fonts for body copy. Cream and green remain the base colors, with the warm brown from rating stars used on focused and hovered rotation controls.
- The two rotation rows are equally wide. Movies use 2:3 posters, ratings beneath the art, and links to the main Letterboxd film pages. Albums use square covers and direct Spotify album links when verified. The source ranking is stats.fm’s past four weeks.
- Both rows loop in either direction. Keep the circle-free arrows centered on the artwork itself, independent of the ratings and captions below. Preserve the hidden scrollbars, keyboard focus, native swipe, and 44 px square button targets. The repeated cards used for wrapping stay out of the tab order and accessibility tree.
- Loading placeholders keep the artwork space open. Each feed has its own empty or failure message and a link to its source. Card titles use up to two lines, with the full title kept in the link text. Artwork is decorative when its title already names the card.

## Open questions

| Topic | Proposal and tradeoff | Status |
| --- | --- | --- |
| Order on mobile | Move Rotation above Interests if the hero button and reduced spacing still leave the artwork too far down. Check what fits in the first viewport on a small phone first. | Review after using the current layout |
| Notebook content | Replace the sample posts with one short original entry per topic. This would make the Notebook a reason to visit on its own. | Needs Preet’s writing or topic choices |
| Mobile arrow treatment | Compare the wider targets and bare chevrons with a stronger chevron. Preserve space for the covers on small screens. | Keep the current treatment unless testing shows people miss it |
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
