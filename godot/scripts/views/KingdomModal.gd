class_name KingdomModal
extends Control

## Dark-Bronze Reliquary Modal Hub for Android:
## NPC Shops, Quests Codex, Eltic Cube 3D, La Gruta (ГРОТ) Instances, Battlefields, Tavern Dice & Promocodes

var _title_lbl: Label
var _body_vbox: VBoxContainer
var _mode: String = ""
var _param: String = ""

func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	visible = false
	_build_ui()

func _build_ui() -> void:
	var backdrop := ColorRect.new()
	backdrop.set_anchors_preset(Control.PRESET_FULL_RECT)
	backdrop.color = Color(0.01, 0.01, 0.01, 0.80)
	add_child(backdrop)

	var win := PanelContainer.new()
	win.anchor_left = 0.08
	win.anchor_right = 0.92
	win.anchor_top = 0.07
	win.anchor_bottom = 0.93
	win.add_theme_stylebox_override("panel", SkeuoTheme.make_panel_style(Color(0.08, 0.065, 0.05, 0.98), SkeuoTheme.COL_GOLD_BRIGHT, 3, 8, 12))
	add_child(win)

	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 8)
	win.add_child(root)

	var header := HBoxContainer.new()
	root.add_child(header)

	_title_lbl = SkeuoTheme.make_section_title("RELICARIO DE ASTERIA", 18, SkeuoTheme.COL_GOLD_BRIGHT)
	_title_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	header.add_child(_title_lbl)

	var close_btn := Button.new()
	close_btn.text = "CERRAR X"
	SkeuoTheme.style_button(close_btn, "crimson", 42)
	close_btn.pressed.connect(func(): visible = false)
	header.add_child(close_btn)

	var scroll := ScrollContainer.new()
	scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	root.add_child(scroll)

	_body_vbox = VBoxContainer.new()
	_body_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_body_vbox.add_theme_constant_override("separation", 8)
	scroll.add_child(_body_vbox)

func open_npc(npc_id: String) -> void:
	_mode = "npc"
	_param = npc_id
	visible = true
	refresh()

func open_system(sys_key: String) -> void:
	_mode = sys_key
	_param = ""
	visible = true
	refresh()

func refresh() -> void:
	if not visible:
		return
	for ch in _body_vbox.get_children():
		ch.queue_free()

	if _mode == "npc":
		_render_npc(_param)
	elif _mode == "quests":
		_render_quests()
	elif _mode == "cube":
		_render_cube()
	elif _mode == "instances":
		_render_instances()
	elif _mode == "battlefields":
		_render_battlefields()
	elif _mode == "tavern":
		_render_tavern()
	elif _mode == "kingdom":
		_render_kingdom_hub()
	else:
		_render_kingdom_hub()

func _add_row_card(title: String, desc: String, btn_text: String, btn_variant: String, on_click: Callable, disabled: bool = false) -> void:
	var card := PanelContainer.new()
	card.add_theme_stylebox_override("panel", SkeuoTheme.make_parchment_panel(8))
	_body_vbox.add_child(card)

	var hbox := HBoxContainer.new()
	hbox.add_theme_constant_override("separation", 10)
	card.add_child(hbox)

	var vbox := VBoxContainer.new()
	vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hbox.add_child(vbox)

	var tl := Label.new()
	tl.text = title
	tl.add_theme_font_size_override("font_size", 14)
	tl.add_theme_color_override("font_color", SkeuoTheme.COL_GOLD_BRIGHT)
	vbox.add_child(tl)

	var dl := Label.new()
	dl.text = desc
	dl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	dl.add_theme_font_size_override("font_size", 11)
	dl.add_theme_color_override("font_color", SkeuoTheme.COL_TEXT_MAIN)
	vbox.add_child(dl)

	if not btn_text.is_empty():
		var btn := Button.new()
		btn.text = btn_text
		btn.disabled = disabled
		btn.custom_minimum_size = Vector2(130, 44)
		SkeuoTheme.style_button(btn, btn_variant, 44)
		btn.pressed.connect(on_click)
		hbox.add_child(btn)

