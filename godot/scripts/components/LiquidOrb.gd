class_name LiquidOrb
extends Control

## 3D Liquid Crystal Orb Widget (Vida Crimson / Mana Sapphire) using GLSL shader

var _rect: ColorRect
var _mat: ShaderMaterial
var _tag_lbl: Label
var _val_lbl: Label
var _current_ratio: float = 1.0
var _tween: Tween

func setup(title_text: String, is_mana: bool = false, orb_size: float = 68.0) -> void:
	custom_minimum_size = Vector2(orb_size, orb_size)
	size_flags_vertical = Control.SIZE_SHRINK_CENTER

	_rect = ColorRect.new()
	_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE

	var sh: Shader = load("res://shaders/liquid_orb.gdshader")
	_mat = ShaderMaterial.new()
	_mat.shader = sh
	if is_mana:
		_mat.set_shader_parameter("liquid_color_top", Color(0.22, 0.78, 1.0, 1.0))
		_mat.set_shader_parameter("liquid_color_bottom", Color(0.02, 0.14, 0.28, 1.0))
	else:
		_mat.set_shader_parameter("liquid_color_top", Color(1.0, 0.26, 0.21, 1.0))
		_mat.set_shader_parameter("liquid_color_bottom", Color(0.36, 0.02, 0.01, 1.0))
	_mat.set_shader_parameter("fill_level", 1.0)
	_rect.material = _mat
	add_child(_rect)

	# 4 Corner Gems (Ruby for Life, Sapphire for Mana)
	var gem_col := Color("#4ac0f0") if is_mana else Color("#ff4b3e")
	var offsets := [
		Vector2(2, 2),
		Vector2(orb_size - 11, 2),
		Vector2(2, orb_size - 11),
		Vector2(orb_size - 11, orb_size - 11)
	]
	for pos in offsets:
		var gem := Panel.new()
		gem.position = pos
		gem.size = Vector2(9, 9)
		gem.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var gsb := StyleBoxFlat.new()
		gsb.bg_color = gem_col
		gsb.border_color = SkeuoTheme.COL_GOLD_BRIGHT
		gsb.set_border_width_all(1)
		gsb.set_corner_radius_all(5)
		gem.add_theme_stylebox_override("panel", gsb)
		add_child(gem)

	var vbox := VBoxContainer.new()
	vbox.set_anchors_preset(Control.PRESET_FULL_RECT)
	vbox.alignment = BoxContainer.ALIGNMENT_CENTER
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_theme_constant_override("separation", 0)
	add_child(vbox)

	_tag_lbl = Label.new()
	_tag_lbl.text = title_text
	_tag_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_tag_lbl.add_theme_font_size_override("font_size", 9)
	_tag_lbl.add_theme_color_override("font_color", Color("#fff2cc"))
	_tag_lbl.add_theme_color_override("font_outline_color", Color.BLACK)
	_tag_lbl.add_theme_constant_override("outline_size", 3)
	vbox.add_child(_tag_lbl)

	_val_lbl = Label.new()
	_val_lbl.text = "100/100"
	_val_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_val_lbl.add_theme_font_size_override("font_size", 10)
	_val_lbl.add_theme_color_override("font_color", Color.WHITE)
	_val_lbl.add_theme_color_override("font_outline_color", Color.BLACK)
	_val_lbl.add_theme_constant_override("outline_size", 3)
	vbox.add_child(_val_lbl)

func set_vitals(current: int, maximum: int) -> void:
	if _val_lbl != null:
		_val_lbl.text = "%d/%d" % [current, maximum]
	var target := clampf(float(current) / maxf(1.0, float(maximum)), 0.0, 1.0)
	if _mat == null:
		return
	if _tween != null and _tween.is_running():
		_tween.kill()
	_tween = create_tween()
	_tween.tween_method(
		func(val: float):
			_current_ratio = val
			_mat.set_shader_parameter("fill_level", val),
		_current_ratio,
		target,
		0.32
	).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
