extends SceneTree
const World = preload("res://behavior_world.gd")
var failures: int = 0
func check(value: bool, label: String) -> void:
	if value:
		print("PASS ", label)
	else:
		printerr("FAIL ", label)
		failures += 1

func _initialize() -> void:
	for d in [2, 3]:
		var w = World.new()
		var p: Array = [0, 0] if d == 2 else [0, 0, 0]
		var delta: Array = [2, 3] if d == 2 else [2, 3, 4]
		var fixture = {"version": 1, "dimension": d, "entities": [{"id": "player", "position": p, "behaviors": [{"event": "start", "actions": [{"op": "translate", "delta": delta}]}, {"event": "step", "actions": [{"op": "translate", "delta": delta}]}]}]}
		check(w.load_project(fixture), "load %dD" % d)
		check(not w.dispatch("step"), "step before start rejected")
		check(w.dispatch("start") and w.dispatch("step"), "event dispatch")
		var expected: Array = [4.0, 6.0] if d == 2 else [4.0, 6.0, 8.0]
		check(w.entities.player.position == expected, "position %dD" % d)
		check(not w.dispatch("start"), "duplicate start rejected")
		fixture.entities[0].behaviors[0].actions[0].op = "eval"
		check(not w.load_project(fixture), "unsupported opcode rejected")
	quit(1 if failures else 0)