func _render_npc(npc_id: String) -> void:
	var npc := GameDB.get_npc(npc_id)
	if npc.is_empty():
		return
	_title_lbl.text = "%s — %s" % [str(npc.get("name", "")), str(npc.get("title", ""))]

	var top := HBoxContainer.new()
	top.add_theme_constant_override("separation", 12)
	_body_vbox.add_child(top)

	var port := TextureRect.new()
	port.custom_minimum_size = Vector2(110, 110)
	port.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	port.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	port.texture = GameDB.get_texture(str(npc.get("portrait", "")))
	top.add_child(port)

	var quote := Label.new()
	quote.text = str(npc.get("greeting", "")) + "\n\nTu Bolsa: " + GameDB.format_currency(int(GameState.state["hero"]["copper"]))
	quote.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	quote.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	quote.add_theme_font_size_override("font_size", 13)
	top.add_child(quote)

	for item_id in npc.get("shopItems", []):
		var it := GameDB.get_artifact(str(item_id))
		if it.is_empty():
			continue
		var cap_id := str(item_id)
		_add_row_card(
			"%s (%s)" % [str(it["name"]), GameDB.format_currency(int(it.get("price", 100)))],
			str(it.get("desc", "")),
			"COMPRAR",
			"gold",
			func():
				GameState.buy_item(cap_id)
				refresh()
		)

func _render_quests() -> void:
	_title_lbl.text = "CODICE DE MISIONES DE LA ORDEN"
	for q in GameDB.get_quests():
		var qid := str(q["id"])
		var prog := GameState.get_quest_progress(q)
		var target := int(q.get("targetCount", 1))
		var claimed := bool(GameState.state["questsClaimed"].get(qid, false))
		var ready := prog >= target and not claimed
		_add_row_card(
			"%s (%d/%d)" % [str(q["title"]), prog, target],
			"%s | Recompensa: %s + %d XP" % [str(q["desc"]), GameDB.format_currency(int(q["rewardCopper"])), int(q["rewardXp"])],
			"CUMPLIDA" if claimed else ("RECLAMAR" if ready else "EN CURSO"),
			"gold" if ready else "bronze",
			func():
				GameState.claim_quest(qid)
				refresh(),
			not ready
		)

func _render_cube() -> void:
	_title_lbl.text = "CUBO ELTICO 3D — SINTESIS ARCANA"
	for rec in GameDB.get_cube_recipes():
		var rid := str(rec["id"])
		var ing_parts: Array = []
		for ing in rec.get("ingredients", []):
			var iid := str(ing["itemId"])
			var have := GameState.get_item_qty(iid)
			ing_parts.append("%s (%d/%d)" % [str(GameDB.get_artifact(iid).get("name", iid)), have, int(ing["qty"])])
		_add_row_card(
			"%s — %s" % [str(rec["name"]), GameDB.format_currency(int(rec["copperCost"]))],
			"Ingredientes: " + " + ".join(ing_parts),
			"TRANSMUTAR",
			"emerald",
			func():
				GameState.transmute_cube(rid)
				refresh()
		)

func _render_instances() -> void:
	_title_lbl.text = "LA GRUTA (ГРОТ) E INSTANCIAS DE FAEO"
	for inst in GameDB.get_instances():
		var iid := str(inst["id"])
		_add_row_card(
			"%s (Nv.%d+)" % [str(inst["name"]), int(inst["minLevel"])],
			"%s | +%d Diamantes, +%s, +%d XP" % [
				str(inst["desc"]), int(inst["diamondReward"]),
				GameDB.format_currency(int(inst["copperReward"])), int(inst["xpReward"])
			],
			"INCURSIONAR",
			"gold" if bool(inst.get("isFastFarm", false)) else "crimson",
			func():
				GameState.run_instance(iid)
				refresh()
		)

