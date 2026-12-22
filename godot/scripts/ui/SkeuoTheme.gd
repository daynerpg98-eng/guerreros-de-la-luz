class_name SkeuoTheme
extends RefCounted

## Dark-Epic Skeuomorphic Fantasy Styling System (DWAR / Diablo II / BG3)

const COL_VOID := Color("#070605")
const COL_OBSIDIAN := Color("#120e0a")
const COL_PANEL := Color("#1a140f")
const COL_GOLD_BRIGHT := Color("#f4d068")
const COL_GOLD_AGED := Color("#947126")
const COL_BRONZE := Color("#5c441c")
const COL_CRIMSON := Color("#b82018")
const COL_CRIMSON_DARK := Color("#4d0d09")
const COL_SAPPHIRE := Color("#1b78ab")
const COL_EMERALD := Color("#36b864")
const COL_TEXT_MAIN := Color("#eee4d3")
const COL_TEXT_MUTED := Color("#b0a088")

static func make_panel_style(bg: Color = COL_OBSIDIAN, border: Color = COL_GOLD_AGED, border_w: int = 2, radius: int = 4, pad: int = 8) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(border_w)
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = pad
	sb.content_margin_right = pad
	sb.content_margin_top = pad
	sb.content_margin_bottom = pad
	sb.shadow_color = Color(0, 0, 0, 0.72)
	sb.shadow_size = 6
	return sb

static func make_obsidian_panel(pad: int = 10) -> StyleBoxFlat:
	return make_panel_style(Color(0.08, 0.065, 0.05, 0.94), COL_GOLD_AGED, 2, 5, pad)

static func make_parchment_panel(pad: int = 10) -> StyleBoxFlat:
	return make_panel_style(Color(0.16, 0.115, 0.065, 0.94), COL_GOLD_BRIGHT, 2, 5, pad)

static func make_bronze_header() -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color(0.22, 0.16, 0.085, 0.96)
	sb.border_color = COL_GOLD_BRIGHT
	sb.border_width_bottom = 2
	sb.border_width_top = 1
	sb.content_margin_left = 10
	sb.content_margin_right = 10
	sb.content_margin_top = 6
	sb.content_margin_bottom = 6
	return sb

static func style_button(btn: Button, variant: String = "bronze", min_h: int = 44) -> void:
	btn.custom_minimum_size.y = maxf(btn.custom_minimum_size.y, float(min_h))
	btn.add_theme_font_size_override("font_size", 14)

	var bg_norm := Color(0.20, 0.11, 0.085, 0.96)
	var bg_hov := Color(0.30, 0.16, 0.11, 1.0)
	var bg_press := Color(0.12, 0.07, 0.05, 1.0)
	var border_col := COL_GOLD_AGED
	var txt_col := COL_TEXT_MAIN
	var rad := 5

	if variant == "gold":
		bg_norm = Color(0.42, 0.29, 0.09, 0.98)
		bg_hov = Color(0.55, 0.39, 0.13, 1.0)
		bg_press = Color(0.26, 0.18, 0.05, 1.0)
		border_col = COL_GOLD_BRIGHT
		txt_col = Color("#fff6dc")
	elif variant == "crimson" or variant == "wax":
		bg_norm = Color(0.46, 0.10, 0.07, 0.98)
		bg_hov = Color(0.62, 0.14, 0.10, 1.0)
		bg_press = Color(0.28, 0.05, 0.04, 1.0)
		border_col = Color("#e0a642") if variant == "wax" else Color("#ff5b4f")
		txt_col = Color("#ffe9c9")
		rad = 14 if variant == "wax" else 5
	elif variant == "sapphire":
		bg_norm = Color(0.08, 0.17, 0.26, 0.98)
		bg_hov = Color(0.12, 0.25, 0.38, 1.0)
		bg_press = Color(0.05, 0.11, 0.17, 1.0)
		border_col = Color("#4ac0f0")
		txt_col = Color("#d8f5ff")
	elif variant == "emerald":
		bg_norm = Color(0.08, 0.24, 0.14, 0.98)
		bg_hov = Color(0.13, 0.35, 0.20, 1.0)
		bg_press = Color(0.05, 0.15, 0.09, 1.0)
		border_col = Color("#4ed679")
		txt_col = Color("#dcffe6")
	elif variant == "active":
		bg_norm = Color(0.48, 0.33, 0.09, 1.0)
		bg_hov = Color(0.58, 0.41, 0.12, 1.0)
		bg_press = Color(0.32, 0.22, 0.06, 1.0)
		border_col = COL_GOLD_BRIGHT
		txt_col = Color("#fff8e0")

	var sb_n := make_panel_style(bg_norm, border_col, 2, rad, 8)
	var sb_h := make_panel_style(bg_hov, COL_GOLD_BRIGHT, 2, rad, 8)
	var sb_p := make_panel_style(bg_press, COL_GOLD_BRIGHT, 2, rad, 8)
	var sb_d := make_panel_style(Color(0.11, 0.09, 0.08, 0.65), Color(0.32, 0.26, 0.20, 0.6), 1, rad, 8)

	btn.add_theme_stylebox_override("normal", sb_n)
	btn.add_theme_stylebox_override("hover", sb_h)
	btn.add_theme_stylebox_override("pressed", sb_p)
	btn.add_theme_stylebox_override("focus", sb_h)
	btn.add_theme_stylebox_override("disabled", sb_d)
	btn.add_theme_color_override("font_color", txt_col)
	btn.add_theme_color_override("font_hover_color", COL_GOLD_BRIGHT)
	btn.add_theme_color_override("font_pressed_color", Color.WHITE)
	btn.add_theme_color_override("font_disabled_color", Color(0.5, 0.45, 0.4, 0.6))

static func style_progress_bar(bar: ProgressBar, fill_col: Color, min_h: int = 16) -> void:
	bar.custom_minimum_size.y = float(min_h)
	bar.show_percentage = false
	var bg := StyleBoxFlat.new()
	bg.bg_color = Color(0.03, 0.025, 0.02, 0.96)
	bg.border_color = COL_GOLD_AGED
	bg.set_border_width_all(1)
	bg.set_corner_radius_all(3)
	var fill := StyleBoxFlat.new()
	fill.bg_color = fill_col
	fill.set_corner_radius_all(2)
	bar.add_theme_stylebox_override("background", bg)
	bar.add_theme_stylebox_override("fill", fill)

static func make_section_title(text: String, font_size: int = 15, col: Color = COL_GOLD_BRIGHT) -> Label:
	var lbl := Label.new()
	lbl.text = text
	lbl.add_theme_font_size_override("font_size", font_size)
	lbl.add_theme_color_override("font_color", col)
	return lbl
