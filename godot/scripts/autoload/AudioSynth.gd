extends Node

## Zero-Dependency Procedural Fantasy SFX Synthesizer for Android (AudioStreamGenerator)

var muted: bool = false
var _player: AudioStreamPlayer
var _generator: AudioStreamGenerator
const SAMPLE_RATE := 22050.0

func _ready() -> void:
	_player = AudioStreamPlayer.new()
	_generator = AudioStreamGenerator.new()
	_generator.mix_rate = SAMPLE_RATE
	_generator.buffer_length = 0.25
	_player.stream = _generator
	_player.volume_db = -8.0
	add_child(_player)

func _play_tone(freq_start: float, freq_end: float, duration: float, wave: String = "sine", amp: float = 0.28) -> void:
	if muted:
		return
	if not _player.playing:
		_player.play()
	var pb := _player.get_stream_playback() as AudioStreamGeneratorPlayback
	if pb == null:
		return
	var total_frames := int(SAMPLE_RATE * duration)
	var frames_avail := pb.get_frames_available()
	var count := mini(total_frames, frames_avail)
	if count <= 0:
		return
	var phase := 0.0
	for i in range(count):
		var t := float(i) / float(max(1, count))
		var freq := lerpf(freq_start, freq_end, t)
		phase += (freq / SAMPLE_RATE) * TAU
		var env := (1.0 - t) * (1.0 - t)
		var s := 0.0
		if wave == "saw":
			s = (fmod(phase / TAU, 1.0) * 2.0 - 1.0)
		elif wave == "tri":
			s = asin(sin(phase)) * (2.0 / PI)
		else:
			s = sin(phase)
		var sample := s * amp * env
		pb.push_frame(Vector2(sample, sample))

func play_strike() -> void:
	_play_tone(210.0, 68.0, 0.13, "saw", 0.25)

func play_super_blow() -> void:
	_play_tone(520.0, 960.0, 0.18, "tri", 0.30)

func play_spell() -> void:
	_play_tone(360.0, 740.0, 0.20, "sine", 0.26)

func play_coin() -> void:
	_play_tone(880.0, 1340.0, 0.11, "sine", 0.22)

func play_fanfare() -> void:
	_play_tone(523.25, 1046.5, 0.22, "tri", 0.28)

func vibrate(ms: int = 35) -> void:
	if OS.has_feature("android") or OS.has_feature("ios"):
		Input.vibrate_handheld(ms)
