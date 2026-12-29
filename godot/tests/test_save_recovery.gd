extends SceneTree
# Only run with a disposable XDG_DATA_HOME / HOME. Never use on a live save.
var failures: int = 0
func _initialize() -> void:
	call_deferred("_run")

func check(ok: bool, label: String) -> void:
	print(("PASS " if ok else "FAIL ") + label)
	if not ok:
		failures += 1

func _run() -> void:
	if OS.get_environment("GDL_DISPOSABLE_TEST") != "yes" or not OS.get_user_data_dir().contains("gdl-test-"):
		push_error("Run only in a disposable gdl-test- data directory.")
		quit(2)
		return
	var g = root.get_node("GameState")
	var base: Dictionary = g.create_default_state()
	base.hero.name = "Prueba recuperación"
	base.hero.level = 6
	base.hero.xp = 73
	base.hero.copper = 12345
	base.world.totalKills = 2
	base.questsClaimed["test"] = true
	base.inventory.append({"itemId": "espada_sol_naciente", "qty": 1})
	var raw := JSON.stringify(base)
	check(not g.validate_save_json(raw).is_empty(), "legacy native JSON accepted")
	check(not g.import_backup_json("invalid"), "invalid import rejected")
	check(g.import_backup_json(raw), "legacy import")
	check(g.state.hero.level == 6 and g.state.hero.copper == 12345 and g.state.world.totalKills == 2 and g.state.questsClaimed.test == true, "progress imported")
	g.save_game()
	check(FileAccess.file_exists(g.BACKUP_PATH), "backup recorded")
	g.state.hero.copper = 23456
	g.save_game()
	g.load_game()
	check(g.state.hero.copper == 23456, "saved progress after reload")
	var f := FileAccess.open(g.SAVE_PATH, FileAccess.WRITE)
	f.store_string("{corrupt")
	f.close()
	g.load_game()
	check(g.recovered_backup and g.state.hero.copper == 12345, "recovered prior valid backup")
	check(g.import_backup_json(raw), "restored from legacy after corruption")
	check(g.state.hero.level == 6 and g.state.inventory.size() == base.inventory.size(), "inventory and level restored")
	f = FileAccess.open(g.SAVE_PATH, FileAccess.WRITE)
	f.store_string("{corrupt")
	f.close()
	f = FileAccess.open(g.BACKUP_PATH, FileAccess.WRITE)
	f.store_string("{invalid")
	f.close()
	g.load_game()
	g.save_game()
	check(g.save_locked and FileAccess.get_file_as_string(g.SAVE_PATH) == "{corrupt", "double corruption does not overwrite")
	check(g.import_backup_json(raw) and not g.save_locked, "valid restore unlocks save")
	g.load_game()
	check(g.state.hero.copper == 12345 and g.state.questsClaimed.test, "restore persists")
	# Open the actual main scene and locate the new control.
	var main_scene := load("res://scenes/Main.tscn") as PackedScene
	var main := main_scene.instantiate()
	root.add_child(main)
	await process_frame
	var found: Button
	for node in main.find_children("*", "Button", true, false):
		if node.text == "COPIAS":
			found = node
			break
	check(found != null, "main screen contains backup button")
	if found != null:
		found.pressed.emit()
		await process_frame
		var dialog_found := false
		for node in main.find_children("*", "AcceptDialog", true, false):
			if node.title == "Copias de seguridad":
				dialog_found = true
				node.queue_free()
		check(dialog_found, "backup dialog opens from real UI")
	main.queue_free()
	await process_frame
	print("Failures: " + str(failures))
	quit(1 if failures > 0 else 0)
