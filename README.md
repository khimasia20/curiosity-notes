# Curiosity Notes

A static personal site for GitHub Pages. Open `index.html` in any browser to preview it. There are no dependencies or build commands.

See [UI and usability notes](UI-NOTES.md) for design decisions, open questions, and the shared review log.

## Make it yours

- Edit the title, opening paragraph, and About section in `index.html`.
- Film, music, and coffee each link to a sample note. When replacing a sample, keep the note's `id` so its topic link still works.
- To add a note, copy a `<details>` block in the Notebook section, give it a unique `id`, and replace its topic, title, and text. Remove `open` if the note should start collapsed.
- Change colors at the top of `styles.css`.

## Publish on GitHub Pages

1. Create a new public GitHub repository. Use `YOUR-USERNAME.github.io` for the address `https://YOUR-USERNAME.github.io/`, or choose `personal-site` for `https://YOUR-USERNAME.github.io/personal-site/`.
2. Upload the files from this directory to the repository root and commit them to `main`.
3. Under **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/(root)**, then save.
4. Once deployment completes, open the URL shown in **Settings → Pages**. Future commits to `main` publish updates.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Enable live rotation

From this directory, run `npx wrangler login`, then `npx wrangler deploy`. Set `data-endpoint` on the `rotation` section in `index.html` to the Worker URL printed by Wrangler and republish the page. GitHub Pages serves the HTML and JavaScript, and the Worker reads the feeds on each page visit. No Spotify credentials are used.

The film row reads the ten latest dated diary entries, posters, and ratings from the Letterboxd RSS feed. Posters link to film pages. A separate **My Review** link appears when a matching written review is found in the RSS feed or on the profile’s public Reviews page. The album row shows the top ten albums and covers in the order stats.fm ranks them for the past four weeks. Each row scrolls horizontally, and **See all** switches to a grid with the same links. If either feed is empty or unavailable, its source profile link stays visible.
