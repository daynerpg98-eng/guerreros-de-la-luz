extends Control

## Root Android Controller for Guerreros de la LUZ (Godot 4.3)
## Wires together:
## - Top HUD with Left/Right 3D GLSL Liquid Crystal Orbs (Vida Crimson / Mana Sapphire)
## - Touch Navigation Deck (Ubicacion, Caza, Combate, Personaje & Mochila, Misiones, Reino)
## - Active Full-Screen Stage (LocationView, HuntingView, CombatView, HeroBagView)
## - Reliquary Modal Overlay (KingdomModal) & Floating Toast Notifications
## - Android Safe-Area Notch Handling & Hardware Back Button Support

var _hp_orb: LiquidOrb
var _mp_orb: LiquidOrb
var _hero_title_lbl: Label
var _xp_bar: ProgressBar
var _xp_lbl: Label
var _valor_bar: ProgressBar
var _valor_lbl: Label
var _currency_lbl: Label
var _audio_btn: Button
var _nav_buttons: Dictionary = {}

var _location_view: LocationView
var _hunting_view: HuntingView
var _combat_view: CombatView
var _herobag_view: HeroBagView
var _modal: KingdomModal
var _toast_panel: PanelContainer
var _toast_lbl: Label
var _toast_tween: Tween

var _active_view: String = "location"

func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	_build_shell()

	GameState.state_changed.connect(_on_state_changed)
	GameState.toast_message.connect(_show_toast)
	GameState.combat_started.connect(func(): _switch_view("combat"))
	GameState.combat_ended.connect(func(_v, _e): _switch_view("location"))

	_on_state_changed()
	_switch_view("location")
	if GameState.save_locked or GameState.recovered_backup:
		_show_save_status.call_deferred()

func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_GO_BACK_REQUEST:
		if _modal != null and _modal.visible:
			_modal.visible = false
		elif _active_view != "location" and _active_view != "combat":
			_switch_view("location")