func _render_battlefields() -> void:
	_title_lbl.text = "CAMPOS DE BATALLA DE ASTERIA (VALOR)"
	for bf in GameDB.get_battlefields():
		var bfid := str(bf["id"])
		_add_row_card(
			"%s (Nv.%d+)" % [str(bf["name"]), int(bf["minLevel"])],
			"%s | +%d Valor, +%d Trofeos, +%s" % [
				str(bf["desc"]), int(bf["valorReward"]), int(bf["trophyReward"]),
				GameDB.format_currency(int(bf["copperReward"]))
			],
			"COMBATIR",
			"crimson",
			func():
				GameState.play_battlefield(bfid)
				refresh()
		)

func _render_tavern() -> void:
	_title_lbl.text = "TABERNA DEL GRIFO DORADO — DADOS SOLARES (КАТАЛА)"
	var res_lbl := Label.new()
	res_lbl.text = "Tu bolsa: %s | Tira los dados: Triple Solar paga 3x + Fragmento Eltico!" % GameDB.format_currency(int(GameState.state["hero"]["copper"]))
	res_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	res_lbl.add_theme_font_size_override("font_size", 14)
	res_lbl.add_theme_color_override("font_color", SkeuoTheme.COL_GOLD_BRIGHT)
	_body_vbox.add_child(res_lbl)

	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	_body_vbox.add_child(row)
	for bet in [150, 500, 1500]:
		var b := Button.new()
		b.text = "APOSTAR %s" % GameDB.format_currency(bet)
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		SkeuoTheme.style_button(b, "gold" if bet < 1500 else "crimson", 48)
		var cbet: int = bet
		b.pressed.connect(func():
			res_lbl.text = GameState.play_tavern_dice(cbet)
		)
		row.add_child(b)

func _render_kingdom_hub() -> void:
	_title_lbl.text = "RELICARIOS DEL REINO DE ASTERIA"
	var items := [
		["instances", "LA GRUTA (ГРОТ) E INSTANCIAS", "Mazmorras rapidas con 50 Diamantes, Riolita y cofres.", "gold"],
		["battlefields", "CAMPOS DE BATALLA (VALOR)", "Cuevas Cristalinas, Salones de Tallaar y Meseta Antigua.", "crimson"],
		["cube", "CUBO ELTICO 3D (ESMERALDA)", "Sintetiza reliquias y runas miticas.", "emerald"],
		["quests", "CODICE DE MISIONES", "Reclama recompensas de la campana de la Orden.", "gold"],
		["tavern", "TABERNA: DADOS SOLARES", "Apuesta monedas por Triple Solar y reputacion Tahur.", "wax"]
	]
	for item in items:
		var key: String = item[0]
		_add_row_card(item[1], item[2], "ABRIR", item[3], func(): open_system(key))

	# Infirmary 1-tap full heal
	_add_row_card(
		"ENFERMERIA SOLAR DE LA HACIENDA",
		"Cura heridas de combate y restaura tu Salud y Mana al 100% gratis.",
		"CURAR 100%",
		"emerald",
		func():
			GameState.cure_injury()
			refresh()
	)

	# Quick Official Promocodes
	var promo_row := HBoxContainer.new()
	promo_row.add_theme_constant_override("separation", 8)
	_body_vbox.add_child(promo_row)
	for code in ["9LETASTERII", "DLEO-3947-URHF-3846"]:
		var claimed: bool = GameState.state["claimedPromocodes"].has(code)
		var pb := Button.new()
		pb.text = ("CANJEADO: " if claimed else "PROMO: ") + code
		pb.disabled = claimed
		pb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		SkeuoTheme.style_button(pb, "sapphire", 44)
		var cap_code: String = code
		pb.pressed.connect(func():
			var msg := GameState.redeem_promocode(cap_code)
			GameState.toast_message.emit(msg, SkeuoTheme.COL_GOLD_BRIGHT)
			refresh()
		)
		promo_row.add_child(pb)
