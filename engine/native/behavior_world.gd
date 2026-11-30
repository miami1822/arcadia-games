extends RefCounted
## Native adapter for the engine-neutral v1 JSON behavior subset.
## Trusted local fixtures only; no script eval, networking, or uploaded assets.
var dimension: int = 0
var entities: Dictionary = {}
var started: bool = false
var error: String = ""

func _vector(value: Variant, d: int) -> bool:
	if not value is Array or value.size() != d:
		return false
	for n in value:
		if not (n is int or n is float) or not is_finite(float(n)) or absf(float(n)) > 10000.0:
			return false
	return true

func load_project(project: Variant) -> bool:
	if not project is Dictionary or project.get("version") != 1 or not project.get("dimension") in [2, 3]:
		error = "Invalid project header"
		return false
	var d: int = int(project.dimension)
	var source: Variant = project.get("entities")
	if not source is Array or source.size() > 128:
		error = "Invalid entities"
		return false
	var pending: Dictionary = {}
	var id_pattern := RegEx.new()
	id_pattern.compile("^[a-z][a-z0-9_-]{0,63}$")
	for e in source:
		if not e is Dictionary or not e.get("id") is String or id_pattern.search(e.id) == null or pending.has(e.id) or not _vector(e.get("position"), d):
			error = "Invalid entity"
			return false
		var behaviors: Variant = e.get("behaviors")
		if not behaviors is Array or behaviors.size() > 32:
			error = "Invalid behaviors"
			return false
		for b in behaviors:
			if not b is Dictionary or not b.get("event") in ["start", "step"] or not b.get("actions") is Array or b.actions.size() > 32:
				error = "Invalid behavior"
				return false
			for a in b.actions:
				if not a is Dictionary or a.get("op") != "translate" or not _vector(a.get("delta"), d):
					error = "Unsupported action or vector"
					return false
		pending[e.id] = {"position": e.position.duplicate(), "behaviors": behaviors.duplicate(true)}
	dimension = d
	entities = pending
	started = false
	error = ""
	return true

func dispatch(event: String) -> bool:
	if dimension == 0 or not event in ["start", "step"] or (event == "start" and started) or (event == "step" and not started):
		error = "Invalid lifecycle"
		return false
	var pending: Dictionary = {}
	for id in entities:
		var p: Array = entities[id].position.duplicate()
		for b in entities[id].behaviors:
			if b.event != event:
				continue
			for a in b.actions:
				for i in range(dimension):
					p[i] = float(p[i]) + float(a.delta[i])
				if not _vector(p, dimension):
					error = "Out of bounds"
					return false
		pending[id] = p
	for id in pending:
		entities[id].position = pending[id]
	if event == "start":
		started = true
	error = ""
	return true

func apply_to(nodes: Dictionary) -> void:
	for id in entities:
		var node: Variant = nodes.get(id)
		var p: Array = entities[id].position
		if dimension == 3 and node is Node3D:
			node.position = Vector3(p[0], p[1], p[2])
		elif dimension == 2 and node is Node2D:
			node.position = Vector2(p[0], p[1])
