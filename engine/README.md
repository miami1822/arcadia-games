# Arcadia Engine — experimental contract v0.1

This isolated development spike does not replace Creator, its Blockly workspace, the existing SDK, or any published game. No third-party code is included.

## Run

`node engine/tests/world.test.mjs`

## Contract

Version 1 project: dimension 2 or 3, entities with unique IDs, finite bounded positions, and event/action behaviors. Supported events: start and step. Supported action: translate with a dimension-matched vector. A step is discrete, not a physics timestep. The core rejects unsupported operations; it has no eval, network, asset loading, storage or rendering. Limits are experimental, not production sandbox guarantees.

## Architecture decision (proposed)

Keep Blockly-based Creator as an authoring adapter; compare direct Blockly with Scratch Blocks 2.0 before replacing it. Keep this engine-neutral JSON contract independent of authoring and runtime implementations. Evaluate Godot (MIT) for native 2D and 3D scene adapters using identical fixture behavior; native Godot execution is not implemented by this spike. Prefer an upstream Godot extension/plugin over an engine fork until evidence requires one. Preserve SDK v0.1.0 API compatibility separately.

Scratch compatibility: evaluate the AGPL-3.0 Scratch Parser and Scratch Editor packages separately. Import must translate supported opcodes, report unsupported features, validate archive size and asset references, and reject arbitrary extensions. No Scratch code or assets adopted here. Review exact licenses, corresponding-source obligations and dependency versions before integration; separate processes alone do not settle licensing.

## Gates

1. Contract tests (2D and 3D vectors, lifecycle, validation, bounded execution).
2. Native Godot adapter: real playable 2D and 3D scenes, headless tests and input/physics/rendering verification.
3. Blockly translation and original Studio interface, with compatibility for existing projects assessed.
4. Scratch importer and fixture tests, only after license and upload-safety review.
5. Private playtesting and release checks; no production deployment or public uploads in this spike.

Existing mandatory release-policy PR #2 remains separate and must be reconciled before any release.
