class_name HeroBagView
extends HBoxContainer

## 3-Column Dark-Epic Sanctuary:
## Left: Gothic Cathedral Arch 12-Slot Paperdoll + Faction/Style Switcher
## Center: Forged Iron 10x6 Backpack + 6 Filters + 3D Emerald Eltic Cube Chamber
## Right: Aged Leather Parchment Stats + Coin Pouch + Golden Filigree Item Inspector (#artifact_alt)

signal open_cube_requested

var _bag_filter: String = "all"
var _selected_item_id: String = ""
var _selected_slot: String = ""

var _left_slots_box: VBoxContainer
var _right_slots_box: VBoxContainer
var _hero_portrait: TextureRect
var _hero_header_lbl: Label
var _faction_row: HBoxContainer
var _style_row: HBoxContainer

var _filter_row: HBoxContainer
var _bag_grid: GridContainer
var _stats_grid: GridContainer
var _unspent_lbl: Label
var _pouch_lbl: Label
var _inspector_box: VBoxContainer

const LEFT_SLOTS := [
	["helm", "Yelmo"], ["pauldrons", "Hombreras"], ["amulet", "Amuleto"],
	["weapon", "Arma"], ["armor", "Coraza"], ["bracers", "Brazales"]
]
const RIGHT_SLOTS := [
	["shield", "Escudo"], ["cloak", "Manto"], ["cuisses", "Quijotes"],
	["ring", "Sortija"], ["belt", "Cinturon"], ["boots", "Grebas"]
]

func _ready() -> void:
	size_flags_horizontal = Control.SIZE_EXPAND_FILL
	size_flags_vertical = Control.SIZE_EXPAND_FILL
	add_theme_constant_override("separation", 8)
	_build_ui()
	refresh()

