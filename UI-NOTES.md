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
