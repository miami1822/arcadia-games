extends Node3D
const World = preload("res://behavior_world.gd")
var world = World.new()
var target: Node3D
var status: Label
var steps: int = 0

func _ready() -> void:
	var environment := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color("#1b2c43")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("#a6bbda")
	env.ambient_light_energy = 0.55
	environment.environment = env
	add_child(environment)
	var light := DirectionalLight3D.new()
	light.rotation_degrees = Vector3(-48, -35, 0)
	light.shadow_enabled = true
	add_child(light)
	var camera := Camera3D.new()
	add_child(camera)
	camera.position = Vector3(9, 10, 13)
	camera.look_at(Vector3(0, 0, 0))
	camera.current = true
	box(Vector3(0, -0.25, 0), Vector3(20, 0.5, 12), Color("#3e566c"))
	for i in range(-4, 5):
		box(Vector3(i * 2, 0.5, -3), Vector3(1.2, 1, 1.2), Color("#be9360"))
	target = box(Vector3.ZERO, Vector3(0.8, 1.2, 0.8), Color("#e4b16e"))
	var overlay := CanvasLayer.new()
	add_child(overlay)
	status = Label.new()
	status.position = Vector2(18, 18)
	status.add_theme_font_size_override("font_size", 24)
	overlay.add_child(status)
	reset_world()

func box(at: Vector3, size: Vector3, color: Color) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = size
	node.mesh = mesh
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	node.material_override = material
	add_child(node)
	node.position = at
	return node

func reset_world() -> void:
	var fixture = {"version": 1, "dimension": 3, "entities": [{"id": "test_entity", "position": [-4, 0.6, 2], "behaviors": [{"event": "start", "actions": [{"op": "translate", "delta": [0, 0, 0]}]}, {"event": "step", "actions": [{"op": "translate", "delta": [1, 0, 0]}]}]}]}
	if world.load_project(fixture) and world.dispatch("start"):
		steps = 0
		world.apply_to({"test_entity": target})
		refresh()

func refresh() -> void:
	status.text = "ARCADIA ENGINE / NATIVE LAB\nTest geometry only — not Afterglow art\nSpace: step   R: reset   Steps: %d / 8" % steps

func _unhandled_key_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode == KEY_SPACE and steps < 8 and world.dispatch("step"):
			steps += 1
			world.apply_to({"test_entity": target})
			refresh()
		elif event.keycode == KEY_R:
			reset_world()
