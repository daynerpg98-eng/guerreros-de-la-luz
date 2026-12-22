# Guerreros de la LUZ — Edición Android (Godot 4.3+)

Port nativo para **Android** en **Godot 4.3+ (`GL Compatibility` / OpenGL ES 3.0)** optimizado para pantalla horizontal **1280×720** táctil con la estética **Dark-Epic Skeuomorphic Fantasy** y el 100% de los datos y el arte HD de *Crónicas de Asteria*.

## Qué incluye esta versión Android
- **Orbes de Cristal Líquido 3D en GLSL (`shaders/liquid_orb.gdshader`)**: Esferas animadas de Vida Carmesí (izquierda) y Maná Zafiro (derecha) con oleaje en tiempo real, burbujas ascendentes, reflejo especular de vidrio y gemas engastadas en bronce.
- **Combate Táctico Animado 3 Zonas (`scripts/views/CombatView.gd`)**:
  - Retratos HD completos del **Paladín Solar / Campeón Magmar** y de las **Criaturas y Jefes** en pantalla.
  - Animación de respiración, embestida (*lunge*), shader GLSL de destello de impacto (`shaders/hit_flash.gdshader`), explosión de partículas (`CPUParticles2D`), números de daño flotantes y **vibración háptica Android** (`Input.vibrate_handheld`).
  - Selector táctil de 3 Zonas (*Cabeza / Torso / Piernas*), 3 Posturas, 4 Hechizos de Grimorio, **6 Super-Golpes con apuntado automático en 1 toque**, 6 Frascos de Cristal e Invocación de Morok/Ignifer.
- **Personaje, Mochila de Hierro y Cubo Éltico 3D (`scripts/views/HeroBagView.gd`)**: Arco gótico con 12 ranuras de armadura, Mochila de Hierro de 60 casillas, Cámara del Cubo Éltico 3D y Pergamino de Estadísticas.
- **Modo Caza en Tiempo Real (`scripts/views/HuntingView.gd`)**: Criaturas con anillos de agresión y vetas de recursos tocables sobre las 7 locaciones HD.
- **Relicarios del Reino (`scripts/views/KingdomModal.gd`)**: Tiendas de NPCs, Misiones, Cubo Éltico, **La Gruta (ГРОТ)** e Instancias, Campos de Batalla, Dados Solares, Enfermería y Promocódigos (`9LETASTERII`, `DLEO-3947-URHF-3846`).
- **Guardado Offline Persistente (`user://guerreros_de_la_luz_v3.json`)** y **Sintetizador de Audio Procedural (`AudioSynth.gd`)**.

## Cómo abrir y exportar el APK para Android
1. Descarga **Godot 4.3** (o superior, edición estándar).
2. Abre Godot → **Importar** → selecciona `godot/project.godot`.
3. Pulsa **F5** para probarlo al instante (con emulación táctil activa).
4. Para generar el **APK de Android**:
   - En Godot: `Editor → Administrar Plantillas de Exportación → Descargar e Instalar`.
   - Configura las rutas del **Android SDK** y **JDK 17** en `Editor → Configuración del Editor → Exportar → Android`.
   - Ve a `Proyecto → Exportar` → selecciona el preset **Android** ya preconfigurado (`com.guerrerosdelaluz.asteria`, ARM64 + ARMv7, pantalla horizontal inmersiva) → **Exportar Proyecto** → ¡instala el `.apk` en tu teléfono!
