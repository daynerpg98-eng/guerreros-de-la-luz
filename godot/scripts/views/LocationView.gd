class_name LocationView
extends VBoxContainer

## HD Oil-Painted Location Panorama + Floating Hotspots + Touch-Friendly Tabbed Deck

signal open_npc_requested(npc_id: String)
signal open_modal_requested(modal_key: String)
signal open_hunting_requested

var _active_tab: String = "creatures"
var _banner_tex: TextureRect
var _hotspots_layer: Control
var _loc_title_lbl: Label
var _loc_sub_lbl: Label
var _loc_lore_lbl: Label
var _tab_buttons: Dictionary = {}
var _list_container: GridContainer

func _ready() -> void:
	size_flags_horizontal = Control.SIZE_EXPAND_FILL
	size_flags_vertical = Control.SIZE_EXPAND_FILL
	add_theme_constant_override("separation", 8)
	_build_ui()
	refresh()

func _build_ui() -> void:
	# 1. HD Oil-Painted Panorama Banner (top ~50% of screen)
	var banner_panel := PanelContainer.new()
	banner_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	banner_panel.custom_minimum_size = Vector2(0, 275)
	banner_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_panel_style(Color.BLACK, SkeuoTheme.COL_GOLD_BRIGHT, 2, 6, 0))
	add_child(banner_panel)

	var banner_root := Control.new()
	banner_root.set_anchors_preset(Control.PRESET_FULL_RECT)
	banner_root.clip_contents = true
	banner_panel.add_child(banner_root)

	_banner_tex = TextureRect.new()
	_banner_tex.set_anchors_preset(Control.PRESET_FULL_RECT)
	_banner_tex.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_banner_tex.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	banner_root.add_child(_banner_tex)

	# Dark atmospheric vignette overlay
	var vignette := ColorRect.new()
	vignette.set_anchors_preset(Control.PRESET_FULL_RECT)
	vignette.color = Color(0.03, 0.02, 0.015, 0.42)
	vignette.mouse_filter = Control.MOUSE_FILTER_IGNORE
	banner_root.add_child(vignette)

	# Top Title Bar inside Banner
	var top_bar := HBoxContainer.new()
	top_bar.set_anchors_preset(Control.PRESET_TOP_WIDE)
	top_bar.offset_left = 12
	top_bar.offset_right = -12
	top_bar.offset_top = 10
	top_bar.offset_bottom = 66
	banner_root.add_child(top_bar)

	var title_box := VBoxContainer.new()
	title_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top_bar.add_child(title_box)

	_loc_sub_lbl = Label.new()
	_loc_sub_lbl.add_theme_font_size_override("font_size", 11)
	_loc_sub_lbl.add_theme_color_override("font_color", SkeuoTheme.COL_GOLD_BRIGHT)
	title_box.add_child(_loc_sub_lbl)

	_loc_title_lbl = Label.new()
	_loc_title_lbl.add_theme_font_size_override("font_size", 24)
	_loc_title_lbl.add_theme_color_override("font_color", Color("#fff6dc"))
	_loc_title_lbl.add_theme_color_override("font_outline_color", Color.BLACK)
	_loc_title_lbl.add_theme_constant_override("outline_size", 4)
	title_box.add_child(_loc_title_lbl)

	var hunt_btn := Button.new()
	hunt_btn.text = "MODO CAZA EN VIVO"
	SkeuoTheme.style_button(hunt_btn, "gold", 44)
	hunt_btn.pressed.connect(func(): open_hunting_requested.emit())
	top_bar.add_child(hunt_btn)

	# Floating Hotspots Layer
	_hotspots_layer = Control.new()
	_hotspots_layer.set_anchors_preset(Control.PRESET_FULL_RECT)
	_hotspots_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	banner_root.add_child(_hotspots_layer)

	# Bottom Lore Strip
	var lore_bg := PanelContainer.new()
	lore_bg.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	lore_bg.offset_left = 10
	lore_bg.offset_right = -10
	lore_bg.offset_top = -54
	lore_bg.offset_bottom = -8
	lore_bg.add_theme_stylebox_override("panel", SkeuoTheme.make_panel_style(Color(0.05, 0.04, 0.03, 0.86), SkeuoTheme.COL_GOLD_AGED, 1, 4, 6))
	banner_root.add_child(lore_bg)

	_loc_lore_lbl = Label.new()
	_loc_lore_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_loc_lore_lbl.add_theme_font_size_override("font_size", 12)
	_loc_lore_lbl.add_theme_color_override("font_color", SkeuoTheme.COL_TEXT_MAIN)
	lore_bg.add_child(_loc_lore_lbl)

	# 2. Wax-Seal Sub-Tabs Strip (Creatures / NPCs / Travel Routes)
	var tabs_row := HBoxContainer.new()
	tabs_row.add_theme_constant_override("separation", 8)
	add_child(tabs_row)

	var tab_defs := [
		["creatures", "CRIATURAS Y JEFES"],
		["npcs", "MAESTRES Y TIENDAS"],
		["travel", "TRANSICIONES (RUTAS)"]
	]
	for td in tab_defs:
		var btn := Button.new()
		btn.text = td[1]
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var tid: String = td[0]
		btn.pressed.connect(func():
			_active_tab = tid
			refresh()
		)
		tabs_row.add_child(btn)
		_tab_buttons[tid] = btn

	# 3. Scrollable Touch Card Deck
	var scroll := ScrollContainer.new()
	scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	add_child(scroll)

	_list_container = GridContainer.new()
	_list_container.columns = 2
	_list_container.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_list_container.add_theme_constant_override("h_separation", 8)
	_list_container.add_theme_constant_override("v_separation", 8)
	scroll.add_child(_list_container)

