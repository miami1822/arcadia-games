# Game quality reset

Arcadia is moving from a large catalog to curated original games. 148 entries are retired from discovery, not deleted from history or source. Afterglow Arcade is the only temporary legacy preview, not a quality-approved release. Direct URLs to retained static files may still work; excluding retired files from hosting output is a separate release task.

Every new public listing requires documented evidence of art direction, model/texture/audio rights, animation, lighting/camera, controls/gameplay, audio mixing, performance, independent playtesting, real gameplay captures and a human release review. A reviewer must inspect actual evidence; a string in JSON does not prove quality. No fabricated scores, screenshots or approvals. No emoji-based or placeholder geometry as production art. Cohesive deliberate 2D art is acceptable.

Run `node quality/check-catalog.test.mjs` and `node quality/check-catalog.mjs --check`. These are standalone gates pending integration with the release-policy PR #2. On approval of the new Afterglow release, remove its legacy exception, add the reviewed release evidence, and switch the catalog to the tested build. No automatic publishing.

Use a consistent art bible, reference boards, blockout, modeled/UV-mapped assets, textures/materials, rigging, animation, lighting, audio, accessibility and performance reviews. Start with one vertical slice and let player feedback determine expansion.
