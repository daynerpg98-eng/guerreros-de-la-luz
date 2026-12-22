class_name CombatView
extends VBoxContainer

## Full Animated Android Tactical Combat Arena (DWAR / Diablo II / Baldur's Gate 3)
## Features:
## - Visible Full-Body HD Painted Hero (Paladin/Magmar) & Creature/Boss Sprites
## - Breathing idle tween, Attack Lunge, GLSL Hit-Flash, Screen-Shake, CPUParticles2D
## - Live 3-Zone Target Crosshair on Enemy & Shield Indicator on Hero
## - Interactive 1-Tap Super-Blow Combo Cards + 4 Grimoire Magic Spell Slots + 6 Crystal Flasks

var _arena_bg: TextureRect
var _arena_stage: Control
var _hero_card: PanelContainer
var _hero_sprite: TextureRect
var _hero_flash_mat: ShaderMaterial
var _hero_shield_badge: Label
var _enemy_card: PanelContainer
var _enemy_sprite: TextureRect
var _enemy_flash_mat: ShaderMaterial
var _enemy_reticle: Label

var _hero_name_lbl: Label
var _hero_hp_bar: ProgressBar
var _enemy_name_lbl: Label
var _enemy_hp_bar: ProgressBar
var _turn_badge: Label
var _fx_layer: Control
var _particles: CPUParticles2D

var _stance_row: HBoxContainer
var _spells_grid: GridContainer
var _atk_zone_box: VBoxContainer
var _def_zone_box: VBoxContainer
var _belt_grid: GridContainer
var _superblows_grid: GridContainer
var _log_lbl: Label
var _morok_btn: Button

var _idle_time: float = 0.0
var _base_hero_pos := Vector2(36, 14)
var _base_enemy_pos := Vector2(0, 14)

func _ready() -> void:
	size_flags_horizontal = Control.SIZE_EXPAND_FILL
	size_flags_vertical = Control.SIZE_EXPAND_FILL
	add_theme_constant_override("separation", 6)
	_build_ui()
	GameState.combat_fx.connect(_on_combat_fx)
	refresh()

func _process(delta: float) -> void:
	if not visible or GameState.combat.is_empty():
		return
	_idle_time += delta
	var bob := sin(_idle_time * 3.2) * 4.0
	if _hero_card != null and is_instance_valid(_hero_card):
		_hero_card.offset_top = 12.0 + bob
		_hero_card.offset_bottom = -12.0 + bob
	if _enemy_card != null and is_instance_valid(_enemy_card):
		_enemy_card.offset_top = 12.0 - bob * 0.85
		_enemy_card.offset_bottom = -12.0 - bob * 0.85