func refresh() -> void:
	var loc_id := str(GameState.state["world"].get("currentLocation", "ciudadela_luz"))
	var loc := GameDB.get_location(loc_id)
	if loc.is_empty():
		return

	_banner_tex.texture = GameDB.get_texture(str(loc.get("img", "")))
	_loc_title_lbl.text = str(loc.get("name", ""))
	_loc_sub_lbl.text = "%s  |  %s" % [str(loc.get("subtitle", "")), str(loc.get("dangerLabel", ""))]
	_loc_lore_lbl.text = str(loc.get("lore", ""))

	# Rebuild Floating Hotspots
	for ch in _hotspots_layer.get_children():
		ch.queue_free()

	for hs in loc.get("hotspots", []):
		var pin := Button.new()
		pin.text = str(hs.get("label", ""))
		var htype := str(hs.get("type", "npc"))
		var target := str(hs.get("target", ""))
		var variant := "crimson" if htype == "boss" else ("emerald" if htype == "hunting" else ("sapphire" if htype == "special" else "gold"))
		SkeuoTheme.style_button(pin, variant, 34)
		pin.add_theme_font_size_override("font_size", 11)
		pin.anchor_left = clampf(float(hs.get("x", 50)) / 100.0, 0.12, 0.84)
		pin.anchor_right = pin.anchor_left
		pin.anchor_top = clampf(float(hs.get("y", 50)) / 100.0, 0.28, 0.72)
		pin.anchor_bottom = pin.anchor_top
		pin.offset_left = -72
		pin.offset_right = 72
		pin.offset_top = -17
		pin.offset_bottom = 17
		pin.pressed.connect(func():
			if htype == "npc":
				open_npc_requested.emit(target)
			elif htype == "boss":
				GameState.start_combat(target)
			elif htype == "hunting":
				open_hunting_requested.emit()
			elif htype == "special":
				open_modal_requested.emit(target)
		)
		_hotspots_layer.add_child(pin)

	# Highlight active sub-tab
	for tid in _tab_buttons.keys():
		SkeuoTheme.style_button(_tab_buttons[tid], "active" if tid == _active_tab else "wax", 40)

	# Rebuild lower deck cards
	for ch in _list_container.get_children():
		ch.queue_free()

	if _active_tab == "npcs":
		for npc_id in loc.get("npcs", []):
			var npc := GameDB.get_npc(str(npc_id))
			if npc.is_empty():
				continue
			_add_entity_card(
				GameDB.get_texture(str(npc.get("portrait", ""))),
				str(npc.get("name", "")),
				"%s  |  %s" % [str(npc.get("badge", "")), str(npc.get("title", ""))],
				"HABLAR",
				"gold",
				func(): open_npc_requested.emit(str(npc_id))
			)
	elif _active_tab == "travel":
		for dest_id in loc.get("connectedTo", []):
			var dest := GameDB.get_location(str(dest_id))
			if dest.is_empty():
				continue
			var min_lvl := int(dest.get("minLevel", 1))
			var locked := int(GameState.state["hero"]["level"]) < min_lvl
			_add_entity_card(
				GameDB.get_texture(str(dest.get("img", ""))),
				str(dest.get("name", "")),
				"Requiere Nivel %d" % min_lvl if locked else str(dest.get("dangerLabel", "")),
				"BLOQUEADO" if locked else "VIAJAR",
				"bronze" if locked else "gold",
				func(): GameState.travel_to(str(dest_id)),
				locked
			)
	else:
		var creatures := GameDB.get_creatures_in_location(loc_id)
		for cr in creatures:
			var cid := str(cr.get("id", ""))
			var is_boss := bool(cr.get("isBoss", false))
			var sub := "Nv.%d | %d HP | %d ATQ | %d DEF" % [
				int(cr.get("level", 1)), int(cr.get("hp", 100)), int(cr.get("atk", 12)), int(cr.get("def", 5))
			]
			_add_entity_card(
				GameDB.get_creature_combat_texture(cr),
				("[JEFE] " if is_boss else "") + str(cr.get("name", "")),
				sub,
				"ATACAR",
				"crimson",
				func(): GameState.start_combat(cid)
			)

