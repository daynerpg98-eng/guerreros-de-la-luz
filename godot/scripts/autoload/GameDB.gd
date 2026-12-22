extends Node

## Static Game Database Autoload — loads res://data/game_db.json exported from Guerreros de la LUZ.

var data: Dictionary = {}
var _tex_cache: Dictionary = {}

const RARITY_COLORS: Dictionary = {
	"common": Color(0.62, 0.56, 0.46),
	"uncommon": Color(0.31, 0.84, 0.47),
	"rare": Color(0.29, 0.75, 0.94),
	"epic": Color(0.75, 0.45, 0.98),
	"legendary": Color(0.96, 0.82, 0.41)
}

const COMBAT_SPRITE_PATHS: Dictionary = {
	"hero_ogriy": "res://assets/combat/hero_paladin.jpg",
	"hero_khair": "res://assets/combat/hero_magmar.jpg",
	"creature_beast": "res://assets/combat/creature_beast.jpg",
	"creature_colossus": "res://assets/combat/creature_colossus.jpg",
	"creature_inquisitor": "res://assets/combat/creature_inquisitor.jpg",
	"creature_dragon": "res://assets/combat/creature_dragon.jpg"
}

func _ready() -> void:
	_load_database()

func _load_database() -> void:
	var file := FileAccess.open("res://data/game_db.json", FileAccess.READ)
	if file == null:
		push_error("GameDB: Failed to open res://data/game_db.json")
		return
	var text := file.get_as_text()
	file.close()
	var parsed = JSON.parse_string(text)
	if typeof(parsed) == TYPE_DICTIONARY:
		data = parsed
	else:
		push_error("GameDB: Invalid JSON in res://data/game_db.json")

func get_texture(rel_or_res_path: String) -> Texture2D:
	if rel_or_res_path.is_empty():
		return null
	var full_path := rel_or_res_path if rel_or_res_path.begins_with("res://") else "res://" + rel_or_res_path
	if _tex_cache.has(full_path):
		return _tex_cache[full_path]
	if ResourceLoader.exists(full_path):
		var tex: Texture2D = load(full_path)
		_tex_cache[full_path] = tex
		return tex
	return null

func get_hero_combat_texture(faction: String) -> Texture2D:
	var key := "hero_khair" if faction == "khair" else "hero_ogriy"
	return get_texture(COMBAT_SPRITE_PATHS[key])

func get_creature_combat_path(enemy: Dictionary) -> String:
	var id := str(enemy.get("id", "")).to_lower()
	var ctype := str(enemy.get("type", "")).to_lower()
	if id.contains("vorathax") or id.contains("malakor") or id.contains("leviatan") \
		or id.contains("mirmidon") or id.contains("caballero_ceniza") \
		or ctype.contains("drag") or ctype.contains("supremo") or ctype.contains("magma"):
		return COMBAT_SPRITE_PATHS["creature_dragon"]
	if id.contains("krystallos") or id.contains("golem") or id.contains("maniqui") \
		or id.contains("elemental") or id.contains("serafin") or id.contains("escorpion") \
		or id.contains("devorador") or ctype.contains("constructo") or ctype.contains("coloso"):
		return COMBAT_SPRITE_PATHS["creature_colossus"]
	if id.contains("espectro") or id.contains("sylvaris") or id.contains("inquisidor") \
		or id.contains("vaelen") or id.contains("sirena") or id.contains("centinela") \
		or ctype.contains("espectro") or ctype.contains("custodio") or bool(enemy.get("isPvp", false)):
		return COMBAT_SPRITE_PATHS["creature_inquisitor"]
	return COMBAT_SPRITE_PATHS["creature_beast"]

func get_creature_combat_texture(enemy: Dictionary) -> Texture2D:
	return get_texture(get_creature_combat_path(enemy))

func get_locations() -> Array:
	return data.get("LOCATIONS", [])