func _build_ui() -> void:
	# =========================================================================
	# COLUMN 1: GOTHIC CATHEDRAL ARCH 12-SLOT PAPERDOLL
	# =========================================================================
	var col1_panel := PanelContainer.new()
	col1_panel.custom_minimum_size = Vector2(310, 0)
	col1_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	col1_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_obsidian_panel(8))
	add_child(col1_panel)

	var col1 := VBoxContainer.new()
	col1.add_theme_constant_override("separation", 6)
	col1_panel.add_child(col1)

	_hero_header_lbl = SkeuoTheme.make_section_title("Aethelgard — Nv.1", 15, SkeuoTheme.COL_GOLD_BRIGHT)
	col1.add_child(_hero_header_lbl)

	# 12-slot Paperdoll around Gothic Cathedral Arch + Hero Portrait
	var pd_row := HBoxContainer.new()
	pd_row.size_flags_vertical = Control.SIZE_EXPAND_FILL
	pd_row.add_theme_constant_override("separation", 5)
	col1.add_child(pd_row)

	_left_slots_box = VBoxContainer.new()
	_left_slots_box.add_theme_constant_override("separation", 4)
	pd_row.add_child(_left_slots_box)

	var arch_frame := PanelContainer.new()
	arch_frame.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	arch_frame.size_flags_vertical = Control.SIZE_EXPAND_FILL
	arch_frame.add_theme_stylebox_override("panel", SkeuoTheme.make_panel_style(Color.BLACK, SkeuoTheme.COL_GOLD_BRIGHT, 2, 12, 2))
	pd_row.add_child(arch_frame)

	var arch_bg := TextureRect.new()
	arch_bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	arch_bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	arch_bg.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	arch_bg.texture = GameDB.get_texture("res://assets/ui/gothic_arch.jpg")
	arch_frame.add_child(arch_bg)

	_hero_portrait = TextureRect.new()
	_hero_portrait.set_anchors_preset(Control.PRESET_FULL_RECT)
	_hero_portrait.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_hero_portrait.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	_hero_portrait.modulate = Color(1, 1, 1, 0.92)
	arch_frame.add_child(_hero_portrait)

	_right_slots_box = VBoxContainer.new()
	_right_slots_box.add_theme_constant_override("separation", 4)
	pd_row.add_child(_right_slots_box)

	# Faction & Combat Style Switcher
	_faction_row = HBoxContainer.new()
	_faction_row.add_theme_constant_override("separation", 5)
	col1.add_child(_faction_row)

	_style_row = HBoxContainer.new()
	_style_row.add_theme_constant_override("separation", 4)
	col1.add_child(_style_row)

	# =========================================================================
	# COLUMN 2: FORGED IRON 10x6 BACKPACK + 3D EMERALD ELTIC CUBE CHAMBER
	# =========================================================================
	var col2_panel := PanelContainer.new()
	col2_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	col2_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	col2_panel.size_flags_stretch_ratio = 1.35
	col2_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_obsidian_panel(8))
	add_child(col2_panel)

	var col2 := VBoxContainer.new()
	col2.add_theme_constant_override("separation", 6)
	col2_panel.add_child(col2)

	var bag_top := HBoxContainer.new()
	col2.add_child(bag_top)
	var bag_title := SkeuoTheme.make_section_title("MOCHILA DE HIERRO FORJADO (10x6)", 13, SkeuoTheme.COL_GOLD_BRIGHT)
	bag_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bag_top.add_child(bag_title)

	var repair_btn := Button.new()
	repair_btn.text = "REPARAR TODO"
	SkeuoTheme.style_button(repair_btn, "wax", 34)
	repair_btn.add_theme_font_size_override("font_size", 11)
	repair_btn.pressed.connect(func(): GameState.repair_all_equipment())
	bag_top.add_child(repair_btn)

	_filter_row = HBoxContainer.new()
	_filter_row.add_theme_constant_override("separation", 4)
	col2.add_child(_filter_row)

	var bag_scroll := ScrollContainer.new()
	bag_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bag_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	bag_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	col2.add_child(bag_scroll)

	_bag_grid = GridContainer.new()
	_bag_grid.columns = 6 # Touch-sized cells on mobile landscape (6x10 = 60 iron cells!)
	_bag_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_bag_grid.add_theme_constant_override("h_separation", 4)
	_bag_grid.add_theme_constant_override("v_separation", 4)
	bag_scroll.add_child(_bag_grid)

	# Dedicated 3D Emerald Eltic Cube Chamber
	var cube_panel := PanelContainer.new()
	cube_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_panel_style(Color(0.05, 0.13, 0.08, 0.94), Color("#4ed679"), 2, 6, 6))
	col2.add_child(cube_panel)

	var cube_row := HBoxContainer.new()
	cube_row.add_theme_constant_override("separation", 8)
	cube_panel.add_child(cube_row)

	var cube_img := TextureRect.new()
	cube_img.custom_minimum_size = Vector2(56, 56)
	cube_img.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	cube_img.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	cube_img.texture = GameDB.get_texture("res://assets/ui/eltic_cube_3d.jpg")
	cube_row.add_child(cube_img)

	var cube_meta := VBoxContainer.new()
	cube_meta.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	cube_meta.alignment = BoxContainer.ALIGNMENT_CENTER
	cube_row.add_child(cube_meta)
	cube_meta.add_child(SkeuoTheme.make_section_title("CUBO ELTICO 3D (ESMERALDA)", 12, Color("#8affb2")))
	var cube_sub := Label.new()
	cube_sub.text = "Sintetiza fragmentos y runas en reliquias miticas."
	cube_sub.add_theme_font_size_override("font_size", 10)
	cube_sub.add_theme_color_override("font_color", SkeuoTheme.COL_TEXT_MUTED)
	cube_meta.add_child(cube_sub)

	var cube_btn := Button.new()
	cube_btn.text = "TRANSMUTAR"
	SkeuoTheme.style_button(cube_btn, "emerald", 44)
	cube_btn.pressed.connect(func(): open_cube_requested.emit())
	cube_row.add_child(cube_btn)

	# =========================================================================
	# COLUMN 3: AGED LEATHER PARCHMENT STATS, COIN POUCH & ITEM INSPECTOR
	# =========================================================================
	var col3_scroll := ScrollContainer.new()
	col3_scroll.custom_minimum_size = Vector2(315, 0)
	col3_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	col3_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	add_child(col3_scroll)

	var col3 := VBoxContainer.new()
	col3.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	col3.add_theme_constant_override("separation", 8)
	col3_scroll.add_child(col3)

	# Aged Parchment Stats Scroll
	var parch_panel := PanelContainer.new()
	parch_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_parchment_panel(8))
	col3.add_child(parch_panel)

	var parch_vbox := VBoxContainer.new()
	parch_vbox.add_theme_constant_override("separation", 5)
	parch_panel.add_child(parch_vbox)

	var sh_row := HBoxContainer.new()
	parch_vbox.add_child(sh_row)
	var st_title := SkeuoTheme.make_section_title("PERGAMINO DE ATRIBUTOS", 13, SkeuoTheme.COL_GOLD_BRIGHT)
	st_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sh_row.add_child(st_title)
	_unspent_lbl = SkeuoTheme.make_section_title("+3 PTS", 12, Color("#ff8f85"))
	sh_row.add_child(_unspent_lbl)

	_stats_grid = GridContainer.new()
	_stats_grid.columns = 2
	_stats_grid.add_theme_constant_override("h_separation", 6)
	_stats_grid.add_theme_constant_override("v_separation", 4)
	parch_vbox.add_child(_stats_grid)

	_pouch_lbl = Label.new()
	_pouch_lbl.add_theme_font_size_override("font_size", 12)
	_pouch_lbl.add_theme_color_override("font_color", SkeuoTheme.COL_GOLD_BRIGHT)
	parch_vbox.add_child(_pouch_lbl)

	# Golden Filigree Item Inspector (#artifact_alt)
	var insp_panel := PanelContainer.new()
	insp_panel.add_theme_stylebox_override("panel", SkeuoTheme.make_panel_style(Color(0.10, 0.08, 0.055, 0.96), SkeuoTheme.COL_GOLD_BRIGHT, 2, 6, 8))
	col3.add_child(insp_panel)

	_inspector_box = VBoxContainer.new()
	_inspector_box.add_theme_constant_override("separation", 6)
	insp_panel.add_child(_inspector_box)