func _build_ui() -> void:
	# 1. Monumental Boss & Hero Vital Header Bar
	var vitals_panel := PanelContainer.new()
	vitals_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_panel_style(Color(0.11, 0.075, 0.055, 0.96), SkeuoTheme.COL_GOLD_BRIGHT, 2, 5, 6))
	add_child(vitals_panel)

	var vhbox := HBoxContainer.new()
	vhbox.add_theme_constant_override("separation", 10)
	vitals_panel.add_child(vhbox)

	var hero_vbox := VBoxContainer.new()
	hero_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	vhbox.add_child(hero_vbox)
	_hero_name_lbl = SkeuoTheme.make_section_title("Aethelgard", 13, SkeuoTheme.COL_GOLD_BRIGHT)
	hero_vbox.add_child(_hero_name_lbl)
	_hero_hp_bar = ProgressBar.new()
	SkeuoTheme.style_progress_bar(_hero_hp_bar, Color("#d92a21"), 16)
	hero_vbox.add_child(_hero_hp_bar)

	_turn_badge = SkeuoTheme.make_section_title("TURNO 1", 14, Color("#fff5cc"))
	_turn_badge.custom_minimum_size = Vector2(90, 0)
	_turn_badge.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	vhbox.add_child(_turn_badge)

	var en_vbox := VBoxContainer.new()
	en_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	vhbox.add_child(en_vbox)
	_enemy_name_lbl = SkeuoTheme.make_section_title("Enemigo", 13, Color("#ff8f85"))
	_enemy_name_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	en_vbox.add_child(_enemy_name_lbl)
	_enemy_hp_bar = ProgressBar.new()
	SkeuoTheme.style_progress_bar(_enemy_hp_bar, Color("#e6392e"), 18)
	en_vbox.add_child(_enemy_hp_bar)

	# 2. Animated Visual Battle Stage (Full Hero & Creature Art + Shaders + Particles)
	var arena_panel := PanelContainer.new()
	arena_panel.custom_minimum_size = Vector2(0, 212)
	arena_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	arena_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_panel_style(Color.BLACK, SkeuoTheme.COL_GOLD_BRIGHT, 2, 6, 0))
	add_child(arena_panel)

	_arena_stage = Control.new()
	_arena_stage.set_anchors_preset(Control.PRESET_FULL_RECT)
	_arena_stage.clip_contents = true
	arena_panel.add_child(_arena_stage)

	_arena_bg = TextureRect.new()
	_arena_bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	_arena_bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_arena_bg.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	_arena_stage.add_child(_arena_bg)

	var dark_tint := ColorRect.new()
	dark_tint.set_anchors_preset(Control.PRESET_FULL_RECT)
	dark_tint.color = Color(0.03, 0.02, 0.015, 0.55)
	dark_tint.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_arena_stage.add_child(dark_tint)

	var flash_sh: Shader = load("res://shaders/hit_flash.gdshader")

	# HERO FIGURE CARD (Left Side)
	_hero_card = PanelContainer.new()
	_hero_card.anchor_left = 0.06
	_hero_card.anchor_right = 0.06
	_hero_card.anchor_top = 0.0
	_hero_card.anchor_bottom = 1.0
	_hero_card.offset_left = 0
	_hero_card.offset_right = 152
	_hero_card.offset_top = 12
	_hero_card.offset_bottom = -12
	_hero_card.add_theme_stylebox_override("panel", SkeuoTheme.make_panel_style(Color(0.08, 0.06, 0.04), SkeuoTheme.COL_GOLD_BRIGHT, 3, 6, 2))
	_arena_stage.add_child(_hero_card)

	_hero_sprite = TextureRect.new()
	_hero_sprite.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_hero_sprite.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	_hero_flash_mat = ShaderMaterial.new()
	_hero_flash_mat.shader = flash_sh
	_hero_sprite.material = _hero_flash_mat
	_hero_card.add_child(_hero_sprite)

	_hero_shield_badge = Label.new()
	_hero_shield_badge.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	_hero_shield_badge.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_hero_shield_badge.add_theme_font_size_override("font_size", 11)
	_hero_shield_badge.add_theme_color_override("font_color", Color("#7dffaa"))
	_hero_shield_badge.add_theme_color_override("font_outline_color", Color.BLACK)
	_hero_shield_badge.add_theme_constant_override("outline_size", 4)
	_hero_card.add_child(_hero_shield_badge)

	# ENEMY / BOSS FIGURE CARD (Right Side)
	_enemy_card = PanelContainer.new()
	_enemy_card.anchor_left = 0.94
	_enemy_card.anchor_right = 0.94
	_enemy_card.anchor_top = 0.0
	_enemy_card.anchor_bottom = 1.0
	_enemy_card.offset_left = -158
	_enemy_card.offset_right = 0
	_enemy_card.offset_top = 12
	_enemy_card.offset_bottom = -12
	_enemy_card.add_theme_stylebox_override("panel", SkeuoTheme.make_panel_style(Color(0.10, 0.04, 0.04), Color("#ff4b3e"), 3, 6, 2))
	_arena_stage.add_child(_enemy_card)

	_enemy_sprite = TextureRect.new()
	_enemy_sprite.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_enemy_sprite.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	_enemy_flash_mat = ShaderMaterial.new()
	_enemy_flash_mat.shader = flash_sh
	_enemy_sprite.material = _enemy_flash_mat
	_enemy_card.add_child(_enemy_sprite)

	_enemy_reticle = Label.new()
	_enemy_reticle.set_anchors_preset(Control.PRESET_TOP_WIDE)
	_enemy_reticle.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_enemy_reticle.add_theme_font_size_override("font_size", 12)
	_enemy_reticle.add_theme_color_override("font_color", Color("#ff7066"))
	_enemy_reticle.add_theme_color_override("font_outline_color", Color.BLACK)
	_enemy_reticle.add_theme_constant_override("outline_size", 4)
	_enemy_card.add_child(_enemy_reticle)

	# Center Combat Log Banner inside Arena
	var log_bg := PanelContainer.new()
	log_bg.anchor_left = 0.28
	log_bg.anchor_right = 0.72
	log_bg.anchor_top = 0.56
	log_bg.anchor_bottom = 0.95
	log_bg.add_theme_stylebox_override("panel", SkeuoTheme.make_panel_style(Color(0.04, 0.03, 0.025, 0.85), SkeuoTheme.COL_GOLD_AGED, 1, 4, 6))
	_arena_stage.add_child(log_bg)

	_log_lbl = Label.new()
	_log_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_log_lbl.add_theme_font_size_override("font_size", 11)
	_log_lbl.add_theme_color_override("font_color", SkeuoTheme.COL_TEXT_MAIN)
	log_bg.add_child(_log_lbl)

	# Particles & Floating Damage FX Layer
	_fx_layer = Control.new()
	_fx_layer.set_anchors_preset(Control.PRESET_FULL_RECT)
	_fx_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_arena_stage.add_child(_fx_layer)

	_particles = CPUParticles2D.new()
	_particles.emitting = false
	_particles.one_shot = true
	_particles.explosiveness = 0.92
	_particles.amount = 28
	_particles.lifetime = 0.55
	_particles.spread = 180.0
	_particles.initial_velocity_min = 90.0
	_particles.initial_velocity_max = 220.0
	_particles.scale_amount_min = 3.0
	_particles.scale_amount_max = 7.0
	_fx_layer.add_child(_particles)

	# 3. Scrollable Tactical Skills & 3-Zone Console (Android-friendly!)
	var console_scroll := ScrollContainer.new()
	console_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	console_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	console_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	add_child(console_scroll)

	var console_vbox := VBoxContainer.new()
	console_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	console_vbox.add_theme_constant_override("separation", 6)
	console_scroll.add_child(console_vbox)

	# Row A: 3-Zone Attack + 3-Zone Shield Block + Execute Embate & Crystal Flasks
	var zones_row := HBoxContainer.new()
	zones_row.add_theme_constant_override("separation", 8)
	console_vbox.add_child(zones_row)

	var atk_panel := PanelContainer.new()
	atk_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	atk_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_obsidian_panel(6))
	zones_row.add_child(atk_panel)
	_atk_zone_box = VBoxContainer.new()
	_atk_zone_box.add_theme_constant_override("separation", 4)
	atk_panel.add_child(_atk_zone_box)

	var def_panel := PanelContainer.new()
	def_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	def_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_obsidian_panel(6))
	zones_row.add_child(def_panel)
	_def_zone_box = VBoxContainer.new()
	_def_zone_box.add_theme_constant_override("separation", 4)
	def_panel.add_child(_def_zone_box)

	var exec_panel := PanelContainer.new()
	exec_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	exec_panel.size_flags_stretch_ratio = 1.35
	exec_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_obsidian_panel(6))
	zones_row.add_child(exec_panel)
	var exec_vbox := VBoxContainer.new()
	exec_vbox.add_theme_constant_override("separation", 5)
	exec_panel.add_child(exec_vbox)

	var action_btns := HBoxContainer.new()
	action_btns.add_theme_constant_override("separation", 6)
	exec_vbox.add_child(action_btns)

	var strike_btn := Button.new()
	strike_btn.text = "EJECUTAR EMBATE!"
	strike_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	SkeuoTheme.style_button(strike_btn, "crimson", 48)
	strike_btn.pressed.connect(func(): GameState.execute_combat_turn())
	action_btns.add_child(strike_btn)

	_morok_btn = Button.new()
	_morok_btn.text = "MOROK"
	SkeuoTheme.style_button(_morok_btn, "gold", 48)
	_morok_btn.pressed.connect(func(): GameState.summon_morok())
	action_btns.add_child(_morok_btn)

	var flee_btn := Button.new()
	flee_btn.text = "HUIR"
	SkeuoTheme.style_button(flee_btn, "wax", 48)
	flee_btn.pressed.connect(func(): GameState.flee_combat())
	action_btns.add_child(flee_btn)

	_belt_grid = GridContainer.new()
	_belt_grid.columns = 3
	_belt_grid.add_theme_constant_override("h_separation", 4)
	_belt_grid.add_theme_constant_override("v_separation", 4)
	exec_vbox.add_child(_belt_grid)

	# Row B: Grimoire Skills Bar (Stances + 4 Magic Spells)
	var skills_panel := PanelContainer.new()
	skills_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_obsidian_panel(6))
	console_vbox.add_child(skills_panel)

	var sk_vbox := VBoxContainer.new()
	sk_vbox.add_theme_constant_override("separation", 6)
	skills_panel.add_child(sk_vbox)

	_stance_row = HBoxContainer.new()
	_stance_row.add_theme_constant_override("separation", 6)
	sk_vbox.add_child(_stance_row)

	_spells_grid = GridContainer.new()
	_spells_grid.columns = 4
	_spells_grid.add_theme_constant_override("h_separation", 6)
	_spells_grid.add_theme_constant_override("v_separation", 4)
	sk_vbox.add_child(_spells_grid)

	# Row C: 6 Interactive 1-Tap Super-Blow Combo Cards
	var sb_panel := PanelContainer.new()
	sb_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_obsidian_panel(6))
	console_vbox.add_child(sb_panel)
	var sb_vbox := VBoxContainer.new()
	sb_vbox.add_theme_constant_override("separation", 4)
	sb_panel.add_child(sb_vbox)
	sb_vbox.add_child(SkeuoTheme.make_section_title("SUPER-GOLPES RUNICOS (Toca uno para apuntar su siguiente zona automaticamente)", 12, SkeuoTheme.COL_GOLD_BRIGHT))

	_superblows_grid = GridContainer.new()
	_superblows_grid.columns = 3
	_superblows_grid.add_theme_constant_override("h_separation", 6)
	_superblows_grid.add_theme_constant_override("v_separation", 6)
	sb_vbox.add_child(_superblows_grid)

