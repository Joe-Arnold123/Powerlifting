# PlatformIQ · Powerlifting

[Open PlatformIQ](https://joe-arnold123.github.io/Powerlifting/) · [Compiled site](https://github.com/Joe-Arnold123/Powerlifting/tree/gh-pages)

A static, browser-based UK powerlifting planner. All features are free. No account, backend, analytics, database server or secret key required.

## Lifter profiles and plate display

On the first visit, search by name and select a meet result, or enter lifts manually. Confirm the ages and save the profile. The site stores one profile per browser in local storage under `piq-v1`. Edit profile → Clear saved profile removes it. Meet finder and Sources are available without a profile.

The overview draws both sides of a 20 kg bar for the deadlift, or the selected lift for a single-lift profile. The plate counts are per side. The diagram uses 25, 20, 15, 10, 5, 2.5 and 1.25 kg plates without additional collar weight. For other increments the diagram labels the nearest load. Comparisons use the original lift.

## Cloud build and optional data refresh

For an offline rebuild see START-HERE.md. To generate a new index use Node 24 and Python 3.11+ from the project root. Download the bulk ZIP linked at https://openpowerlifting.gitlab.io/opl-csv/bulk-csv.html as results.zip. Use a fresh dist directory for a new snapshot.

    node --test tests/core.test.mjs
    python scripts/index.py results.zip
    node scripts/build.mjs
    node --check dist/app.js
    python scripts/verify.py
    python -m http.server 8000 --bind 127.0.0.1 --directory dist

Open http://localhost:8000/ in a modern browser. The exported directory also uses relative classic scripts so you can extract the complete site and open index.html. Keep data/ intact. Browser storage on file URLs varies. The site uses TypeScript stripped at build time by Node. No package installation is required.

## GitHub Pages

The release is built from the source on `main`. GitHub Pages serves the root of `gh-pages`, including the prebuilt search data and `.nojekyll`. A change to `main` alone will not publish a new release.

To build with the current published data from a fresh clone, run the following from the project root.

    git archive origin/gh-pages data | tar -x
    mkdir -p dist
    mv data dist/
    node --test tests/core.test.mjs
    node scripts/build.mjs
    node --check dist/app.js
    python3 scripts/verify.py

To publish an update, replace the site files in a clean checkout of `gh-pages` with the contents of `dist/`, including `.nojekyll`, then commit and push that branch.

The optional workflow in `examples/pages.yml` is inactive. For automatic refreshes, switch the Pages source to GitHub Actions and move the workflow to `.github/workflows/pages.yml` on `main`. It fetches new OpenPowerlifting data on pushes to main and on Mondays at 05:19 UTC.

## Coverage

See PlatformIQ-verification.md for the 2027 coverage matrix. Dates, equipment metadata and discipline filters are in src/meets.ts. Rules and organiser URLs are in src/engine.ts. Update these with src/standards.json and the tests when changing seasons. Qualification keys use federation / discipline / sex / equipment / age group. BDFPA uses zero-based age columns.

The records.Raw and records["Single-ply"] tables use sex plus class as key. Each BP table has rows for squat, bench, deadlift, total and bench (A/C). Classic starts at U16, equipped starts at U18. Both continue through U23, Open and available masters columns. The lightest classes have youth columns only. records.df uses equipment/sex+class followed by division, with squat, bench, deadlift and total. Never derive class boundaries from partial tables.

## Results

This project uses public data from OpenPowerlifting, https://www.openpowerlifting.org/. The bulk files and licence are at https://openpowerlifting.gitlab.io/opl-csv/. No affiliation or endorsement. scripts/index.py reads the archive without extracting it, filters to placed entries with bodyweight and positive total, builds 384 lazy-loaded search buckets and a separate UK podium index from 2021. The app does not infer age from a name or assume identical names are the same athlete. The tested flag describes the category. Results grouped under ABPU from the tested BPU code need division confirmation. Imported age may be approximate. Verify age and class changes separately. Historical third places are comparisons only. The website makes no prediction of future placings.