func _build_shell() -> void:
	# Background Obsidian Stone Texture
	var bg_tex := TextureRect.new()
	bg_tex.set_anchors_preset(Control.PRESET_FULL_RECT)
	bg_tex.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg_tex.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	bg_tex.texture = GameDB.get_texture("res://assets/ui/obsidian_stone.jpg")
	bg_tex.modulate = Color(0.28, 0.24, 0.20, 1.0)
	add_child(bg_tex)

	var safe_margin := MarginContainer.new()
	safe_margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	safe_margin.add_theme_constant_override("margin_left", 8)
	safe_margin.add_theme_constant_override("margin_right", 8)
	safe_margin.add_theme_constant_override("margin_top", 6)
	safe_margin.add_theme_constant_override("margin_bottom", 8)
	add_child(safe_margin)

	var master_vbox := VBoxContainer.new()
	master_vbox.add_theme_constant_override("separation", 6)
	safe_margin.add_child(master_vbox)

	# =========================================================================
	# TOP HUD BAR: 3D LIQUID CRYSTAL ORBS (LEFT HP / RIGHT MP) + XP/VALOR/COINS
	# =========================================================================
	var top_panel := PanelContainer.new()
	top_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_panel_style(Color(0.08, 0.065, 0.05, 0.96), SkeuoTheme.COL_GOLD_BRIGHT, 2, 6, 6))
	master_vbox.add_child(top_panel)

	var top_hbox := HBoxContainer.new()
	top_hbox.add_theme_constant_override("separation", 10)
	top_panel.add_child(top_hbox)

	# LEFT 3D LIQUID CRYSTAL ORB: VIDA (CRIMSON)
	_hp_orb = LiquidOrb.new()
	_hp_orb.setup("VIDA", false, 68.0)
	top_hbox.add_child(_hp_orb)

	# Brand & Hero Plate
	var brand_box := VBoxContainer.new()
	brand_box.alignment = BoxContainer.ALIGNMENT_CENTER
	brand_box.custom_minimum_size = Vector2(205, 0)
	top_hbox.add_child(brand_box)

	var title_l := SkeuoTheme.make_section_title("GUERREROS DE LA LUZ", 15, SkeuoTheme.COL_GOLD_BRIGHT)
	brand_box.add_child(title_l)
	_hero_title_lbl = Label.new()
	_hero_title_lbl.add_theme_font_size_override("font_size", 11)
	_hero_title_lbl.add_theme_color_override("font_color", SkeuoTheme.COL_TEXT_MUTED)
	brand_box.add_child(_hero_title_lbl)

	# Central XP (33/66%) & Orange Valor Bars
	var bars_box := HBoxContainer.new()
	bars_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bars_box.add_theme_constant_override("separation", 10)
	top_hbox.add_child(bars_box)

	var xp_col := VBoxContainer.new()
	xp_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	xp_col.alignment = BoxContainer.ALIGNMENT_CENTER
	bars_box.add_child(xp_col)
	_xp_lbl = Label.new()
	_xp_lbl.add_theme_font_size_override("font_size", 10)
	_xp_lbl.add_theme_color_override("font_color", Color("#9effb8"))
	xp_col.add_child(_xp_lbl)
	_xp_bar = ProgressBar.new()
	SkeuoTheme.style_progress_bar(_xp_bar, Color("#34c762"), 12)
	xp_col.add_child(_xp_bar)

	var val_col := VBoxContainer.new()
	val_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	val_col.alignment = BoxContainer.ALIGNMENT_CENTER
	bars_box.add_child(val_col)
	_valor_lbl = Label.new()
	_valor_lbl.add_theme_font_size_override("font_size", 10)
	_valor_lbl.add_theme_color_override("font_color", Color("#ffb35c"))
	val_col.add_child(_valor_lbl)
	_valor_bar = ProgressBar.new()
	SkeuoTheme.style_progress_bar(_valor_bar, Color("#e87d1e"), 12)
	val_col.add_child(_valor_bar)

	# Currency Plate + Audio Toggle
	var right_cluster := VBoxContainer.new()
	right_cluster.alignment = BoxContainer.ALIGNMENT_CENTER
	right_cluster.add_theme_constant_override("separation", 4)
	top_hbox.add_child(right_cluster)

	_currency_lbl = Label.new()
	_currency_lbl.add_theme_font_size_override("font_size", 12)
	_currency_lbl.add_theme_color_override("font_color", SkeuoTheme.COL_GOLD_BRIGHT)
	_currency_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	right_cluster.add_child(_currency_lbl)

	var util_row := HBoxContainer.new()
	util_row.alignment = BoxContainer.ALIGNMENT_END
	util_row.add_theme_constant_override("separation", 5)
	right_cluster.add_child(util_row)

	_audio_btn = Button.new()
	_audio_btn.text = "SFX: ON"
	SkeuoTheme.style_button(_audio_btn, "wax", 30)
	_audio_btn.add_theme_font_size_override("font_size", 10)
	_audio_btn.pressed.connect(func():
		AudioSynth.muted = not AudioSynth.muted
		_audio_btn.text = "SFX: OFF" if AudioSynth.muted else "SFX: ON"
	)
	util_row.add_child(_audio_btn)

	var heal_btn := Button.new()
	heal_btn.text = "CURAR"
	SkeuoTheme.style_button(heal_btn, "emerald", 30)
	heal_btn.add_theme_font_size_override("font_size", 10)
	heal_btn.pressed.connect(func(): GameState.cure_injury())
	util_row.add_child(heal_btn)

	var copies_btn := Button.new()
	copies_btn.text = "COPIAS"
	SkeuoTheme.style_button(copies_btn, "bronze", 30)
	copies_btn.pressed.connect(_open_backup_dialog)
	util_row.add_child(copies_btn)

	# RIGHT 3D LIQUID CRYSTAL ORB: MANA (SAPPHIRE)
	_mp_orb = LiquidOrb.new()
	_mp_orb.setup("MANA", true, 68.0)
	top_hbox.add_child(_mp_orb)

	# =========================================================================
	# TOUCH NAVIGATION BAR (BRONZE & CRIMSON LEATHER PLATES)
	# =========================================================================
	var nav_row := HBoxContainer.new()
	nav_row.add_theme_constant_override("separation", 6)
	master_vbox.add_child(nav_row)

	var nav_defs := [
		["location", "UBICACION"],
		["hunting", "MODO CAZA"],
		["combat", "COMBATE"],
		["herobag", "PERSONAJE Y MOCHILA"],
		["quests", "MISIONES"],
		["kingdom", "REINO / GRUTA"]
	]
	for nd in nav_defs:
		var nid: String = nd[0]
		var btn := Button.new()
		btn.text = nd[1]
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		SkeuoTheme.style_button(btn, "bronze", 42)
		btn.add_theme_font_size_override("font_size", 12)
		btn.pressed.connect(func():
			if nid == "quests" or nid == "kingdom":
				_modal.open_system(nid)
			elif nid == "combat":
				if GameState.combat.is_empty():
					var loc_id := str(GameState.state["world"]["currentLocation"])
					var crs := GameDB.get_creatures_in_location(loc_id)
					if crs.size() > 0:
						GameState.start_combat(str(crs[0]["id"]))
				else:
					_switch_view("combat")
			else:
				_switch_view(nid)
		)
		nav_row.add_child(btn)
		_nav_buttons[nid] = btn

	# =========================================================================
	# MAIN VIEWPORT STAGE (100% OF REMAINING HEIGHT — NO CHAT CLUTTER)
	# =========================================================================
	var stage_panel := PanelContainer.new()
	stage_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	stage_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	stage_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_obsidian_panel(8))
	master_vbox.add_child(stage_panel)

	var stage_stack := Control.new()
	stage_stack.set_anchors_preset(Control.PRESET_FULL_RECT)
	stage_panel.add_child(stage_stack)

	_location_view = LocationView.new()
	_location_view.set_anchors_preset(Control.PRESET_FULL_RECT)
	_location_view.open_npc_requested.connect(func(npc_id): _modal.open_npc(npc_id))
	_location_view.open_modal_requested.connect(func(key): _modal.open_system(key))
	_location_view.open_hunting_requested.connect(func(): _switch_view("hunting"))
	stage_stack.add_child(_location_view)

	_hunting_view = HuntingView.new()
	_hunting_view.set_anchors_preset(Control.PRESET_FULL_RECT)
	_hunting_view.exit_hunting_requested.connect(func(): _switch_view("location"))
	stage_stack.add_child(_hunting_view)

	_combat_view = CombatView.new()
	_combat_view.set_anchors_preset(Control.PRESET_FULL_RECT)
	stage_stack.add_child(_combat_view)

	_herobag_view = HeroBagView.new()
	_herobag_view.set_anchors_preset(Control.PRESET_FULL_RECT)
	_herobag_view.open_cube_requested.connect(func(): _modal.open_system("cube"))
	stage_stack.add_child(_herobag_view)

	# Reliquary Modal Overlay
	_modal = KingdomModal.new()
	add_child(_modal)

	# Floating Toast Banner
	_toast_panel = PanelContainer.new()
	_toast_panel.anchor_left = 0.20
	_toast_panel.anchor_right = 0.80
	_toast_panel.anchor_top = 0.86
	_toast_panel.anchor_bottom = 0.95
	_toast_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_toast_panel.visible = false
	_toast_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_panel_style(Color(0.08, 0.06, 0.04, 0.96), SkeuoTheme.COL_GOLD_BRIGHT, 2, 8, 8))
	add_child(_toast_panel)

	_toast_lbl = Label.new()
	_toast_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_toast_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_toast_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_toast_lbl.add_theme_font_size_override("font_size", 13)
	_toast_panel.add_child(_toast_lbl)