func refresh() -> void:
	if GameState.combat.is_empty():
		return
	var c := GameState.combat
	var h: Dictionary = GameState.state["hero"]
	var en: Dictionary = c["enemy"]
	var loc := GameDB.get_location(str(GameState.state["world"]["currentLocation"]))

	_arena_bg.texture = GameDB.get_texture(str(loc.get("img", "")))
	_hero_sprite.texture = GameDB.get_hero_combat_texture(str(h.get("faction", "ogriy")))
	_enemy_sprite.texture = GameDB.get_creature_combat_texture(en)

	_hero_name_lbl.text = "%s (Nv.%d)  —  %d / %d HP" % [str(h["name"]), int(h["level"]), int(h["hp"]), int(h["maxHp"])]
	_hero_hp_bar.max_value = maxf(1.0, float(h["maxHp"]))
	_hero_hp_bar.value = float(h["hp"])

	_enemy_name_lbl.text = "%s (Nv.%d)  —  %d / %d HP" % [str(en["name"]), int(en["level"]), int(en["currentHp"]), int(en["maxHp"])]
	_enemy_hp_bar.max_value = maxf(1.0, float(en["maxHp"]))
	_enemy_hp_bar.value = float(en["currentHp"])

	_turn_badge.text = "TURNO %d" % int(c.get("turn", 1))
	var atk_z := str(c.get("attackZone", "head"))
	var def_z := str(c.get("defendZone", "torso"))
	_hero_shield_badge.text = "ESCUDO: %s" % def_z.to_upper()
	_enemy_reticle.text = "OBJETIVO: %s" % atk_z.to_upper()

	# Log lines (latest 3)
	var logs: Array = c.get("log", [])
	var shown := logs.slice(0, mini(3, logs.size()))
	_log_lbl.text = "\n".join(shown)

	_morok_btn.disabled = not c.get("summonedMorok", {}).is_empty()
	_morok_btn.text = "ACTIVO" if _morok_btn.disabled else "MOROK"

	# Rebuild Attack & Defend Zone Buttons
	for ch in _atk_zone_box.get_children():
		ch.queue_free()
	for ch in _def_zone_box.get_children():
		ch.queue_free()

	_atk_zone_box.add_child(SkeuoTheme.make_section_title("1. ZONA DE ATAQUE", 11, Color("#ff8d82")))
	_def_zone_box.add_child(SkeuoTheme.make_section_title("2. ZONA DE ESCUDO", 11, Color("#7dffaa")))

	var z_defs := [["head", "CABEZA"], ["torso", "TORSO"], ["legs", "PIERNAS"]]
	for zd in z_defs:
		var zid: String = zd[0]
		var zlbl: String = zd[1]

		var ab := Button.new()
		ab.text = ("> " if atk_z == zid else "") + zlbl
		SkeuoTheme.style_button(ab, "crimson" if atk_z == zid else "bronze", 38)
		ab.pressed.connect(func():
			GameState.combat["attackZone"] = zid
			refresh()
		)
		_atk_zone_box.add_child(ab)

		var db := Button.new()
		db.text = ("> " if def_z == zid else "") + zlbl
		SkeuoTheme.style_button(db, "emerald" if def_z == zid else "bronze", 38)
		db.pressed.connect(func():
			GameState.combat["defendZone"] = zid
			refresh()
		)
		_def_zone_box.add_child(db)

	# Rebuild 6 Crystal Flasks Belt
	for ch in _belt_grid.get_children():
		ch.queue_free()
	for item_id in GameState.state.get("combatBelt", []):
		var it := GameDB.get_artifact(str(item_id))
		var qty := GameState.get_item_qty(str(item_id))
		var fb := Button.new()
		var short_name := str(it.get("name", item_id)).split(" ")[0]
		fb.text = "%s (x%d)" % [short_name, qty]
		fb.disabled = qty <= 0
		var variant := "sapphire" if int(it.get("healMp", 0)) > 0 else ("crimson" if int(it.get("healHp", 0)) > 0 else "gold")
		SkeuoTheme.style_button(fb, variant, 34)
		fb.add_theme_font_size_override("font_size", 11)
		var captured_id := str(item_id)
		fb.pressed.connect(func(): GameState.use_item(captured_id))
		_belt_grid.add_child(fb)

	# Rebuild 3 Combat Stances
	for ch in _stance_row.get_children():
		ch.queue_free()
	var cur_stance := str(c.get("stance", "guardia_solar"))
	for st in GameDB.get_stances():
		var sid := str(st.get("id", ""))
		var sb := Button.new()
		sb.text = str(st.get("name", sid))
		sb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var v := "active" if cur_stance == sid else ("crimson" if sid == "furia_dragon" else ("emerald" if sid == "velo_sombra" else "bronze"))
		SkeuoTheme.style_button(sb, v, 38)
		sb.add_theme_font_size_override("font_size", 12)
		sb.pressed.connect(func(): GameState.set_combat_stance(sid))
		_stance_row.add_child(sb)

	# Rebuild 4 Grimoire Magic Spell Slots
	for ch in _spells_grid.get_children():
		ch.queue_free()
	for sp in GameDB.get_spells():
		var sp_id := str(sp.get("id", ""))
		var mp_cost := int(sp.get("mpCost", 20))
		var sp_btn := Button.new()
		sp_btn.text = "%s (%d MP)" % [str(sp.get("name", "")).split(" ")[0], mp_cost]
		sp_btn.disabled = int(h["mp"]) < mp_cost
		sp_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		SkeuoTheme.style_button(sp_btn, "sapphire", 40)
		sp_btn.add_theme_font_size_override("font_size", 12)
		sp_btn.pressed.connect(func(): GameState.cast_combat_spell(sp_id))
		_spells_grid.add_child(sp_btn)

	# Rebuild 6 Interactive 1-Tap Super-Blow Cards
	for ch in _superblows_grid.get_children():
		ch.queue_free()
	var chain: Array = c.get("comboChain", [])
	for sb_obj in GameDB.get_super_blows():
		var seq: Array = sb_obj.get("sequence", [])
		var labels: Array = sb_obj.get("seqLabels", [])
		var matched := 0
		if chain.size() == 2 and seq[0] == chain[0] and seq[1] == chain[1]:
			matched = 2
		elif chain.size() == 1 and seq[0] == chain[0]:
			matched = 1
		elif chain.size() == 2 and seq[0] == chain[1]:
			matched = 1
		var next_zone := str(seq[mini(2, matched)])
		var is_ready := matched == 2

		var card_btn := Button.new()
		card_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		card_btn.text = "%s (%d/3)\n%s -> %s -> %s" % [
			str(sb_obj.get("name", "")), matched,
			str(labels[0]), str(labels[1]), str(labels[2])
		]
		SkeuoTheme.style_button(card_btn, "gold" if is_ready else ("active" if matched == 1 else "bronze"), 48)
		card_btn.add_theme_font_size_override("font_size", 11)
		card_btn.pressed.connect(func():
			GameState.combat["attackZone"] = next_zone
			refresh()
		)
		_superblows_grid.add_child(card_btn)

