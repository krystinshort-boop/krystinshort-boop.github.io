# Time Trip Trivia — visual handoff to Leo (2026-12-30)

Artwork only, on art/story-workshop. Existing history-quiz.html was not modified. All nine era images are opaque 1200×800 JPEGs, same hand-painted picture-book style, no intended embedded text.

| File | Existing era ID and date |
| --- | --- |
| e1.jpg | The New World, 1492–1753 — sailing ship |
| e2.jpg | Revolution!, 1754–1799 — Liberty Bell |
| e3.jpg | Westward Ho, 1800–1849 — covered wagon |
| e4.jpg | A Nation Divided, 1850–1865 — quiet Civil War encampment |
| e5.jpg | Rails and the Wild West, 1866–1899 — steam locomotive |
| e6.jpg | The Machine Age, 1900–1928 — pioneer biplane |
| e7.jpg | Big Bridges, Big War, 1929–1953 — Golden Gate Bridge |
| e8.jpg | The Civil Rights Era, 1954–1968 — period city bus |
| e9.jpg | Space Age to Today, 1957–Today — space rocket |

Mount art/games/time-trip/${e.id}.jpg in scene(e.id, anim), which serves both renderMap() .port .scn and renderQ() .screen. Keep scene SVGs as fallback; keep all date pills (.yr and .yrbig), timeline path, hero clock, labels, UI and educational content in code. For portrait-ish circular portal: centered object-fit:cover; for console wide 16:7 / mobile 16:9: prefer object-fit:contain over thematic background to preserve airplane, rocket, ship, wagon and bridge silhouettes (do not stretch); inspect crop on both widths. Keep the existing portal hover/time-stream animations and reduced-motion behavior; if decorative internal scene animations cannot be retained with still images, keep SVG as fallback rather than changing quiz interactions. Do not change question data, era ranges (including overlap), streaks/points, choice shuffling, read-aloud, persistence/resume, or generated question flow.

Art is reviewed visually at thumbnail and full size dimensions checked. The original source uses scene(e.id, false/true) and contains nine ERAS entries (despite an outdated eight-era comment). Leo to integrate both mounts, verify labels/date readability and no answer clues beyond existing motifs, test all nine portal/console views, quiz scoring and resume on desktop and phone. No HTML or main edits, no deployment.