# Native Godot 4 runtime lab

Open this directory in Godot 4 (Compatibility renderer). Run the main scene. Space steps a small 3D entity through the native JSON behavior adapter; R resets it. The scene uses deliberately obvious test geometry, not production art. No physics, free navigation, game economy or public creator scripts yet.

Headless contract check: `godot --headless --path engine/native --script res://tests/contract_test.gd` from repository root. Then run `godot --path engine/native` for a manual rendering test. Godot is not bundled; install from https://godotengine.org/ and record the exact tested 4.x version. The GDScript and scene have not been executed in the current environment. Native 2D node binding exists but no 2D scene yet. A renderer and test adapter are not a complete engine.

Godot is a candidate MIT-licensed dependency. No Godot or Scratch source is vendored; audit bundled export notices before distribution. Keep existing Arcadia SDK and Blockly adapter separate. Do not import or execute arbitrary creator code.