func refresh() -> void:
	var h: Dictionary = GameState.state["hero"]
	var d := GameState.compute_derived_stats()

	_hero_header_lbl.text = "%s — Nivel %d (%s)" % [str(h["name"]), int(h["level"]), str(h.get("faction", "ogriy")).to_upper()]
	_hero_portrait.texture = GameDB.get_hero_combat_texture(str(h.get("faction", "ogriy")))

	# Rebuild 12 Paperdoll Slots
	_rebuild_paperdoll_col(_left_slots_box, LEFT_SLOTS)
	_rebuild_paperdoll_col(_right_slots_box, RIGHT_SLOTS)

	# Faction & Style Switchers
	for ch in _faction_row.get_children():
		ch.queue_free()
	for fid in ["ogriy", "khair"]:
		var b := Button.new()
		b.text = "OGRIY" if fid == "ogriy" else "KHAIR"
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		SkeuoTheme.style_button(b, "active" if str(h.get("faction")) == fid else "bronze", 34)
		b.add_theme_font_size_override("font_size", 11)
		var captured: String = fid
		b.pressed.connect(func(): GameState.set_faction(captured))
		_faction_row.add_child(b)

	for ch in _style_row.get_children():
		ch.queue_free()
	for sid in ["titan", "destructor", "sombra"]:
		var b := Button.new()
		b.text = sid.to_upper()
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		SkeuoTheme.style_button(b, "active" if str(h.get("combatStyle")) == sid else "bronze", 34)
		b.add_theme_font_size_override("font_size", 10)
		var captured: String = sid
		b.pressed.connect(func(): GameState.set_combat_style(captured))
		_style_row.add_child(b)

	# Bag Category Filter Tabs
	for ch in _filter_row.get_children():
		ch.queue_free()
	var cats := [["all", "Todos"], ["gear", "Equipo"], ["elixirs", "Elixires"], ["materials", "Mat."], ["cards_relics", "Cofres"]]
	for cdef in cats:
		var cid: String = cdef[0]
		var fb := Button.new()
		fb.text = cdef[1]
		fb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		SkeuoTheme.style_button(fb, "active" if _bag_filter == cid else "wax", 34)
		fb.add_theme_font_size_override("font_size", 10)
		fb.pressed.connect(func():
			_bag_filter = cid
			refresh()
		)
		_filter_row.add_child(fb)

	# Rebuild 60-cell Forged Iron Backpack
	for ch in _bag_grid.get_children():
		ch.queue_free()
	var filtered: Array = []
	for entry in GameState.state["inventory"]:
		var it := GameDB.get_artifact(str(entry["itemId"]))
		if it.is_empty():
			continue
		if _bag_filter == "all" or str(it.get("category", "")) == _bag_filter:
			filtered.append(entry)

	var total_cells := maxi(60, int(ceil(float(filtered.size() + 1) / 6.0)) * 6)
	for i in range(total_cells):
		var cell := Button.new()
		cell.custom_minimum_size = Vector2(0, 50)
		cell.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		if i < filtered.size():
			var entry: Dictionary = filtered[i]
			var item_id := str(entry["itemId"])
			var it := GameDB.get_artifact(item_id)
			var rcol := GameDB.get_rarity_color(str(it.get("rarity", "common")))
			var is_sel := _selected_item_id == item_id
			cell.text = "%s\nx%d" % [str(it.get("name", "")).substr(0, 7), int(entry["qty"])]
			cell.add_theme_font_size_override("font_size", 10)
			var sb := SkeuoTheme.make_panel_style(
				Color(0.24, 0.17, 0.08, 0.96) if is_sel else Color(0.09, 0.075, 0.06, 0.95),
				SkeuoTheme.COL_GOLD_BRIGHT if is_sel else rcol,
				2, 4, 3
			)
			cell.add_theme_stylebox_override("normal", sb)
			cell.add_theme_stylebox_override("hover", sb)
			cell.add_theme_stylebox_override("pressed", sb)
			cell.add_theme_color_override("font_color", SkeuoTheme.COL_TEXT_MAIN)
			cell.pressed.connect(func():
				_selected_item_id = item_id
				_selected_slot = ""
				refresh()
			)
		else:
			cell.disabled = true
			var esb := SkeuoTheme.make_panel_style(Color(0.05, 0.04, 0.035, 0.75), Color(0.24, 0.19, 0.13, 0.65), 1, 4, 2)
			cell.add_theme_stylebox_override("disabled", esb)
		_bag_grid.add_child(cell)

	# Rebuild Parchment Attributes
	for ch in _stats_grid.get_children():
		ch.queue_free()
	var unspent := int(h.get("unspentPoints", 0))
	_unspent_lbl.text = "+%d PTS" % unspent if unspent > 0 else ""

	for pair in [["str", "Fuerza"], ["agi", "Agilidad"], ["vit", "Vitalidad"], ["wis", "Sabiduria"]]:
		var skey: String = pair[0]
		var sname: String = pair[1]
		var row := HBoxContainer.new()
		var lbl := Label.new()
		lbl.text = "%s: %d" % [sname, int(d[skey])]
		lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		lbl.add_theme_font_size_override("font_size", 12)
		row.add_child(lbl)
		if unspent > 0:
			var plus := Button.new()
			plus.text = "+"
			plus.custom_minimum_size = Vector2(30, 30)
			SkeuoTheme.style_button(plus, "gold", 30)
			plus.pressed.connect(func(): GameState.allocate_stat(skey))
			row.add_child(plus)
		_stats_grid.add_child(row)

	for derived_str in [
		"ATQ: %d" % int(d["atk"]),
		"DEF: %d" % int(d["def"]),
		"CRIT: %d%%" % int(d["crit"]),
		"ESQ: %d%%" % int(d["dodge"])
	]:
		var dl := Label.new()
		dl.text = derived_str
		dl.add_theme_font_size_override("font_size", 12)
		dl.add_theme_color_override("font_color", SkeuoTheme.COL_GOLD_BRIGHT)
		_stats_grid.add_child(dl)

	var total_c := int(h.get("copper", 0))
	_pouch_lbl.text = "TESORO: %do Oro  |  %dp Plata  |  %dc Bronce" % [
		int(total_c / 10000), int((total_c % 10000) / 100), total_c % 100
	]

	# Rebuild Golden Filigree Item Inspector (#artifact_alt)
	_rebuild_inspector()

