# Chez Fifi Aviary

A bird-matching game: pick the bird you are, then match 35 birds to 35 suspects. No prize.

It's plain HTML, CSS and JavaScript, with nothing to install or build. Open `index.html` to play.

## Put it online with GitHub Pages

1. Create a repository on GitHub and push or upload these files.
2. Go to **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. The site's address appears there after a minute or so.

On a free GitHub plan, Pages needs a public repository, so the names in `data.js` will be public.

## Add the answers

Either fill in `answers.js` (everyone gets graded automatically, but anyone who views the source can read it), or leave it empty and have players paste the key on the results page.

## Files

- `data.js`: birds, names and the welcome text
- `answers.js`: the answer key, empty for now
- `app.js`, `style.css`, `index.html`: the game
- `birds/`: one image per bird, named by its code
- `print/`: the two-page paper version
