# Run before each commit: tags the style and script links so browsers never mix old and new versions.
import hashlib, re
page = open("index.html").read()
for f in ("style.css", "data.js", "es.js", "answers.js", "app.js"):
    v = hashlib.sha256(open(f, "rb").read()).hexdigest()[:8]
    page = re.sub(rf'"{re.escape(f)}(\?v=\w+)?"', f'"{f}?v={v}"', page)
open("index.html", "w").write(page)
