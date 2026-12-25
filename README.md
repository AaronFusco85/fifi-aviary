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

## Spanish

Every page has an English/Español switch. The Spanish is in `es.js`, matched to the exact English wording, so if you change English text in `index.html` or `app.js`, update it there too. Adding `?lang=es` to the site address opens it in Spanish.

## The leaderboard

After submitting, people can post their name and percentage to a Google Sheet, and the site reads the leaderboard back from it. The site shows the top 10, with each name once at its highest score. To fix or remove someone, edit or delete their row in the sheet. Adding `#leaders` to the site address opens the leaderboard directly. `leaderboard-script.txt` goes in the sheet under Extensions > Apps Script, deployed as a web app; its address goes in `BOARD` in `data.js`. Scores are worked out in the browser, so a determined cheat could post a fake one.

## The answer key

`answers.js` holds the key as scrambled codes, so it can't be read at a glance. Someone determined and technical could still work it out. To change it, open the site, run `makeKey({ Aaron: "K", ... })` in the browser console with everyone's bird code, and paste the result into `answers.js`.

## Files

- `stamp.py`: run it before committing changes, so browsers don't mix old and new files
- `data.js`: birds and names
- `answers.js`: the scrambled answer key
- `app.js`, `style.css`, `index.html`: the game
- `birds/`: one sharpened image per bird, named by its code, plus the cover owl, its eyelids and the four cut-out birds for the welcome pages
- `print/`: the two-page paper version
