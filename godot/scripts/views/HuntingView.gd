class_name HuntingView
extends VBoxContainer

## Real-Time Touch Hunting Arena (Modo Caza) with Aggro Rings & Resource Nodes

signal exit_hunting_requested

var _field: Control
var _bg_tex: TextureRect
var _title_lbl: Label
var _entities: Array = []

func _ready() -> void:
	size_flags_horizontal = Control.SIZE_EXPAND_FILL
	size_flags_vertical = Control.SIZE_EXPAND_FILL
	add_theme_constant_override("separation", 6)
	_build_ui()
	refresh()

func _process(delta: float) -> void:
	if not visible:
		return
	var field_size := _field.size
	if field_size.x < 100 or field_size.y < 100:
		return
	for ent in _entities:
		var node: Control = ent["node"]
		if not is_instance_valid(node):
			continue
		var vel: Vector2 = ent["vel"]
		node.position += vel * delta
		if node.position.x < 16 or node.position.x > field_size.x - node.size.x - 16:
			vel.x = -vel.x
		if node.position.y < 16 or node.position.y > field_size.y - node.size.y - 16:
			vel.y = -vel.y
		ent["vel"] = vel

func _build_ui() -> void:
	var header := HBoxContainer.new()
	header.add_theme_constant_override("separation", 8)
	add_child(header)

	_title_lbl = SkeuoTheme.make_section_title("COTO DE CAZA EN VIVO", 16, SkeuoTheme.COL_GOLD_BRIGHT)
	_title_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	header.add_child(_title_lbl)

	var respawn_btn := Button.new()
	respawn_btn.text = "NUEVOS RASTROS"
	SkeuoTheme.style_button(respawn_btn, "wax", 40)
	respawn_btn.pressed.connect(func(): refresh())
	header.add_child(respawn_btn)

	var exit_btn := Button.new()
	exit_btn.text = "VOLVER A ESTANCIA"
	SkeuoTheme.style_button(exit_btn, "gold", 40)
	exit_btn.pressed.connect(func(): exit_hunting_requested.emit())
	header.add_child(exit_btn)

	var frame := PanelContainer.new()
	frame.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	frame.size_flags_vertical = Control.SIZE_EXPAND_FILL
	frame.add_theme_stylebox_override("panel", SkeuoTheme.make_panel_style(Color.BLACK, SkeuoTheme.COL_GOLD_BRIGHT, 2, 6, 0))
	add_child(frame)

	_field = Control.new()
	_field.set_anchors_preset(Control.PRESET_FULL_RECT)
	_field.clip_contents = true
	frame.add_child(_field)

	_bg_tex = TextureRect.new()
	_bg_tex.set_anchors_preset(Control.PRESET_FULL_RECT)
	_bg_tex.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_bg_tex.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	_bg_tex.modulate = Color(0.75, 0.72, 0.68, 1.0)
	_field.add_child(_bg_tex)

func refresh() -> void:
	for ent in _entities:
		if is_instance_valid(ent["node"]):
			ent["node"].queue_free()
	_entities.clear()

	var loc := GameDB.get_location(str(GameState.state["world"]["currentLocation"]))
	_bg_tex.texture = GameDB.get_texture(str(loc.get("img", "")))
	_title_lbl.text = "COTO DE CAZA: %s (Toca una criatura o veta)" % str(loc.get("name", ""))

	var creatures := GameDB.get_creatures_in_location(str(loc.get("id", "ciudadela_luz")))
	var nodes: Array = loc.get("huntingNodes", [])

	for i in range(creatures.size()):
		var cr: Dictionary = creatures[i]
		var cid := str(cr["id"])
		var aggro := str(cr.get("aggro", "moderate"))
		var ring_col := Color("#4ed679") if aggro == "peaceful" else (Color("#f4d068") if aggro == "moderate" else (Color("#ff8c24") if aggro == "aggressive" else Color("#ff3b30")))

		var btn := Button.new()
		btn.text = "%s\nNv.%d" % [str(cr["name"]).split(" ")[0], int(cr["level"])]
		btn.custom_minimum_size = Vector2(118, 56)
		btn.position = Vector2(90 + (i * 195) % 820, 75 + (i * 110) % 300)
		btn.add_theme_font_size_override("font_size", 11)
		var sb := SkeuoTheme.make_panel_style(Color(0.11, 0.05, 0.04, 0.90), ring_col, 3, 28, 6)
		btn.add_theme_stylebox_override("normal", sb)
		btn.add_theme_stylebox_override("hover", sb)
		btn.add_theme_color_override("font_color", Color("#fff5d6"))
		btn.pressed.connect(func(): GameState.start_combat(cid))
		_field.add_child(btn)
		_entities.append({
			"node": btn,
			"vel": Vector2(randf_range(-28, 28), randf_range(-18, 18))
		})

	for j in range(nodes.size()):
		var nd: Dictionary = nodes[j]
		var nb := Button.new()
		nb.text = "%s\n(%s)" % [str(nd["name"]).substr(0, 14), str(nd["prof"]).to_upper()]
		nb.custom_minimum_size = Vector2(132, 50)
		nb.position = Vector2(160 + j * 340, 260 + (j % 2) * 85)
		SkeuoTheme.style_button(nb, "emerald", 50)
		nb.add_theme_font_size_override("font_size", 10)
		var captured_nd := nd.duplicate(true)
		nb.pressed.connect(func():
			GameState.harvest_node(captured_nd)
			nb.queue_free()
		)
		_field.add_child(nb)
		_entities.append({"node": nb, "vel": Vector2.ZERO})
