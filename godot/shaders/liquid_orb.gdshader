shader_type canvas_item;

uniform float fill_level : hint_range(0.0, 1.0) = 1.0;
uniform vec4 liquid_color_top : source_color = vec4(1.0, 0.28, 0.22, 1.0);
uniform vec4 liquid_color_bottom : source_color = vec4(0.38, 0.03, 0.02, 1.0);
uniform vec4 rim_gold : source_color = vec4(0.95, 0.80, 0.38, 1.0);
uniform vec4 glass_bg : source_color = vec4(0.06, 0.04, 0.03, 1.0);
uniform float wave_speed = 2.6;

float hash21(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

void fragment() {
	vec2 uv = UV;
	vec2 centered = uv * 2.0 - 1.0;
	float dist = length(centered);

	if (dist > 1.0) {
		discard;
	}

	// Outer forged bronze filigree ring
	if (dist > 0.86) {
		float angle = atan(centered.y, centered.x);
		float engraving = 0.78 + 0.22 * sin(angle * 16.0);
		float bevel = smoothstep(1.0, 0.92, dist) * smoothstep(0.85, 0.90, dist);
		vec3 bronze = rim_gold.rgb * engraving * (0.65 + 0.55 * bevel);
		COLOR = vec4(bronze, 1.0);
	} else {
		// Inner 3D crystal glass sphere
		float inner_r = dist / 0.86;
		float y_from_bottom = 1.0 - (uv.y - 0.07) / 0.86;

		// Animated double-sine liquid meniscus wave
		float wave = sin(uv.x * 11.0 + TIME * wave_speed) * 0.028
		           + cos(uv.x * 18.0 - TIME * (wave_speed * 1.3)) * 0.014;
		float surface = clamp(fill_level, 0.0, 1.0) + wave * smoothstep(0.0, 0.08, fill_level) * smoothstep(1.0, 0.92, fill_level);

		vec3 col = glass_bg.rgb;

		if (y_from_bottom < surface) {
			float depth_t = clamp(y_from_bottom / max(0.01, surface), 0.0, 1.0);
			col = mix(liquid_color_bottom.rgb, liquid_color_top.rgb, depth_t);

			// Luminous top meniscus crest
			float crest = smoothstep(0.055, 0.0, abs(y_from_bottom - surface));
			col += vec3(0.45, 0.38, 0.35) * crest;

			// Animated rising crystal bubbles
			for (int i = 0; i < 4; i++) {
				float fi = float(i);
				float bx = 0.24 + fi * 0.17 + sin(TIME * 1.4 + fi * 2.1) * 0.05;
				float by = fract(TIME * (0.28 + fi * 0.07) + fi * 0.31) * surface;
				float bdist = length(vec2(uv.x - bx, y_from_bottom - by));
				float bsize = 0.024 + 0.012 * hash21(vec2(fi, 1.7));
				float bubble = smoothstep(bsize, bsize * 0.35, bdist);
				col += vec3(0.65) * bubble * 0.45;
			}
		}

		// Spherical depth shadow + Fresnel glass rim
		float sphere_shade = sqrt(max(0.0, 1.0 - inner_r * inner_r));
		col *= (0.55 + 0.55 * sphere_shade);
		col += vec3(0.18, 0.15, 0.12) * pow(inner_r, 3.0);

		// Top-left glossy glass specular reflection
		vec2 spec_pos = centered - vec2(-0.32, -0.34);
		spec_pos.x *= 0.85;
		spec_pos.y *= 1.35;
		float spec = smoothstep(0.32, 0.04, length(spec_pos));
		col += vec3(1.0, 0.98, 0.94) * spec * 0.52;

		// Subtle secondary bottom-right caustics glint
		float glint = smoothstep(0.28, 0.05, length(centered - vec2(0.34, 0.36)));
		col += liquid_color_top.rgb * glint * 0.25 * fill_level;

		COLOR = vec4(col, 1.0);
	}
}
