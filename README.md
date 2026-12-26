# Curiosity Notes

A static personal site for GitHub Pages. Open `index.html` in any browser to preview it. There are no dependencies or build commands.

See [UI and usability notes](UI-NOTES.md) for design decisions, open questions, and the shared review log.

## Make it yours

- Edit the homepage title and opening paragraph in `index.html` and the About section in `about/index.html`.
- Change colors at the top of `styles.css`.

## Add a post

1. Create `posts/<post-slug>/index.html`. Use an existing post for the shared header, navigation, and footer, then give the page a unique title, category, and publication date.
2. Put the headline and category at the top of the list in `posts/index.html`. For a Music or Film post, also replace that category’s link, headline and artwork in `hero-features` on the homepage. Keep one featured essay per category.
3. Supply album-post lineups and writing manually. Add each album’s paragraphs inside its `album-note` block. The live **Current Amusements** feed updates independently.

The Film card uses a [theater photograph by Martin Widenka](https://unsplash.com/photos/hF-SdHIU2lQ). The film essay uses poster thumbnails from Rotten Tomatoes and links to Letterboxd.

The essay’s banner uses five stills from the Rotten Tomatoes galleries for [The Odyssey](https://www.rottentomatoes.com/m/the_odyssey_2026/pictures), [La Bola Negra](https://www.rottentomatoes.com/m/la_bola_negra/pictures), [Godzilla Minus Zero](https://www.rottentomatoes.com/m/godzilla_minus_zero/pictures), [Club Kid](https://www.rottentomatoes.com/m/club_kid/pictures) and [Project Hail Mary](https://www.rottentomatoes.com/m/project_hail_mary/pictures).

## Add a project

Copy the `article.project` inside `#projects` in `projects/index.html`. Update its unique ID, title ID and `aria-labelledby` together. Include the paper’s byline, a short abstract and a concrete takeaway for your work. Place the public PDF in `projects/` and link to it and the project repository. Check both links on the published site.

## Publish on GitHub Pages

1. Create a new public GitHub repository. Use `YOUR-USERNAME.github.io` for the address `https://YOUR-USERNAME.github.io/`, or choose `personal-site` for `https://YOUR-USERNAME.github.io/personal-site/`.
2. Upload the files from this directory to the repository root and commit them to `main`.
3. Under **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/(root)**, then save.
4. Once deployment completes, open the URL shown in **Settings → Pages**. Future commits to `main` publish updates.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Enable live rotation

From this directory, run `npx wrangler login`, then `npx wrangler deploy`. Set `data-endpoint` on the `rotation` section in `index.html` to the Worker URL printed by Wrangler and republish the page. GitHub Pages serves the HTML and JavaScript, and the Worker reads the feeds on each page visit. No Spotify credentials are used.

The film row reads the ten latest dated diary entries, posters, and ratings from the Letterboxd RSS feed. Posters link to film pages. A separate **My Review** link appears when a matching written review is found in the RSS feed or on the profile’s public Reviews page. The album row shows the top ten albums and covers in the order stats.fm ranks them for the past four weeks. Each row scrolls horizontally, and **See all** switches to a grid with the same links. If either feed is empty or unavailable, its source profile link stays visible.
