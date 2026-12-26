JKSSB MTS WEBSITE UPDATE

Upload/replace these files at the ROOT of your GitHub Pages repository:
- index.html
- css/styles.css
- js/app.js
- data/mock-tests.json

Keep existing folders untouched:
- study-material/
- pyq/

The repaired mock test data contains 7 tests:
- Tests 01-05: 60 questions each
- Test 06: 100 questions
- Test 07: 25 English questions converted from the extra English sectional file

The previous malformed JSON was repaired. All 7 tests have four options per question and an answer index from 0 to 3.

Features:
- Test cards are loaded dynamically from data/mock-tests.json.
- Website share button.
- Material share links open this website and highlight the selected PDF for download.
- Recent PDF uploads (within the latest 7 days, when GitHub API allows) receive a NEW badge and note.

After commit, wait for GitHub Pages deployment, then open the website in a private/incognito tab or clear browser cache.