func _switch_view(view_name: String) -> void:
	_active_view = view_name
	_location_view.visible = (view_name == "location")
	_hunting_view.visible = (view_name == "hunting")
	_combat_view.visible = (view_name == "combat")
	_herobag_view.visible = (view_name == "herobag")

	for nid in _nav_buttons.keys():
		SkeuoTheme.style_button(_nav_buttons[nid], "active" if nid == view_name else "bronze", 42)

	_refresh_active_view()

func _refresh_active_view() -> void:
	if _active_view == "location":
		_location_view.refresh()
	elif _active_view == "hunting":
		_hunting_view.refresh()
	elif _active_view == "combat":
		_combat_view.refresh()
	elif _active_view == "herobag":
		_herobag_view.refresh()

func _on_state_changed() -> void:
	var h: Dictionary = GameState.state["hero"]
	_hp_orb.set_vitals(int(h["hp"]), int(h["maxHp"]))
	_mp_orb.set_vitals(int(h["mp"]), int(h["maxMp"]))

	var fac_name := "Magmares de Khair" if str(h.get("faction")) == "khair" else "Humanos de Ogriy"
	_hero_title_lbl.text = "%s | Nv.%d | %s" % [str(h["name"]), int(h["level"]), fac_name]

	_xp_lbl.text = "XP (33/66%%): %d / %d" % [int(h["xp"]), int(h["xpNext"])]
	_xp_bar.max_value = maxf(1.0, float(h["xpNext"]))
	_xp_bar.value = float(h["xp"])

	var vinfo := GameDB.get_valor_rank(int(h.get("valor", 0)))
	_valor_lbl.text = "Valor (%s): %d / %d" % [str(vinfo["title"]), int(vinfo["valor"]), int(vinfo["nextMin"])]
	_valor_bar.max_value = 100.0
	_valor_bar.value = float(vinfo["pct"])

	_currency_lbl.text = "%s  |  Dia: %d  |  Rub: %d" % [
		GameDB.format_currency(int(h["copper"])), int(h.get("diamonds", 0)), int(h.get("rubies", 0))
	]

	_refresh_active_view()
	if _modal != null and _modal.visible:
		_modal.refresh()

