# Chez Fifi Aviary

Look through 35 birds, then go down the staff list and give each person their bird. No prize.

It's plain HTML, CSS and JavaScript, with nothing to install or build. Put it online (below) to play. Opening `index.html` straight from a folder mostly works, but browsers block the results picture there.

## Put it online with GitHub Pages

1. Create a repository on GitHub and push or upload these files.
2. Go to **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. The site's address appears there after a minute or so.

On a free GitHub plan, Pages needs a public repository, so the names in `data.js` will be public.

## Submitting results

People sign, submit and see one percentage, never which matches were right. After that their matches are locked, and they can save or send a one-page picture of them. The site itself doesn't send or store anything.

## The Bird Hotline

Each player gets one clue per game. The button opens a prewritten text message. With `HOTLINE_NUMBER` in `data.js` empty, the player picks the recipient; add a number and it is filled in for them, but anyone can then read it in the code. Because nothing is stored, a new visit gets a new lifeline.

## The answer key

`answers.js` holds the key as scrambled codes, so it can't be read at a glance. Someone determined and technical could still work it out. To change it, open the site, run `makeKey({ Aaron: "K", ... })` in the browser console with everyone's bird code, and paste the result into `answers.js`.

## Files

- `data.js`: birds and names
- `answers.js`: the scrambled answer key
- `app.js`, `style.css`, `index.html`: the game
- `birds/`: one sharpened image per bird, named by its code, plus the cover owl, its eyelids and the four cut-out birds for the welcome pages
- `print/`: the two-page paper version
