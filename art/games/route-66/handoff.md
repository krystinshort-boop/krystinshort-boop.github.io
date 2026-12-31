# Route 66 Road Trip — visual handoff to Leo (2026-12-30)

Artwork only, on art/story-workshop. Do not cherry-pick the whole artwork branch into main; copy this game folder and the targeted integration changes once you have swept them. Existing game file geography-quiz.html was not modified.

| File | Pixels | Intended mount |
| --- | --- | --- |
| hero.jpg | 1200×800 | renderMap() → .scene; replace scenic sceneSVG() art, keeping Route 66 title and badge text in HTML/SVG code |
| stamp-little-rock.jpg | 640×640 | stampSVG('lr', date) artwork only |
| stamp-st-louis.jpg | 640×640 | stampSVG('stl', date) artwork only |
| stamp-chicago.jpg | 640×640 | stampSVG('chi', date) artwork only |

Use relative paths art/games/route-66/… from the root HTML page. Hero: responsive image, width 100%, height auto, same scene footprint. Stamps: crop/clip each square JPG to the illustrated center only (e.g. SVG image element with preserveAspectRatio="xMidYMid slice"); keep the city/state/date labels, border, accessible aria-label, and stamp logic in code. Leave regionMap(), cityMap(), drawMap(), compass, routes, scale, pins, signs, labels, the picSVG teaching choices, road path, car motion, scoring, question banks, localStorage, grade modes, and read-aloud intact. Existing question-specific Wiki photos and emoji cues were not replaced: this is a first decorative-scene pass, not a claim that all quiz art has been redesigned. If the next sweep needs question art, inventory each unique cue and review answer leakage; never bake labels or replace interactive maps with generated art.

All assets are opaque JPEGs without intended lettering, prepared from original generated illustrations at actual dimensions. Visually inspected before upload. Leo: integrate with graceful fallback, check desktop/mobile, light/dark and 3 passport cities, quiz and resume/scoring/read-aloud flows, and ensure no labels are lost. No live deployment performed.