extends Node

## Master Persistent RPG Engine for Guerreros de la LUZ (Godot 4 Android)

signal state_changed
signal toast_message(text: String, color: Color)
signal combat_fx(effect_type: String, label_text: String, side: String, is_crit: bool)
signal combat_started
signal combat_ended(victory: bool, enemy_name: String)

const SAVE_PATH := "user://guerreros_de_la_luz_v3.json"

var state: Dictionary = {}
var combat: Dictionary = {} # Empty when not in combat

func _ready() -> void:
	load_game()

func create_default_state() -> Dictionary:
	return {
		"version": 3,
		"hero": {
			"name": "Aethelgard",
			"faction": "ogriy",
			"combatStyle": "titan",
			"level": 1,
			"xp": 0,
			"xpNext": 100,
			"xpMilestones": {"level": 1, "m33": false, "m66": false},
			"hp": 210,
			"maxHp": 210,
			"mp": 100,
			"maxMp": 100,
			"copper": 650,
			"diamonds": 5,
			"rubies": 2,
			"trophyCoins": 0,
			"onlineTokens": 3,
			"valor": 0,
			"clan": "Hijos del Alba",
			"unspentPoints": 3,
			"antiXp": false,
			"unbreakable": false,
			"injury": null,
			"baseStats": {"str": 11, "agi": 9, "vit": 12, "wis": 9}
		},
		"equipment": {
			"helm": "capucha_iniciado",
			"pauldrons": "hombreras_iniciado",
			"amulet": "amuleto_selene",
			"weapon": "espada_iniciado",
			"armor": "jubon_milicia",
			"bracers": "brazales_cuero",
			"shield": "rodela_madera",
			"cloak": "capa_explorador",
			"cuisses": "quijotes_milicia",
			"ring": "anillo_alquimico",
			"belt": "cinturon_iniciado",
			"boots": "botas_viento_alba"
		},
		"equipmentDurability": {
			"helm": 50, "pauldrons": 50, "amulet": 65, "weapon": 50,
			"armor": 55, "bracers": 50, "shield": 50, "cloak": 60,
			"cuisses": 50, "ring": 60, "belt": 50, "boots": 60
		},
		"equipmentRunes": {
			"helm": "", "pauldrons": "", "amulet": "", "weapon": "",
			"armor": "", "bracers": "", "shield": "", "cloak": "",
			"cuisses": "", "ring": "", "belt": "", "boots": ""
		},
		"combatBelt": [
			"elixir_vida_menor",
			"elixir_vida_mayor",
			"nectar_mana_astral",
			"panacea_solar",
			"pocion_furia_titan",
			"pergamino_piel_piedra"
		],
		"inventory": [
			{"itemId": "elixir_vida_menor", "qty": 5},
			{"itemId": "nectar_mana_astral", "qty": 3},
			{"itemId": "panacea_solar", "qty": 1},
			{"itemId": "pocion_furia_titan", "qty": 1},
			{"itemId": "pergamino_piel_piedra", "qty": 1},
			{"itemId": "pergamino_sanador", "qty": 1},
			{"itemId": "lingote_bronce", "qty": 3},
			{"itemId": "hoja_solar", "qty": 3},
			{"itemId": "riolita", "qty": 2},
			{"itemId": "chispa_celestial", "qty": 1},
			{"itemId": "llave_cerrajero", "qty": 1},
			{"itemId": "cofre_forjado", "qty": 1},
			{"itemId": "anillo_anti_xp", "qty": 1}
		],
		"professions": {
			"mineria": {"level": 1, "xp": 10},
			"herbolaria": {"level": 1, "xp": 10},
			"pesca": {"level": 1, "xp": 5},
			"herreria": {"level": 1, "xp": 15},
			"alquimia": {"level": 1, "xp": 15},
			"joyeria": {"level": 1, "xp": 5},
			"sanador": {"level": 1, "xp": 10},
			"cerrajero": {"level": 1, "xp": 10},
			"verdugo": {"level": 1, "xp": 5}
		},
		"mounts": {"owned": ["corcel_alba"], "active": "corcel_alba"},
		"pets": {"owned": ["halcon_alba"], "active": "halcon_alba", "satiety": 5},
		"disciples": {"levels": {"discipulo_guerrero": 1, "discipulo_mago": 0, "discipulo_asesino": 0}, "active": "discipulo_guerrero"},
		"estate": {
			"ayuntamiento": 1, "taller_forja": 1, "enfermeria_solar": 1,
			"obelisco_valor": 1, "estatua_experiencia": 1, "criadero_moroks": 1
		},
		"reputations": {"custodios_capital": 100, "caballeros_subterraneos": 50, "katala_tahur": 0},
		"claimedPromocodes": [],
		"questsClaimed": {},
		"world": {
			"currentLocation": "ciudadela_luz",
			"totalKills": 0,
			"harvestCount": 0,
			"killsByLoc": {},
			"killsByCreature": {},
			"bossesDefeated": {},
			"battlefieldWins": 0,
			"mirrorUses": 0
		}
	}

func _deep_merge(target: Dictionary, source: Dictionary) -> Dictionary:
	var out := target.duplicate(true)
	for k in source.keys():
		if out.has(k) and typeof(out[k]) == TYPE_DICTIONARY and typeof(source[k]) == TYPE_DICTIONARY:
			out[k] = _deep_merge(out[k], source[k])
		else:
			out[k] = source[k]
	return out

var save_locked := false
var recovered_backup := false
const BACKUP_PATH := SAVE_PATH + ".bak"

func _shape_ok(expected: Variant, actual: Variant) -> bool:
	if expected == null:
		return actual == null or typeof(actual) == TYPE_DICTIONARY
	if typeof(expected) == TYPE_INT or typeof(expected) == TYPE_FLOAT:
		return typeof(actual) == TYPE_INT or typeof(actual) == TYPE_FLOAT
	if typeof(expected) != typeof(actual):
		return false
	if typeof(expected) == TYPE_DICTIONARY:
		for k in expected:
			if not actual.has(k) or not _shape_ok(expected[k], actual[k]):
				return false
	return true

func validate_save_json(raw: String) -> Dictionary:
	if raw.length() > 10000000:
		return {}
	var p: Variant = JSON.parse_string(raw)
	if typeof(p) != TYPE_DICTIONARY or not _shape_ok(create_default_state(), p):
		return {}
	if int(p.version) != 3 or int(p.hero.level) < 1 or int(p.hero.xpNext) < 1:
		return {}
	for item in p.inventory:
		if typeof(item) != TYPE_DICTIONARY or typeof(item.get("itemId")) != TYPE_STRING or not (typeof(item.get("qty")) in [TYPE_INT, TYPE_FLOAT]) or int(item.qty) < 1:
			return {}
	return p

