# Project Status and Plan — CC&N’s Cleaning

Date: 2025-10-06T01:30:43Z
Branch: main
Remote: https://github.com/KDee82/ccns-cleaning.git

Summary
- Purpose: Keep a concise, copy-paste friendly log of what we were doing, what’s done, and what to do next so we can resume safely without getting stuck.

What’s done
- PHP toolchain
  - Installed PHP via Homebrew (PHP 8.4.13 CLI).
  - Installed php-intl via Homebrew.
  - Installed Xdebug via PECL and enabled it.
  - Installed Redis PHP extension (built via PECL) and enabled it.
  - Verified modules: intl, redis, xdebug.
- Xdebug configuration
  - Enabled step debugging and development helpers.
  - Configured:
    - xdebug.mode=debug,develop
    - xdebug.start_with_request=yes
    - xdebug.client_host=127.0.0.1
    - xdebug.client_port=9003
    - xdebug.idekey=VSCODE
    - xdebug.log=/Users/libanhassan/Library/Logs/xdebug.log
    - xdebug.log_level=2
  - Restarted PHP-FPM via Homebrew services so web requests pick up settings.
- Redis server
  - Installed Redis via Homebrew, started it as a background service, verified with redis-cli ping (PONG).
- Git context
  - Repo is a git repository on branch main with origin set to GitHub.
  - No staged or modified image files found at the time of checking.

What we want to do next
1) Commit image changes (if any)
   - Goal: Commit only image file changes before content edits.
   - Status: No modified/added images detected during the last check. If images were changed, they may not be in tracked paths or were not yet saved.

2) Update content strings site-wide
   - Replace all instances of “25+” (e.g., “25+ Years”) with “7+ years”.
   - Update the top navbar brand text after the logo to: CC&N’S Cleaning Services LLC (exact text requested).
   - Important: Prefer updating source files if available; if not, carefully patch the built assets under _next/static/chunks/app/.

3) Redeploy
   - Push changes to origin main. If deployment hooks (e.g. Vercel/GitHub Pages) are configured, this should trigger a redeploy. Otherwise, run the project’s deployment script.

Notes and risks
- This project appears to include built Next.js output (_next/static/chunks/app/...). Editing large, minified bundles can be fragile. We will:
  - Work file-by-file with targeted, minimal replacements.
  - Create a fresh backup before each edit (there are already .bak and .bak2 files present for page-b7f70c74b48b01ea.js).
  - Verify after each change.
- If the source code (app/, src/, components/, pages/) is available in another branch or directory, updating source and rebuilding is safer than patching bundles.

Small, safe steps to continue (copy/paste)

A) Record current branch and remotes (sanity check)
- git rev-parse --abbrev-ref HEAD
- git remote -v

B) Check for image changes only
- git ls-files -m -o --exclude-standard | grep -E '\\.(png|jpe?g|gif|webp|svg|ico|tiff?|avif)$' || true

If images appear, stage and commit only images
- git add $(git ls-files -m -o --exclude-standard | grep -E '\\.(png|jpe?g|gif|webp|svg|ico|tiff?|avif)$')
- git commit -m "chore(images): add/modify image assets"

C) Identify target built files to patch (keep it small)
- ls -1 _next/static/chunks/app | sed -n '1,50p'

Focus file candidates (examples)
- _next/static/chunks/app/page-b7f70c74b48b01ea.js
- _next/static/chunks/app/page-b7f70c74b48b01ea.js.bak
- _next/static/chunks/app/page-b7f70c74b48b01ea.js.bak2

D) Search for 25+ occurrences in each candidate (limit output to avoid hanging)
- grep -n "25\\+" _next/static/chunks/app/page-b7f70c74b48b01ea.js | head -n 20 || true
- grep -n "25\\+" _next/static/chunks/app/page-b7f70c74b48b01ea.js.bak | head -n 20 || true
- grep -n "25\\+" _next/static/chunks/app/page-b7f70c74b48b01ea.js.bak2 | head -n 20 || true

E) Search for brand text (both cases) per file
- grep -n "CC&N's Cleaning" _next/static/chunks/app/page-b7f70c74b48b01ea.js | head -n 20 || true
- grep -n "CC&N'S Cleaning" _next/static/chunks/app/page-b7f70c74b48b01ea.js | head -n 20 || true

F) Make minimal backup before editing (even if .bak exists)
- cp -p _next/static/chunks/app/page-b7f70c74b48b01ea.js _next/static/chunks/app/page-b7f70c74b48b01ea.js.bak3

G) Apply replacements carefully (macOS sed syntax)
- Replace “25+ Years/years/YEARS” with “7+ years” (case-insensitive capture)
  - sed -i '' -E 's/25\+\s*(Years|YEARS|years)/7+ years/g' _next/static/chunks/app/page-b7f70c74b48b01ea.js
- Fallback exact token (if just the standalone badge like “25+”)
  - sed -i '' -E 's/25\+/7+ years/g' _next/static/chunks/app/page-b7f70c74b48b01ea.js

- Update brand text after logo to exactly CC&N’S Cleaning Services LLC
  Note: The ampersand and apostrophes can trip up shells; use single quotes around the sed script.
  - sed -i '' -E 's/CC&N\'s Cleaning( Services LLC)?/CC&N\'S Cleaning Services LLC/g' _next/static/chunks/app/page-b7f70c74b48b01ea.js

H) Verify changes
- grep -n "7\+ years" _next/static/chunks/app/page-b7f70c74b48b01ea.js | head -n 20 || true
- grep -n "CC&N'S Cleaning Services LLC" _next/static/chunks/app/page-b7f70c74b48b01ea.js | head -n 20 || true

I) Stage and commit code changes
- git add _next/static/chunks/app/page-b7f70c74b48b01ea.js
- git commit -m "content: update 25+ → 7+ years; navbar brand → CC&N’S Cleaning Services LLC"

J) Push and redeploy
- git push origin main

If a deployment provider (e.g., Vercel) is connected to this repo, pushing to main should trigger a redeploy. If not, use the project’s deployment script or instructions.

Open questions / decisions
- Do you want the idekey changed from VSCODE to a different IDE key (e.g., PHPSTORM)?
- Confirm the deployment provider (Vercel, Netlify, GitHub Pages, custom server) so we can add exact redeploy steps.
- If source files exist (app/, src/, pages/, components/), should we switch to editing the source and rebuilding instead of patching bundles?

How to resume quickly next time
- Read this file top-to-bottom.
- Start at section “Small, safe steps to continue (copy/paste)”.
- Run each command block in order, verifying output before moving on.