func _show_toast(text: String, color: Color) -> void:
	_toast_lbl.text = text
	_toast_lbl.add_theme_color_override("font_color", color)
	_toast_panel.visible = true
	_toast_panel.modulate.a = 1.0
	if _toast_tween != null and _toast_tween.is_running():
		_toast_tween.kill()
	_toast_tween = create_tween()
	_toast_tween.tween_interval(2.6)
	_toast_tween.tween_property(_toast_panel, "modulate:a", 0.0, 0.55)
	_toast_tween.tween_callback(func(): _toast_panel.visible = false)

func _show_save_status() -> void:
	var d := AcceptDialog.new()
	d.title = "Estado de la partida"
	d.dialog_autowrap = true
	if GameState.save_locked:
		d.dialog_text = "No se pudo leer la partida anterior. No se borró. El guardado automático está bloqueado hasta restaurar una copia válida desde COPIAS."
	else:
		d.dialog_text = "Se recuperó la última copia válida disponible. Comprueba tu progreso y guarda una copia externa desde COPIAS."
	add_child(d)
	d.confirmed.connect(d.queue_free)
	d.canceled.connect(d.queue_free)
	d.popup_centered(Vector2i(720, 220))

func _open_backup_dialog() -> void:
	if not GameState.combat.is_empty():
		_show_toast("Termina el combate antes de gestionar las copias.", Color.ORANGE)
		return
	var d := AcceptDialog.new()
	d.title = "Copias de seguridad"
	d.dialog_autowrap = true
	d.dialog_text = "Copia tu partida y guárdala en un archivo privado fuera del juego. Para restaurarla, copia previamente el JSON completo desde ese archivo. No compartas el contenido."
	add_child(d)
	d.get_ok_button().text = "Cerrar"
	d.add_button("Copiar JSON", true, "export")
	d.add_button("Restaurar JSON copiado", true, "import")
	d.custom_action.connect(func(action):
		if action == "export":
			var raw := GameState.export_backup_json()
			if raw.is_empty():
				d.dialog_text = "No hay partida segura para exportar."
			else:
				DisplayServer.clipboard_set(raw)
				d.dialog_text = "JSON copiado. Pégalo en un archivo seguro fuera del juego antes de continuar."
		elif action == "import":
			var raw := DisplayServer.clipboard_get()
			var p := GameState.validate_save_json(raw)
			if p.is_empty():
				d.dialog_text = "El JSON copiado no es una partida Android válida."
			else:
				d.hide()
				d.queue_free()
				_confirm_restore.call_deferred(raw, p)
	)
	d.confirmed.connect(d.queue_free)
	d.canceled.connect(d.queue_free)
	d.popup_centered(Vector2i(760, 240))

func _confirm_restore(raw: String, p: Dictionary) -> void:
	var d := ConfirmationDialog.new()
	d.title = "Confirmar restauración"
	d.dialog_autowrap = true
	d.dialog_text = "¿Reemplazar la partida actual por %s, nivel %d?" % [str(p.hero.name), int(p.hero.level)]
	add_child(d)
	d.get_ok_button().text = "Restaurar"
	d.confirmed.connect(func():
		if GameState.import_backup_json(raw):
			_switch_view("location")
			_show_toast("Partida restaurada. Cierra y abre para verificarla.", Color.GREEN)
		else:
			_show_toast("No se pudo restaurar. Conserva tu copia.", Color.ORANGE)
		d.queue_free()
	)
	d.canceled.connect(d.queue_free)
	d.popup_centered(Vector2i(720, 200))