func _read_valid(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		return {}
	return validate_save_json(FileAccess.get_file_as_string(path))

func _write_checked(path: String, raw: String) -> bool:
	var f := FileAccess.open(path, FileAccess.WRITE)
	if f == null:
		return false
	f.store_string(raw)
	f.flush()
	var err := f.get_error()
	f.close()
	return err == OK and FileAccess.get_file_as_string(path) == raw

func _commit_save(candidate: Dictionary) -> bool:
	var raw := JSON.stringify(candidate)
	if validate_save_json(raw).is_empty() or not _write_checked(SAVE_PATH + ".tmp", raw):
		return false
	if FileAccess.file_exists(SAVE_PATH):
		var old := FileAccess.get_file_as_string(SAVE_PATH)
		if not validate_save_json(old).is_empty():
			if not _write_checked(BACKUP_PATH + ".tmp", old):
				return false
			if DirAccess.rename_absolute(BACKUP_PATH + ".tmp", BACKUP_PATH) != OK:
				return false
		else:
			# Retain even malformed bytes before replacing the primary.
			var quarantine := SAVE_PATH + ".corrupt-" + str(Time.get_unix_time_from_system()) + "-" + str(Time.get_ticks_usec())
			if FileAccess.file_exists(quarantine) or DirAccess.copy_absolute(SAVE_PATH, quarantine) != OK:
				return false
	return DirAccess.rename_absolute(SAVE_PATH + ".tmp", SAVE_PATH) == OK

func load_game() -> void:
	var p := _read_valid(SAVE_PATH)
	if p.is_empty():
		p = _read_valid(BACKUP_PATH)
		recovered_backup = not p.is_empty()
	if not p.is_empty():
		state = _deep_merge(create_default_state(), p)
		recalc_vitals(false)
		return
	state = create_default_state()
	recalc_vitals(true)
	if FileAccess.file_exists(SAVE_PATH) or FileAccess.file_exists(BACKUP_PATH):
		save_locked = true
		return
	save_game()

func save_game() -> void:
	if save_locked or not _commit_save(state):
		push_warning("No se pudo guardar la partida; se conservó la copia anterior.")

func export_backup_json() -> String:
	return "" if save_locked or not combat.is_empty() else JSON.stringify(state)

func import_backup_json(raw: String) -> bool:
	if not combat.is_empty():
		return false
	var p := validate_save_json(raw)
	if p.is_empty():
		return false
	var next := _deep_merge(create_default_state(), p)
	if not _commit_save(next):
		return false
	state = next
	save_locked = false
	recovered_backup = false
	recalc_vitals(false)
	state_changed.emit()
	return true

func reset_game() -> void:
	combat = {}
	state = create_default_state()
	recalc_vitals(true)
	save_game()
	toast_message.emit("Nueva partida iniciada en la Ciudadela de la Luz.", SkeuoTheme.COL_GOLD_BRIGHT)
	state_changed.emit()

# ---------------------------------------------------------------------------
# DERIVED STATS ENGINE
# ---------------------------------------------------------------------------
func compute_derived_stats() -> Dictionary:
	var h: Dictionary = state["hero"]
	var bs: Dictionary = h["baseStats"]
	var lvl: int = int(h["level"])
	var s := {
		"str": int(bs.get("str", 10)),
		"agi": int(bs.get("agi", 9)),
		"vit": int(bs.get("vit", 12)),
		"wis": int(bs.get("wis", 9)),
		"atk": 10 + lvl * 4,
		"def": 6 + lvl * 2,
		"crit": 6,
		"dodge": 4,
		"armorPen": 0.0,
		"blockBonus": 0.0,
		"bonusHp": 0,
		"bonusMp": 0
	}

	var add_map := func(m: Dictionary, mult: float = 1.0):
		for k in m.keys():
			var v := int(round(float(m[k]) * mult))
			if k == "mp" or k == "maxMp":
				s["bonusMp"] += v
			elif k == "hp" or k == "maxHp":
				s["bonusHp"] += v
			elif s.has(k):
				s[k] += v

	# 1. Faction
	var fac: Dictionary = GameDB.get_factions().get(h.get("faction", "ogriy"), {})
	if fac.has("stats"):
		add_map.call(fac["stats"])

	# 2. 12 Equipment Slots + Runes
	var eq: Dictionary = state["equipment"]
	var durs: Dictionary = state["equipmentDurability"]
	var runes: Dictionary = state["equipmentRunes"]
	var unbreak := bool(h.get("unbreakable", false))
	for slot in eq.keys():
		var item_id := str(eq[slot])
		if item_id.is_empty():
			continue
		var it := GameDB.get_artifact(item_id)
		if it.is_empty():
			continue
		var cur_dur := int(durs.get(slot, 50))
		if (cur_dur > 0 or unbreak) and it.has("stats"):
			add_map.call(it["stats"])
		var rune_id := str(runes.get(slot, ""))
		if not rune_id.is_empty():
			var rune_it := GameDB.get_artifact(rune_id)
			if rune_it.has("runeStats"):
				add_map.call(rune_it["runeStats"])

	# 3. Active Mount
	var active_mount := str(state["mounts"].get("active", ""))
	for m in GameDB.get_mounts():
		if str(m.get("id", "")) == active_mount and m.has("stats"):
			add_map.call(m["stats"])

	# 4. Active Red Pet
	var active_pet := str(state["pets"].get("active", ""))
	for p in GameDB.get_pets():
		if str(p.get("id", "")) == active_pet:
			s["atk"] += int(p.get("bonusAtk", 0))
			s["crit"] += int(p.get("bonusCrit", 0))

	# 5. Active Disciple
	var active_disc := str(state["disciples"].get("active", ""))
	var disc_lvl := int(state["disciples"]["levels"].get(active_disc, 0))
	if disc_lvl > 0:
		for d_obj in GameDB.get_disciples():
			if str(d_obj.get("id", "")) == active_disc and d_obj.has("baseStats"):
				add_map.call(d_obj["baseStats"], float(disc_lvl))

	# 6. Professions Passive
	for pr in GameDB.get_professions():
		var pid := str(pr.get("id", ""))
		var plvl := int(state["professions"].get(pid, {}).get("level", 1))
		if pr.has("statBonus"):
			add_map.call(pr["statBonus"], float(plvl))

	# 7. Estate Buildings Passive
	for b in GameDB.get_estate_buildings():
		var bid := str(b.get("id", ""))
		var blvl := int(state["estate"].get(bid, 1))
		if b.has("statsPerLevel"):
			add_map.call(b["statsPerLevel"], float(blvl))

	# 8. Valor Rank
	var v_info := GameDB.get_valor_rank(int(h.get("valor", 0)))
	s["atk"] += int(v_info.get("bonusAtk", 0))
	s["def"] += int(v_info.get("bonusDef", 0))

	# 9. Combat Style
	var style: Dictionary = GameDB.get_combat_styles().get(h.get("combatStyle", "titan"), {})
	s["agi"] += int(style.get("agiBonus", 0))
	s["crit"] += int(style.get("critBonus", 0))
	s["dodge"] += int(style.get("dodgeBonus", 0))
	s["armorPen"] += float(style.get("armorPen", 0.0))
	s["blockBonus"] += float(style.get("blockMitigationBonus", 0.0))
	s["bonusHp"] += int(style.get("hpBonus", 0))

	s["atk"] += int(round(float(s["str"]) * 1.85))
	s["def"] += int(round(float(s["vit"]) * 1.35 + float(s["agi"]) * 0.4))
	s["atk"] = int(round(float(s["atk"]) * float(style.get("atkMult", 1.0))))
	s["def"] = int(round(float(s["def"]) * float(style.get("defMult", 1.0))))

	if h.get("injury") != null and typeof(h["injury"]) == TYPE_DICTIONARY:
		var pen := float(h["injury"].get("penaltyPct", 15))
		var mult := maxf(0.5, 1.0 - pen / 100.0)
		s["atk"] = int(round(float(s["atk"]) * mult))
		s["def"] = int(round(float(s["def"]) * mult))

	s["crit"] = mini(78, int(s["crit"]) + int(round(float(s["agi"]) * 0.65)))
	s["dodge"] = mini(60, int(s["dodge"]) + int(round(float(s["agi"]) * 0.35)))
	s["maxHp"] = 120 + lvl * 28 + int(s["vit"]) * 11 + int(s["bonusHp"])
	s["maxMp"] = 60 + lvl * 14 + int(s["wis"]) * 9 + int(s["bonusMp"])
	return s

func recalc_vitals(full_heal: bool = false) -> void:
	var d := compute_derived_stats()
	var h: Dictionary = state["hero"]
	h["maxHp"] = int(d["maxHp"])
	h["maxMp"] = int(d["maxMp"])
	if full_heal:
		h["hp"] = int(d["maxHp"])
		h["mp"] = int(d["maxMp"])
	else:
		h["hp"] = clampi(int(h["hp"]), 0, int(d["maxHp"]))
		h["mp"] = clampi(int(h["mp"]), 0, int(d["maxMp"]))

# ---------------------------------------------------------------------------
# INVENTORY, XP & CHARACTER ACTIONS
# ---------------------------------------------------------------------------
func get_item_qty(item_id: String) -> int:
	for entry in state["inventory"]:
		if str(entry.get("itemId", "")) == item_id:
			return int(entry.get("qty", 0))
	return 0

func add_item(item_id: String, qty: int = 1) -> void:
	if GameDB.get_artifact(item_id).is_empty() or qty <= 0:
		return
	for entry in state["inventory"]:
		if str(entry.get("itemId", "")) == item_id:
			entry["qty"] = int(entry["qty"]) + qty
			return
	state["inventory"].append({"itemId": item_id, "qty": qty})

func remove_item(item_id: String, qty: int = 1) -> bool:
	var inv: Array = state["inventory"]
	for i in range(inv.size()):
		if str(inv[i].get("itemId", "")) == item_id:
			if int(inv[i].get("qty", 0)) < qty:
				return false
			inv[i]["qty"] = int(inv[i]["qty"]) - qty
			if int(inv[i]["qty"]) <= 0:
				inv.remove_at(i)
			return true
	return false

func grant_xp(amount: int) -> void:
	if amount <= 0:
		return
	var h: Dictionary = state["hero"]
	if bool(h.get("antiXp", false)) or str(state["equipment"].get("ring", "")) == "anillo_anti_xp":
		toast_message.emit("Anillo Anti-XP activo: 0 XP (100% Oro y Valor)", SkeuoTheme.COL_GOLD_BRIGHT)
		return
	var ms: Dictionary = h["xpMilestones"]
	if int(ms.get("level", 0)) != int(h["level"]):
		ms = {"level": int(h["level"]), "m33": false, "m66": false}
		h["xpMilestones"] = ms

	h["xp"] = int(h["xp"]) + amount
	var ratio := float(h["xp"]) / maxf(1.0, float(h["xpNext"]))
	if ratio >= 0.3333 and not bool(ms.get("m33", false)):
		ms["m33"] = true
		var bonus33 := 150 * int(h["level"])
		h["copper"] = int(h["copper"]) + bonus33
		toast_message.emit("Hito 33.3% XP! +%s" % GameDB.format_currency(bonus33), SkeuoTheme.COL_GOLD_BRIGHT)
	if ratio >= 0.6666 and not bool(ms.get("m66", false)):
		ms["m66"] = true
		var bonus66 := 300 * int(h["level"])
		h["copper"] = int(h["copper"]) + bonus66
		toast_message.emit("Hito 66.6% XP! +%s" % GameDB.format_currency(bonus66), SkeuoTheme.COL_GOLD_BRIGHT)

	while int(h["xp"]) >= int(h["xpNext"]):
		h["xp"] = int(h["xp"]) - int(h["xpNext"])
		h["level"] = int(h["level"]) + 1
		h["xpNext"] = int(round(float(h["xpNext"]) * 1.42))
		h["unspentPoints"] = int(h["unspentPoints"]) + 3
		h["xpMilestones"] = {"level": int(h["level"]), "m33": false, "m66": false}
		recalc_vitals(true)
		AudioSynth.play_fanfare()
		AudioSynth.vibrate(70)
		toast_message.emit("ASCENSO SOLAR! Nivel %d alcanzado (+3 Puntos)!" % int(h["level"]), SkeuoTheme.COL_GOLD_BRIGHT)

func set_faction(faction_id: String) -> void:
	if not GameDB.get_factions().has(faction_id):
		return
	state["hero"]["faction"] = faction_id
	recalc_vitals(false)
	AudioSynth.play_fanfare()
	save_game()
	toast_message.emit("Faccion cambiada a %s" % str(GameDB.get_factions()[faction_id].get("name", faction_id)), SkeuoTheme.COL_GOLD_BRIGHT)
	state_changed.emit()

func set_combat_style(style_id: String) -> void:
	if not GameDB.get_combat_styles().has(style_id):
		return
	state["hero"]["combatStyle"] = style_id
	recalc_vitals(false)
	AudioSynth.play_strike()
	save_game()
	toast_message.emit("Estilo adoptado: %s" % str(GameDB.get_combat_styles()[style_id].get("name", style_id)), SkeuoTheme.COL_GOLD_BRIGHT)
	state_changed.emit()

func allocate_stat(stat_key: String) -> void:
	var h: Dictionary = state["hero"]
	if int(h.get("unspentPoints", 0)) <= 0 or not h["baseStats"].has(stat_key):
		return
	h["unspentPoints"] = int(h["unspentPoints"]) - 1
	h["baseStats"][stat_key] = int(h["baseStats"][stat_key]) + 1
	recalc_vitals(false)
	AudioSynth.play_coin()
	save_game()
	state_changed.emit()

func toggle_anti_xp() -> void:
	state["hero"]["antiXp"] = not bool(state["hero"].get("antiXp", false))
	AudioSynth.play_coin()
	save_game()
	toast_message.emit("Anillo Anti-XP: %s" % ("ON" if state["hero"]["antiXp"] else "OFF"), SkeuoTheme.COL_GOLD_BRIGHT)
	state_changed.emit()

func toggle_unbreakable() -> void:
	state["hero"]["unbreakable"] = not bool(state["hero"].get("unbreakable", false))
	AudioSynth.play_coin()
	save_game()
	toast_message.emit("Aura Inquebrantable: %s" % ("ON" if state["hero"]["unbreakable"] else "OFF"), SkeuoTheme.COL_GOLD_BRIGHT)
	state_changed.emit()

func cure_injury() -> void:
	var h: Dictionary = state["hero"]
	h["injury"] = null
	recalc_vitals(true)
	AudioSynth.play_fanfare()
	save_game()
	toast_message.emit("Enfermeria Solar: Heridas curadas y Salud/Mana al 100%.", SkeuoTheme.COL_EMERALD)
	state_changed.emit()

func travel_to(loc_id: String) -> bool:
	var dest := GameDB.get_location(loc_id)
	if dest.is_empty():
		return false
	var min_lvl := int(dest.get("minLevel", 1))
	if int(state["hero"]["level"]) < min_lvl:
		toast_message.emit("Necesitas Nivel %d para viajar a %s." % [min_lvl, str(dest.get("name", ""))], SkeuoTheme.COL_CRIMSON)
		return false
	state["world"]["currentLocation"] = loc_id
	AudioSynth.play_coin()
	save_game()
	toast_message.emit("Viajaste a %s." % str(dest.get("name", "")), SkeuoTheme.COL_GOLD_BRIGHT)
	state_changed.emit()
	return true

func use_item(item_id: String) -> void:
	var it := GameDB.get_artifact(item_id)
	if it.is_empty() or get_item_qty(item_id) <= 0:
		return
	var slot := str(it.get("slot", ""))
	var h: Dictionary = state["hero"]

	if slot == "consumable":
		remove_item(item_id, 1)
		if int(it.get("healHp", 0)) > 0:
			h["hp"] = mini(int(h["maxHp"]), int(h["hp"]) + int(it["healHp"]))
		if int(it.get("healMp", 0)) > 0:
			h["mp"] = mini(int(h["maxMp"]), int(h["mp"]) + int(it["healMp"]))
		if not combat.is_empty():
			if int(it.get("buffAtk", 0)) > 0:
				combat["buffAtk"] = int(combat.get("buffAtk", 0)) + int(it["buffAtk"])
			if int(it.get("buffDef", 0)) > 0:
				combat["buffDef"] = int(combat.get("buffDef", 0)) + int(it["buffDef"])
			combat["log"].push_front("Usaste [%s] desde el cinturon." % str(it.get("name", "")))
			combat_fx.emit("spell", "+%s" % str(it.get("name", "")).split(" ")[0], "hero", false)
		AudioSynth.play_coin()
		save_game()
		toast_message.emit("Usaste %s." % str(it.get("name", "")), SkeuoTheme.COL_EMERALD)
		state_changed.emit()
		return

	if slot == "chest":
		if get_item_qty("llave_cerrajero") <= 0:
			toast_message.emit("Necesitas 1x Ganzua de Cerrajero para abrir este cofre.", SkeuoTheme.COL_CRIMSON)
			return
		remove_item(item_id, 1)
		remove_item("llave_cerrajero", 1)
		h["copper"] = int(h["copper"]) + 380
		h["diamonds"] = int(h["diamonds"]) + 2
		add_item("fragmento_eltico", 1)
		AudioSynth.play_fanfare()
		save_game()
		toast_message.emit("Cofre abierto! +3p 80c, +2 Diamantes y 1x Fragmento Eltico.", SkeuoTheme.COL_GOLD_BRIGHT)
		state_changed.emit()
		return

	if state["equipment"].has(slot):
		var min_lvl := int(it.get("minLevel", 1))
		if int(h["level"]) < min_lvl:
			toast_message.emit("Necesitas Nivel %d para equipar %s." % [min_lvl, str(it.get("name", ""))], SkeuoTheme.COL_CRIMSON)
			return
		remove_item(item_id, 1)
		var prev := str(state["equipment"][slot])
		if not prev.is_empty():
			add_item(prev, 1)
		state["equipment"][slot] = item_id
		state["equipmentDurability"][slot] = int(it.get("maxDurability", 60))
		recalc_vitals(false)
		AudioSynth.play_strike()
		save_game()
		toast_message.emit("Equipaste %s." % str(it.get("name", "")), SkeuoTheme.COL_GOLD_BRIGHT)
		state_changed.emit()

func unequip_slot(slot: String) -> void:
	if not state["equipment"].has(slot):
		return
	var item_id := str(state["equipment"][slot])
	if item_id.is_empty():
		return
	state["equipment"][slot] = ""
	add_item(item_id, 1)
	recalc_vitals(false)
	AudioSynth.play_coin()
	save_game()
	state_changed.emit()

func repair_all_equipment() -> void:
	var cost := 120
	if int(state["hero"]["copper"]) < cost:
		toast_message.emit("Necesitas 1p 20c para reparar todo tu equipo.", SkeuoTheme.COL_CRIMSON)
		return
	state["hero"]["copper"] = int(state["hero"]["copper"]) - cost
	for slot in state["equipment"].keys():
		var item_id := str(state["equipment"][slot])
		var it := GameDB.get_artifact(item_id)
		state["equipmentDurability"][slot] = int(it.get("maxDurability", 60))
	recalc_vitals(false)
	AudioSynth.play_fanfare()
	save_game()
	toast_message.emit("Las 12 piezas de armadura fueron reparadas al 100%.", SkeuoTheme.COL_EMERALD)
	state_changed.emit()

func buy_item(item_id: String) -> bool:
	var it := GameDB.get_artifact(item_id)
	if it.is_empty():
		return false
	var price := int(it.get("price", 100))
	if int(state["hero"]["copper"]) < price:
		toast_message.emit("Monedas insuficientes para adquirir %s." % str(it.get("name", "")), SkeuoTheme.COL_CRIMSON)
		return false
	state["hero"]["copper"] = int(state["hero"]["copper"]) - price
	add_item(item_id, 1)
	AudioSynth.play_coin()
	save_game()
	toast_message.emit("Compraste %s." % str(it.get("name", "")), SkeuoTheme.COL_GOLD_BRIGHT)
	state_changed.emit()
	return true

func sell_item(item_id: String) -> void:
	var it := GameDB.get_artifact(item_id)
	if it.is_empty() or not remove_item(item_id, 1):
		return
	var val := maxi(10, int(int(it.get("price", 20)) * 0.5))
	state["hero"]["copper"] = int(state["hero"]["copper"]) + val
	AudioSynth.play_coin()
	save_game()
	toast_message.emit("Vendiste 1x %s por %s." % [str(it.get("name", "")), GameDB.format_currency(val)], SkeuoTheme.COL_GOLD_BRIGHT)
	state_changed.emit()

func harvest_node(node_data: Dictionary) -> void:
	state["world"]["harvestCount"] = int(state["world"].get("harvestCount", 0)) + 1
	var prof_id := str(node_data.get("prof", "mineria"))
	var tier := int(node_data.get("tier", 1))
	var prof: Dictionary = state["professions"].get(prof_id, {"level": 1, "xp": 0})
	prof["xp"] = int(prof["xp"]) + 20
	if int(prof["xp"]) >= int(prof["level"]) * 50:
		prof["xp"] = int(prof["xp"]) - int(prof["level"]) * 50
		prof["level"] = int(prof["level"]) + 1
	state["professions"][prof_id] = prof

	var drop_map := {1: "lingote_bronce", 2: "hoja_solar", 3: "cristal_luminita", 4: "runa_solar", 5: "nucleo_eclipse"}
	var reward_id: String = drop_map.get(tier, "hoja_solar")
	add_item(reward_id, 2)
	grant_xp(22 * tier)
	AudioSynth.play_coin()
	AudioSynth.vibrate(25)
	save_game()
	toast_message.emit("Recolectaste 2x %s (+%d XP)" % [str(GameDB.get_artifact(reward_id).get("name", reward_id)), 22 * tier], SkeuoTheme.COL_EMERALD)
	state_changed.emit()

# ---------------------------------------------------------------------------
# 3-ZONE TACTICAL COMBAT ENGINE (DWAR / BG3 / DIABLO II)
# ---------------------------------------------------------------------------
func start_combat(creature_id: String) -> bool:
	var cr := GameDB.get_creature(creature_id)
	if cr.is_empty():
		return false
	recalc_vitals(false)
	var h: Dictionary = state["hero"]
	if int(h["hp"]) < 30:
		h["hp"] = int(round(float(h["maxHp"]) * 0.6))

	var enemy := cr.duplicate(true)
	enemy["maxHp"] = int(cr.get("hp", 100))
	enemy["currentHp"] = int(cr.get("hp", 100))

	combat = {
		"turn": 1,
		"stance": "guardia_solar",
		"attackZone": "head",
		"defendZone": "torso",
		"comboChain": [],
		"readySuperBlow": {},
		"buffAtk": 0,
		"buffDef": 0,
		"enemyBleedTurns": 0,
		"enemyStunned": false,
		"summonedMorok": {},
		"stats": {"dmgDealt": 0, "dmgTaken": 0, "dmgMitigated": 0, "superBlowsUsed": 0, "spellsCast": 0},
		"enemy": enemy,
		"log": ["Combate tactico iniciado contra %s (Nv.%d)!" % [str(enemy["name"]), int(enemy["level"])]]
	}
	AudioSynth.play_strike()
	combat_started.emit()
	state_changed.emit()
	return true

func set_combat_stance(stance_id: String) -> void:
	if combat.is_empty():
		return
	combat["stance"] = stance_id
	combat["log"].push_front("Postura cambiada a [%s]." % stance_id)
	AudioSynth.play_coin()
	state_changed.emit()

func cast_combat_spell(spell_id: String) -> void:
	if combat.is_empty():
		return
	var sp: Dictionary = {}
	for candidate in GameDB.get_spells():
		if str(candidate.get("id", "")) == spell_id:
			sp = candidate
			break
	if sp.is_empty():
		return
	var h: Dictionary = state["hero"]
	var mp_cost := int(sp.get("mpCost", 20))
	if int(h["mp"]) < mp_cost:
		toast_message.emit("Mana insuficiente (%d MP requeridos)." % mp_cost, SkeuoTheme.COL_CRIMSON)
		return

	h["mp"] = maxi(0, int(h["mp"]) - mp_cost)
	var d := compute_derived_stats()
	var en: Dictionary = combat["enemy"]
	combat["stats"]["spellsCast"] = int(combat["stats"]["spellsCast"]) + 1
	var sp_type := str(sp.get("type", "damage"))

	if sp_type == "buff_heal":
		var heal_amt := int(round(float(h["maxHp"]) * float(sp.get("healPct", 0.25))))
		h["hp"] = mini(int(h["maxHp"]), int(h["hp"]) + heal_amt)
		combat["buffDef"] = int(combat["buffDef"]) + int(sp.get("buffDef", 24))
		AudioSynth.play_fanfare()
		combat_fx.emit("spell", "+%d HP" % heal_amt, "hero", true)
		combat["log"].push_front("Hechizo [%s]: +%d HP y +%d DEF." % [str(sp["name"]), heal_amt, int(sp.get("buffDef", 24))])
	else:
		var spell_power := float(d["atk"]) + float(d["wis"]) * 1.6 + float(combat["buffAtk"])
		var dmg := maxi(22, int(round(spell_power * float(sp.get("mult", 1.5)) - float(en.get("def", 10)) * 0.25)))
		en["currentHp"] = maxi(0, int(en["currentHp"]) - dmg)
		combat["stats"]["dmgDealt"] = int(combat["stats"]["dmgDealt"]) + dmg
		if sp_type == "lifesteal":
			var drain := int(round(float(dmg) * float(sp.get("drainRatio", 0.55))))
			h["hp"] = mini(int(h["maxHp"]), int(h["hp"]) + drain)
		if int(sp.get("bleedTurns", 0)) > 0:
			combat["enemyBleedTurns"] = maxi(int(combat["enemyBleedTurns"]), int(sp["bleedTurns"]))
		if int(sp.get("buffAtk", 0)) > 0:
			combat["buffAtk"] = int(combat["buffAtk"]) + int(sp["buffAtk"])
		AudioSynth.play_spell()
		AudioSynth.vibrate(45)
		combat_fx.emit("spell", "-%d" % dmg, "enemy", true)
		combat["log"].push_front("Hechizo [%s]: %d dano arcano sobre %s!" % [str(sp["name"]), dmg, str(en["name"])])
		if int(en["currentHp"]) <= 0:
			_handle_victory()
			return
	save_game()
	state_changed.emit()

func summon_morok() -> void:
	if combat.is_empty() or not combat["summonedMorok"].is_empty():
		return
	var active_m := str(state["mounts"].get("active", "corcel_alba"))
	var m_obj: Dictionary = GameDB.get_mounts()[0]
	for m in GameDB.get_mounts():
		if str(m.get("id", "")) == active_m:
			m_obj = m
			break
	combat["summonedMorok"] = {
		"name": str(m_obj.get("name", "Corcel Solar")),
		"hp": int(m_obj.get("summonHp", 160)),
		"dmg": int(m_obj.get("summonDmg", 26))
	}
	AudioSynth.play_fanfare()
	combat_fx.emit("super", "MOROK!", "hero", true)
	combat["log"].push_front("Invocaste a [%s] en combate (%d HP)!" % [combat["summonedMorok"]["name"], combat["summonedMorok"]["hp"]])
	state_changed.emit()

func execute_combat_turn() -> void:
	if combat.is_empty():
		return
	var h: Dictionary = state["hero"]
	var d := compute_derived_stats()
	var en: Dictionary = combat["enemy"]
	var zones := ["head", "torso", "legs"]
	var z_names := {"head": "Cabeza", "torso": "Torso", "legs": "Piernas"}

	var stance_obj: Dictionary = GameDB.get_stances()[0]
	for s in GameDB.get_stances():
		if str(s.get("id", "")) == str(combat["stance"]):
			stance_obj = s
			break

	var enemy_atk_zone: String = zones[randi() % 3]
	var enemy_def_zone: String = zones[randi() % 3]
	var atk_zone := str(combat["attackZone"])
	var def_zone := str(combat["defendZone"])

	var chain: Array = combat["comboChain"]
	chain.append(atk_zone)
	if chain.size() > 3:
		chain.pop_front()

	var active_super: Dictionary = {}
	if chain.size() == 3:
		for sb in GameDB.get_super_blows():
			var seq: Array = sb.get("sequence", [])
			if seq.size() == 3 and seq[0] == chain[0] and seq[1] == chain[1] and seq[2] == chain[2]:
				active_super = sb
				break

	var mult := (float(active_super.get("mult", 1.0)) if not active_super.is_empty() else 1.0) * float(stance_obj.get("atkMod", 1.0))
	var hero_atk := float(d["atk"]) + float(combat["buffAtk"])
	var eff_def := float(en.get("def", 8)) * (0.2 if str(active_super.get("bonusEffect", "")) == "armor_break" else maxf(0.2, 0.52 - float(d["armorPen"])))
	var raw_dmg := maxf(14.0, hero_atk * mult - eff_def)

	var enemy_blocked := (enemy_def_zone == atk_zone) and str(active_super.get("bonusEffect", "")) != "armor_break"
	if enemy_blocked:
		raw_dmg *= 0.58

	var total_crit := int(d["crit"]) + int(stance_obj.get("critBonus", 0))
	var is_crit := (randf() * 100.0 < float(total_crit)) or not active_super.is_empty()
	if is_crit and active_super.is_empty():
		raw_dmg *= 1.58

	var final_dmg := int(round(raw_dmg))
	en["currentHp"] = maxi(0, int(en["currentHp"]) - final_dmg)
	combat["stats"]["dmgDealt"] = int(combat["stats"]["dmgDealt"]) + final_dmg

	if not active_super.is_empty():
		AudioSynth.play_super_blow()
		AudioSynth.vibrate(65)
		combat["comboChain"] = []
		combat["readySuperBlow"] = {}
		combat["stats"]["superBlowsUsed"] = int(combat["stats"]["superBlowsUsed"]) + 1
		combat_fx.emit("super", "%s -%d!" % [str(active_super["name"]).to_upper(), final_dmg], "enemy", true)
		combat["log"].push_front("SUPER-GOLPE [%s]! %d dano devastador!" % [str(active_super["name"]), final_dmg])
		var be := str(active_super.get("bonusEffect", ""))
		if be == "bleed" or be == "bleed_lifesteal":
			combat["enemyBleedTurns"] = 2
		if be == "stun":
			combat["enemyStunned"] = true
		if be == "lifesteal" or be == "bleed_lifesteal":
			var drain := int(round(float(final_dmg) * 0.35))
			h["hp"] = mini(int(h["maxHp"]), int(h["hp"]) + drain)
	else:
		_update_ready_super_blow()
		AudioSynth.play_strike()
		AudioSynth.vibrate(35 if is_crit else 18)
		combat_fx.emit("slash", ("CRITICO -%d" % final_dmg) if is_crit else ("-%d" % final_dmg), "enemy", is_crit)
		combat["log"].push_front("T%d: Atacas %s -> %d dano%s%s." % [
			int(combat["turn"]), z_names[atk_zone], final_dmg,
			" (CRITICO!)" if is_crit else "",
			" [Bloqueado]" if enemy_blocked else ""
		])

	# Companion Assists (Morok, Disciple, Red Pet)
	if not combat["summonedMorok"].is_empty() and int(combat["summonedMorok"].get("hp", 0)) > 0 and int(en["currentHp"]) > 0:
		var mdmg := int(combat["summonedMorok"]["dmg"])
		en["currentHp"] = maxi(0, int(en["currentHp"]) - mdmg)
		combat["log"].push_front("%s embiste por +%d dano." % [combat["summonedMorok"]["name"], mdmg])

	if int(combat["enemyBleedTurns"]) > 0 and int(en["currentHp"]) > 0:
		var bdmg := 18 + int(h["level"]) * 4
		en["currentHp"] = maxi(0, int(en["currentHp"]) - bdmg)
		combat["enemyBleedTurns"] = int(combat["enemyBleedTurns"]) - 1
		combat["log"].push_front("Hemorragia Luminosa abrasa por %d dano." % bdmg)

	if int(en["currentHp"]) <= 0:
		_handle_victory()
		return

	# Enemy Counter-Attack
	var dodge_chance := mini(65, int(d["dodge"]) + int(stance_obj.get("dodgeChance", 0)))
	if randf() * 100.0 < float(dodge_chance):
		combat_fx.emit("slash", "ESQUIVADO!", "hero", false)
		combat["log"].push_front("Esquivas el golpe enemigo a tu %s!" % z_names[enemy_atk_zone])
	else:
		var hero_def := float(int(d["def"]) + int(combat["buffDef"])) * float(stance_obj.get("defMod", 1.0))
		var en_raw := maxf(8.0, float(en.get("atk", 15)) - hero_def * 0.48)
		if bool(combat["enemyStunned"]):
			en_raw *= 0.55
			combat["enemyStunned"] = false
		var hero_blocked := (def_zone == enemy_atk_zone)
		if hero_blocked:
			var bf := maxf(0.22, float(stance_obj.get("blockMod", 0.44)) - float(d["blockBonus"]))
			en_raw *= bf
		if not combat["summonedMorok"].is_empty() and int(combat["summonedMorok"].get("hp", 0)) > 0:
			var absorbed := int(round(en_raw * 0.35))
			en_raw -= float(absorbed)
			combat["summonedMorok"]["hp"] = maxi(0, int(combat["summonedMorok"]["hp"]) - absorbed)
		var final_en_dmg := maxi(4, int(round(en_raw)))
		h["hp"] = maxi(0, int(h["hp"]) - final_en_dmg)
		combat_fx.emit("slash", ("BLOQ -%d" % final_en_dmg) if hero_blocked else ("-%d" % final_en_dmg), "hero", false)
		combat["log"].push_front("%s golpea tu %s -> %d dano%s." % [
			str(en["name"]), z_names[enemy_atk_zone], final_en_dmg,
			" (Bloqueo!)" if hero_blocked else ""
		])

	if int(h["hp"]) <= 0:
		var enemy_name := str(en["name"])
		if int(en.get("level", 1)) >= 2:
			h["injury"] = {"id": "fractura_guerra", "name": "Fractura de Guerra", "penaltyPct": 15}
		combat = {}
		recalc_vitals(true)
		save_game()
		toast_message.emit("Has caido ante %s. Salud restaurada en la Ciudadela." % enemy_name, SkeuoTheme.COL_CRIMSON)
		combat_ended.emit(false, enemy_name)
		state_changed.emit()
		return

	combat["turn"] = int(combat["turn"]) + 1
	save_game()
	state_changed.emit()

func _update_ready_super_blow() -> void:
	var chain: Array = combat["comboChain"]
	combat["readySuperBlow"] = {}
	if chain.size() == 2:
		for sb in GameDB.get_super_blows():
			var seq: Array = sb.get("sequence", [])
			if seq.size() == 3 and seq[0] == chain[0] and seq[1] == chain[1]:
				combat["readySuperBlow"] = sb
				break

func _handle_victory() -> void:
	var en: Dictionary = combat["enemy"]
	var enemy_name := str(en.get("name", "Enemigo"))
	var h: Dictionary = state["hero"]
	var w: Dictionary = state["world"]
	AudioSynth.play_fanfare()
	AudioSynth.vibrate(80)

	h["copper"] = int(h["copper"]) + int(en.get("copper", 150))
	var valor_gain := 120 if bool(en.get("isBoss", false)) else (45 if bool(en.get("isElite", false)) else 18)
	h["valor"] = int(h["valor"]) + valor_gain
	w["totalKills"] = int(w.get("totalKills", 0)) + 1
	var loc_id := str(en.get("loc", w["currentLocation"]))
	w["killsByLoc"][loc_id] = int(w["killsByLoc"].get(loc_id, 0)) + 1
	w["killsByCreature"][str(en.get("id", ""))] = int(w["killsByCreature"].get(str(en.get("id", "")), 0)) + 1
	if bool(en.get("isBoss", false)) or bool(en.get("isElite", false)):
		w["bossesDefeated"][str(en.get("id", ""))] = true

	var drops_txt: Array = []
	for drop_id in en.get("drops", []):
		if bool(en.get("isBoss", false)) or randf() < 0.65:
			add_item(str(drop_id), 1)
			var art := GameDB.get_artifact(str(drop_id))
			if not art.is_empty():
				drops_txt.append(str(art["name"]))

	grant_xp(int(en.get("xp", 40)))
	combat = {}
	save_game()
	var msg := "VICTORIA vs %s! +%d XP, +%d Valor, +%s" % [
		enemy_name, int(en.get("xp", 40)), valor_gain, GameDB.format_currency(int(en.get("copper", 150)))
	]
	if not drops_txt.is_empty():
		msg += " | Botin: " + ", ".join(drops_txt)
	toast_message.emit(msg, SkeuoTheme.COL_GOLD_BRIGHT)
	combat_ended.emit(true, enemy_name)
	state_changed.emit()

func flee_combat() -> void:
	if combat.is_empty():
		return
	var en_name := str(combat["enemy"].get("name", ""))
	combat = {}
	save_game()
	toast_message.emit("Te retiraste del combate a la estancia.", SkeuoTheme.COL_TEXT_MUTED)
	combat_ended.emit(false, en_name)
	state_changed.emit()

# ---------------------------------------------------------------------------
# KINGDOM SYSTEMS: QUESTS, ELTIC CUBE, GROTTO, BATTLEFIELDS, TAVERN, PROMOS
# ---------------------------------------------------------------------------
func get_quest_progress(q: Dictionary) -> int:
	var w: Dictionary = state["world"]
	var qt := str(q.get("type", "any_kills"))
	var target := int(q.get("targetCount", 1))
	if qt == "any_kills":
		return mini(target, int(w.get("totalKills", 0)))
	if qt == "loc_kills":
		return mini(target, int(w["killsByLoc"].get(str(q.get("targetLoc", "")), 0)))
	if qt == "creature_id":
		return mini(target, int(w["killsByCreature"].get(str(q.get("targetId", "")), 0)))
	return 0

func claim_quest(quest_id: String) -> void:
	for q in GameDB.get_quests():
		if str(q.get("id", "")) == quest_id:
			if bool(state["questsClaimed"].get(quest_id, false)):
				return
			if get_quest_progress(q) < int(q.get("targetCount", 1)):
				return
			state["questsClaimed"][quest_id] = true
			state["hero"]["copper"] = int(state["hero"]["copper"]) + int(q.get("rewardCopper", 200))
			var ri := str(q.get("rewardItem", ""))
			if not ri.is_empty():
				add_item(ri, 1)
			grant_xp(int(q.get("rewardXp", 50)))
			AudioSynth.play_fanfare()
			save_game()
			toast_message.emit("Mision cumplida: %s!" % str(q.get("title", "")), SkeuoTheme.COL_GOLD_BRIGHT)
			state_changed.emit()
			return

func transmute_cube(recipe_id: String) -> void:
	for rec in GameDB.get_cube_recipes():
		if str(rec.get("id", "")) == recipe_id:
			var cost := int(rec.get("copperCost", 200))
			if int(state["hero"]["copper"]) < cost:
				toast_message.emit("Monedas insuficientes para el Cubo Eltico.", SkeuoTheme.COL_CRIMSON)
				return
			for ing in rec.get("ingredients", []):
				if get_item_qty(str(ing["itemId"])) < int(ing["qty"]):
					toast_message.emit("Te faltan ingredientes para esta transmutacion.", SkeuoTheme.COL_CRIMSON)
					return
			state["hero"]["copper"] = int(state["hero"]["copper"]) - cost
			for ing in rec.get("ingredients", []):
				remove_item(str(ing["itemId"]), int(ing["qty"]))
			add_item(str(rec["resultId"]), int(rec.get("resultQty", 1)))
			AudioSynth.play_fanfare()
			save_game()
			toast_message.emit("Cubo Eltico: Sintetizaste %s!" % str(GameDB.get_artifact(str(rec["resultId"])).get("name", "")), SkeuoTheme.COL_EMERALD)
			state_changed.emit()
			return

func run_instance(inst_id: String) -> void:
	for inst in GameDB.get_instances():
		if str(inst.get("id", "")) == inst_id:
			var h: Dictionary = state["hero"]
			if int(h["level"]) < int(inst.get("minLevel", 1)):
				toast_message.emit("Requiere Nivel %d." % int(inst["minLevel"]), SkeuoTheme.COL_CRIMSON)
				return
			h["diamonds"] = int(h["diamonds"]) + int(inst.get("diamondReward", 5))
			h["copper"] = int(h["copper"]) + int(inst.get("copperReward", 500))
			for did in inst.get("drops", []):
				add_item(str(did), 1)
			grant_xp(int(inst.get("xpReward", 100)))
			AudioSynth.play_fanfare()
			save_game()
			toast_message.emit("Completaste %s! +%d Diamantes y botin epico!" % [str(inst["name"]), int(inst.get("diamondReward", 5))], SkeuoTheme.COL_GOLD_BRIGHT)
			state_changed.emit()
			return

func play_battlefield(bf_id: String) -> void:
	for bf in GameDB.get_battlefields():
		if str(bf.get("id", "")) == bf_id:
			var h: Dictionary = state["hero"]
			if int(h["level"]) < int(bf.get("minLevel", 1)):
				toast_message.emit("Requiere Nivel %d." % int(bf["minLevel"]), SkeuoTheme.COL_CRIMSON)
				return
			h["valor"] = int(h["valor"]) + int(bf.get("valorReward", 180))
			h["trophyCoins"] = int(h["trophyCoins"]) + int(bf.get("trophyReward", 3))
			h["copper"] = int(h["copper"]) + int(bf.get("copperReward", 450))
			state["world"]["battlefieldWins"] = int(state["world"].get("battlefieldWins", 0)) + 1
			AudioSynth.play_fanfare()
			save_game()
			toast_message.emit("Victoria en %s! +%d Valor y +%d Trofeos!" % [str(bf["name"]), int(bf["valorReward"]), int(bf["trophyReward"])], SkeuoTheme.COL_GOLD_BRIGHT)
			state_changed.emit()
			return

func play_tavern_dice(bet: int) -> String:
	var h: Dictionary = state["hero"]
	if int(h["copper"]) < bet:
		return "Monedas insuficientes para apostar."
	h["copper"] = int(h["copper"]) - bet
	state["reputations"]["katala_tahur"] = mini(3000, int(state["reputations"].get("katala_tahur", 0)) + 25)
	var d1 := randi_range(1, 6)
	var d2 := randi_range(1, 6)
	var d3 := randi_range(1, 6)
	var msg := ""
	if d1 == d2 and d2 == d3:
		h["copper"] = int(h["copper"]) + bet * 3
		add_item("fragmento_eltico", 1)
		AudioSynth.play_fanfare()
		msg = "TRIPLE SOLAR [%d-%d-%d]! Ganas %s y 1x Fragmento Eltico!" % [d1, d2, d3, GameDB.format_currency(bet * 3)]
	elif d1 + d2 + d3 >= 11:
		h["copper"] = int(h["copper"]) + bet * 2
		AudioSynth.play_coin()
		msg = "Victoria [%d-%d-%d = %d]! Ganas %s (+25 Rep. Tahur)." % [d1, d2, d3, d1 + d2 + d3, GameDB.format_currency(bet * 2)]
	else:
		AudioSynth.play_strike()
		msg = "Tirada [%d-%d-%d = %d]. La casa gana (+25 Rep. Tahur)." % [d1, d2, d3, d1 + d2 + d3]
	save_game()
	state_changed.emit()
	return msg

func redeem_promocode(raw_code: String) -> String:
	var code := raw_code.strip_edges().to_upper()
	var promos := GameDB.get_promocodes()
	if not promos.has(code):
		return "Promocodigo invalido."
	if state["claimedPromocodes"].has(code):
		return "Este promocodigo ya fue canjeado."
	var p: Dictionary = promos[code]
	state["claimedPromocodes"].append(code)
	state["hero"]["copper"] = int(state["hero"]["copper"]) + int(p.get("copper", 0))
	state["hero"]["diamonds"] = int(state["hero"]["diamonds"]) + int(p.get("diamonds", 0))
	state["hero"]["rubies"] = int(state["hero"]["rubies"]) + int(p.get("rubies", 0))
	for item_entry in p.get("items", []):
		add_item(str(item_entry["itemId"]), int(item_entry.get("qty", 1)))
	AudioSynth.play_fanfare()
	save_game()
	state_changed.emit()
	return "Canjeado [%s]: +%d Diamantes, +%d Rubies y reliquias!" % [code, int(p.get("diamonds", 0)), int(p.get("rubies", 0))]