func _rebuild_paperdoll_col(box: VBoxContainer, slot_defs: Array) -> void:
	for ch in box.get_children():
		ch.queue_free()
	for sdef in slot_defs:
		var slot: String = sdef[0]
		var label: String = sdef[1]
		var item_id := str(GameState.state["equipment"].get(slot, ""))
		var it := GameDB.get_artifact(item_id)
		var btn := Button.new()
		btn.custom_minimum_size = Vector2(74, 48)
		btn.add_theme_font_size_override("font_size", 10)
		if not it.is_empty():
			btn.text = "%s\n%s" % [label, str(it["name"]).substr(0, 8)]
			var rcol := GameDB.get_rarity_color(str(it.get("rarity", "common")))
			var sb := SkeuoTheme.make_panel_style(Color(0.13, 0.10, 0.07, 0.96), rcol, 2, 4, 2)
			btn.add_theme_stylebox_override("normal", sb)
			btn.add_theme_stylebox_override("hover", sb)
			btn.add_theme_stylebox_override("pressed", sb)
			btn.add_theme_color_override("font_color", Color("#fff5d6"))
		else:
			btn.text = "%s\n(Vacio)" % label
			var esb := SkeuoTheme.make_panel_style(Color(0.06, 0.05, 0.04, 0.85), Color(0.32, 0.25, 0.16), 1, 4, 2)
			btn.add_theme_stylebox_override("normal", esb)
			btn.add_theme_stylebox_override("hover", esb)
			btn.add_theme_color_override("font_color", SkeuoTheme.COL_TEXT_MUTED)
		btn.pressed.connect(func():
			if not item_id.is_empty():
				_selected_item_id = item_id
				_selected_slot = slot
				refresh()
		)
		box.add_child(btn)