func get_location(loc_id: String) -> Dictionary:
	for loc in get_locations():
		if str(loc.get("id", "")) == loc_id:
			return loc
	var locs := get_locations()
	return locs[0] if locs.size() > 0 else {}

func get_npcs() -> Dictionary:
	return data.get("NPCS", {})

func get_npc(npc_id: String) -> Dictionary:
	return get_npcs().get(npc_id, {})

func get_creatures() -> Array:
	return data.get("CREATURES", [])

func get_creature(creature_id: String) -> Dictionary:
	for c in get_creatures():
		if str(c.get("id", "")) == creature_id:
			return c
	return {}

func get_creatures_in_location(loc_id: String) -> Array:
	var result: Array = []
	for c in get_creatures():
		if str(c.get("loc", "")) == loc_id:
			result.append(c)
	return result

func get_artifacts() -> Dictionary:
	return data.get("ARTIFACTS", {})

func get_artifact(item_id: String) -> Dictionary:
	return get_artifacts().get(item_id, {})

func get_super_blows() -> Array:
	return data.get("SUPER_BLOWS", [])

func get_spells() -> Array:
	return data.get("MAGIC_SPELLS", [])

func get_stances() -> Array:
	return data.get("COMBAT_STANCES", [])

func get_factions() -> Dictionary:
	return data.get("FACTIONS", {})

func get_combat_styles() -> Dictionary:
	return data.get("COMBAT_STYLES", {})

func get_professions() -> Array:
	return data.get("PROFESSIONS", [])

func get_mounts() -> Array:
	return data.get("MOUNTS", [])

func get_pets() -> Array:
	return data.get("PETS", [])

func get_disciples() -> Array:
	return data.get("DISCIPLES", [])

func get_battlefields() -> Array:
	return data.get("BATTLEFIELDS", [])

func get_instances() -> Array:
	return data.get("INSTANCES", [])

func get_estate_buildings() -> Array:
	return data.get("ESTATE_BUILDINGS", [])

func get_quests() -> Array:
	return data.get("QUESTS", [])

func get_cube_recipes() -> Array:
	return data.get("CUBE_RECIPES", [])

func get_promocodes() -> Dictionary:
	return data.get("PROMOCODES", {})

func get_ai_warriors() -> Array:
	return data.get("AI_WARRIORS", [])

func get_rarity_color(rarity: String) -> Color:
	return RARITY_COLORS.get(rarity, RARITY_COLORS["common"])

func format_currency(total_copper: int) -> String:
	var c: int = max(0, total_copper)
	var gold: int = int(c / 10000)
	var silver: int = int((c % 10000) / 100)
	var copper: int = c % 100
	var parts: Array = []
	if gold > 0:
		parts.append("%do" % gold)
	if silver > 0 or gold > 0:
		parts.append("%dp" % silver)
	parts.append("%dc" % copper)
	return " ".join(parts)

func get_valor_rank(valor_points: int) -> Dictionary:
	var ranks: Array = data.get("VALOR_RANKS", [])
	if ranks.is_empty():
		return {"rank": 1, "title": "Recluta", "valor": valor_points, "nextMin": 250, "pct": 0, "bonusAtk": 0, "bonusDef": 0}
	var v: int = max(0, valor_points)
	var cur: Dictionary = ranks[0]
	var nxt: Dictionary = ranks[1] if ranks.size() > 1 else {}
	for i in range(ranks.size()):
		if v >= int(ranks[i].get("minValor", 0)):
			cur = ranks[i]
			nxt = ranks[i + 1] if i + 1 < ranks.size() else {}
	var prev_min: int = int(cur.get("minValor", 0))
	var next_min: int = int(nxt.get("minValor", prev_min + 2000)) if not nxt.is_empty() else prev_min + 2000
	var pct: int = clampi(int(round(float(v - prev_min) / maxf(1.0, float(next_min - prev_min)) * 100.0)), 0, 100)
	var out := cur.duplicate(true)
	out["valor"] = v
	out["nextMin"] = next_min
	out["pct"] = pct
	return out