# ---------------------------------------------------------------------------
# ANIMATIONS: LUNGE, HIT-FLASH SHADER, PARTICLES & FLOATING DAMAGE POPUPS
# ---------------------------------------------------------------------------
func _on_combat_fx(effect_type: String, label_text: String, side: String, is_crit: bool) -> void:
	if not visible:
		return
	var target_card := _enemy_card if side == "enemy" else _hero_card
	var target_mat := _enemy_flash_mat if side == "enemy" else _hero_flash_mat
	var attacker_card := _hero_card if side == "enemy" else _enemy_card

	# 1. Attacker lunge tween
	if attacker_card != null:
		var dir := 26.0 if side == "enemy" else -26.0
		var t_lunge := create_tween()
		t_lunge.tween_property(attacker_card, "position:x", attacker_card.position.x + dir, 0.08)
		t_lunge.tween_property(attacker_card, "position:x", attacker_card.position.x, 0.16)

	# 2. Target GLSL hit-flash
	if target_mat != null:
		var fcol := Color("#ffe066") if effect_type == "super" else (Color("#4ac0f0") if effect_type == "spell" else Color("#ff5040"))
		target_mat.set_shader_parameter("flash_color", fcol)
		var t_fl := create_tween()
		t_fl.tween_method(func(v: float): target_mat.set_shader_parameter("flash_amount", v), 0.85, 0.0, 0.28)

	# 3. Particle burst on target
	if target_card != null and _particles != null:
		_particles.position = target_card.position + target_card.size * 0.5
		_particles.color = Color("#ffe066") if effect_type == "super" else (Color("#5ad8ff") if effect_type == "spell" else Color("#ff594a"))
		_particles.restart()
		_particles.emitting = true

	# 4. Floating Damage Popup
	if target_card != null:
		var pop := Label.new()
		pop.text = label_text
		pop.position = target_card.position + Vector2(12, 32)
		pop.add_theme_font_size_override("font_size", 22 if is_crit else 17)
		pop.add_theme_color_override("font_color", Color("#ffe066") if is_crit else (Color("#ff786b") if side == "enemy" else Color("#6be0ff")))
		pop.add_theme_color_override("font_outline_color", Color.BLACK)
		pop.add_theme_constant_override("outline_size", 5)
		_fx_layer.add_child(pop)

		var t_pop := create_tween().set_parallel(true)
		t_pop.tween_property(pop, "position:y", pop.position.y - 52.0, 0.85).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
		t_pop.tween_property(pop, "modulate:a", 0.0, 0.85)
		t_pop.chain().tween_callback(pop.queue_free)