func _rebuild_inspector() -> void:
	for ch in _inspector_box.get_children():
		ch.queue_free()
	_inspector_box.add_child(SkeuoTheme.make_section_title("RELIQUIA SELECCIONADA", 12, SkeuoTheme.COL_GOLD_BRIGHT))

	if _selected_item_id.is_empty() and GameState.state["inventory"].size() > 0:
		_selected_item_id = str(GameState.state["inventory"][0]["itemId"])

	var it := GameDB.get_artifact(_selected_item_id)
	if it.is_empty():
		var empty_l := Label.new()
		empty_l.text = "Toca un objeto de tu Mochila de Hierro o de tus 12 ranuras."
		empty_l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		_inspector_box.add_child(empty_l)
		return

	var name_l := Label.new()
	name_l.text = "%s [%s]" % [str(it.get("name", "")), str(it.get("rarity", "common")).to_upper()]
	name_l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	name_l.add_theme_font_size_override("font_size", 14)
	name_l.add_theme_color_override("font_color", GameDB.get_rarity_color(str(it.get("rarity", "common"))))
	_inspector_box.add_child(name_l)

	var desc_l := Label.new()
	desc_l.text = str(it.get("desc", ""))
	desc_l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	desc_l.add_theme_font_size_override("font_size", 11)
	desc_l.add_theme_color_override("font_color", SkeuoTheme.COL_TEXT_MUTED)
	_inspector_box.add_child(desc_l)

	if it.has("stats"):
		var parts: Array = []
		for k in it["stats"].keys():
			parts.append("+%s %s" % [str(it["stats"][k]), str(k).to_upper()])
		var sl := Label.new()
		sl.text = " | ".join(parts)
		sl.add_theme_font_size_override("font_size", 11)
		sl.add_theme_color_override("font_color", Color("#7dffaa"))
		_inspector_box.add_child(sl)

	var qty := GameState.get_item_qty(_selected_item_id)
	var btn_row := HBoxContainer.new()
	btn_row.add_theme_constant_override("separation", 6)
	_inspector_box.add_child(btn_row)

	var slot := str(it.get("slot", ""))
	if qty > 0 and not (slot in ["material", "tool", "key", "rune", "crystal"]):
		var use_b := Button.new()
		use_b.text = "ABRIR COFRE" if slot == "chest" else ("USAR" if slot == "consumable" else "EQUIPAR")
		use_b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		SkeuoTheme.style_button(use_b, "gold", 40)
		var captured_id := _selected_item_id
		use_b.pressed.connect(func(): GameState.use_item(captured_id))
		btn_row.add_child(use_b)

	if not _selected_slot.is_empty():
		var un_b := Button.new()
		un_b.text = "DESEQUIPAR"
		un_b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		SkeuoTheme.style_button(un_b, "crimson", 40)
		var cap_slot := _selected_slot
		un_b.pressed.connect(func():
			GameState.unequip_slot(cap_slot)
			_selected_slot = ""
		)
		btn_row.add_child(un_b)

	if qty > 0:
		var sell_b := Button.new()
		sell_b.text = "VENDER"
		SkeuoTheme.style_button(sell_b, "wax", 40)
		var captured_id := _selected_item_id
		sell_b.pressed.connect(func(): GameState.sell_item(captured_id))
		btn_row.add_child(sell_b)
