extends Node3D

func _ready() -> void:
	var camera := Camera3D.new()
	add_child(camera)
	camera.position = Vector3(2.8, 2.4, 3.2)
	camera.look_at(Vector3(0, 0.95, 0))
	camera.current = true
	var env := WorldEnvironment.new()
	var settings := Environment.new()
	settings.background_mode = Environment.BG_COLOR
	settings.background_color = Color("#25384a")
	settings.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	settings.ambient_light_color = Color("#b5c7df")
	settings.ambient_light_energy = 0.65
	env.environment = settings
	add_child(env)
	var key := DirectionalLight3D.new()
	key.rotation_degrees = Vector3(-45, -35, 0)
	key.light_color = Color("#ffdfb1")
	key.shadow_enabled = true
	add_child(key)
	var fill := DirectionalLight3D.new()
	fill.rotation_degrees = Vector3(-25, 140, 0)
	fill.light_energy = 0.45
	add_child(fill)
	var floor_mesh := MeshInstance3D.new()
	var floor_box := BoxMesh.new()
	floor_box.size = Vector3(7, 0.1, 7)
	floor_mesh.mesh = floor_box
	floor_mesh.position.y = -0.05
	var floor_material := StandardMaterial3D.new()
	floor_material.albedo_color = Color("#404d57")
	floor_mesh.material_override = floor_material
	add_child(floor_mesh)
