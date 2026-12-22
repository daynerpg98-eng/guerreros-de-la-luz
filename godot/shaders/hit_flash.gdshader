shader_type canvas_item;

uniform float flash_amount : hint_range(0.0, 1.0) = 0.0;
uniform vec4 flash_color : source_color = vec4(1.0, 0.88, 0.42, 1.0);
uniform float vignette_strength : hint_range(0.0, 1.0) = 0.35;

void fragment() {
	vec4 tex = texture(TEXTURE, UV);
	vec2 centered = UV * 2.0 - 1.0;
	float edge = smoothstep(0.65, 1.35, length(centered));
	vec3 base = tex.rgb * (1.0 - edge * vignette_strength);
	vec3 out_col = mix(base, flash_color.rgb, flash_amount);
	COLOR = vec4(out_col, tex.a);
}
