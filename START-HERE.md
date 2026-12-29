# PlatformIQ · cloud handoff · 28 December 2026

This is the updated source. The companion PlatformIQ-site-2026-12-28.zip contains the complete compiled site, with index.html at archive root. For an offline rebuild in a fresh managed cloud workspace, extract this source at project root, place the companion ZIP next to README.md and run the following commands with Python 3.11+ and Node 24.

    python3 -m zipfile -e PlatformIQ-site-2026-12-28.zip dist
    node --test tests/core.test.mjs
    node scripts/build.mjs
    node --check dist/app.js
    python3 scripts/verify.py

The build preserves dist/data. No package installation or network is needed. To preview the GitHub Pages subpath in an isolated test workspace, run the following from the project root.

    mkdir -p preview
    ln -s "$PWD/dist" preview/Powerlifting
    python3 -m http.server 8131 --bind 127.0.0.1 --directory preview

Open http://127.0.0.1:8131/Powerlifting/ in that workspace. For automated tests use a disposable Chromium user profile with a loopback debugging port and this page open. Run TEST_PORT=9444 node tests/browser.mjs with the chosen port. The suite clears the test origin's PlatformIQ profile. SHOTS=1 writes test screenshots in the working directory. QT_KEYS is solely for embedded Qt hosts with a native key test adapter. Ordinary Chromium uses the DevTools input command by default. The browser import check targets the packaged December snapshot.

The independent data refresh test runs with python3 tests/refresh.py. See PlatformIQ-verification.md for coverage, caveats and checks.
