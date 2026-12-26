# JKSSB MTS 4th Class 2026–27 Study Hub

## Upload
Upload the contents of this folder to the root of your GitHub Pages repository. Keep your existing `study-material/` and `pyq/` folders.

## Files
- `index.html`: home dashboard, PDF library, mock test list
- `test.html`: separate test instructions, quiz and result page
- `css/`: claymorphism styling
- `js/`: PDF discovery and quiz engine
- `assets/jkssb-mts-logo-wallpaper.jpg`: supplied logo/wallpaper
- `data/mock-tests.json`: mock tests

## Add more mock tests
Edit `data/mock-tests.json` and append new test objects inside the existing `tests` array. Do not replace the existing array if you want old tests to remain. Each test must have a unique `id`; questions use `answer` as a zero-based option index (0=A, 1=B, 2=C, 3=D).

The included mock test is a 6-question demo to test the interface. Replace/extend it with your full-length tests before publishing.

## PDF folders
PDF auto-discovery checks:
- `study-material/general-awareness/`
- `study-material/english/`
- `study-material/reasoning/`
- `study-material/numerical-ability/`
- `study-material/computer/`
- `pyq/`

The repository must be public for the unauthenticated GitHub tree API to work reliably. If the API rate limit is reached, refresh later.

## Important limitations
This is a static GitHub Pages website. Quiz results are calculated in the browser and saved only in that student's browser local storage; there is no central student account or server-side result database. Correct answers are included in the public JSON, so this is practice/learning software, not a secure high-stakes exam platform. The Adcash AutoTag script is included as requested and may display third-party ads/popups depending on the ad network.
