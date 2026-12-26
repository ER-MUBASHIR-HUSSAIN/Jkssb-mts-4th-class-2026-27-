# JKSSB MTS Professional Learning Dashboard

A mobile-first static GitHub Pages study hub for JKSSB MTS 4th Class.

## Deploy to the existing repository

Repository: `ER-MUBASHIR-HUSSAIN/Jkssb-mts-4th-class-2026-27-`  
Branch: `main`

Upload the **contents** of this folder into the repository root, preserving the folders. Replace `index.html`, `css/styles.css`, `js/app.js`, `assets/logo.svg`, `manifest.webmanifest`, and the JSON files. Keep your existing PDFs in `study-material/` and `pyq/`.

Expected layout:

```
index.html
manifest.webmanifest
.nojekyll
css/styles.css
js/app.js
assets/logo.svg
data/resources.json
data/mock-tests.json
study-material/general-awareness/*.pdf
study-material/english/*.pdf
study-material/reasoning/*.pdf
study-material/numerical-ability/*.pdf
study-material/computer/*.pdf
pyq/*.pdf
```

## PDF discovery

The app reads the public GitHub repository tree and falls back to the GitHub Contents API. PDFs must be committed to the exact folders above, on the `main` branch. The repository must be public for anonymous visitors to load its files. Preview opens an embedded PDF frame; if a browser blocks embedded PDF rendering, use Open in new tab.

## Add a daily mock test

Edit `data/mock-tests.json` and add another object inside the `tests` array. Example:

```json
{
  "id": "mts-mock-02",
  "title": "JKSSB MTS Daily Mock Test 02",
  "description": "General awareness and English practice",
  "subject": "Mixed Practice",
  "durationMinutes": 20,
  "published": "2026-12-27",
  "questions": [
    {
      "question": "Your question goes here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 1,
      "explanation": "Write a short explanation here."
    }
  ]
}
```

`answer` is a zero-based option index: 0 for A, 1 for B, 2 for C, 3 for D. Keep valid JSON (commas and quotation marks matter). Commit the file; the test will appear automatically. Do not add answers in any public question text if you want to keep them hidden until submission—the answer key is in the client-side JSON and is therefore visible to technically curious visitors.

## Adcash

The supplied Adcash AutoTag script and zone ID are included in `index.html`. Third-party ad behavior is controlled by Adcash, not this app. Remove that script block if you no longer want AutoTag ads.

## Important

- Static GitHub Pages cannot provide a private admin panel by itself. To add tests daily, edit `data/mock-tests.json` in GitHub (or upload the updated file).
- This is an independent educational resource and is not affiliated with JKSSB or any government department.