func _add_entity_card(tex: Texture2D, title: String, subtitle: String, btn_text: String, btn_variant: String, on_click: Callable, is_disabled: bool = false) -> void:
	var card := PanelContainer.new()
	card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	card.add_theme_stylebox_override("panel", SkeuoTheme.make_obsidian_panel(8))
	_list_container.add_child(card)

	var hbox := HBoxContainer.new()
	hbox.add_theme_constant_override("separation", 10)
	card.add_child(hbox)

	var thumb := TextureRect.new()
	thumb.custom_minimum_size = Vector2(54, 54)
	thumb.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	thumb.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	thumb.texture = tex
	hbox.add_child(thumb)

	var meta := VBoxContainer.new()
	meta.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	meta.alignment = BoxContainer.ALIGNMENT_CENTER
	hbox.add_child(meta)

	var t_lbl := Label.new()
	t_lbl.text = title
	t_lbl.add_theme_font_size_override("font_size", 14)
	t_lbl.add_theme_color_override("font_color", SkeuoTheme.COL_GOLD_BRIGHT)
	t_lbl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	meta.add_child(t_lbl)

	var s_lbl := Label.new()
	s_lbl.text = subtitle
	s_lbl.add_theme_font_size_override("font_size", 11)
	s_lbl.add_theme_color_override("font_color", SkeuoTheme.COL_TEXT_MUTED)
	s_lbl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	meta.add_child(s_lbl)

	var act_btn := Button.new()
	act_btn.text = btn_text
	act_btn.disabled = is_disabled
	act_btn.custom_minimum_size = Vector2(96, 44)
	SkeuoTheme.style_button(act_btn, btn_variant, 44)
	act_btn.pressed.connect(on_click)
	hbox.add_child(act_btn)
