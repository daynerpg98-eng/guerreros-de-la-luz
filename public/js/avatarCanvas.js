/* ==========================================================================
   GUERREROS DE LA LUZ — public/js/avatarCanvas.js
   HD Procedural Pixel-Art Hero Engine (window.GDL_AVATAR / window.GDL_HERO_PIXEL):
   - 100% code-rendered 16/32-bit dark-fantasy pixel art (Blasphemous / Octopath /
     Castlevania SotN inspired) with hue-shifted 5-stop shading ramps, 2x2 Bayer
     dithering, cylindrical metallic lighting, and 1px crisp silhouette outlines.
   - Cached Gothic Cathedral Alcove stone background + flickering 4-frame wall
     torches, glowing rose window tracery, runic pedestal & mount auras.
   - Dynamic 12-Slot Paper Doll Renderer (65x105 logical grid -> 260x420 @ 4x)
     reflecting ALL 90+ items, Factions (Ogriy vs Khair), 3 Combat Styles
     (Titán, Destructor, Sombra), Mount Auras (Ignifer, etc.), Socketed Runes,
     Unbreakable Aura & Frame-by-Frame Retro RPG Animations (Guardia / Embate /
     Victoria + Equip Shimmer FX).
   - Dynamic 3/4 Right-Facing Battle Hero Renderer (72x72 logical grid -> 3x)
     for the 60fps Tactical Combat Canvas with Idle, Attack Crescent Slash,
     Super-Blow Lightning, Spell Cast, Hit Flash & 3-Zone Defend Guard.
   - Dynamic HD Pixel-Art Hero Bust Portrait Renderer (Combat Header & Profile).
   ========================================================================== */

window.GDL_AVATAR = (function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. HUE-SHIFTED 5-STOP DARK-FANTASY PIXEL PALETTES
     o = outline/deepest, d = shadow, m = midtone, l = light, h = specular
     ------------------------------------------------------------------------ */
  const PAL = {
    iron:       { o: '#12151d', d: '#2c3442', m: '#566478', l: '#8ea2ba', h: '#dcebf7' },
    steel:      { o: '#141824', d: '#394457', m: '#6d8099', l: '#acc0da', h: '#f2f8ff' },
    bronze:     { o: '#1f1209', d: '#543216', m: '#915e2a', l: '#cf954a', h: '#fae096' },
    gold:       { o: '#261505', d: '#784a10', m: '#c78c20', l: '#f5cc4c', h: '#fff9c4' },
    crimson:    { o: '#1a0307', d: '#5c0b16', m: '#a8182a', l: '#e33647', h: '#ff8f8f' },
    leather:    { o: '#1a0f09', d: '#402617', m: '#6e452b', l: '#9c6c46', h: '#cc9f74' },
    wood:       { o: '#1a1008', d: '#472c16', m: '#754b27', l: '#a3703f', h: '#d1a46e' },
    emerald:    { o: '#081c12', d: '#14472c', m: '#237a4b', l: '#42b875', h: '#9bfac2' },
    luminita:   { o: '#091b2b', d: '#144a6b', m: '#248ec2', l: '#63daff', h: '#e3fcff' },
    obsidian:   { o: '#0b080e', d: '#211826', m: '#3d2f42', l: '#665066', h: '#ff7040' },
    solar:      { o: '#291105', d: '#87400e', m: '#db8018', l: '#ffd647', h: '#fffde6' },
    violet:     { o: '#160b26', d: '#3c1e66', m: '#6e3cab', l: '#a870e3', h: '#e6c7ff' },
    cloth:      { o: '#0e0b0d', d: '#221c20', m: '#3b3136', l: '#594b52', h: '#7d6c75' },
    skin_ogriy:   { o: '#3b1e14', d: '#7d4b34', m: '#bd805e', l: '#e6b18e', h: '#fae0c8' },
    skin_bronze:  { o: '#2b150c', d: '#633720', m: '#995c3a', l: '#c4845e', h: '#e6b38e' },
    skin_deep:    { o: '#1c0d08', d: '#452418', m: '#6e3d2b', l: '#945b42', h: '#ba8368' },
    skin_pale:    { o: '#362d36', d: '#7a6c75', m: '#b5a6ad', l: '#decdd3', h: '#faf0f3' },
    skin_khair:   { o: '#120709', d: '#2e161a', m: '#52292d', l: '#7d433e', h: '#ff7b3b' },
    skin_khair_ash:{ o: '#0e0c10', d: '#29242e', m: '#4a4152', l: '#73667d', h: '#61d7ff' },
    hair_ogriy:   { o: '#120a07', d: '#2e1a11', m: '#523221', l: '#7a4f36', h: '#a87756' },
    hair_black:   { o: '#08070a', d: '#17151f', m: '#2b2838', l: '#49455c', h: '#73708c' },
    hair_gold:    { o: '#2b1b0a', d: '#6e4918', m: '#b5842a', l: '#e8bd54', h: '#fff0a6' },
    hair_silver:  { o: '#1c202b', d: '#4a5266', m: '#8591ab', l: '#c2cde3', h: '#f5f8ff' },
    hair_crimson: { o: '#1f0509', d: '#590f19', m: '#9e1c2e', l: '#d93b4f', h: '#ff8c99' },
    stone:        { o: '#0a0808', d: '#1c1715', m: '#302723', l: '#4c3f36', h: '#705e50' },
    fire:         { o: '#5c1208', d: '#b8280e', m: '#f06618', l: '#ffba33', h: '#fff8c4' },
    ice:          { o: '#0d2642', d: '#1f5587', m: '#3b95d6', l: '#82d7ff', h: '#ebfaff' }
  };

  const EYE_COLORS = {
    zafiro:    '#61e4ff',
    oro:       '#ffcf4d',
    rubi:      '#ff4f5e',
    esmeralda: '#59f299',
    amatista:  '#c084fc'
  };

  const APPEARANCE_OPTIONS = {
    skin: [
      { id: 'claro', label: 'Claro', swatch: '#e6b18e' },
      { id: 'bronceado', label: 'Bronce', swatch: '#c4845e' },
      { id: 'moreno', label: 'Moreno', swatch: '#945b42' },
      { id: 'palido', label: 'Lunar', swatch: '#decdd3' }
    ],
    hair: [
      { id: 'castano', label: 'Castaño', swatch: '#7a4f36' },
      { id: 'negro', label: 'Obsidiana', swatch: '#2b2838' },
      { id: 'dorado', label: 'Solar', swatch: '#e8bd54' },
      { id: 'platino', label: 'Platino', swatch: '#c2cde3' },
      { id: 'carmesi', label: 'Carmesí', swatch: '#d93b4f' }
    ],
    eyes: [
      { id: 'zafiro', label: 'Zafiro', swatch: '#61e4ff' },
      { id: 'oro', label: 'Oro', swatch: '#ffcf4d' },
      { id: 'rubi', label: 'Rubí', swatch: '#ff4f5e' },
      { id: 'esmeralda', label: 'Esmeralda', swatch: '#59f299' },
      { id: 'amatista', label: 'Amatista', swatch: '#c084fc' }
    ],
    facial: [
      { id: 'none', label: 'Limpio' },
      { id: 'beard', label: 'Barba' },
      { id: 'scar', label: 'Cicatriz' }
    ],
    body: [
      { id: 'guerrero', label: 'Guerrero' },
      { id: 'valkiria', label: 'Valkiria' },
      { id: 'coloso', label: 'Coloso' }
    ],
    hairstyle: [
      { id: 'corto', label: 'Corto' },
      { id: 'largo', label: 'Largo' },
      { id: 'cresta', label: 'Cresta' }
    ]
  };

  /* ------------------------------------------------------------------------
     2. VIRTUAL PIXEL GRID WITH DITHERING, SHADING, AUTO-OUTLINE & RLE BLIT
     ------------------------------------------------------------------------ */
  const BAYER2 = [
    [0, 2],
    [3, 1]
  ];

  class PixelGrid {
    constructor(w, h) {
      this.w = w;
      this.h = h;
      this.data = new Array(w * h).fill(null);
    }

    copyFrom(other) {
      const len = Math.min(this.data.length, other.data.length);
      for (let i = 0; i < len; i++) this.data[i] = other.data[i];
    }

    set(x, y, col) {
      const ix = x | 0;
      const iy = y | 0;
      if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
      this.data[iy * this.w + ix] = col;
    }

    get(x, y) {
      const ix = x | 0;
      const iy = y | 0;
      if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return null;
      return this.data[iy * this.w + ix];
    }

    hline(x, y, len, col) {
      const iy = y | 0;
      if (iy < 0 || iy >= this.h || len <= 0) return;
      const x0 = Math.max(0, x | 0);
      const x1 = Math.min(this.w - 1, ((x | 0) + (len | 0)) - 1);
      const row = iy * this.w;
      for (let ix = x0; ix <= x1; ix++) this.data[row + ix] = col;
    }

    vline(x, y, len, col) {
      const ix = x | 0;
      if (ix < 0 || ix >= this.w || len <= 0) return;
      const y0 = Math.max(0, y | 0);
      const y1 = Math.min(this.h - 1, ((y | 0) + (len | 0)) - 1);
      for (let iy = y0; iy <= y1; iy++) this.data[iy * this.w + ix] = col;
    }

    rect(x, y, w, h, col) {
      for (let j = 0; j < h; j++) this.hline(x, y + j, w, col);
    }

    line(x0, y0, x1, y1, col) {
      let ix0 = x0 | 0;
      let iy0 = y0 | 0;
      const ix1 = x1 | 0;
      const iy1 = y1 | 0;
      const dx = Math.abs(ix1 - ix0);
      const dy = Math.abs(iy1 - iy0);
      const sx = ix0 < ix1 ? 1 : -1;
      const sy = iy0 < iy1 ? 1 : -1;
      let err = dx - dy;
      while (true) {
        this.set(ix0, iy0, col);
        if (ix0 === ix1 && iy0 === iy1) break;
        const e2 = 2 * err;
        if (e2 > -dy) {
          err -= dy;
          ix0 += sx;
        }
        if (e2 < dx) {
          err += dx;
          iy0 += sy;
        }
      }
    }

    ellipse(cx, cy, rx, ry, col) {
      const x0 = Math.floor(cx - rx);
      const x1 = Math.ceil(cx + rx);
      const y0 = Math.floor(cy - ry);
      const y1 = Math.ceil(cy + ry);
      const rx2 = Math.max(0.5, rx * rx);
      const ry2 = Math.max(0.5, ry * ry);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx;
          const dy = y - cy;
          if ((dx * dx) / rx2 + (dy * dy) / ry2 <= 1.0) this.set(x, y, col);
        }
      }
    }

    // Thick shaded limb segment between two points (organic angled pixel arms/legs!)
    shadedLimb(x0, y0, x1, y1, halfW, ramp) {
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const cx = Math.round(x0 + (x1 - x0) * t);
        const cy = Math.round(y0 + (y1 - y0) * t);
        for (let dy = -halfW; dy <= halfW; dy++) {
          for (let dx = -halfW; dx <= halfW; dx++) {
            if (dx * dx + dy * dy <= halfW * halfW + 0.5) {
              const u = (dx + halfW) / Math.max(1, halfW * 2);
              const col = u < 0.25 ? ramp.l : u < 0.5 ? ramp.h : u < 0.78 ? ramp.m : ramp.d;
              this.set(cx + dx, cy + dy, col);
            }
          }
        }
      }
    }

    shadedEllipse(cx, cy, rx, ry, ramp) {
      const x0 = Math.floor(cx - rx);
      const x1 = Math.ceil(cx + rx);
      const y0 = Math.floor(cy - ry);
      const y1 = Math.ceil(cy + ry);
      const rx2 = Math.max(0.5, rx * rx);
      const ry2 = Math.max(0.5, ry * ry);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const nx = (x - cx) / Math.max(1, rx);
          const ny = (y - cy) / Math.max(1, ry);
          if (nx * nx + ny * ny <= 1.0) {
            const lit = -nx * 0.55 - ny * 0.55 + 0.35;
            const dither = (BAYER2[y & 1][x & 1] - 1.5) * 0.08;
            const v = lit + dither;
            const col = v > 0.72 ? ramp.h : v > 0.36 ? ramp.l : v > -0.05 ? ramp.m : ramp.d;
            this.set(x, y, col);
          }
        }
      }
    }

    shadedCylinder(x, y, w, h, ramp, topRim = false) {
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const u = w <= 1 ? 0.5 : i / (w - 1);
          const dither = (BAYER2[(y + j) & 1][(x + i) & 1] - 1.5) * 0.06;
          let col;
          if (topRim && j === 0 && u > 0.12 && u < 0.85) col = ramp.h;
          else if (u < 0.14) col = ramp.d;
          else if (u < 0.36 + dither) col = ramp.l;
          else if (u < 0.48 + dither && j < h - 1) col = ramp.h;
          else if (u < 0.74 + dither) col = ramp.m;
          else if (u < 0.9) col = ramp.d;
          else col = ramp.m;
          this.set(x + i, y + j, col);
        }
      }
    }

    shadedTaper(cx, y, topW, botW, h, ramp, topHighlight = true) {
      for (let j = 0; j < h; j++) {
        const t = h <= 1 ? 0 : j / (h - 1);
        const curW = Math.max(1, Math.round(topW + (botW - topW) * t));
        const x0 = Math.round(cx - curW / 2);
        for (let i = 0; i < curW; i++) {
          const u = curW <= 1 ? 0.5 : i / (curW - 1);
          const dither = (BAYER2[(y + j) & 1][(x0 + i) & 1] - 1.5) * 0.06;
          let col;
          if (topHighlight && j === 0 && u > 0.15 && u < 0.85) col = ramp.h;
          else if (j === h - 1) col = ramp.d;
          else if (u < 0.16) col = ramp.d;
          else if (u < 0.35 + dither) col = ramp.l;
          else if (u < 0.45 + dither && t < 0.75) col = ramp.h;
          else if (u < 0.72 + dither) col = ramp.m;
          else if (u < 0.9) col = ramp.d;
          else col = ramp.m;
          this.set(x0 + i, y + j, col);
        }
      }
    }

    applyOutline(col = '#0a080c') {
      const toMark = [];
      for (let y = 0; y < this.h; y++) {
        for (let x = 0; x < this.w; x++) {
          if (this.data[y * this.w + x] !== null) continue;
          if (
            (x > 0 && this.data[y * this.w + (x - 1)] !== null) ||
            (x < this.w - 1 && this.data[y * this.w + (x + 1)] !== null) ||
            (y > 0 && this.data[(y - 1) * this.w + x] !== null) ||
            (y < this.h - 1 && this.data[(y + 1) * this.w + x] !== null)
          ) {
            toMark.push(y * this.w + x);
          }
        }
      }
      for (let i = 0; i < toMark.length; i++) this.data[toMark[i]] = col;
    }

    flushToCanvas(ctx, ox, oy, scale, crop = null) {
      const sx0 = crop ? Math.max(0, crop.x) : 0;
      const sy0 = crop ? Math.max(0, crop.y) : 0;
      const sx1 = crop ? Math.min(this.w, crop.x + crop.w) : this.w;
      const sy1 = crop ? Math.min(this.h, crop.y + crop.h) : this.h;

      for (let y = sy0; y < sy1; y++) {
        const row = y * this.w;
        let x = sx0;
        while (x < sx1) {
          const col = this.data[row + x];
          if (!col) { x++; continue; }
          let run = 1;
          while (x + run < sx1 && this.data[row + x + run] === col) run++;
          ctx.fillStyle = col;
          ctx.fillRect(ox + (x - sx0) * scale, oy + (y - sy0) * scale, run * scale, scale);
          x += run;
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     3. EQUIPMENT / FACTION / STYLE / MOUNT -> PIXEL VISUAL LOADOUT RESOLVER
     ------------------------------------------------------------------------ */
  function resolveLoadout(state) {
    const hero = (state && state.hero) || {};
    const eq = (state && state.equipment) || {};
    const runes = (state && state.equipmentRunes) || {};
    const faction = hero.faction === 'khair' ? 'khair' : 'ogriy';
    const style = hero.combatStyle || 'titan';
    const mount = (state && state.mounts && state.mounts.active) || null;
    const art = window.GDL_ART && window.GDL_ART.ARTIFACTS ? window.GDL_ART.ARTIFACTS : {};

    const getRarity = (id) => (!id || !art[id] ? 'common' : art[id].rarity || 'common');

    const pickMaterial = (id, fallback) => {
      if (!id) return fallback;
      const s = String(id).toLowerCase();
      if (s.includes('carmesi') || s.includes('sangre')) return 'crimson';
      if (s.includes('luminita') || s.includes('prisma') || s.includes('cuarzo') || s.includes('espejo') || s.includes('estelar')) return 'luminita';
      if (s.includes('imperial') || s.includes('helion') || s.includes('soberano') || s.includes('aethel')) return 'solar';
      if (s.includes('templo') || s.includes('serafin') || s.includes('rayo') || s.includes('leon') || s.includes('sol') || s.includes('aurelius') || s.includes('paladin')) return 'gold';
      if (s.includes('ecos') || s.includes('druida') || s.includes('bosque') || s.includes('sylvaris') || s.includes('explorador')) return 'emerald';
      if (s.includes('bronce') || s.includes('forjador') || s.includes('korgan') || s.includes('vigia')) return 'bronze';
      if (s.includes('cuero') || s.includes('milicia') || s.includes('iniciado') || s.includes('madera') || s.includes('viento')) return 'leather';
      if (s.includes('hierro') || s.includes('acero')) return 'iron';
      if (s.includes('eclipse') || s.includes('sombra')) return 'obsidian';
      const r = getRarity(id);
      if (r === 'legendary') return 'solar';
      if (r === 'epic') return 'crimson';
      if (r === 'rare') return 'steel';
      return fallback;
    };

    let helmType = 'none';
    if (eq.helm) {
      const h = eq.helm.toLowerCase();
      if (h.includes('corona')) helmType = 'crown';
      else if (h.includes('diadema')) helmType = 'diadem';
      else if (h.includes('capucha')) helmType = 'hood';
      else if (h.includes('carmesi')) helmType = 'crimson_helm';
      else if (h.includes('paladin')) helmType = 'greathelm';
      else helmType = 'nasal';
    }

    let chestType = 'none';
    if (eq.armor) {
      const a = eq.armor.toLowerCase();
      if (a.includes('toga')) chestType = 'robe';
      else if (a.includes('carmesi')) chestType = 'crimson_plate';
      else if (a.includes('imperial') || a.includes('templo')) chestType = 'imperial_plate';
      else if (a.includes('luminita')) chestType = 'crystal_plate';
      else if (a.includes('escamas')) chestType = 'scale';
      else if (a.includes('cuero') || a.includes('jubon')) chestType = 'leather';
      else chestType = 'plate';
    }

    let weaponType = 'none';
    if (eq.weapon) {
      const w = eq.weapon.toLowerCase();
      if (w.includes('aethel')) weaponType = 'aethel';
      else if (w.includes('carmesi')) weaponType = 'crimson_blade';
      else if (w.includes('prisma')) weaponType = 'crystal_blade';
      else if (w.includes('rayo')) weaponType = 'lightning_blade';
      else if (w.includes('mandoble')) weaponType = 'greatsword';
      else if (w.includes('hacha')) weaponType = 'axe';
      else if (w.includes('martillo')) weaponType = 'hammer';
      else if (w.includes('daga')) weaponType = 'dagger';
      else if (w.includes('tridente')) weaponType = 'trident';
      else if (w.includes('lanza')) weaponType = 'spear';
      else if (w.includes('arco')) weaponType = 'bow';
      else if (w.includes('baston')) weaponType = 'staff';
      else if (w.includes('iniciado')) weaponType = 'short_sword';
      else weaponType = 'sword';
    }

    let shieldType = 'none';
    if (eq.shield) {
      const sh = eq.shield.toLowerCase();
      if (sh.includes('carmesi')) shieldType = 'crimson_tower';
      else if (sh.includes('leon')) shieldType = 'lion';
      else if (sh.includes('helion')) shieldType = 'helion';
      else if (sh.includes('cuarzo')) shieldType = 'quartz';
      else if (sh.includes('bosque')) shieldType = 'bark';
      else if (sh.includes('rodela')) shieldType = 'buckler';
      else shieldType = 'kite';
    }

    let pauldronType = 'none';
    if (eq.pauldrons) {
      const p = eq.pauldrons.toLowerCase();
      if (p.includes('carmesi') || p.includes('soberano')) pauldronType = 'spiked';
      else if (p.includes('paladin')) pauldronType = 'lion';
      else if (p.includes('druida')) pauldronType = 'druid';
      else if (p.includes('iniciado')) pauldronType = 'leather';
      else pauldronType = 'plate';
    }

    const weaponGlow =
      weaponType === 'aethel' || weaponType === 'lightning_blade'
        ? '#fff282'
        : weaponType === 'crimson_blade'
        ? '#ff4f5e'
        : weaponType === 'crystal_blade' || weaponType === 'trident'
        ? '#68e3ff'
        : weaponType === 'dagger' || weaponType === 'staff'
        ? '#59f299'
        : runes.weapon
        ? '#ffd86b'
        : null;

    const app = (hero && hero.appearance) || {};
    const skinKey = app.skin || 'claro';
    const hairKey = app.hair || 'castano';
    const eyeKey = app.eyes || (faction === 'khair' ? 'oro' : 'zafiro');
    const facial = app.facial || 'none';
    const hideHelm = Boolean(app.hideHelm);

    const skinRamp =
      faction === 'khair'
        ? skinKey === 'palido'
          ? PAL.skin_khair_ash
          : PAL.skin_khair
        : skinKey === 'bronceado'
        ? PAL.skin_bronze
        : skinKey === 'moreno'
        ? PAL.skin_deep
        : skinKey === 'palido'
        ? PAL.skin_pale
        : PAL.skin_ogriy;

    const hairRamp =
      hairKey === 'negro'
        ? PAL.hair_black
        : hairKey === 'dorado'
        ? PAL.hair_gold
        : hairKey === 'platino'
        ? PAL.hair_silver
        : hairKey === 'carmesi'
        ? PAL.hair_crimson
        : PAL.hair_ogriy;

    const eyeColor = EYE_COLORS[eyeKey] || (faction === 'khair' ? '#ffae33' : '#61e4ff');
    const body = app.body || 'guerrero';
    const hairstyle = app.hairstyle || 'corto';

    return {
      faction,
      style,
      mount,
      name: hero.name || 'Aethelgard',
      level: hero.level || 1,
      unbreakable: Boolean(hero.unbreakable || hero.unbreakableBuff),
      injured: Boolean(hero.injury),
      antiXp: Boolean(hero.antiXp || hero.antiXpActive || eq.ring === 'anillo_anti_xp'),
      weaponGlow,
      appearance: { skin: skinKey, hair: hairKey, eyes: eyeKey, facial, body, hairstyle, hideHelm },
      skinRamp,
      hairRamp,
      eyeColor,
      body,
      hairstyle,
      hideHelm,
      cloak: eq.cloak ? { mat: pickMaterial(eq.cloak, faction === 'khair' ? 'crimson' : 'iron') } : null,
      boots: eq.boots ? { mat: pickMaterial(eq.boots, 'iron') } : null,
      legs: eq.cuisses ? { mat: pickMaterial(eq.cuisses, 'iron') } : null,
      chest: eq.armor ? { type: chestType, mat: pickMaterial(eq.armor, 'iron') } : null,
      belt: eq.belt ? { mat: pickMaterial(eq.belt, 'leather') } : null,
      amulet: eq.amulet ? { mat: pickMaterial(eq.amulet, 'luminita') } : null,
      pauldrons: eq.pauldrons ? { type: pauldronType, mat: pickMaterial(eq.pauldrons, 'iron') } : null,
      bracers: eq.bracers ? { mat: pickMaterial(eq.bracers, 'iron') } : null,
      ring: eq.ring ? { mat: eq.ring === 'anillo_anti_xp' ? 'violet' : pickMaterial(eq.ring, 'gold') } : null,
      helm: eq.helm ? { type: helmType, mat: pickMaterial(eq.helm, 'iron') } : null,
      weapon: eq.weapon ? { type: weaponType, mat: pickMaterial(eq.weapon, 'steel') } : null,
      shield: eq.shield ? { type: shieldType, mat: pickMaterial(eq.shield, 'iron') } : null,
      runeCount: Object.values(runes).filter(Boolean).length
    };
  }

  /* ------------------------------------------------------------------------
     4. CACHED GOTHIC CATHEDRAL ALCOVE BACKGROUND + DYNAMIC TORCHES & AURA
     ------------------------------------------------------------------------ */
  const bgBaseCache = {};

  function getStaticAlcoveBase(faction) {
    if (bgBaseCache[faction]) return bgBaseCache[faction];
    const bg = new PixelGrid(65, 105);
    const w = 65;
    const h = 105;
    const cx = 32;
    const isKhair = faction === 'khair';

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const archY = y < 34 ? 14 - Math.floor(Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / 26, 2))) * 11) : 3;
        const inArch = x >= 6 && x <= w - 7 && y >= archY && y <= h - 3;

        if (!inArch) {
          const brickRow = (y >> 2) & 1;
          const isMortar = y % 4 === 0 || (x + brickRow * 4) % 8 === 0;
          const bevel = (x === 5 || x === w - 6 || y === archY - 1) && y < h - 3;
          if (bevel) bg.set(x, y, '#6b5740');
          else if (isMortar) bg.set(x, y, '#0d0a09');
          else bg.set(x, y, BAYER2[y & 1][x & 1] < 2 ? '#231c18' : '#1b1512');
          continue;
        }

        const dx = (x - cx) / 28;
        const dy = (y - 38) / 52;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const bayer = (BAYER2[y & 1][x & 1] - 1.5) * 0.08;
        const glow = 1.0 - dist + bayer;

        const isBrickLine = y > 30 && y < 89 && (y % 9 === 0 || ((x + ((y / 9) | 0) * 6) % 12 === 0));
        if (isBrickLine && dist > 0.38) bg.set(x, y, isKhair ? '#170c0b' : '#14100d');
        else if (glow > 0.72) bg.set(x, y, isKhair ? '#4d1c16' : '#4d371c');
        else if (glow > 0.45) bg.set(x, y, isKhair ? '#301311' : '#302316');
        else if (glow > 0.18) bg.set(x, y, isKhair ? '#1e0d0c' : '#1d1610');
        else bg.set(x, y, '#0f0b0a');
      }
    }

    // Golden arch rim & keystone
    for (let x = 6; x <= w - 7; x++) {
      const archY = 14 - Math.floor(Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / 26, 2))) * 11);
      bg.set(x, archY, '#bd903d');
      bg.set(x, archY + 1, '#523b18');
    }
    bg.vline(6, 15, h - 18, '#8a692f');
    bg.vline(w - 7, 15, h - 18, '#8a692f');
    bg.shadedTaper(cx, 2, 7, 5, 5, PAL.bronze, true);

    // Rose window tracery
    const roseY = 26;
    const roseR = 11;
    const roseCol = isKhair ? '#7d2820' : '#7a5c28';
    const roseHi = isKhair ? '#bd402e' : '#bf923d';
    for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2;
      bg.set(Math.round(cx + Math.cos(ang) * roseR), Math.round(roseY + Math.sin(ang) * roseR), a % 3 === 0 ? roseHi : roseCol);
      bg.set(Math.round(cx + Math.cos(ang) * 7), Math.round(roseY + Math.sin(ang) * 7), roseCol);
    }
    bg.hline(cx - roseR + 1, roseY, roseR * 2 - 1, roseCol);
    bg.vline(cx, roseY - roseR + 1, roseR * 2 - 1, roseCol);
    bg.line(cx - 7, roseY - 7, cx + 7, roseY + 7, roseCol);
    bg.line(cx + 7, roseY - 7, cx - 7, roseY + 7, roseCol);

    // Stone pedestal base
    bg.ellipse(cx, 91, 21, 4, '#080605');
    bg.shadedTaper(cx, 91, 40, 48, 11, PAL.stone, true);
    bg.hline(12, 91, 41, '#8c714d');
    bg.hline(10, 95, 45, '#171210');
    bg.ellipse(cx, 90, 14, 2.6, '#080606');

    bgBaseCache[faction] = bg;
    return bg;
  }

  function drawGothicAlcoveBg(bg, loadout, frameIdx) {
    const cx = 32;
    const isKhair = loadout.faction === 'khair';
    bg.copyFrom(getStaticAlcoveBase(loadout.faction));

    // Animated twin wall torches
    const flameFlicker = [
      [0, -1, 0],
      [-1, 0, 1],
      [0, 1, 0],
      [1, -1, -1]
    ][frameIdx & 3];

    [{ tx: 10, ty: 35 }, { tx: 54, ty: 35 }].forEach(({ tx, ty }, idx) => {
      const fShift = flameFlicker[(idx + frameIdx) % 3];
      for (let dy = -5; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = dx * dx + dy * dy;
          if (d <= 20 && d > 4 && BAYER2[(ty + dy) & 1][(tx + dx) & 1] === (frameIdx & 1 ? 0 : 1)) {
            const cur = bg.get(tx + dx, ty + dy);
            if (cur && cur !== '#bd903d' && cur !== '#8a692f') {
              bg.set(tx + dx, ty + dy, d < 10 ? '#6e3a16' : '#3d200f');
            }
          }
        }
      }
      bg.rect(tx - 1, ty + 1, 3, 2, PAL.iron.d);
      bg.set(tx, ty + 1, PAL.gold.m);
      bg.vline(tx, ty + 3, 3, PAL.iron.m);
      bg.set(tx, ty, '#fff7bd');
      bg.set(tx - 1, ty, '#ffb732');
      bg.set(tx + 1, ty, '#ffb732');
      bg.set(tx, ty - 1, '#ffb732');
      bg.set(tx + fShift, ty - 2, '#ed6418');
      if ((frameIdx + idx) % 2 === 0) bg.set(tx + fShift, ty - 4, '#ff9d32');
    });

    // Animated Combat Style Runic Halo
    const haloColor =
      loadout.style === 'destructor' ? '#d94436' : loadout.style === 'sombra' ? '#39bd6f' : '#d9b24c';
    for (let i = 0; i < 24; i++) {
      if ((i + frameIdx) % 3 === 0) continue;
      const ang = (i / 24) * Math.PI * 2;
      bg.set(Math.round(cx + Math.cos(ang) * 16), Math.round(44 + Math.sin(ang) * 11.5), i % 4 === 0 ? '#fff2b0' : haloColor);
    }

    // Active Mount Aura particles
    if (loadout.mount) {
      const m = loadout.mount;
      const auraCol =
        m === 'ignifer'
          ? ['#ed6418', '#ffb732', '#fff2a6']
          : m === 'grifo_imperial'
          ? ['#b88424', '#f2c84b', '#fff7ba']
          : m === 'pantera_ecos'
          ? ['#1c5e3a', '#42b574', '#a46ee0']
          : ['#3b75a6', '#72c8ff', '#e0fbff'];
      for (let i = 0; i < 10; i++) {
        const px = cx - 18 + ((i * 7 + frameIdx * 3) % 37);
        const py = 86 - ((i * 11 + frameIdx * 5) % 44);
        bg.set(px, py, auraCol[i % 3]);
        if (m === 'ignifer' && i % 2 === 0) bg.set(px, py + 1, auraCol[0]);
      }
    }

    // Animated Pedestal Runes
    const runeCol = isKhair ? '#ff644a' : '#f2c84b';
    const runeDim = isKhair ? '#7a251c' : '#7a5c22';
    [18, 25, 32, 39, 46].forEach((rx, idx) => {
      const lit = (idx + frameIdx) % 3 === 0;
      bg.vline(rx, 96, 3, lit ? runeCol : runeDim);
      bg.set(rx + 1, 97, lit ? runeCol : runeDim);
    });
  }

  /* ------------------------------------------------------------------------
     5. PAPER DOLL HERO SPRITE LAYERS (SCULPTED ANATOMY + ALL 12 SLOTS)
     ------------------------------------------------------------------------ */
  function drawPaperDollHero(heroG, fxG, loadout, frameIdx, pose) {
    const cx = 32;
    const isKhair = loadout.faction === 'khair';
    const f = frameIdx & 3;

    let bodyDy = 0;
    let headDy = 0;
    let weaponPose = 'idle';

    if (pose === 'attack') {
      if (f === 0) { bodyDy = 1; headDy = 1; weaponPose = 'windup'; }
      else if (f === 1) { bodyDy = -1; headDy = -1; weaponPose = 'raised'; }
      else if (f === 2) { bodyDy = 0; headDy = 0; weaponPose = 'slash'; }
      else { bodyDy = 0; headDy = 0; weaponPose = 'follow'; }
    } else if (pose === 'victory') {
      bodyDy = f === 1 || f === 2 ? -1 : 0;
      headDy = f === 1 || f === 2 ? -1 : 0;
      weaponPose = 'victory';
    } else if (pose === 'cast') {
      bodyDy = f === 1 || f === 2 ? -1 : 0;
      headDy = f === 2 ? -1 : 0;
      weaponPose = 'cast';
    } else {
      bodyDy = f === 1 || f === 2 ? -1 : 0;
      headDy = f === 2 ? -1 : 0;
    }

    const skinRamp = loadout.skinRamp || (isKhair ? PAL.skin_khair : PAL.skin_ogriy);
    const hairRamp = loadout.hairRamp || (isKhair ? PAL.obsidian : PAL.hair_ogriy);
    const eyeCol = loadout.eyeColor || (isKhair ? '#ffae33' : '#61e4ff');
    const facial = (loadout.appearance && loadout.appearance.facial) || 'none';

    /* --- LAYER 2: ANIMATED FLOWING CAPE (behind body) --- */
    if (loadout.cloak) {
      const cRamp = PAL[loadout.cloak.mat] || PAL.crimson;
      const trimCol = loadout.cloak.mat === 'crimson' || loadout.cloak.mat === 'solar' ? PAL.gold.l : PAL.steel.l;
      for (let row = 0; row < 51; row++) {
        const y = 35 + row + (row < 14 ? bodyDy : 0);
        const t = row / 50;
        const sway = Math.round(Math.sin(t * 3.1 + f * 1.55) * (1.1 + t * 2.1));
        const halfW = Math.round(11 + t * 8.5);
        const x0 = cx - halfW + sway;
        const x1 = cx + halfW + sway;
        for (let x = x0; x <= x1; x++) {
          const u = (x - x0) / Math.max(1, x1 - x0);
          const fold = Math.sin(u * Math.PI * 3 + f * 0.4);
          let col = fold > 0.35 ? cRamp.l : fold > -0.35 ? cRamp.m : cRamp.d;
          if (row >= 48) col = trimCol;
          else if (row === 47) col = cRamp.o;
          heroG.set(x, y, col);
        }
      }
    }

    /* --- LAYER 3: HEROIC SCULPTED BASE BODY ANATOMY --- */
    // Grounded Athletic Legs (hip -> slight heroic outward stance -> angled boots)
    heroG.shadedLimb(cx - 5, 59, cx - 8, 72, 3, PAL.cloth);
    heroG.shadedLimb(cx - 8, 73, cx - 9, 85, 2.7, PAL.cloth);
    heroG.shadedLimb(cx + 5, 59, cx + 8, 72, 3, PAL.cloth);
    heroG.shadedLimb(cx + 8, 73, cx + 9, 85, 2.7, PAL.cloth);
    // Inner shadowed groin/hip bridge so legs connect organically
    heroG.shadedTaper(cx, 57, 14, 9, 6, PAL.cloth, false);

    // Base Leather Boots (planted firmly on pedestal with angled toes)
    heroG.shadedCylinder(cx - 12, 84, 7, 5, PAL.leather, true);
    heroG.rect(cx - 14, 87, 9, 3, PAL.leather.m);
    heroG.hline(cx - 13, 87, 6, PAL.leather.l);
    heroG.shadedCylinder(cx + 6, 84, 7, 5, PAL.leather, true);
    heroG.rect(cx + 6, 87, 9, 3, PAL.leather.m);
    heroG.hline(cx + 8, 87, 6, PAL.leather.l);

    // Sculpted Angled Arms (elbows slightly bent, heroic warrior readiness)
    const shY = 38 + bodyDy;
    // Right Arm (viewer's left — weapon arm)
    if (weaponPose === 'raised' || weaponPose === 'victory') {
      heroG.shadedLimb(cx - 11, shY, cx - 15, shY - 5, 2.3, PAL.cloth);
      heroG.shadedLimb(cx - 15, shY - 5, cx - 16, shY - 10, 2.0, skinRamp);
    } else if (weaponPose === 'slash') {
      heroG.shadedLimb(cx - 11, shY, cx - 14, shY + 7, 2.3, PAL.cloth);
      heroG.shadedLimb(cx - 14, shY + 7, cx - 9, shY + 12, 2.0, skinRamp);
    } else {
      heroG.shadedLimb(cx - 11, shY, cx - 15, shY + 8, 2.3, PAL.cloth);
      heroG.shadedLimb(cx - 15, shY + 8, cx - 15, shY + 16, 2.0, skinRamp);
    }
    // Left Arm (viewer's right — shield / arcane cast arm)
    if (weaponPose === 'cast') {
      heroG.shadedLimb(cx + 11, shY, cx + 16, shY - 3, 2.3, PAL.cloth);
      heroG.shadedLimb(cx + 16, shY - 3, cx + 19, shY - 8, 2.0, skinRamp);
    } else {
      heroG.shadedLimb(cx + 11, shY, cx + 15, shY + 8, 2.3, PAL.cloth);
      heroG.shadedLimb(cx + 15, shY + 8, cx + 15, shY + 16, 2.0, skinRamp);
    }

    const bodyType = (loadout.appearance && loadout.appearance.body) || 'guerrero';
    const hairStyle = (loadout.appearance && loadout.appearance.hairstyle) || 'corto';
    const torsoWDelta = bodyType === 'coloso' ? 4 : bodyType === 'valkiria' ? -3 : 0;
    const waistWDelta = bodyType === 'coloso' ? 3 : bodyType === 'valkiria' ? -4 : 0;
    const pauldronOff = bodyType === 'coloso' ? 2 : bodyType === 'valkiria' ? -1 : 0;

    // Back flowing long hair behind neck & shoulders when bareheaded/crowned
    if (!isKhair && hairStyle === 'largo' && (!loadout.helm || loadout.hideHelm || loadout.helm.type === 'crown' || loadout.helm.type === 'diadem')) {
      heroG.shadedTaper(cx, 22 + headDy, 14, 17, 17, hairRamp, false);
    }

    // Sculpted Trapezius Slope & V-Taper Gambeson Torso
    heroG.shadedTaper(cx, 33 + bodyDy, 9 + Math.max(0, torsoWDelta - 1), 21 + torsoWDelta, 5, PAL.cloth, true);
    heroG.shadedTaper(cx, 37 + bodyDy, 21 + torsoWDelta, 14 + waistWDelta, 21, PAL.cloth, false);
    // Gambeson quilted vertical stitching & collar lacing
    heroG.vline(cx - 5, 39 + bodyDy, 14, PAL.cloth.d);
    heroG.vline(cx + 5, 39 + bodyDy, 14, PAL.cloth.d);
    for (let ly = 39 + bodyDy; ly <= 48 + bodyDy; ly += 3) {
      heroG.hline(cx - 1, ly, 3, PAL.leather.l);
    }
    heroG.rect(cx - 7, 55 + bodyDy, 15, 3, PAL.leather.d);
    heroG.rect(cx - 1, 55 + bodyDy, 3, 3, PAL.bronze.l);

    // Compact Muscular Neck
    heroG.shadedCylinder(cx - 2, 31 + headDy, 5, 4, skinRamp);

    // Sculpted Head & Heroic Jawline (y=19..31)
    heroG.shadedEllipse(cx, 25 + headDy, 5.2, 6.0, skinRamp);
    heroG.shadedTaper(cx, 28 + headDy, 9, 5, 4, skinRamp, false);

    if (isKhair) {
      // Fierce Magmar Warrior: Obsidian skin, glowing molten fissures, blazing eyes & curved horns
      const fissureCol = eyeCol;
      heroG.hline(cx - 4, 23 + headDy, 3, '#0e0608');
      heroG.hline(cx + 2, 23 + headDy, 3, '#0e0608');
      heroG.hline(cx - 3, 24 + headDy, 2, eyeCol);
      heroG.hline(cx + 2, 24 + headDy, 2, eyeCol);
      fxG.set(cx - 3, 24 + headDy, '#ffffff');
      fxG.set(cx + 2, 24 + headDy, '#ffffff');
      // Glowing magma fissures across brow & cheeks
      heroG.line(cx, 20 + headDy, cx, 23 + headDy, fissureCol);
      heroG.set(cx - 4, 27 + headDy, '#ff5926');
      heroG.set(cx - 3, 28 + headDy, fissureCol);
      heroG.set(cx + 4, 27 + headDy, '#ff5926');
      heroG.set(cx + 3, 28 + headDy, fissureCol);
      // Sculpted Curved Obsidian Demon-Magmar Horns
      heroG.line(cx - 5, 20 + headDy, cx - 9, 14 + headDy, PAL.obsidian.m);
      heroG.line(cx - 6, 20 + headDy, cx - 10, 15 + headDy, PAL.obsidian.l);
      heroG.set(cx - 9, 13 + headDy, fissureCol);
      heroG.line(cx + 5, 20 + headDy, cx + 9, 14 + headDy, PAL.obsidian.m);
      heroG.line(cx + 6, 20 + headDy, cx + 10, 15 + headDy, PAL.obsidian.l);
      heroG.set(cx + 9, 13 + headDy, fissureCol);
    } else {
      // Ogriy Human Warrior: expressive eyes & selectable hairstyles (Corto / Largo / Cresta)
      heroG.hline(cx - 4, 23 + headDy, 3, hairRamp.d);
      heroG.hline(cx + 2, 23 + headDy, 3, hairRamp.d);
      heroG.set(cx - 3, 24 + headDy, '#181c29');
      heroG.set(cx - 2, 24 + headDy, eyeCol);
      heroG.set(cx + 2, 24 + headDy, eyeCol);
      heroG.set(cx + 3, 24 + headDy, '#181c29');
      heroG.vline(cx, 25 + headDy, 2, skinRamp.d);
      heroG.hline(cx - 2, 29 + headDy, 4, bodyType === 'valkiria' ? '#b35b5b' : skinRamp.d);

      if (hairStyle === 'cresta') {
        // Fierce Warrior War-Crest / Mohawk
        heroG.shadedTaper(cx, 13 + headDy, 2, 6, 8, hairRamp, true);
        heroG.hline(cx - 4, 20 + headDy, 9, hairRamp.d);
        heroG.vline(cx, 14 + headDy, 5, hairRamp.h);
      } else if (hairStyle === 'largo') {
        // Flowing Long Locks framing cheeks & cascading over collar
        heroG.shadedEllipse(cx, 19 + headDy, 6.6, 3.6, hairRamp);
        heroG.shadedCylinder(cx - 7, 20 + headDy, 3, 15, hairRamp, false);
        heroG.shadedCylinder(cx + 5, 20 + headDy, 3, 15, hairRamp, false);
        heroG.hline(cx - 3, 18 + headDy, 7, hairRamp.h);
      } else {
        // Layered Wind-Swept Heroic Short Hair
        heroG.shadedEllipse(cx, 20 + headDy, 6.2, 3.3, hairRamp);
        heroG.vline(cx - 5, 20 + headDy, 6, hairRamp.d);
        heroG.vline(cx + 5, 20 + headDy, 6, hairRamp.d);
        heroG.line(cx - 4, 21 + headDy, cx - 1, 22 + headDy, hairRamp.m);
        heroG.line(cx + 1, 20 + headDy, cx + 4, 22 + headDy, hairRamp.m);
        heroG.hline(cx - 3, 18 + headDy, 5, hairRamp.l);
        heroG.set(cx - 2, 17 + headDy, hairRamp.h);
      }
    }

    // Optional Facial Hair (Warrior Beard) or Battle Scar
    if (facial === 'beard') {
      const bRamp = isKhair ? PAL.obsidian : hairRamp;
      heroG.shadedTaper(cx, 28 + headDy, 9, 5, 4, bRamp, false);
      heroG.hline(cx - 3, 27 + headDy, 7, bRamp.m);
      heroG.set(cx - 1, 28 + headDy, skinRamp.d);
      heroG.set(cx + 1, 28 + headDy, skinRamp.d);
    } else if (facial === 'scar') {
      heroG.line(cx + 1, 22 + headDy, cx + 4, 28 + headDy, '#b8323c');
      heroG.set(cx + 2, 24 + headDy, '#ff8a8a');
    }

    /* --- LAYER 4: BOOTS / GREAVES --- */
    if (loadout.boots) {
      const bRamp = PAL[loadout.boots.mat] || PAL.iron;
      const trim = loadout.boots.mat === 'crimson' || loadout.boots.mat === 'solar' ? PAL.gold : PAL.steel;
      heroG.shadedCylinder(cx - 12, 74, 7, 13, bRamp, true);
      heroG.shadedCylinder(cx - 14, 85, 10, 5, bRamp, true);
      heroG.hline(cx - 12, 75, 7, trim.l);
      heroG.hline(cx - 12, 82, 7, trim.m);
      heroG.shadedCylinder(cx + 6, 74, 7, 13, bRamp, true);
      heroG.shadedCylinder(cx + 5, 85, 10, 5, bRamp, true);
      heroG.hline(cx + 6, 75, 7, trim.l);
      heroG.hline(cx + 6, 82, 7, trim.m);
    }

    /* --- LAYER 5: LEGS / CUISSES / TASSETS --- */
    if (loadout.legs) {
      const lRamp = PAL[loadout.legs.mat] || PAL.iron;
      const trim = loadout.legs.mat === 'crimson' || loadout.legs.mat === 'solar' ? PAL.gold : PAL.steel;
      heroG.shadedLimb(cx - 6, 60, cx - 9, 71, 3.3, lRamp);
      heroG.shadedLimb(cx + 6, 60, cx + 9, 71, 3.3, lRamp);
      // Armored Knee-cops
      heroG.shadedEllipse(cx - 9, 72, 3.5, 2.9, trim);
      heroG.shadedEllipse(cx + 9, 72, 3.5, 2.9, trim);
      // Central Heraldic Tabard
      const tabRamp = loadout.legs.mat === 'crimson' ? PAL.crimson : isKhair ? PAL.obsidian : PAL.gold;
      heroG.shadedTaper(cx, 58, 7, 5, 16, tabRamp, false);
      heroG.vline(cx, 60, 12, PAL.gold.l);
    }

    /* --- LAYER 6: CHEST / CUIRASS + BELT + AMULET --- */
    if (loadout.chest) {
      const cRamp = PAL[loadout.chest.mat] || PAL.iron;
      const isOrnate =
        loadout.chest.type === 'crimson_plate' ||
        loadout.chest.type === 'imperial_plate' ||
        loadout.chest.type === 'crystal_plate';
      const trim = isOrnate || loadout.chest.mat === 'gold' || loadout.chest.mat === 'solar' ? PAL.gold : PAL.steel;

      heroG.shadedTaper(cx, 35 + bodyDy, 22 + torsoWDelta, 15 + waistWDelta, 22, cRamp, true);
      heroG.hline(cx - 7, 35 + bodyDy, 15, trim.l);
      heroG.hline(cx - 5, 36 + bodyDy, 11, trim.h);
      heroG.hline(cx - 8, 43 + bodyDy, 17, cRamp.d);
      heroG.hline(cx - 7, 47 + bodyDy, 15, cRamp.d);
      heroG.hline(cx - 6, 51 + bodyDy, 13, cRamp.d);

      if (loadout.chest.type === 'scale') {
        for (let sy = 38 + bodyDy; sy <= 52 + bodyDy; sy += 3) {
          for (let sx = cx - 7; sx <= cx + 7; sx += 3) {
            heroG.set(sx + ((sy / 3) & 1), sy, cRamp.h);
          }
        }
      } else if (loadout.chest.type === 'robe') {
        heroG.vline(cx - 2, 36 + bodyDy, 21, PAL.gold.m);
        heroG.vline(cx + 2, 36 + bodyDy, 21, PAL.gold.m);
        heroG.vline(cx, 38 + bodyDy, 17, PAL.emerald.h);
      } else if (isOrnate) {
        heroG.line(cx - 8, 37 + bodyDy, cx, 43 + bodyDy, trim.l);
        heroG.line(cx + 8, 37 + bodyDy, cx, 43 + bodyDy, trim.l);
        heroG.line(cx - 4, 42 + bodyDy, cx, 38 + bodyDy, trim.h);
        heroG.line(cx + 4, 42 + bodyDy, cx, 38 + bodyDy, trim.h);
        heroG.line(cx - 4, 42 + bodyDy, cx, 46 + bodyDy, trim.l);
        heroG.line(cx + 4, 42 + bodyDy, cx, 46 + bodyDy, trim.l);
        const coreCol =
          loadout.chest.type === 'crystal_plate' ? '#70eeff' : loadout.chest.type === 'crimson_plate' ? '#ffd24d' : '#fff59e';
        heroG.rect(cx - 1, 41 + bodyDy, 3, 3, coreCol);
        if (f % 2 === 0) fxG.set(cx, 42 + bodyDy, '#ffffff');
      } else {
        heroG.vline(cx, 37 + bodyDy, 15, cRamp.h);
        heroG.set(cx - 7, 38 + bodyDy, trim.h);
        heroG.set(cx + 7, 38 + bodyDy, trim.h);
      }
    }

    if (loadout.belt) {
      const btRamp = PAL[loadout.belt.mat] || PAL.leather;
      const bkRamp = loadout.belt.mat === 'crimson' || loadout.belt.mat === 'solar' ? PAL.gold : PAL.steel;
      heroG.shadedCylinder(cx - 9, 54 + bodyDy, 19, 4, btRamp, true);
      heroG.hline(cx - 9, 54 + bodyDy, 19, bkRamp.m);
      heroG.shadedEllipse(cx, 56 + bodyDy, 2.8, 2.4, bkRamp);
      heroG.set(cx, 56 + bodyDy, loadout.belt.mat === 'crimson' ? '#ff3d4d' : '#fff2a6');
    }

    if (loadout.amulet) {
      const amRamp = PAL[loadout.amulet.mat] || PAL.luminita;
      heroG.line(cx - 4, 34 + bodyDy, cx, 38 + bodyDy, PAL.gold.m);
      heroG.line(cx + 4, 34 + bodyDy, cx, 38 + bodyDy, PAL.gold.m);
      heroG.rect(cx - 1, 37 + bodyDy, 3, 3, amRamp.l);
      heroG.set(cx, 38 + bodyDy, amRamp.h);
      if (f === 1 || f === 3) fxG.set(cx, 38 + bodyDy, '#ffffff');
    }

    /* --- LAYER 7: PAULDRONS + BRACERS + RING --- */
    if (loadout.pauldrons) {
      const pRamp = PAL[loadout.pauldrons.mat] || PAL.iron;
      const trim = loadout.pauldrons.mat === 'crimson' || loadout.pauldrons.mat === 'solar' || loadout.pauldrons.mat === 'gold' ? PAL.gold : PAL.steel;
      const pRx = 5.8 + (bodyType === 'coloso' ? 1.2 : bodyType === 'valkiria' ? -0.8 : 0);
      const pRy = 4.6 + (bodyType === 'coloso' ? 0.8 : 0);
      heroG.shadedEllipse(cx - (13 + pauldronOff), 38 + bodyDy, pRx, pRy, pRamp);
      heroG.shadedEllipse(cx + (13 + pauldronOff), 38 + bodyDy, pRx, pRy, pRamp);
      heroG.hline(cx - (18 + pauldronOff), 41 + bodyDy, 10, trim.l);
      heroG.hline(cx + (9 + pauldronOff), 41 + bodyDy, 10, trim.l);
      heroG.hline(cx - (17 + pauldronOff), 43 + bodyDy, 8, pRamp.d);
      heroG.hline(cx + (10 + pauldronOff), 43 + bodyDy, 8, pRamp.d);

      if (loadout.pauldrons.type === 'spiked') {
        heroG.line(cx - (15 + pauldronOff), 34 + bodyDy, cx - (20 + pauldronOff), 30 + bodyDy, trim.h);
        heroG.line(cx - (14 + pauldronOff), 35 + bodyDy, cx - (19 + pauldronOff), 31 + bodyDy, trim.m);
        heroG.line(cx + (15 + pauldronOff), 34 + bodyDy, cx + (20 + pauldronOff), 30 + bodyDy, trim.h);
        heroG.line(cx + (14 + pauldronOff), 35 + bodyDy, cx + (19 + pauldronOff), 31 + bodyDy, trim.m);
      } else if (loadout.pauldrons.type === 'lion') {
        heroG.set(cx - (14 + pauldronOff), 38 + bodyDy, '#fff7ba');
        heroG.set(cx + (14 + pauldronOff), 38 + bodyDy, '#fff7ba');
      } else if (loadout.pauldrons.type === 'druid') {
        heroG.set(cx - (14 + pauldronOff), 37 + bodyDy, '#7effad');
        heroG.set(cx + (14 + pauldronOff), 37 + bodyDy, '#7effad');
      }
    }

    if (loadout.bracers) {
      const brRamp = PAL[loadout.bracers.mat] || PAL.iron;
      if (weaponPose !== 'raised' && weaponPose !== 'victory') {
        heroG.shadedCylinder(cx - 18, 48 + bodyDy, 6, 8, brRamp, true);
      }
      if (weaponPose !== 'cast') {
        heroG.shadedCylinder(cx + 12, 48 + bodyDy, 6, 8, brRamp, true);
      }
    }

    if (loadout.ring) {
      const rCol = PAL[loadout.ring.mat] ? PAL[loadout.ring.mat].h : '#ffe47a';
      const rx = weaponPose === 'raised' || weaponPose === 'victory' ? cx - 16 : cx - 15;
      const ry = weaponPose === 'raised' || weaponPose === 'victory' ? 30 + bodyDy : 54 + bodyDy;
      fxG.set(rx, ry, rCol);
      if (f % 2 === 0) fxG.set(rx, ry - 1, '#ffffff');
    }

    /* --- LAYER 8: HELMET / CROWN / HOOD (honors hideHelm appearance toggle) --- */
    if (loadout.helm && !loadout.hideHelm) {
      const hRamp = PAL[loadout.helm.mat] || PAL.iron;
      const hType = loadout.helm.type;
      const visorCol = eyeCol || (isKhair ? '#ff7438' : '#61e4ff');

      if (hType === 'hood') {
        heroG.shadedEllipse(cx, 22 + headDy, 7.2, 6.0, hRamp);
        heroG.rect(cx - 4, 23 + headDy, 9, 4, '#120e0f');
        fxG.hline(cx - 3, 25 + headDy, 2, visorCol);
        fxG.hline(cx + 2, 25 + headDy, 2, visorCol);
      } else if (hType === 'diadem' || hType === 'crown') {
        const crRamp = hType === 'diadem' ? PAL.luminita : PAL.gold;
        heroG.hline(cx - 6, 19 + headDy, 13, crRamp.m);
        heroG.hline(cx - 6, 18 + headDy, 13, crRamp.l);
        heroG.vline(cx - 5, 14 + headDy, 4, crRamp.l);
        heroG.vline(cx - 2, 13 + headDy, 5, crRamp.h);
        heroG.vline(cx, 11 + headDy, 7, crRamp.h);
        heroG.vline(cx + 2, 13 + headDy, 5, crRamp.h);
        heroG.vline(cx + 5, 14 + headDy, 4, crRamp.l);
        fxG.set(cx, 16 + headDy, hType === 'diadem' ? '#a6f4ff' : '#ff4057');
        if (hType === 'crown') {
          for (let hx = cx - 7; hx <= cx + 7; hx += 2) {
            fxG.set(hx, 9 + headDy + ((hx + f) & 1), '#fff29c');
          }
        }
      } else {
        const trim = hType === 'crimson_helm' || hType === 'greathelm' ? PAL.gold : PAL.steel;
        heroG.shadedEllipse(cx, 24 + headDy, 6.6, 7.2, hRamp);
        heroG.shadedTaper(cx, 27 + headDy, 12, 8, 5, hRamp, false);
        heroG.vline(cx, 17 + headDy, 13, trim.l);
        heroG.set(cx, 18 + headDy, trim.h);
        heroG.hline(cx - 6, 22 + headDy, 13, trim.l);

        if (hType === 'nasal') {
          heroG.rect(cx - 4, 24 + headDy, 3, 2, '#14171f');
          heroG.rect(cx + 2, 24 + headDy, 3, 2, '#14171f');
          heroG.vline(cx, 23 + headDy, 6, trim.h);
          fxG.set(cx - 3, 25 + headDy, visorCol);
          fxG.set(cx + 3, 25 + headDy, visorCol);
        } else {
          heroG.hline(cx - 5, 24 + headDy, 11, '#0b080a');
          heroG.hline(cx - 4, 25 + headDy, 9, '#0b080a');
          heroG.vline(cx, 25 + headDy, 5, '#0b080a');
          fxG.hline(cx - 4, 24 + headDy, 3, visorCol);
          fxG.hline(cx + 2, 24 + headDy, 3, visorCol);
          if (f % 2 === 0) {
            fxG.set(cx - 3, 24 + headDy, '#ffffff');
            fxG.set(cx + 3, 24 + headDy, '#ffffff');
          }
          const plumeRamp = hType === 'crimson_helm' ? PAL.crimson : isKhair ? PAL.fire : PAL.gold;
          const pShift = f === 1 || f === 2 ? 1 : 0;
          heroG.shadedEllipse(cx, 15 + headDy, 3.2, 2.5, plumeRamp);
          heroG.line(cx + 1, 14 + headDy, cx + 6 + pShift, 12 + headDy, plumeRamp.l);
          heroG.line(cx + 2, 15 + headDy, cx + 8 + pShift, 14 + headDy, plumeRamp.m);
          heroG.line(cx + 3, 16 + headDy, cx + 9 + pShift, 17 + headDy, plumeRamp.d);
          heroG.set(cx + 3, 13 + headDy, plumeRamp.h);
        }
      }
    }

    /* --- LAYER 9: WEAPON --- */
    if (loadout.weapon) {
      drawPaperDollWeapon(heroG, fxG, loadout, cx, bodyDy, weaponPose, f);
    }

    /* --- LAYER 10: SHIELD --- */
    if (loadout.shield && weaponPose !== 'cast') {
      drawPaperDollShield(heroG, fxG, loadout, cx + 16, 53 + bodyDy, f);
    }

    /* --- AMBIENT FX --- */
    if (loadout.unbreakable) {
      fxG.set(cx - 17, 20 + ((f * 17) % 66), '#fff3a8');
      fxG.set(cx + 17, 86 - ((f * 13) % 60), '#f2c84b');
    }
    if (loadout.runeCount > 0) {
      const ang = f * (Math.PI / 2);
      const rx = Math.round(cx + Math.cos(ang) * 19);
      const ry = Math.round(48 + Math.sin(ang) * 9);
      fxG.set(rx, ry, '#70eeff');
      fxG.set(rx, ry - 1, '#ffffff');
    }
    if (pose === 'cast') {
      // Orbiting Sapphire-Gold Pixel Arcane Rune Mandala above raised hand!
      const mx = cx + 20;
      const my = 24 + bodyDy;
      fxG.ellipse(mx, my, 2.2, 2.2, '#ffffff');
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + f * 0.45;
        const px = Math.round(mx + Math.cos(ang) * 7);
        const py = Math.round(my + Math.sin(ang) * 7);
        fxG.set(px, py, i % 3 === 0 ? '#fff7ba' : '#61e4ff');
      }
      fxG.set(mx, my - 9 - (f & 1), '#ffffff');
      fxG.set(mx, my + 9 + (f & 1), '#61e4ff');
      fxG.set(mx - 9, my, '#61e4ff');
      fxG.set(mx + 9, my, '#fff7ba');
    }
    if (pose === 'victory') {
      [
        [cx - 19, 18 + (f & 1)],
        [cx + 18, 22 - (f & 1)],
        [cx - 11, 11 + ((f + 1) & 1)],
        [cx + 13, 14 + (f & 1)]
      ].forEach(([sx, sy], i) => {
        const c = (i + f) % 2 === 0 ? '#fff7ba' : '#f2c84b';
        fxG.set(sx, sy, c);
        if ((i + f) % 2 === 0) {
          fxG.set(sx - 1, sy, c);
          fxG.set(sx + 1, sy, c);
          fxG.set(sx, sy - 1, c);
          fxG.set(sx, sy + 1, c);
        }
      });
    }
    if (loadout.injured) {
      fxG.set(cx + 6, 41 + bodyDy, f % 2 === 0 ? '#ff3b3b' : '#9e1515');
      fxG.set(cx + 7, 42 + bodyDy, '#ff3b3b');
    }
  }

  // Helper: wicked curved double-bit battleaxe blade (NOT a circle/lollipop!)
  function drawCrescentAxeHead(heroG, fxG, ax, ay, wRamp, accentCol) {
    // Central steel collar
    heroG.shadedCylinder(ax - 1, ay - 3, 3, 7, PAL.gold, true);
    // Curved double bearded blades flaring sharply at top & bottom, concave near shaft
    for (let dy = -7; dy <= 7; dy++) {
      const absY = Math.abs(dy);
      const minX = absY <= 2 ? 2 : absY <= 4 ? 3 : 4;
      const maxX = absY <= 1 ? 5 : absY <= 4 ? 7 : absY <= 6 ? 8 : 6;
      for (let dx = minX; dx <= maxX; dx++) {
        const isEdge = dx === maxX || (absY >= 6 && dx >= maxX - 1);
        const col = isEdge ? wRamp.h : dx >= maxX - 2 ? wRamp.l : wRamp.m;
        heroG.set(ax - dx, ay + dy, col);
        heroG.set(ax + dx, ay + dy, col);
      }
    }
    // Top axe spear spike
    heroG.vline(ax, ay - 9, 6, wRamp.h);
    heroG.set(ax - 1, ay - 5, wRamp.l);
    heroG.set(ax + 1, ay - 5, wRamp.m);
    // Glowing runes on blades
    fxG.set(ax - 5, ay, accentCol);
    fxG.set(ax + 5, ay, accentCol);
  }

  // Helper: lush multi-layered pixel-art crescent sword slash wave
  function drawPixelSlashArc(fxG, cx, cy, rx, ry, startA, endA, mainCol, trailCol) {
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = startA + (endA - startA) * t;
      const thickness = Math.round(Math.sin(t * Math.PI) * 3.2);
      const bx = cx + Math.cos(ang) * rx;
      const by = cy + Math.sin(ang) * ry;
      for (let k = 0; k <= thickness; k++) {
        const px = Math.round(bx - Math.cos(ang) * k * 1.15);
        const py = Math.round(by - Math.sin(ang) * k * 1.15);
        const col = k === 0 ? '#ffffff' : k === 1 ? mainCol : trailCol;
        fxG.set(px, py, col);
      }
    }
  }

  function drawPaperDollWeapon(heroG, fxG, loadout, cx, bodyDy, weaponPose, f) {
    const wType = loadout.weapon.type;
    const wRamp = PAL[loadout.weapon.mat] || PAL.steel;
    const guardRamp = wType === 'crimson_blade' || wType === 'aethel' || wType === 'lightning_blade' ? PAL.gold : PAL.bronze;

    // Crisp zero-jagged alignment: upright in idle/victory, crisp diagonal in slash!
    let gx = cx - 15;
    let gy = 54 + bodyDy;
    let tilt = 0;

    if (weaponPose === 'raised') {
      gx = cx - 16;
      gy = 31 + bodyDy;
      tilt = 0.25;
    } else if (weaponPose === 'victory') {
      gx = cx - 16;
      gy = 32 + bodyDy;
      tilt = 0;
    } else if (weaponPose === 'slash') {
      gx = cx - 9;
      gy = 50 + bodyDy;
      tilt = 0.85;
    } else if (weaponPose === 'windup') {
      gx = cx - 17;
      gy = 50 + bodyDy;
      tilt = -0.25;
    }

    const bladePoint = (dist, perp) => {
      if (tilt === 0) return [gx + perp, gy - dist];
      const sin = Math.sin(tilt);
      const cos = Math.cos(tilt);
      return [Math.round(gx + dist * sin + perp * cos), Math.round(gy - dist * cos + perp * sin)];
    };

    if (wType === 'bow') {
      for (let t = -18; t <= 18; t++) {
        const bend = Math.round(Math.cos((t / 18) * (Math.PI / 2)) * 5);
        heroG.set(gx - 2 - bend, gy + t, PAL.wood.l);
        heroG.set(gx - 1 - bend, gy + t, PAL.wood.m);
      }
      heroG.vline(gx - 1, gy - 17, 35, '#d4e6f2');
      heroG.hline(gx - 7, gy, 11, PAL.gold.l);
      fxG.set(gx - 8, gy, '#70eeff');
      return;
    }

    if (wType === 'staff') {
      for (let d = -12; d <= 34; d++) {
        const [px, py] = bladePoint(d, 0);
        heroG.set(px, py, PAL.wood.m);
        heroG.set(px + 1, py, PAL.wood.d);
      }
      const [ox, oy] = bladePoint(38, 0);
      heroG.shadedEllipse(ox, oy, 3.6, 3.6, PAL.emerald);
      fxG.set(ox, oy, '#ffffff');
      fxG.set(ox - 1, oy - 1, '#96f7be');
      if (f % 2 === 0) {
        fxG.set(ox - 4, oy, '#61d7ff');
        fxG.set(ox + 4, oy, '#61d7ff');
      }
      return;
    }

    if (wType === 'axe') {
      const shaftTop = weaponPose === 'victory' ? 21 : 30;
      for (let d = -10; d <= shaftTop; d++) {
        const [px, py] = bladePoint(d, 0);
        heroG.set(px, py, PAL.wood.m);
        heroG.set(px + 1, py, PAL.wood.d);
      }
      const [ax, ay] = bladePoint(shaftTop - 4, 0);
      drawCrescentAxeHead(heroG, fxG, ax, ay, wRamp, '#ff7738');
      return;
    }

    if (wType === 'hammer') {
      for (let d = -10; d <= 26; d++) {
        const [px, py] = bladePoint(d, 0);
        heroG.set(px, py, PAL.bronze.m);
        heroG.set(px + 1, py, PAL.bronze.d);
      }
      const [hx, hy] = bladePoint(26, 0);
      heroG.shadedCylinder(hx - 6, hy - 4, 13, 9, PAL.steel, true);
      heroG.hline(hx - 6, hy - 4, 13, PAL.gold.l);
      heroG.hline(hx - 6, hy + 4, 13, PAL.gold.m);
      fxG.set(hx, hy, f % 2 === 0 ? '#70eeff' : '#fff7ba');
      return;
    }

    if (wType === 'spear' || wType === 'trident') {
      for (let d = -14; d <= 30; d++) {
        const [px, py] = bladePoint(d, 0);
        heroG.set(px, py, PAL.bronze.m);
      }
      for (let d = 30; d <= 40; d++) {
        const [px, py] = bladePoint(d, 0);
        heroG.set(px, py, wRamp.h);
        if (d < 37) {
          const [pxL, pyL] = bladePoint(d, -1);
          const [pxR, pyR] = bladePoint(d, 1);
          heroG.set(pxL, pyL, wRamp.l);
          heroG.set(pxR, pyR, wRamp.m);
        }
      }
      if (wType === 'trident') {
        for (let d = 30; d <= 37; d++) {
          const [l1, l2] = bladePoint(d, -3);
          const [r1, r2] = bladePoint(d, 3);
          heroG.set(l1, l2, PAL.luminita.h);
          heroG.set(r1, r2, PAL.luminita.l);
        }
        const [b1, b2] = bladePoint(30, -2);
        const [b3, b4] = bladePoint(30, 2);
        heroG.line(b1, b2, b3, b4, PAL.gold.l);
      }
      return;
    }

    // Crisp Straight / Slashing Swords & Greatswords
    const isHeavy = wType === 'greatsword' || wType === 'crimson_blade' || wType === 'lightning_blade' || wType === 'aethel';
    const isDagger = wType === 'dagger';
    const isShort = wType === 'short_sword';
    const bladeLen = isDagger ? 17 : isShort ? 25 : isHeavy ? 36 : 31;
    const halfBladeW = isHeavy ? 2 : 1;

    // Hilt & Pommel
    for (let d = -8; d <= 2; d++) {
      const [px, py] = bladePoint(d, 0);
      heroG.set(px, py, PAL.leather.d);
      heroG.set(px + 1, py, PAL.leather.m);
    }
    const [pomX, pomY] = bladePoint(-9, 0);
    heroG.rect(pomX - 1, pomY - 1, 3, 3, guardRamp.l);
    heroG.set(pomX, pomY, wType === 'crimson_blade' ? '#ff3d4d' : guardRamp.h);

    // Ornate Winged Crossguard
    const guardHalf = isHeavy ? 6 : isDagger ? 3 : 4;
    for (let s = -guardHalf; s <= guardHalf; s++) {
      const wingLift = isHeavy && Math.abs(s) >= guardHalf - 1 ? 1 : 0;
      const [gx1, gy1] = bladePoint(3 + wingLift, s);
      const [gx2, gy2] = bladePoint(4 + wingLift, s);
      heroG.set(gx1, gy1, guardRamp.m);
      heroG.set(gx2, gy2, Math.abs(s) >= guardHalf - 1 ? guardRamp.h : guardRamp.l);
    }
    const [cgX, cgY] = bladePoint(3, 0);
    heroG.set(cgX, cgY, loadout.weaponGlow || guardRamp.h);

    // Razor-Sharp Beveled Blade with Glowing Rune Fuller
    for (let d = 5; d <= bladeLen; d++) {
      const tipNarrow = d > bladeLen - 5 ? Math.max(0, halfBladeW - Math.floor((d - (bladeLen - 5)) / 2)) : halfBladeW;
      for (let s = -tipNarrow; s <= tipNarrow; s++) {
        const [bx, by] = bladePoint(d, s);
        let col;
        if (s === 0 && d < bladeLen - 4) {
          col = loadout.weaponGlow && (d + f) % 3 === 0 ? loadout.weaponGlow : wRamp.h;
        } else if (s < 0) {
          col = wRamp.h;
        } else if (s === 0) {
          col = wRamp.l;
        } else {
          col = wRamp.m;
        }
        heroG.set(bx, by, col);
      }
    }

    if (loadout.weaponGlow) {
      const sparkD = 9 + ((f * 7) % Math.max(8, bladeLen - 11));
      const [sx, sy] = bladePoint(sparkD, 0);
      fxG.set(sx, sy, '#ffffff');
      fxG.set(sx - 1, sy, loadout.weaponGlow);
      fxG.set(sx + 1, sy, loadout.weaponGlow);
    }

    if (weaponPose === 'slash') {
      drawPixelSlashArc(fxG, cx + 1, 49, 24, 19, -1.0, 0.95, loadout.weaponGlow || '#fff2a6', PAL.fire.m);
    }
  }

  function drawPaperDollShield(heroG, fxG, loadout, sx, sy, f) {
    const shType = loadout.shield.type;
    const shRamp = PAL[loadout.shield.mat] || PAL.iron;
    const rimRamp = shType === 'crimson_tower' || shType === 'lion' || shType === 'helion' ? PAL.gold : PAL.steel;

    if (shType === 'buckler') {
      heroG.shadedEllipse(sx, sy, 6, 7, PAL.wood);
      heroG.shadedEllipse(sx, sy, 2.2, 2.5, PAL.iron);
      return;
    }

    const isTower = shType === 'crimson_tower' || shType === 'helion';
    const halfW = isTower ? 7 : 6;
    const topY = sy - (isTower ? 12 : 10);
    const botY = sy + (isTower ? 13 : 11);

    for (let y = topY; y <= botY; y++) {
      const t = (y - topY) / Math.max(1, botY - topY);
      const curHalf = t < 0.58 ? halfW : Math.max(1, Math.round(halfW * (1 - (t - 0.58) / 0.46)));
      for (let x = sx - curHalf; x <= sx + curHalf; x++) {
        const isBorder = y === topY || y === botY || x === sx - curHalf || x === sx + curHalf;
        if (isBorder) {
          heroG.set(x, y, x < sx || y === topY ? rimRamp.h : rimRamp.m);
        } else {
          const u = (x - (sx - curHalf)) / Math.max(1, curHalf * 2);
          heroG.set(x, y, u < 0.35 ? shRamp.l : u < 0.72 ? shRamp.m : shRamp.d);
        }
      }
    }

    if (shType === 'crimson_tower' || shType === 'helion') {
      heroG.vline(sx, topY + 3, botY - topY - 6, PAL.gold.h);
      heroG.hline(sx - 4, sy - 1, 9, PAL.gold.h);
      heroG.rect(sx - 1, sy - 2, 3, 3, '#fff7ba');
      if (f % 2 === 0) fxG.set(sx, sy - 1, '#ffffff');
    } else if (shType === 'lion') {
      heroG.shadedEllipse(sx, sy - 1, 3.6, 3.8, PAL.gold);
      heroG.set(sx - 1, sy - 2, '#fff7ba');
      heroG.set(sx + 1, sy - 2, '#fff7ba');
      heroG.set(sx, sy, PAL.gold.d);
    } else if (shType === 'quartz') {
      heroG.line(sx, sy - 6, sx + 3, sy, PAL.luminita.h);
      heroG.line(sx, sy - 6, sx - 3, sy, '#ffffff');
      heroG.line(sx, sy + 6, sx + 3, sy, PAL.luminita.l);
      heroG.line(sx, sy + 6, sx - 3, sy, PAL.luminita.m);
      fxG.set(sx, sy - 1, f % 2 === 0 ? '#ffffff' : '#70eeff');
    } else if (shType === 'bark') {
      heroG.vline(sx, sy - 5, 11, PAL.emerald.l);
      heroG.hline(sx - 3, sy - 1, 7, PAL.emerald.h);
    } else {
      heroG.vline(sx, topY + 2, botY - topY - 4, shRamp.h);
      heroG.shadedEllipse(sx, sy - 1, 2.2, 2.4, rimRamp);
    }
  }

  /* ------------------------------------------------------------------------
     6. PUBLIC PAPER DOLL RENDERER + INTERACTIVE POSE & ANIMATION LOOP
     ------------------------------------------------------------------------ */
  let paperDollPose = 'idle';
  let paperDollTimer = null;
  let paperDollFrame = 0;
  let paperDollCanvasId = null;
  let paperDollStateGetter = null;
  let equipFlashFrames = 0;
  let equipFlashColor = '#ffd86b';

  function triggerEquipFlash(rarity) {
    equipFlashFrames = 6;
    const r = String(rarity || '').toLowerCase();
    equipFlashColor =
      r.includes('mitic') || r.includes('legend')
        ? '#ffd245'
        : r.includes('epic')
        ? '#c084fc'
        : r.includes('rar')
        ? '#60a5fa'
        : '#f4d068';
  }

  function setPaperDollPose(pose) {
    if (pose === 'idle' || pose === 'attack' || pose === 'cast' || pose === 'victory') {
      paperDollPose = pose;
      paperDollFrame = 0;
      if (paperDollCanvasId && typeof paperDollStateGetter === 'function') {
        drawHeroAvatar(paperDollCanvasId, paperDollStateGetter());
      }
    }
  }

  function getPaperDollPose() {
    return paperDollPose;
  }

  function drawHeroAvatar(canvasId, state, opts = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    const loadout = resolveLoadout(state);
    const frameIdx = opts.frame !== undefined ? opts.frame : paperDollFrame;
    const pose = opts.pose || (opts.compact ? 'idle' : paperDollPose);

    const bgG = new PixelGrid(65, 105);
    const heroG = new PixelGrid(65, 105);
    const fxG = new PixelGrid(65, 105);

    drawGothicAlcoveBg(bgG, loadout, frameIdx);
    drawPaperDollHero(heroG, fxG, loadout, frameIdx, pose);
    heroG.applyOutline('#0a080c');

    if (!opts.compact && equipFlashFrames > 0) {
      const burstR = (7 - equipFlashFrames) * 4;
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + equipFlashFrames * 0.4;
        const sx = Math.round(32 + Math.cos(ang) * burstR);
        const sy = Math.round(48 + Math.sin(ang) * (burstR * 1.25));
        fxG.set(sx, sy, i % 2 === 0 ? '#ffffff' : equipFlashColor);
      }
    }

    if (opts.compact || (w <= 150 && h <= 200)) {
      const scale = Math.max(1, Math.floor(Math.min(w / 62, h / 92)));
      const crop = { x: 1, y: 6, w: 62, h: 92 };
      const ox = Math.floor((w - crop.w * scale) / 2);
      const oy = Math.floor((h - crop.h * scale) / 2);
      ctx.fillStyle = '#0c0908';
      ctx.fillRect(0, 0, w, h);
      bgG.flushToCanvas(ctx, ox, oy, scale, crop);
      heroG.flushToCanvas(ctx, ox, oy, scale, crop);
      fxG.flushToCanvas(ctx, ox, oy, scale, crop);
    } else {
      const scale = Math.max(1, Math.floor(Math.min(w / 65, h / 105)));
      const ox = Math.floor((w - 65 * scale) / 2);
      const oy = Math.floor((h - 105 * scale) / 2);
      ctx.fillStyle = '#0c0908';
      ctx.fillRect(0, 0, w, h);
      bgG.flushToCanvas(ctx, ox, oy, scale);
      heroG.flushToCanvas(ctx, ox, oy, scale);
      fxG.flushToCanvas(ctx, ox, oy, scale);
    }

    ctx.save();
    ctx.fillStyle = 'rgba(10, 8, 6, 0.88)';
    ctx.fillRect(8, h - 22, w - 16, 16);
    ctx.strokeStyle = loadout.faction === 'khair' ? 'rgba(230, 72, 59, 0.7)' : 'rgba(212, 168, 67, 0.65)';
    ctx.lineWidth = 1;
    ctx.strokeRect(8, h - 22, w - 16, 16);
    ctx.fillStyle = loadout.faction === 'khair' ? '#ff9482' : '#f4d068';
    ctx.font = 'bold 9px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `${loadout.faction === 'khair' ? '🌋 KHAIR' : '☀️ OGRIY'} • ${loadout.style.toUpperCase()}`,
      w * 0.5,
      h - 14
    );
    ctx.restore();
  }

  function startPaperDollLoop(canvasId, getStateFn) {
    paperDollCanvasId = canvasId;
    paperDollStateGetter = getStateFn;
    if (paperDollTimer) return;
    paperDollTimer = setInterval(() => {
      paperDollFrame = (paperDollFrame + 1) % 64;
      if (equipFlashFrames > 0) equipFlashFrames -= 1;
      if (paperDollCanvasId && typeof paperDollStateGetter === 'function') {
        const pane = document.getElementById('module-pane-hero');
        if (pane && !pane.classList.contains('module-hidden')) {
          drawHeroAvatar(paperDollCanvasId, paperDollStateGetter());
        }
      }
    }, 190);
  }

  function stopPaperDollLoop() {
    if (paperDollTimer) {
      clearInterval(paperDollTimer);
      paperDollTimer = null;
    }
  }

  /* ------------------------------------------------------------------------
     7. BATTLE STAGE 3/4 RIGHT-FACING PIXEL-ART HERO RENDERER
     Grid: 74x72 logical pixels -> rendered @ 3x on #gdl-battle-canvas
     Face/Helm, Weapon & Shield NEVER block each other!
     ------------------------------------------------------------------------ */
  function drawCombatHero(ctx, centerX, centerY, combatState, appState, animInfo = {}) {
    const loadout = resolveLoadout(appState);
    const now = animInfo.now || performance.now();
    const lunge = animInfo.lunge || 0;
    const hitShake = animInfo.hitShake || 0;
    const flash = animInfo.flash || null;
    const stanceColor = animInfo.stanceColor || '#4ac0f0';
    const defZone = (combatState && combatState.defendZone) || 'torso';
    const isKhair = loadout.faction === 'khair';

    const idleFrame = Math.floor(now / 185) % 4;
    const isAttacking = lunge > 2.5;
    const isSuper = flash && flash.side === 'enemy' && flash.type === 'super' && flash.alpha > 0.15;
    const isSpell = flash && flash.side === 'enemy' && flash.type === 'spell' && flash.alpha > 0.15;
    const isHit = hitShake > 1.8;

    const scale = 3;
    const gW = 74;
    const gH = 72;
    const heroG = new PixelGrid(gW, gH);
    const fxG = new PixelGrid(gW, gH);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(centerX, centerY);

    const skipChrome = Boolean(animInfo.skipChrome);
    if (!skipChrome) {
      // 1. Tactical Runic Pedestal
      ctx.fillStyle = isKhair ? 'rgba(230, 72, 59, 0.24)' : 'rgba(212, 168, 67, 0.24)';
      ctx.strokeStyle = stanceColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 66, 74, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(244, 208, 104, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 66, 52, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 2. Dynamic Martial Battle Stance facing RIGHT!
    const cx = 31 + (isAttacking ? 5 : isHit ? -3 : 0);
    const dy = isAttacking ? 2 : (idleFrame === 1 || idleFrame === 2 ? -1 : 0);
    const headDy = isAttacking ? 2 : (idleFrame === 2 ? -1 : 0);
    const skinRamp = loadout.skinRamp || (isKhair ? PAL.skin_khair : PAL.skin_ogriy);
    const hairRamp = loadout.hairRamp || (isKhair ? PAL.obsidian : PAL.hair_ogriy);
    const eyeCol = loadout.eyeColor || (isKhair ? '#ff7438' : '#61e4ff');
    const facial = (loadout.appearance && loadout.appearance.facial) || 'none';
    const bodyType = loadout.body || (loadout.appearance && loadout.appearance.body) || 'guerrero';
    const hairstyle = loadout.hairstyle || (loadout.appearance && loadout.appearance.hairstyle) || 'corto';
    const torsoWDelta = bodyType === 'valkiria' ? -2 : bodyType === 'coloso' ? 2 : 0;
    const pauldronDelta = bodyType === 'valkiria' ? -0.6 : bodyType === 'coloso' ? 0.8 : 0;

    heroG.ellipse(cx, 62, 14, 2.6, 'rgba(6,4,4,0.65)');

    // --- Cape billowing dramatically LEFT ---
    if (loadout.cloak) {
      const cRamp = PAL[loadout.cloak.mat] || PAL.crimson;
      const trim = loadout.cloak.mat === 'crimson' || loadout.cloak.mat === 'solar' ? PAL.gold.l : PAL.steel.l;
      for (let i = 0; i < 34; i++) {
        const y = 25 + i + (i < 10 ? dy : 0);
        const t = i / 33;
        const wind = Math.round(Math.sin(t * 4.0 + idleFrame * 1.6) * (1.8 + t * 2.5));
        const xRight = cx - 4 - Math.floor(t * 2);
        const xLeft = cx - 13 - Math.floor(t * 12) + wind - (isAttacking ? 4 : 0);
        for (let x = xLeft; x <= xRight; x++) {
          const u = (x - xLeft) / Math.max(1, xRight - xLeft);
          heroG.set(x, y, i >= 32 ? trim : u < 0.25 ? cRamp.d : u < 0.65 ? cRamp.m : cRamp.l);
        }
      }
    }

    // --- Athletic Bent-Knee Martial Legs facing RIGHT ---
    const legRamp = loadout.legs ? PAL[loadout.legs.mat] || PAL.iron : PAL.cloth;
    const bootRamp = loadout.boots ? PAL[loadout.boots.mat] || PAL.iron : PAL.leather;

    // Back leg planted rear-left (bent knee)
    heroG.shadedLimb(cx - 5, 44, cx - 10, 52, 2.7, legRamp);
    heroG.shadedLimb(cx - 10, 52, cx - 12, 60, 2.5, bootRamp);
    heroG.rect(cx - 14, 60, 9, 3, bootRamp.m);
    // Front leg lunging forward-right (bent athletic knee!)
    heroG.shadedLimb(cx + 3, 44, cx + 9, 51, 2.8, legRamp);
    heroG.shadedLimb(cx + 9, 51, cx + 7, 60, 2.6, bootRamp);
    heroG.rect(cx + 5, 60, 10, 3, bootRamp.l);
    if (loadout.legs) {
      const kneeTrim = loadout.legs.mat === 'crimson' || loadout.legs.mat === 'solar' ? PAL.gold : PAL.steel;
      heroG.shadedEllipse(cx - 10, 52, 2.5, 2.2, kneeTrim);
      heroG.shadedEllipse(cx + 9, 51, 2.6, 2.2, kneeTrim);
    }

    // --- Shield Held on Back/Flank Side (or Lead Guard) WITHOUT Covering Face! ---
    const shieldY = defZone === 'head' ? 29 + dy : defZone === 'legs' ? 46 + dy : 36 + dy;
    const shieldX = defZone === 'head' ? cx + 15 : cx + 12;

    // --- 3/4 Angled Torso / Cuirass ---
    const cRamp = loadout.chest ? PAL[loadout.chest.mat] || PAL.iron : PAL.cloth;
    const cTrim =
      loadout.chest && (loadout.chest.mat === 'crimson' || loadout.chest.mat === 'solar' || loadout.chest.mat === 'gold')
        ? PAL.gold
        : PAL.steel;
    heroG.shadedTaper(cx, 25 + dy, 16 + torsoWDelta, 13 + torsoWDelta, 19, cRamp, true);
    heroG.hline(cx - 6 - Math.floor(torsoWDelta / 2), 25 + dy, 13 + torsoWDelta, cTrim.l);
    if (loadout.chest) {
      heroG.rect(cx + 1, 30 + dy, 4, 4, isKhair ? '#ff644a' : cTrim.h);
      heroG.hline(cx - 5, 36 + dy, 11 + Math.floor(torsoWDelta / 2), cRamp.d);
    }
    const btRamp = loadout.belt ? PAL[loadout.belt.mat] || PAL.leather : PAL.leather;
    heroG.shadedCylinder(cx - 6 - Math.floor(torsoWDelta / 2), 40 + dy, 14 + torsoWDelta, 4, btRamp, true);
    heroG.rect(cx + 1, 40 + dy, 3, 4, PAL.gold.l);

    // --- Pauldrons ---
    if (loadout.pauldrons) {
      const pRamp = PAL[loadout.pauldrons.mat] || PAL.iron;
      const pTrim = loadout.pauldrons.mat === 'crimson' || loadout.pauldrons.mat === 'solar' ? PAL.gold : PAL.steel;
      heroG.shadedEllipse(cx - 8 - Math.floor(torsoWDelta / 2), 27 + dy, 4.6 + pauldronDelta, 3.8 + pauldronDelta * 0.6, pRamp);
      heroG.shadedEllipse(cx + 7 + Math.floor(torsoWDelta / 2), 27 + dy, 4.8 + pauldronDelta, 4.0 + pauldronDelta * 0.6, pRamp);
      heroG.hline(cx + 3, 30 + dy, 8, pTrim.l);
      if (loadout.pauldrons.type === 'spiked') {
        heroG.line(cx - 10, 24 + dy, cx - 14, 20 + dy, pTrim.h);
        heroG.line(cx + 9, 24 + dy, cx + 13, 20 + dy, pTrim.h);
      }
    }

    // --- Head & Helmet (100% CLEAR & READABLE facing RIGHT!) ---
    heroG.shadedCylinder(cx - 1, 21 + headDy, 4, 4, skinRamp);
    if (hairstyle === 'largo' && (!loadout.helm || loadout.hideHelm || loadout.helm.type === 'crown' || loadout.helm.type === 'diadem')) {
      const hWave = idleFrame & 1;
      heroG.shadedTaper(cx - 5, 13 + headDy, 5, 6, 13, hairRamp, true);
      heroG.line(cx - 7, 18 + headDy, cx - 11 - hWave, 25 + headDy, hairRamp.m);
      heroG.line(cx - 6, 17 + headDy, cx - 9 - hWave, 24 + headDy, hairRamp.l);
    }
    heroG.shadedEllipse(cx + 1, 16 + headDy, 5.2, 5.6, skinRamp);
    const visorCol = eyeCol;

    if (loadout.helm && !loadout.hideHelm) {
      const hRamp = PAL[loadout.helm.mat] || PAL.iron;
      const hType = loadout.helm.type;
      const hTrim = hType === 'crimson_helm' || hType === 'greathelm' ? PAL.gold : PAL.steel;
      if (hType === 'crown' || hType === 'diadem') {
        heroG.shadedEllipse(cx, 13 + headDy, 5.2, 2.8, hairRamp);
        if (hairstyle === 'cresta') {
          heroG.shadedTaper(cx, 7 + headDy, 3, 5, 6, hairRamp, true);
        }
        heroG.hline(cx - 4, 12 + headDy, 10, hTrim.l);
        heroG.vline(cx - 2, 8 + headDy, 4, hTrim.h);
        heroG.vline(cx + 1, 7 + headDy, 5, hTrim.h);
        heroG.vline(cx + 4, 9 + headDy, 3, hTrim.l);
        fxG.hline(cx + 2, 16 + headDy, 2, visorCol);
      } else if (hType === 'hood') {
        heroG.shadedEllipse(cx, 15 + headDy, 6.4, 5.6, hRamp);
        heroG.rect(cx + 1, 15 + headDy, 5, 3, '#100c0d');
        fxG.hline(cx + 2, 16 + headDy, 3, visorCol);
      } else {
        heroG.shadedEllipse(cx + 1, 16 + headDy, 6.2, 6.4, hRamp);
        heroG.hline(cx - 4, 14 + headDy, 11, hTrim.l);
        heroG.hline(cx + 1, 16 + headDy, 6, '#0b080a');
        fxG.hline(cx + 2, 16 + headDy, 4, visorCol);
        fxG.set(cx + 4, 16 + headDy, '#ffffff');
        if (hType === 'crimson_helm' || hType === 'greathelm') {
          const plRamp = hType === 'crimson_helm' ? PAL.crimson : PAL.gold;
          const pWave = idleFrame & 1;
          heroG.shadedEllipse(cx - 1, 9 + headDy, 3, 2, plRamp);
          heroG.line(cx - 3, 9 + headDy, cx - 11, 11 + headDy + pWave, plRamp.l);
          heroG.line(cx - 3, 10 + headDy, cx - 12, 13 + headDy + pWave, plRamp.m);
        }
      }
    } else {
      if (isKhair) {
        heroG.line(cx - 2, 12 + headDy, cx - 6, 7 + headDy, PAL.obsidian.l);
        heroG.line(cx + 3, 12 + headDy, cx + 6, 7 + headDy, PAL.obsidian.l);
        fxG.hline(cx + 2, 16 + headDy, 3, eyeCol);
      } else {
        if (hairstyle === 'cresta') {
          heroG.shadedTaper(cx, 6 + headDy, 3, 6, 7, hairRamp, true);
          heroG.hline(cx - 2, 12 + headDy, 6, hairRamp.l);
          heroG.line(cx - 1, 7 + headDy, cx + 1, 11 + headDy, hairRamp.h);
        } else {
          heroG.shadedEllipse(cx, 12 + headDy, 5.5, 2.8, hairRamp);
          heroG.vline(cx - 4, 12 + headDy, hairstyle === 'largo' ? 9 : 5, hairRamp.d);
        }
        heroG.set(cx + 3, 16 + headDy, eyeCol);
      }
      if (facial === 'beard') {
        const bRamp = isKhair ? PAL.obsidian : hairRamp;
        heroG.shadedTaper(cx + 2, 18 + headDy, 6, 4, 4, bRamp, false);
      } else if (facial === 'scar') {
        heroG.line(cx + 2, 14 + headDy, cx + 4, 19 + headDy, '#c93842');
      }
    }

    // --- Shield (positioned cleanly on Hero's front flank, never obscuring face!) ---
    const armRamp = loadout.bracers ? PAL[loadout.bracers.mat] || PAL.iron : PAL.cloth;
    if (loadout.shield) {
      drawPaperDollShield(heroG, fxG, loadout, shieldX, shieldY, idleFrame);
    } else {
      heroG.shadedCylinder(shieldX - 3, shieldY - 3, 5, 7, armRamp, true);
    }
    // Subtle Emerald Defend-Zone Indicator Bracket beside guarded body zone
    if (!skipChrome) {
      const guardZoneY = defZone === 'head' ? 16 + headDy : defZone === 'legs' ? 50 : 34 + dy;
      const guardCol = idleFrame % 2 === 0 ? '#59f299' : '#26a65b';
      fxG.vline(cx + 20, guardZoneY - 6, 13, guardCol);
      fxG.hline(cx + 17, guardZoneY - 7, 4, guardCol);
      fxG.hline(cx + 17, guardZoneY + 7, 4, guardCol);
    }

    // --- Foreground Weapon Arm & Equipped Weapon (sweeping forward toward enemy!) ---
    heroG.shadedLimb(cx - 7, 29 + dy, isAttacking ? cx + 8 : cx - 4, isAttacking ? 31 + dy : 37 + dy, 2.2, armRamp);
    if (loadout.weapon) {
      drawCombatPixelWeapon(heroG, fxG, loadout, cx, dy, { isAttacking, isSuper, isSpell, idleFrame });
    }

    // --- Stance Ambient Particles ---
    const stancePxCol =
      combatState && combatState.stance === 'furia_dragon'
        ? '#ff5a3c'
        : combatState && combatState.stance === 'velo_sombra'
        ? '#59f299'
        : '#61d7ff';
    for (let i = 0; i < 6; i++) {
      const px = cx - 15 + ((i * 9 + idleFrame * 3) % 32);
      const py = 60 - ((i * 11 + idleFrame * 6) % 44);
      fxG.set(px, py, i % 2 === 0 ? '#ffffff' : stancePxCol);
    }

    if (isSuper) {
      for (let y = 2; y < 64; y += 2) {
        fxG.set(cx + 15 + ((y + idleFrame) % 3) - 1, y, '#fff7ba');
        fxG.set(cx + 16, y, '#ffd245');
      }
    } else if (isSpell) {
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2 + now * 0.01;
        fxG.set(Math.round(cx + 15 + Math.cos(ang) * 7), Math.round(28 + Math.sin(ang) * 7), a % 2 === 0 ? '#ffffff' : '#61d7ff');
      }
    }

    heroG.applyOutline('#0a080c');

    if (isHit) {
      const flashCol = Math.floor(now / 60) % 2 === 0 ? '#ffffff' : '#ff6b6b';
      for (let i = 0; i < heroG.data.length; i++) {
        if (heroG.data[i] && heroG.data[i] !== '#0a080c' && heroG.data[i] !== 'rgba(6,4,4,0.65)') {
          heroG.data[i] = flashCol;
        }
      }
    }

    const ox = Math.round(-(gW * scale) / 2 + 12);
    const oy = Math.round(66 - 63 * scale);
    heroG.flushToCanvas(ctx, ox, oy, scale);
    fxG.flushToCanvas(ctx, ox, oy, scale);

    if (!skipChrome) {
      // 3. Nameplate under Hero Pedestal
      ctx.fillStyle = 'rgba(10, 8, 6, 0.92)';
      ctx.fillRect(-76, 56, 152, 18);
      ctx.strokeStyle = stanceColor;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-76, 56, 152, 18);
      ctx.fillStyle = '#fff5d6';
      ctx.font = 'bold 10px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`⚜️ ${loadout.name} [GUARDIA: ${defZone.toUpperCase()}]`, 0, 65);
    }

    ctx.restore();
  }

  function drawCombatPixelWeapon(heroG, fxG, loadout, cx, dy, anim) {
    const wType = loadout.weapon.type;
    const wRamp = PAL[loadout.weapon.mat] || PAL.steel;
    const guardRamp = wType === 'crimson_blade' || wType === 'aethel' || wType === 'lightning_blade' ? PAL.gold : PAL.bronze;

    // Weapon held boldly forward/upward from combat weapon hand
    const hx = anim.isAttacking ? cx + 11 : cx - 3;
    const hy = anim.isAttacking ? 31 + dy : 37 + dy;
    const ang = anim.isAttacking ? 1.42 : anim.isSuper ? 0.3 : 0.72;
    const sin = Math.sin(ang);
    const cos = Math.cos(ang);
    const pt = (d, p) => [Math.round(hx + d * sin + p * cos), Math.round(hy - d * cos + p * sin)];

    if (wType === 'bow') {
      for (let t = -13; t <= 13; t++) {
        const b = Math.round(Math.cos((t / 13) * (Math.PI / 2)) * 4);
        heroG.set(cx + 14 + b, 31 + dy + t, PAL.wood.l);
      }
      heroG.vline(cx + 14, 19 + dy, 25, '#e0f0ff');
      heroG.hline(cx + 11, 31 + dy, 12, PAL.gold.l);
      fxG.set(cx + 23, 31 + dy, '#70eeff');
      return;
    }

    if (wType === 'staff') {
      for (let d = -8; d <= 28; d++) {
        const [px, py] = pt(d, 0);
        heroG.set(px, py, PAL.wood.m);
      }
      const [ox, oy] = pt(31, 0);
      heroG.shadedEllipse(ox, oy, 3, 3, PAL.emerald);
      fxG.set(ox, oy, '#ffffff');
      return;
    }

    if (wType === 'axe') {
      for (let d = -6; d <= 26; d++) {
        const [px, py] = pt(d, 0);
        heroG.set(px, py, PAL.wood.m);
      }
      const [ax, ay] = pt(23, 0);
      drawCrescentAxeHead(heroG, fxG, ax, ay, wRamp, '#ff7738');
    } else if (wType === 'hammer') {
      for (let d = -6; d <= 24; d++) {
        const [px, py] = pt(d, 0);
        heroG.set(px, py, PAL.bronze.m);
      }
      const [mx, my] = pt(25, 0);
      heroG.shadedCylinder(mx - 4, my - 4, 9, 8, PAL.steel, true);
      fxG.set(mx, my, '#70eeff');
    } else {
      const len = wType === 'dagger' ? 16 : wType === 'aethel' || wType === 'crimson_blade' || wType === 'greatsword' ? 32 : 26;
      for (let d = -5; d <= 2; d++) {
        const [px, py] = pt(d, 0);
        heroG.set(px, py, PAL.leather.d);
      }
      for (let s = -4; s <= 4; s++) {
        const [gx, gy] = pt(3, s);
        heroG.set(gx, gy, guardRamp.l);
      }
      for (let d = 4; d <= len; d++) {
        const hw = d > len - 4 ? 0 : 1;
        for (let s = -hw; s <= hw; s++) {
          const [bx, by] = pt(d, s);
          const col =
            s === 0 && loadout.weaponGlow && (d + anim.idleFrame) % 3 === 0
              ? loadout.weaponGlow
              : s <= 0
              ? wRamp.h
              : wRamp.m;
          heroG.set(bx, by, col);
        }
      }
      if (loadout.weaponGlow) {
        const [sx, sy] = pt(len - 4, 0);
        fxG.set(sx, sy, '#ffffff');
      }
    }

    // Thick Luminous Retro Pixel Crescent Slash Wave!
    if (anim.isAttacking) {
      drawPixelSlashArc(
        fxG,
        cx + 15,
        32,
        21,
        22,
        -1.15,
        1.15,
        anim.isSuper ? '#fff282' : loadout.weaponGlow || '#ffe58f',
        PAL.fire.m
      );
      // 4-point impact spark stars
      [[cx + 34, 24], [cx + 35, 38]].forEach(([sx, sy]) => {
        fxG.set(sx, sy, '#ffffff');
        fxG.set(sx - 1, sy, '#ffd245');
        fxG.set(sx + 1, sy, '#ffd245');
        fxG.set(sx, sy - 1, '#ffd245');
        fxG.set(sx, sy + 1, '#ffd245');
      });
    }
  }

  /* ------------------------------------------------------------------------
     8. HERO PIXEL-ART BUST PORTRAIT (44x44 Combat Header & 132x132 Profile)
     ------------------------------------------------------------------------ */
  function drawHeroPortrait(canvasId, state) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    const loadout = resolveLoadout(state);
    const bgG = new PixelGrid(65, 105);
    const heroG = new PixelGrid(65, 105);
    const fxG = new PixelGrid(65, 105);

    drawGothicAlcoveBg(bgG, loadout, 0);
    drawPaperDollHero(heroG, fxG, loadout, 0, 'idle');
    heroG.applyOutline('#0a080c');

    if (w < 66) {
      const tight = { x: 21, y: 14, w: 22, h: 22 };
      const sc2 = Math.max(1, Math.floor(Math.min(w / tight.w, h / tight.h)));
      const ox = Math.floor((w - tight.w * sc2) / 2);
      const oy = Math.floor((h - tight.h * sc2) / 2);
      ctx.fillStyle = '#0e0a09';
      ctx.fillRect(0, 0, w, h);
      bgG.flushToCanvas(ctx, ox, oy, sc2, tight);
      heroG.flushToCanvas(ctx, ox, oy, sc2, tight);
      fxG.flushToCanvas(ctx, ox, oy, sc2, tight);
    } else {
      const crop = { x: 16, y: 11, w: 33, h: 33 };
      const scale = Math.max(1, Math.floor(Math.min(w / crop.w, h / crop.h)));
      const ox = Math.floor((w - crop.w * scale) / 2);
      const oy = Math.floor((h - crop.h * scale) / 2);
      ctx.fillStyle = '#0e0a09';
      ctx.fillRect(0, 0, w, h);
      bgG.flushToCanvas(ctx, ox, oy, scale, crop);
      heroG.flushToCanvas(ctx, ox, oy, scale, crop);
      fxG.flushToCanvas(ctx, ox, oy, scale, crop);
    }
  }

  /* ------------------------------------------------------------------------
     9. PIXEL-ART COMBAT COMPANIONS (IGNIFER / MOUNTS & DISCIPLES) + PIXEL VFX
     ------------------------------------------------------------------------ */
  function drawCombatMountPixel(ctx, x, y, morok, now) {
    if (!morok) return;
    const f = Math.floor((now || performance.now()) / 170) & 3;
    const id = String(morok.id || morok.name || '').toLowerCase();
    const isIgnifer = id.includes('ignifer') || id.includes('fuego');
    const isGrifo = id.includes('grifo') || id.includes('helion');
    const isPantera = id.includes('pantera') || id.includes('ecos') || id.includes('acechador');

    const g = new PixelGrid(26, 24);
    const fx = new PixelGrid(26, 24);
    const dy = f === 1 || f === 2 ? -1 : 0;

    if (isGrifo) {
      // Armored Golden Imperial Griffin
      g.shadedEllipse(11, 13 + dy, 6, 4, PAL.bronze);
      // Animated flapping wings
      const wingY = f % 2 === 0 ? 5 : 9;
      g.shadedLimb(10, 11 + dy, 4, wingY, 2, PAL.gold);
      g.shadedLimb(12, 11 + dy, 8, wingY - 1, 2, PAL.gold);
      // Eagle head & golden beak
      g.shadedEllipse(18, 9 + dy, 3.2, 3.0, PAL.steel);
      g.hline(20, 9 + dy, 3, PAL.gold.h);
      fx.set(19, 8 + dy, '#fff7ba');
      // Claws
      g.vline(8, 17, 5, PAL.bronze.d);
      g.vline(14, 17, 5, PAL.bronze.d);
      g.hline(7, 21, 3, PAL.gold.l);
      g.hline(13, 21, 3, PAL.gold.l);
    } else if (isPantera) {
      // Shadow Panther of the Echoes
      g.shadedEllipse(11, 15 + dy, 6.5, 3.3, PAL.obsidian);
      g.shadedEllipse(18, 12 + dy, 3.0, 2.8, PAL.obsidian);
      g.set(17, 9 + dy, PAL.obsidian.l);
      g.set(19, 9 + dy, PAL.obsidian.l);
      fx.hline(19, 12 + dy, 2, '#59f299');
      // Whipping shadow tail
      g.line(5, 14 + dy, 2, 10 + (f & 1), PAL.emerald.l);
      g.vline(8, 18, 4, PAL.obsidian.d);
      g.vline(15, 18, 4, PAL.obsidian.d);
    } else {
      // Ignifer (Blazing Flame Steed) or Armored Dawn Warhorse
      const bodyRamp = isIgnifer ? PAL.obsidian : PAL.steel;
      const maneRamp = isIgnifer ? PAL.fire : PAL.gold;
      // Steed torso & barding
      g.shadedEllipse(11, 13 + dy, 6.5, 3.8, bodyRamp);
      g.shadedTaper(11, 10 + dy, 7, 5, 5, isIgnifer ? PAL.crimson : PAL.gold, true);
      // Neck & armored head facing right
      g.shadedLimb(15, 12 + dy, 18, 7 + dy, 2.2, bodyRamp);
      g.shadedEllipse(20, 7 + dy, 3.0, 2.2, bodyRamp);
      // Flowing blazing mane & tail
      for (let i = 0; i < 4; i++) {
        fx.set(14 - i, 6 + dy + ((i + f) & 1), maneRamp.h);
        fx.set(15 - i, 8 + dy, maneRamp.m);
      }
      g.line(5, 12 + dy, 2, 15 + (f & 1), maneRamp.l);
      fx.set(2, 14 + (f & 1), maneRamp.h);
      // Glowing eyes & prancing hooves
      fx.set(20, 6 + dy, isIgnifer ? '#fff7ba' : '#61e4ff');
      const legShift = f & 1;
      g.vline(7, 16, 5 - legShift, bodyRamp.m);
      g.vline(10, 16, 4 + legShift, bodyRamp.d);
      g.vline(14, 16, 4 + legShift, bodyRamp.m);
      g.vline(16, 16, 5 - legShift, bodyRamp.d);
      if (isIgnifer) {
        fx.set(7, 21 - legShift, '#ffba33');
        fx.set(16, 21 - legShift, '#ffba33');
      }
    }

    g.applyOutline('#0a080c');
    const scale = 2;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    g.flushToCanvas(ctx, Math.round(x - 13 * scale), Math.round(y - 12 * scale), scale);
    fx.flushToCanvas(ctx, Math.round(x - 13 * scale), Math.round(y - 12 * scale), scale);
    ctx.fillStyle = 'rgba(10, 8, 6, 0.88)';
    ctx.fillRect(x - 36, y + 25, 72, 13);
    ctx.strokeStyle = isIgnifer ? '#ff8c24' : '#d4a843';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 36, y + 25, 72, 13);
    ctx.font = 'bold 9px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f4d068';
    ctx.fillText(`${String(morok.name || 'Morok').split(' ')[0]} (${morok.hp})`, x, y + 32);
    ctx.restore();
  }

  function drawCombatDisciplePixel(ctx, x, y, icon, now) {
    const f = Math.floor((now || performance.now()) / 200) & 3;
    const dy = f === 1 || f === 2 ? -1 : 0;
    const isMage = String(icon || '').includes('🪄');
    const isRogue = String(icon || '').includes('🗡');
    const g = new PixelGrid(20, 24);
    const fx = new PixelGrid(20, 24);

    const cloak = isMage ? PAL.luminita : isRogue ? PAL.emerald : PAL.crimson;
    const armor = isMage ? PAL.violet : isRogue ? PAL.obsidian : PAL.steel;

    // Mini cloak + body + hood/helm
    g.shadedTaper(9, 10 + dy, 6, 9, 11, cloak, false);
    g.vline(8, 17, 5, PAL.leather.d);
    g.vline(11, 17, 5, PAL.leather.d);
    g.shadedTaper(10, 10 + dy, 7, 5, 8, armor, true);
    g.shadedEllipse(10, 6 + dy, 3.0, 3.2, isMage || isRogue ? cloak : armor);
    fx.hline(10, 6 + dy, 2, isMage ? '#61e4ff' : isRogue ? '#59f299' : '#ffd245');

    // Mini weapon
    if (isMage) {
      g.vline(15, 5 + dy, 15, PAL.wood.m);
      fx.rect(14, 3 + dy, 3, 3, f % 2 === 0 ? '#ffffff' : '#61e4ff');
    } else if (isRogue) {
      g.line(14, 14 + dy, 18, 11 + dy, PAL.emerald.h);
      g.line(6, 14 + dy, 3, 12 + dy, PAL.emerald.l);
    } else {
      g.vline(15, 5 + dy, 10, PAL.steel.h);
      g.hline(13, 14 + dy, 5, PAL.gold.l);
    }

    g.applyOutline('#0a080c');
    const scale = 2;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    g.flushToCanvas(ctx, Math.round(x - 10 * scale), Math.round(y - 12 * scale), scale);
    fx.flushToCanvas(ctx, Math.round(x - 10 * scale), Math.round(y - 12 * scale), scale);
    ctx.restore();
  }

  function drawPixelBattleFx(ctx, targetX, targetY, canvasH, flashEffect, combatState) {
    if (!flashEffect || flashEffect.alpha <= 0.04) return;
    const a = Math.min(1, flashEffect.alpha);
    const px = 4;
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    const enemyId = String((combatState && combatState.enemy && combatState.enemy.id) || '').toLowerCase();
    const isEnemyStrike = flashEffect.side === 'hero';
    const isCrystalEnemy = /krystallos|golem|elemental|leviatan|escorpion|serpiente/.test(enemyId);
    const isArcaneEnemy = /sylvaris|devorador|espectro|centinela_sombra|sirena/.test(enemyId);
    const isFireEnemy = /vorathax|malakor|mirmidon|caballero_ceniza/.test(enemyId);

    if (flashEffect.type === 'super') {
      // Stepped Retro Pixel Golden Lightning Pillar
      ctx.fillStyle = `rgba(255, 224, 102, ${a * 0.45})`;
      ctx.fillRect(Math.round(targetX - 24), 0, 48, canvasH);
      for (let y = 4; y < canvasH - 8; y += px * 2) {
        const zig = ((y / (px * 2)) & 1) ? -px * 2 : px * 2;
        ctx.fillStyle = `rgba(255, 252, 210, ${a})`;
        ctx.fillRect(Math.round(targetX + zig - px), y, px * 3, px * 2);
      }
    } else if (flashEffect.type === 'spell' || (isEnemyStrike && (isCrystalEnemy || isArcaneEnemy))) {
      // Pixelated Expanding Arcane / Crystal / Eldritch Rune Ring
      const r = Math.round((1.1 - a) * 58 + 16);
      const ringCol = isEnemyStrike && isArcaneEnemy ? `rgba(180, 96, 255, ${a})` : `rgba(74, 212, 255, ${a})`;
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        ctx.fillStyle = i % 2 === 0 ? `rgba(235, 252, 255, ${a})` : ringCol;
        ctx.fillRect(Math.round(targetX + Math.cos(ang) * r), Math.round(targetY + Math.sin(ang) * r), px, px);
      }
    } else if (isEnemyStrike && isFireEnemy) {
      // Blazing Magma / Eclipse Flame Burst
      const r = Math.round((1.1 - a) * 52 + 12);
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        ctx.fillStyle = i % 2 === 0 ? `rgba(255, 218, 92, ${a})` : `rgba(255, 72, 36, ${a})`;
        ctx.fillRect(Math.round(targetX + Math.cos(ang) * r), Math.round(targetY + Math.sin(ang) * r), px * 2, px);
      }
    }

    // Crisp Pixel Diagonal Slash Cross + Impact Sparks
    const mainCol =
      flashEffect.type === 'super'
        ? `rgba(255, 242, 150, ${a})`
        : flashEffect.type === 'spell' || (isEnemyStrike && isCrystalEnemy)
        ? `rgba(110, 232, 255, ${a})`
        : isEnemyStrike && isArcaneEnemy
        ? `rgba(196, 120, 255, ${a})`
        : isEnemyStrike && isFireEnemy
        ? `rgba(255, 118, 36, ${a})`
        : `rgba(255, 110, 88, ${a})`;
    if (isEnemyStrike && !isFireEnemy && !isCrystalEnemy && !isArcaneEnemy) {
      // Ferocious 3-Claw Crimson Monster Rake across Hero
      for (let c = -1; c <= 1; c++) {
        const offX = c * 11;
        const offY = c * 4;
        for (let i = -7; i <= 7; i++) {
          ctx.fillStyle = Math.abs(i) < 3 ? `rgba(255, 245, 220, ${a})` : `rgba(255, 58, 48, ${a})`;
          ctx.fillRect(Math.round(targetX + offX - i * px), Math.round(targetY + offY + i * px), px, px);
        }
      }
    } else {
      for (let i = -8; i <= 8; i++) {
        ctx.fillStyle = Math.abs(i) < 3 ? `rgba(255, 255, 255, ${a})` : mainCol;
        ctx.fillRect(Math.round(targetX + i * px), Math.round(targetY + i * px), px, px);
        ctx.fillRect(Math.round(targetX - i * px), Math.round(targetY + i * px), px, px);
      }
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     10. COMPLETE HD PIXEL-ART BESTIARY (ALL 27 CREATURES & ENDGAME BOSSES)
     Rendered facing LEFT toward Hero on a 76x72 logical grid (no static JPGs!)
     ------------------------------------------------------------------------ */
  function classifyCreaturePixel(en) {
    const id = String((en && en.id) || '').toLowerCase();
    if (en && en.isPvp) return { kind: 'pvp_warrior', pal: PAL.obsidian, accent: '#ff5a4a' };
    if (id.includes('malakor')) return { kind: 'eclipse_emperor', pal: PAL.obsidian, trim: PAL.gold, accent: '#ff3d3d', isBoss: true };
    if (id.includes('vorathax')) return { kind: 'eclipse_dragon', pal: PAL.obsidian, trim: PAL.fire, accent: '#ff5926', isBoss: true };
    if (id.includes('krystallos')) return { kind: 'crystal_king', pal: PAL.luminita, trim: PAL.gold, accent: '#70f2ff', isBoss: true };
    if (id.includes('vaelen')) return { kind: 'archinquisitor', pal: PAL.gold, trim: PAL.solar, accent: '#ffe97a', isBoss: true };
    if (id.includes('sylvaris')) return { kind: 'archdruid_stag', pal: PAL.emerald, trim: PAL.wood, accent: '#78ffad', isBoss: true };
    if (id.includes('leviatan')) return { kind: 'astral_leviathan', pal: PAL.luminita, trim: PAL.violet, accent: '#75e8ff', isBoss: true };
    if (id.includes('maniqui')) return { kind: 'automaton', pal: PAL.bronze, trim: PAL.iron, accent: '#ffba33' };
    if (id.includes('golem_luminita')) return { kind: 'golem', pal: PAL.luminita, trim: PAL.stone, accent: '#61e4ff' };
    if (id.includes('serafin_piedra')) return { kind: 'seraph', pal: PAL.stone, trim: PAL.gold, accent: '#fff282' };
    if (id.includes('centinela_alado')) return { kind: 'seraph', pal: PAL.gold, trim: PAL.steel, accent: '#ffe58f' };
    if (id.includes('gargola')) return { kind: 'gargoyle', pal: PAL.stone, trim: PAL.obsidian, accent: '#ff4f5e' };
    if (id.includes('centinela_sombra')) return { kind: 'wraith', pal: PAL.obsidian, trim: PAL.violet, accent: '#c084fc' };
    if (id.includes('espectro')) return { kind: 'wraith', pal: PAL.emerald, trim: PAL.luminita, accent: '#80ffd4' };
    if (id.includes('lobo')) return { kind: 'wolf', pal: PAL.iron, trim: PAL.gold, accent: '#ffba33' };
    if (id.includes('jabal')) return { kind: 'boar', pal: PAL.leather, trim: PAL.iron, accent: '#ff6e4a' };
    if (id.includes('oso')) return { kind: 'bear', pal: PAL.wood, trim: PAL.emerald, accent: '#61e4ff' };
    if (id.includes('centauro')) return { kind: 'centaur', pal: PAL.bronze, trim: PAL.gold, accent: '#ffe27a' };
    if (id.includes('acechador')) return { kind: 'treant', pal: PAL.wood, trim: PAL.emerald, accent: '#6eff9c' };
    if (id.includes('sirena')) return { kind: 'siren', pal: PAL.luminita, trim: PAL.violet, accent: '#a8f0ff' };
    if (id.includes('serpiente')) return { kind: 'serpent', pal: PAL.luminita, trim: PAL.ice, accent: '#c2f8ff' };
    if (id.includes('elemental')) return { kind: 'frost_elem', pal: PAL.ice, trim: PAL.luminita, accent: '#ffffff' };
    if (id.includes('escorpion')) return { kind: 'scorpion', pal: PAL.violet, trim: PAL.luminita, accent: '#68eeff' };
    if (id.includes('devorador')) return { kind: 'aberration', pal: PAL.violet, trim: PAL.obsidian, accent: '#ff52c8' };
    if (id.includes('mirmidon')) return { kind: 'knight', pal: PAL.obsidian, trim: PAL.fire, accent: '#ff6a33' };
    if (id.includes('caballero_ceniza')) return { kind: 'knight', pal: PAL.crimson, trim: PAL.obsidian, accent: '#ff4d4d' };
    if (id.includes('inquisidor')) return { kind: 'archinquisitor', pal: PAL.violet, trim: PAL.gold, accent: '#ffd647' };
    if (id.includes('saqueador')) return { kind: 'knight', pal: PAL.leather, trim: PAL.crimson, accent: '#ff8a47' };
    if (id.includes('recluta')) return { kind: 'knight', pal: PAL.iron, trim: PAL.gold, accent: '#61e4ff' };
    return { kind: 'wolf', pal: PAL.iron, trim: PAL.crimson, accent: '#ff6a4a' };
  }

  function renderCreatureToGrid(g, fx, en, f, attacking) {
    const spec = classifyCreaturePixel(en);
    const kind = spec.kind;
    const p = spec.pal || PAL.iron;
    const tr = spec.trim || PAL.gold;
    const acc = spec.accent || '#ff4f5e';
    const cx = 38 + (attacking ? -5 : 0);
    const dy = f === 1 || f === 2 ? -1 : 0;
    const floatDy = Math.round(Math.sin(f * (Math.PI / 2)) * 2);

    // Ground shadow
    g.ellipse(cx, 63, spec.isBoss ? 20 : 15, 2.8, 'rgba(6,4,4,0.65)');

    if (kind === 'eclipse_dragon') {
      // VORATHAX: Coiled Ferocious Magma-Winged Eclipse Dragon facing LEFT!
      const wingUp = f === 0 || f === 3 ? -6 : 4;
      // Back & Front Sculpted Bat-Ribbed Dragon Wings with Molten Membrane
      const wTopX = cx + 21, wTopY = 10 + wingUp;
      const wTipX = cx + 33, wTipY = 23 + wingUp;
      for (let t = 0; t <= 16; t++) {
        const u = t / 16;
        const bx = Math.round(cx + 3 + u * 16);
        const by = Math.round(32 + dy + u * 5);
        const ex = Math.round(wTopX + (wTipX - wTopX) * u);
        const ey = Math.round(wTopY + (wTipY - wTopY) * u);
        g.line(bx, by, ex, ey, t % 4 === 0 ? PAL.fire.h : t % 2 === 0 ? PAL.fire.m : PAL.crimson.d);
      }
      g.shadedLimb(cx + 3, 29 + dy, wTopX, wTopY, 2.8, PAL.obsidian);
      g.shadedLimb(wTopX, wTopY, wTipX, wTipY, 2.0, PAL.obsidian);
      g.line(wTopX, wTopY, cx + 19, 34 + dy, PAL.obsidian.l);
      // Far wing arching behind neck
      for (let t = 0; t <= 10; t++) {
        const u = t / 10;
        g.line(cx - 4 - Math.round(u * 4), 26 + dy, cx - 15 - Math.round(u * 8), 11 + wingUp + Math.round(u * 8), t % 3 === 0 ? PAL.fire.m : PAL.crimson.d);
      }
      g.shadedLimb(cx - 3, 26 + dy, cx - 16, 10 + wingUp, 2.4, PAL.obsidian);

      // Coiled Spiked Tail sweeping right & curving up
      g.shadedLimb(cx + 11, 47, cx + 25, 53, 3.4, PAL.obsidian);
      g.shadedLimb(cx + 25, 53, cx + 32, 41 + (f & 1), 2.2, PAL.obsidian);
      g.line(cx + 16, 48, cx + 18, 44, PAL.fire.l);
      g.line(cx + 22, 50, cx + 24, 46, PAL.fire.l);
      fx.rect(cx + 31, 38, 3, 3, '#ffba33');

      // Sculpted Dragon Haunches, Bowed Reptilian Belly & Taloned Claws
      g.shadedEllipse(cx + 7, 45 + dy, 9.5, 8.5, PAL.obsidian);
      g.shadedEllipse(cx - 2, 37 + dy, 10.5, 9.5, PAL.obsidian);
      g.shadedEllipse(cx - 4, 39 + dy, 6.0, 6.5, PAL.fire); // glowing magma chest scales
      g.hline(cx - 8, 36 + dy, 8, PAL.obsidian.d);
      g.hline(cx - 8, 40 + dy, 8, PAL.obsidian.d);
      g.shadedLimb(cx - 7, 45, cx - 13, 55, 3.2, PAL.obsidian);
      g.shadedLimb(cx - 13, 55, cx - 16, 61, 2.4, PAL.obsidian);
      g.shadedLimb(cx + 8, 48, cx + 12, 60, 3.2, PAL.obsidian);
      g.hline(cx - 19, 61, 5, PAL.fire.l); // front talons
      g.hline(cx + 9, 61, 5, PAL.fire.l);  // rear talons

      // S-Curved Scaled Neck + Fierce Open-Jawed Horned Dragon Skull facing LEFT
      g.shadedLimb(cx - 5, 31 + dy, cx - 12, 20 + dy, 4.4, PAL.obsidian);
      g.shadedLimb(cx - 12, 20 + dy, cx - 18, 16 + dy, 4.2, PAL.obsidian);
      g.shadedEllipse(cx - 19, 15 + dy, 6.5, 5.2, PAL.obsidian);
      // Upper snout & lower roaring jaw with white fangs
      g.shadedTaper(cx - 26, 13 + dy, 9, 7, 4, PAL.obsidian, true);
      g.shadedLimb(cx - 21, 18 + dy, cx - 28, 21 + dy, 1.8, PAL.obsidian);
      g.set(cx - 28, 17 + dy, '#fff7e0');
      g.set(cx - 25, 17 + dy, '#fff7e0');
      g.set(cx - 26, 19 + dy, '#fff7e0');
      // Swept Twin Dragon Horns & Neck Spikes
      g.shadedLimb(cx - 15, 11 + dy, cx - 5, 4 + dy, 1.6, PAL.obsidian);
      g.line(cx - 16, 11 + dy, cx - 8, 3 + dy, PAL.fire.l);
      g.line(cx - 10, 17 + dy, cx - 5, 14 + dy, PAL.fire.m);
      fx.hline(cx - 22, 14 + dy, 3, '#ff4033');
      fx.set(cx - 21, 14 + dy, '#fff7ba');
      // Roaring Magma Embers from Open Jaws
      for (let k = 0; k < (attacking ? 8 : 4); k++) {
        fx.set(cx - 30 - k * 2, 18 + dy + ((k + f) % 3) - 1, k < 2 ? '#fff7ba' : '#ff6618');
      }
      return;
    }

    if (kind === 'eclipse_emperor') {
      // MALAKOR: Supreme Eclipse Emperor with Floating Solar Eclipse Ring behind Horned Crown!
      for (let a = 0; a < 28; a++) {
        const ang = (a / 28) * Math.PI * 2;
        fx.set(Math.round(cx + Math.cos(ang) * 14), Math.round(18 + dy + Math.sin(ang) * 14), a % 3 === 0 ? '#fff29c' : '#ff3b2e');
      }
      g.ellipse(cx, 18 + dy, 11, 11, '#090508');
      // Monumental Tattered Imperial Cape billowing RIGHT
      for (let i = 0; i < 38; i++) {
        const w = 10 + Math.floor(i * 0.35);
        const sway = Math.round(Math.sin(i * 0.25 + f * 1.4) * 2);
        g.hline(cx - 2, 24 + i, w + sway, i > 35 ? PAL.gold.l : (i & 1 ? PAL.crimson.d : PAL.obsidian.d));
      }
      // Armored Colossus Legs & Imperial Plate
      g.shadedLimb(cx - 7, 45, cx - 10, 61, 3.4, PAL.obsidian);
      g.shadedLimb(cx + 7, 45, cx + 10, 61, 3.4, PAL.obsidian);
      g.shadedTaper(cx, 24 + dy, 22, 15, 22, PAL.obsidian, true);
      g.line(cx - 8, 26 + dy, cx, 35 + dy, PAL.gold.l);
      g.line(cx + 8, 26 + dy, cx, 35 + dy, PAL.gold.l);
      fx.rect(cx - 1, 31 + dy, 3, 4, '#ff3d3d');
      // Massive Spiked Imperial Pauldrons & Armored Gauntlet Arms
      g.shadedEllipse(cx - 13, 27 + dy, 6, 4.5, PAL.obsidian);
      g.shadedEllipse(cx + 13, 27 + dy, 6, 4.5, PAL.obsidian);
      g.line(cx - 15, 23 + dy, cx - 22, 17 + dy, PAL.gold.h);
      g.line(cx + 15, 23 + dy, cx + 22, 17 + dy, PAL.gold.h);
      g.shadedLimb(cx - 13, 30 + dy, cx - 14, 38 + dy, 2.5, PAL.obsidian);
      g.shadedLimb(cx + 13, 30 + dy, cx + 16, 40 + dy, 2.5, PAL.obsidian);
      // Horned Sovereign Helm & Blazing Crimson Visor
      g.shadedEllipse(cx, 16 + dy, 6.2, 6.8, PAL.obsidian);
      g.hline(cx - 6, 12 + dy, 13, PAL.gold.h);
      g.vline(cx - 4, 7 + dy, 5, PAL.gold.h);
      g.vline(cx, 5 + dy, 7, PAL.gold.h);
      g.vline(cx + 4, 7 + dy, 5, PAL.gold.h);
      fx.hline(cx - 5, 16 + dy, 4, '#ff3d3d');
      fx.set(cx - 3, 16 + dy, '#ffffff');
      // Monumental Eclipse Greatsword held firmly in left gauntlet aimed LEFT!
      const swY = attacking ? 34 : 28 + dy;
      g.line(cx - 13, swY + 8, cx - 34, swY - (attacking ? 2 : 16), PAL.obsidian.l);
      g.line(cx - 13, swY + 7, cx - 34, swY - (attacking ? 3 : 17), '#ff4f42');
      g.line(cx - 13, swY + 6, cx - 33, swY - (attacking ? 4 : 18), '#fff29c');
      g.rect(cx - 16, swY + 5, 6, 4, PAL.gold.h);
      return;
    }

    if (kind === 'crystal_king' || kind === 'golem' || kind === 'automaton') {
      // Faceted Hulking Crystal Sovereign / Luminita Golem / Runic Automaton (Sharp V-Taper + Articulated Fists!)
      const big = kind === 'crystal_king';
      // Heavy pillar legs with angled armored greaves
      g.shadedLimb(cx - 8, 44, cx - 11, 53, 4.0, p);
      g.shadedLimb(cx - 11, 53, cx - 10, 61, 4.2, p);
      g.shadedLimb(cx + 8, 44, cx + 11, 53, 4.0, p);
      g.shadedLimb(cx + 11, 53, cx + 10, 61, 4.2, p);
      // Angular V-taper crystal chest & core harness
      g.shadedTaper(cx, 22 + dy, big ? 28 : 24, 13, 23, p, true);
      g.line(cx - 11, 24 + dy, cx, 36 + dy, tr.h);
      g.line(cx + 11, 24 + dy, cx, 36 + dy, tr.h);
      // Jagged angular crystal pauldrons
      g.shadedTaper(cx - 15, 21 + dy, 6, 13, 9, tr, true);
      g.shadedTaper(cx + 15, 21 + dy, 6, 13, 9, tr, true);
      g.line(cx - 16, 20 + dy, cx - 22, 13 + dy, p.h);
      g.line(cx + 16, 20 + dy, cx + 22, 13 + dy, p.h);
      // Bent articulated crushing arms & heavy blocky knuckle-fists
      const punchX = attacking ? cx - 28 : cx - 20;
      const punchY = attacking ? 35 + dy : 47 + dy;
      g.shadedLimb(cx - 16, 29 + dy, cx - 22, 38 + dy, 3.6, p);
      g.shadedLimb(cx - 22, 38 + dy, punchX, punchY, 3.8, p);
      g.shadedTaper(punchX, punchY - 2, 9, 8, 7, tr, true); // heavy left fist!
      g.shadedLimb(cx + 16, 29 + dy, cx + 22, 39 + dy, 3.6, p);
      g.shadedLimb(cx + 22, 39 + dy, cx + 19, 49 + dy, 3.8, p);
      g.shadedTaper(cx + 19, 47 + dy, 8, 7, 7, tr, true); // heavy right fist!
      // Faceted Angular Crystal Head & Crown Spires
      g.shadedTaper(cx - 1, 11 + dy, 9, 12, 6, p, true);
      g.shadedTaper(cx - 1, 17 + dy, 12, 8, 5, p, false);
      if (big) {
        g.shadedTaper(cx - 5, 5 + dy, 1, 4, 7, PAL.luminita, true);
        g.shadedTaper(cx, 2 + dy, 1, 5, 10, PAL.luminita, true);
        g.shadedTaper(cx + 5, 5 + dy, 1, 4, 7, PAL.luminita, true);
        fx.shadedTaper(cx - 24, 15 + floatDy, 1, 4, 7, PAL.luminita, true);
        fx.shadedTaper(cx + 24, 17 - floatDy, 1, 4, 7, PAL.luminita, true);
      }
      // Glowing Crystal Heart Core & Visor
      fx.hline(cx - 5, 15 + dy, 6, acc);
      fx.rect(cx - 3, 29 + dy, 6, 6, acc);
      fx.rect(cx - 1, 31 + dy, 2, 2, '#ffffff');
      return;
    }

    if (kind === 'seraph' || kind === 'gargoyle') {
      // Sculpted Curved Arch-Winged Stone Seraph / Bat-Winged Gargoyle with Arms & Weapon!
      const wingY = f % 2 === 0 ? -5 : 3;
      const isGarg = kind === 'gargoyle';
      const wRamp = isGarg ? PAL.obsidian : PAL.gold;

      if (isGarg) {
        // Curved Webbed Bat Wings (arching high then hooking down)
        for (let t = 0; t <= 14; t++) {
          const u = t / 14;
          const xR = Math.round(cx + 8 + u * 21);
          const yTopR = Math.round(24 + floatDy - Math.sin(u * Math.PI) * 14 + wingY * u);
          const yBotR = Math.round(35 + floatDy + u * 5);
          g.line(xR, yTopR, xR - 2, yBotR, t % 4 === 0 ? PAL.crimson.d : PAL.obsidian.m);
          const xL = Math.round(cx - 8 - u * 16);
          const yTopL = Math.round(24 + floatDy - Math.sin(u * Math.PI) * 12 + wingY * u);
          g.line(xL, yTopL, xL + 2, yBotR - 2, t % 4 === 0 ? PAL.crimson.d : PAL.obsidian.d);
        }
        g.shadedLimb(cx + 5, 26 + floatDy, cx + 19, 10 + wingY + floatDy, 2.4, PAL.stone);
        g.shadedLimb(cx + 19, 10 + wingY + floatDy, cx + 29, 25 + wingY + floatDy, 2.0, PAL.stone);
        g.shadedLimb(cx - 5, 26 + floatDy, cx - 17, 12 + wingY + floatDy, 2.2, PAL.stone);
      } else {
        // Layered Sweeping Feathered Angelic Wings (curved outer arch + tiered plumes!)
        for (let tier = 0; tier < 3; tier++) {
          const span = 24 - tier * 4;
          for (let t = 0; t <= span; t++) {
            const u = t / span;
            const arcY = Math.round(-Math.sin(u * Math.PI * 0.85) * (14 - tier * 2) + tier * 5 + wingY * u);
            g.shadedEllipse(cx + 5 + t, 26 + floatDy + arcY, 2.2, 2.5, wRamp);
            if (t < span - 4) {
              g.shadedEllipse(cx - 5 - t, 26 + floatDy + arcY, 2.0, 2.2, wRamp);
            }
          }
        }
      }

      // Armored Sculpted Torso, Skirt/Greaves & Legs
      g.shadedLimb(cx - 6, 44 + floatDy, cx - 8, 59 + floatDy, 2.8, p);
      g.shadedLimb(cx + 5, 44 + floatDy, cx + 7, 59 + floatDy, 2.8, p);
      g.shadedTaper(cx, 23 + floatDy, 18, 12, 21, p, true);
      g.shadedEllipse(cx - 10, 26 + floatDy, 4.5, 3.8, tr);
      g.shadedEllipse(cx + 10, 26 + floatDy, 4.5, 3.8, tr);
      // Sculpted Arms (gripping sword or curved gargoyle claws!)
      g.shadedLimb(cx - 10, 29 + floatDy, cx - (attacking ? 20 : 15), 37 + floatDy, 2.4, p);
      g.shadedLimb(cx + 10, 29 + floatDy, cx + 14, 39 + floatDy, 2.4, p);
      // Head, Horns or Radiant Halo & Sword
      g.shadedEllipse(cx - 1, 16 + floatDy, 5.5, 5.8, p);
      if (isGarg) {
        g.shadedLimb(cx - 4, 11 + floatDy, cx - 10, 4 + floatDy, 1.5, PAL.stone);
        g.shadedLimb(cx + 3, 11 + floatDy, cx + 8, 5 + floatDy, 1.5, PAL.stone);
        // Razor stone claws on front hand
        g.line(cx - 16, 37 + floatDy, cx - 22, 35 + floatDy, PAL.stone.h);
        g.line(cx - 16, 38 + floatDy, cx - 22, 40 + floatDy, PAL.stone.h);
      } else {
        // Radiant Golden Halo Ring & Celestial Greatsword held in Left Hand!
        fx.ellipse(cx - 1, 8 + floatDy, 7.5, 2.2, '#fff29c');
        g.line(cx - 15, 37 + floatDy, cx - 31, 15 + floatDy, PAL.gold.h);
        g.line(cx - 14, 37 + floatDy, cx - 30, 15 + floatDy, '#ffffff');
        g.rect(cx - 18, 34 + floatDy, 6, 3, PAL.gold.m);
      }
      fx.hline(cx - 5, 16 + floatDy, 4, acc);
      return;
    }

    if (kind === 'wolf' || kind === 'boar' || kind === 'bear') {
      const isBear = kind === 'bear';
      const isBoar = kind === 'boar';
      if (isBear) {
        g.shadedLimb(cx - 8, 45, cx - 10, 61, 3.8, p);
        g.shadedLimb(cx + 8, 45, cx + 10, 61, 3.8, p);
        g.shadedEllipse(cx, 35 + dy, 14, 14, p);
        g.shadedEllipse(cx - 5, 18 + dy, 7.5, 6.5, p);
        g.shadedEllipse(cx - 12, 20 + dy, 3.8, 2.6, PAL.leather);
        g.shadedLimb(cx - 11, 30 + dy, cx - (attacking ? 25 : 19), 39 + dy, 3.4, p);
        g.shadedLimb(cx + 11, 30 + dy, cx + 17, 42 + dy, 3.2, p);
        fx.vline(cx - 4, 29 + dy, 9, acc);
        fx.hline(cx - 8, 34 + dy, 8, acc);
        fx.set(cx - 9, 17 + dy, acc);
      } else {
        // Dynamic Lunging Dire Warg or Iron-Tusked War Boar facing LEFT!
        g.shadedEllipse(cx + 3, 41 + dy, 15, 8.2, p);
        g.shadedEllipse(cx - 6, 37 + dy, 8.5, 8.0, tr); // rich golden mane / steel barding
        const stride = f & 1 ? 3 : -2;
        g.shadedLimb(cx - 10, 44, cx - 17 - stride, 60, 2.5, p);
        g.shadedLimb(cx - 4, 46, cx - 8 + stride, 60, 2.2, p);
        g.shadedLimb(cx + 9, 44, cx + 13 + stride, 60, 2.5, p);
        g.shadedLimb(cx + 14, 45, cx + 19 - stride, 60, 2.2, p);
        // Snarling Wolf/Boar Head facing LEFT
        g.shadedEllipse(cx - 15, 33 + dy, 7.2, 5.8, p);
        g.shadedTaper(cx - 24, 32 + dy, 8, 6, 5, p, true);
        if (isBoar) {
          g.shadedLimb(cx - 23, 37 + dy, cx - 29, 28 + dy, 1.5, PAL.steel);
          g.line(cx - 23, 36 + dy, cx - 29, 27 + dy, '#fff7e0');
        } else {
          g.shadedTaper(cx - 14, 23 + dy, 1, 5, 6, p, true);
          g.shadedTaper(cx - 9, 24 + dy, 1, 4, 5, p, true);
          g.shadedLimb(cx + 16, 39 + dy, cx + 28, 32 + dy + (f & 1), 3.0, p);
          g.hline(cx - 26, 37 + dy, 5, '#fff7e0'); // bared fangs
        }
        fx.hline(cx - 19, 32 + dy, 3, acc);
      }
      return;
    }

    if (kind === 'archdruid_stag' || kind === 'treant') {
      // SYLVARIS FALLEN ARCHDRUID: Flaring Leafy Moss Robes, Bark Mantle, Armed with Oak Staff!
      const isBoss = kind === 'archdruid_stag';
      // Flowing wide-hemmed emerald druid robes flaring to the stone floor
      g.shadedTaper(cx, 25 + dy, 16, 26, 35, isBoss ? PAL.emerald : PAL.wood, true);
      g.shadedTaper(cx, 30 + dy, 6, 12, 29, PAL.wood, false); // central bark stole
      g.hline(cx - 12, 58 + dy, 25, PAL.gold.l);
      // Broad Gnarled Leafy Shoulders & Bark Mantle
      g.shadedEllipse(cx - 11, 27 + dy, 6.2, 4.8, PAL.wood);
      g.shadedEllipse(cx + 11, 27 + dy, 6.2, 4.8, PAL.wood);
      g.shadedEllipse(cx - 12, 25 + dy, 4.5, 3.0, PAL.emerald);
      g.shadedEllipse(cx + 12, 25 + dy, 4.5, 3.0, PAL.emerald);
      // Sculpted Arms: Left arm gripping Monolith Oak Staff, Right arm weaving Nature Magic!
      g.shadedLimb(cx - 11, 29 + dy, cx - 19, 36 + dy, 2.5, PAL.emerald);
      g.shadedLimb(cx + 11, 29 + dy, cx + 18, 22 + dy + floatDy, 2.5, PAL.emerald);
      fx.ellipse(cx + 19, 19 + dy + floatDy, 3.2, 3.2, acc);
      // Horned Wooden Druid Mask & Majestic Branching Stag Antlers
      g.shadedEllipse(cx - 1, 17 + dy, 6.0, 6.5, PAL.wood);
      g.shadedEllipse(cx - 1, 14 + dy, 6.5, 3.5, PAL.emerald); // leafy cowl
      if (isBoss) {
        g.shadedLimb(cx - 4, 11 + dy, cx - 16, 3 + dy, 1.5, PAL.wood);
        g.line(cx - 10, 7 + dy, cx - 12, 1 + dy, PAL.wood.h);
        g.shadedLimb(cx + 3, 11 + dy, cx + 16, 3 + dy, 1.5, PAL.wood);
        g.line(cx + 10, 7 + dy, cx + 12, 1 + dy, PAL.wood.h);
        // Twisted Monolith Staff firmly gripped by left hand!
        g.shadedLimb(cx - 19, 13 + dy, cx - 18, 60, 1.6, PAL.wood);
        g.shadedEllipse(cx - 19, 12 + dy, 4.2, 4.2, PAL.emerald);
        fx.ellipse(cx - 19, 12 + dy, 2.5, 2.5, acc);
        fx.set(cx - 19, 12 + dy, '#ffffff');
      }
      fx.hline(cx - 5, 17 + dy, 2, acc);
      fx.hline(cx + 1, 17 + dy, 2, acc);
      fx.set(cx - 14, 46 + floatDy, acc);
      fx.set(cx + 14, 40 - floatDy, acc);
      return;
    }

    if (kind === 'astral_leviathan' || kind === 'serpent' || kind === 'siren') {
      // LEVIATÁN ESTELAR: Fierce Horned Sea-Dragon Serpent with Dorsal Crystal Fins & Fanged Jaws!
      const isBoss = kind === 'astral_leviathan';
      // S-coiling thick aquatic armored serpent body + shimmering dorsal crest spines
      for (let i = 0; i < 28; i++) {
        const bx = cx + 22 - Math.round(i * 1.15);
        const by = 48 + Math.round(Math.sin(i * 0.34 + f * 0.9) * 8);
        const rad = isBoss ? 5.6 - i * 0.06 : 4.2 - i * 0.05;
        g.shadedEllipse(bx, by, rad, rad * 0.92, p);
        if (i % 4 === 0) {
          g.line(bx, by - Math.round(rad), bx + 3, by - Math.round(rad) - 5, tr.h);
        }
      }
      // Muscular Arched Serpent Neck rising high & curving forward LEFT
      g.shadedLimb(cx - 6, 46, cx - 5, 28 + floatDy, isBoss ? 5.8 : 4.4, p);
      g.shadedLimb(cx - 5, 28 + floatDy, cx - 13, 18 + floatDy, isBoss ? 5.2 : 4.0, p);
      // Glowing belly plates along throat
      for (let k = 0; k < 5; k++) {
        g.hline(cx - 11, 26 + k * 4 + floatDy, 5, PAL.ice.h);
      }
      // Fierce Draconic Sea-Serpent Head, Open Fanged Jaws & Swept Astral Fins
      g.shadedEllipse(cx - 16, 16 + floatDy, isBoss ? 7.8 : 6.0, 5.4, p);
      g.shadedTaper(cx - 24, 13 + floatDy, 9, 7, 4, p, true); // upper snout
      g.shadedLimb(cx - 18, 19 + floatDy, cx - 26, 22 + floatDy, 1.8, p); // open lower jaw
      g.set(cx - 25, 17 + floatDy, '#ffffff');
      g.set(cx - 22, 17 + floatDy, '#ffffff');
      // Swept Fin Frills flaring behind head
      g.shadedLimb(cx - 11, 12 + floatDy, cx + 2, 4 + floatDy, 2.0, tr);
      g.shadedLimb(cx - 9, 16 + floatDy, cx + 4, 11 + floatDy, 2.0, tr);
      g.shadedLimb(cx - 8, 21 + floatDy, cx + 3, 20 + floatDy, 1.8, tr);
      fx.hline(cx - 20, 15 + floatDy, 3, acc);
      fx.set(cx - 19, 15 + floatDy, '#ffffff');
      fx.set(cx - 28, 19 + floatDy, acc);
      fx.set(cx + 8, 42 + floatDy, '#ffffff');
      return;
    }

    if (kind === 'scorpion' || kind === 'aberration' || kind === 'frost_elem' || kind === 'wraith') {
      if (kind === 'scorpion') {
        // Armored Crystal Chitin Scorpion with Arched Segmented Tail, Pincers & Bent Legs
        g.shadedEllipse(cx + 2, 46, 14, 7.0, p);
        g.shadedEllipse(cx - 6, 45, 7, 6.0, p);
        g.vline(cx - 1, 40, 11, p.d);
        g.vline(cx + 5, 40, 11, p.d);
        // Arched segmented crystal tail rising high over back
        g.shadedLimb(cx + 13, 44, cx + 24, 30 + dy, 3.4, p);
        g.shadedLimb(cx + 24, 30 + dy, cx + 15, 17 + dy, 3.0, tr);
        g.shadedLimb(cx + 15, 17 + dy, cx + 4, 15 + dy, 2.4, tr);
        g.line(cx + 3, 15 + dy, cx - 3, 20 + dy, '#ffffff'); // razor crystal stinger!
        fx.ellipse(cx + 3, 16 + dy, 2.5, 2.5, acc);
        // Massive Twin Crystal Claws reaching LEFT
        g.shadedLimb(cx - 10, 42, cx - 22, 34 + dy, 3.0, tr);
        g.shadedLimb(cx - 22, 34 + dy, cx - 28, 39 + dy, 2.2, tr);
        g.shadedLimb(cx - 10, 48, cx - 22, 52 + dy, 2.8, tr);
        g.shadedLimb(cx - 22, 52 + dy, cx - 28, 47 + dy, 2.2, tr);
        // 4 Articulated Bent Arachnid Legs
        for (let l = 0; l < 4; l++) {
          const lx = cx - 5 + l * 6;
          g.shadedLimb(lx, 51, lx - 3, 56, 1.3, p);
          g.shadedLimb(lx - 3, 56, lx - 1, 61, 1.2, p);
        }
        fx.hline(cx - 11, 44, 3, acc);
      } else if (kind === 'aberration') {
        // Floating Eldritch Mana Devourer with Rune Crown, Glowing Iris & Writhing Tentacles
        g.shadedEllipse(cx, 27 + floatDy, 13, 11.5, p);
        for (let t = -3; t <= 3; t++) {
          const sway = Math.round(Math.sin(f + t * 1.1) * 3);
          g.shadedLimb(cx + t * 3, 37 + floatDy, cx + t * 4 + sway, 48 + floatDy, 1.8, p);
          g.shadedLimb(cx + t * 4 + sway, 48 + floatDy, cx + t * 4 - sway, 58 + floatDy, 1.3, p);
        }
        // Floating Arcane Crown & Giant Hypnotic Cyclops Eye
        fx.hline(cx - 9, 13 + floatDy, 19, '#c084fc');
        g.ellipse(cx - 3, 27 + floatDy, 6.2, 5.5, '#14081c');
        fx.ellipse(cx - 4, 27 + floatDy, 4.0, 3.8, acc);
        fx.ellipse(cx - 5, 27 + floatDy, 1.8, 2.8, '#2b0624'); // vertical slit pupil
        fx.set(cx - 6, 25 + floatDy, '#ffffff');
      } else if (kind === 'frost_elem') {
        g.shadedTaper(cx, 15 + floatDy, 4, 20, 17, p, true);
        g.shadedTaper(cx, 32 + floatDy, 20, 4, 19, p, false);
        fx.rect(cx - 5, 27 + floatDy, 3, 3, '#ffffff');
        fx.rect(cx + 1, 27 + floatDy, 3, 3, '#ffffff');
        fx.shadedTaper(cx - 19, 26 - floatDy, 2, 6, 9, PAL.luminita, true);
        fx.shadedTaper(cx + 19, 24 + floatDy, 2, 6, 9, PAL.luminita, true);
      } else {
        g.shadedTaper(cx, 18 + floatDy, 13, 22, 36, p, true);
        g.shadedEllipse(cx - 2, 16 + floatDy, 6.2, 6.2, p);
        g.rect(cx - 7, 14 + floatDy, 6, 5, '#09060d');
        fx.hline(cx - 6, 16 + floatDy, 2, acc);
        fx.hline(cx - 2, 16 + floatDy, 2, acc);
        g.shadedLimb(cx - 8, 28 + floatDy, cx - 15, 34 + floatDy, 2.0, p);
        g.line(cx - 11, 18 + floatDy, cx - 19, 54 + floatDy, PAL.obsidian.l);
        g.shadedLimb(cx - 11, 18 + floatDy, cx - 27, 25 + floatDy, 1.8, PAL.steel);
        fx.line(cx - 12, 19 + floatDy, cx - 27, 26 + floatDy, acc);
      }
      return;
    }

    if (kind === 'centaur') {
      // KHARGOL CENTAUR LANCER: Muscular Galloping Horse + Hoplite Plumed Helm + Armed Lance & Buckler!
      const stride = f & 1 ? 3 : -2;
      // Flowing Dark Horse Tail & Muscular Equine Body + 4 Striding Legs
      g.shadedLimb(cx + 17, 43, cx + 26, 51 + (f & 1), 2.5, PAL.obsidian);
      g.shadedEllipse(cx + 6, 44, 14, 7.2, PAL.leather);
      g.shadedTaper(cx + 5, 39, 16, 14, 7, tr, true); // golden saddle cloth
      g.shadedLimb(cx - 4, 48, cx - 10 - stride, 61, 2.3, PAL.leather);
      g.shadedLimb(cx + 1, 49, cx - 2 + stride, 61, 2.1, PAL.leather);
      g.shadedLimb(cx + 12, 48, cx + 16 + stride, 61, 2.3, PAL.leather);
      g.shadedLimb(cx + 17, 49, cx + 21 - stride, 61, 2.1, PAL.leather);
      // Armored Warrior Upper Torso, Pauldrons & Crested Bronze Hoplite Helm
      g.shadedTaper(cx - 5, 23 + dy, 15, 11, 18, p, true);
      g.shadedEllipse(cx - 12, 26 + dy, 4.2, 3.6, tr);
      g.shadedEllipse(cx + 2, 26 + dy, 4.2, 3.6, tr);
      g.shadedEllipse(cx - 6, 16 + dy, 5.4, 5.8, p);
      // Crimson Hoplite Crest Plume flowing right!
      g.shadedEllipse(cx - 4, 9 + dy, 4.5, 2.5, PAL.crimson);
      g.line(cx, 9 + dy, cx + 7, 14 + dy + (f & 1), PAL.crimson.l);
      fx.hline(cx - 10, 16 + dy, 3, acc);
      // Warrior Arms: Left hand bearing Round Bronze Buckler, Right arm couching Cavalry Lance!
      g.shadedLimb(cx + 2, 29 + dy, cx - 6, 33 + dy, 2.4, p);
      g.shadedLimb(cx - 11, 29 + dy, cx - 15, 35 + dy, 2.4, p);
      // Long Cavalry Lance aimed LEFT with fluttering crimson war pennant
      g.hline(cx - 34, 32 + dy, 40, PAL.gold.h);
      g.hline(cx - 34, 33 + dy, 40, PAL.bronze.m);
      g.rect(cx - 27, 34 + dy, 7, 4, PAL.crimson.l);
      g.shadedEllipse(cx - 12, 34 + dy, 4.5, 5.5, tr); // round bronze shield!
      return;
    }

    // ARCHINQUISIDOR VAELEN & ARMORED KNIGHTS / MYRMIDONS facing LEFT
    const isInq = kind === 'archinquisitor';
    if (isInq) {
      // Flaring Cathedral Robes & Crimson Surcoat under Golden Plate!
      g.shadedTaper(cx, 25 + dy, 17, 25, 35, PAL.crimson, true);
      g.shadedTaper(cx, 25 + dy, 16, 13, 22, p, true);
      g.hline(cx - 12, 58 + dy, 25, PAL.gold.h);
      // Ornate Wide Cathedral Pauldrons & BOTH Armored Arms
      g.shadedEllipse(cx - 11, 27 + dy, 5.8, 4.6, tr);
      g.shadedEllipse(cx + 11, 27 + dy, 5.8, 4.6, tr);
      g.shadedLimb(cx - 11, 30 + dy, cx - 19, 36 + dy, 2.6, p);
      g.shadedLimb(cx + 11, 30 + dy, cx + 18, 25 + dy, 2.6, p);
      fx.ellipse(cx + 19, 22 + dy, 3.2, 3.2, acc);
      // Tall Pointed Inquisitor Mitre-Helm + Radiant Halo Ring behind head
      for (let a = 0; a < 18; a++) {
        const ang = (a / 18) * Math.PI * 2;
        fx.set(Math.round(cx - 1 + Math.cos(ang) * 10), Math.round(14 + dy + Math.sin(ang) * 10), '#fff29c');
      }
      g.shadedEllipse(cx - 1, 16 + dy, 5.8, 6.2, p);
      g.shadedTaper(cx - 1, 6 + dy, 3, 11, 8, tr, true); // tall pointed mitre crown
      g.hline(cx - 6, 15 + dy, 8, '#1a0a08');
      fx.hline(cx - 5, 15 + dy, 4, '#ff4d3b');
      // Radiant Sun-Halberd / Crosier gripped firmly by Left Armored Arm!
      g.shadedLimb(cx - 19, 11 + dy, cx - 19, 60, 1.6, tr);
      g.shadedEllipse(cx - 19, 10 + dy, 4.5, 4.5, PAL.solar);
      fx.rect(cx - 21, 8 + dy, 5, 5, '#ffffff');
    } else {
      g.shadedLimb(cx - 6, 44, cx - 9, 61, 2.8, p);
      g.shadedLimb(cx + 6, 44, cx + 9, 61, 2.8, p);
      g.shadedTaper(cx, 24 + dy, 18, 14, 21, p, true);
      g.shadedEllipse(cx - 10, 27 + dy, 5, 4, tr);
      g.shadedEllipse(cx + 10, 27 + dy, 5, 4, tr);
      g.shadedLimb(cx - 10, 30 + dy, cx - 14, 38 + dy, 2.4, p);
      g.shadedLimb(cx + 10, 30 + dy, cx + 14, 39 + dy, 2.4, p);
      g.shadedEllipse(cx - 1, 16 + dy, 5.8, 6.2, p);
      g.hline(cx - 6, 14 + dy, 11, tr.l);
      fx.hline(cx - 6, 16 + dy, 4, acc);
      // Flaming/Steel Blade held by Left Gauntlet aimed LEFT
      const swY = attacking ? 35 : 28 + dy;
      g.line(cx - 13, swY + 8, cx - 31, swY - (attacking ? 1 : 13), p.h);
      g.line(cx - 13, swY + 7, cx - 31, swY - (attacking ? 2 : 14), acc);
      g.rect(cx - 16, swY + 6, 5, 4, tr.h);
    }
  }

  function buildAiWarriorFakeState(ai) {
    const fac = (ai && ai.faction) || 'ogriy';
    const style = (ai && ai.style) || 'titan';
    const lvl = (ai && ai.level) || 2;
    const wName = String((ai && ai.weapon) || '').toLowerCase();
    const weapon = wName.includes('aethel')
      ? 'aethel_valkyr_mandoble'
      : wName.includes('rayo')
      ? 'mandoble_rayo_celeste'
      : wName.includes('prisma')
      ? 'espada_prisma_cristal'
      : wName.includes('hacha')
      ? 'hacha_runica'
      : wName.includes('martillo')
      ? 'martillo_titan'
      : wName.includes('tridente')
      ? 'tridente_espejo'
      : wName.includes('arco')
      ? 'arco_cazador_lyon'
      : wName.includes('baston')
      ? 'baston_monolito'
      : wName.includes('daga')
      ? 'daga_sombra_bosque'
      : wName.includes('lanza')
      ? 'lanza_alba'
      : lvl >= 6
      ? 'carmesi_espada'
      : 'hierro_espada';

    const seed = String((ai && (ai.id || ai.name)) || 'ai').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const skins = ['claro', 'bronceado', 'moreno', 'palido'];
    const hairs = ['castano', 'negro', 'dorado', 'platino', 'carmesi'];
    const eyes = ['zafiro', 'oro', 'rubi', 'esmeralda', 'amatista'];
    const facials = ['none', 'beard', 'scar'];

    return {
      hero: {
        name: (ai && ai.name) || 'Guerrero',
        faction: fac,
        combatStyle: style,
        level: lvl,
        appearance: {
          skin: skins[seed % skins.length],
          hair: hairs[(seed >> 1) % hairs.length],
          eyes: eyes[(seed >> 2) % eyes.length],
          facial: facials[seed % facials.length],
          hideHelm: lvl < 3
        }
      },
      equipment: {
        helm: lvl >= 7 ? 'corona_soberano_luz' : lvl >= 5 ? 'carmesi_yelmo' : lvl >= 3 ? 'yelmo_paladin' : 'hierro_yelmo',
        pauldrons: lvl >= 6 ? 'carmesi_hombreras' : 'hierro_hombreras',
        armor: lvl >= 8 ? 'coraza_imperial_luz' : lvl >= 5 ? 'carmesi_peto' : 'hierro_peto',
        cuisses: lvl >= 5 ? 'carmesi_quijotes' : 'hierro_quijotes',
        boots: lvl >= 5 ? 'carmesi_botas' : 'hierro_botas',
        cloak: style === 'sombra' ? 'capa_explorador' : fac === 'khair' ? 'carmesi_capa' : 'hierro_capa',
        belt: lvl >= 5 ? 'carmesi_cinturon' : 'hierro_cinturon',
        weapon,
        shield: style === 'titan' ? (lvl >= 6 ? 'egida_eterna_helion' : 'carmesi_escudo') : lvl >= 4 ? 'hierro_escudo' : null
      },
      mounts: { active: lvl >= 9 ? 'ignifer' : null }
    };
  }

  function drawCombatCreaturePixel(ctx, x, y, enemy, combatState, animInfo = {}) {
    const en = enemy || { id: 'lobo_alba', name: 'Criatura', level: 1 };
    const now = animInfo.now || performance.now();
    const lunge = animInfo.lunge || 0;
    const hitShake = animInfo.hitShake || 0;
    const isBoss = Boolean(en.isBoss || en.isFinalBoss || en.isElite);
    const frameBorderColor = isBoss ? '#ff4b3e' : '#d4a843';
    const f = Math.floor(now / 185) & 3;
    const isAttacking = lunge < -2.5;
    const isHit = hitShake > 1.8;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(x, y);

    // 1. Enemy Runic Pedestal
    ctx.strokeStyle = frameBorderColor;
    ctx.lineWidth = isBoss ? 3 : 2;
    ctx.fillStyle = isBoss ? 'rgba(230, 72, 59, 0.28)' : 'rgba(180, 50, 40, 0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 66, 80, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 2. Render Pixel-Art Creature or PvP AI Warrior facing LEFT (NO static JPG!)
    if (en.isPvp) {
      // Mirror our Hero Combat renderer horizontally so PvP AI Warriors wear their exact gear!
      const aiObj =
        (window.GDL_ART && window.GDL_ART.AI_WARRIORS && window.GDL_ART.AI_WARRIORS.find((w) => w.id === en.id || w.name === en.name)) ||
        en;
      const aiState = buildAiWarriorFakeState(aiObj);
      ctx.save();
      ctx.scale(-1, 1);
      drawCombatHero(ctx, 0, 0, { defendZone: 'torso', stance: 'furia_dragon' }, aiState, {
        now,
        lunge: Math.abs(lunge),
        hitShake,
        stanceColor: frameBorderColor,
        skipChrome: true
      });
      ctx.restore();
    } else {
      const gW = 76;
      const gH = 72;
      const g = new PixelGrid(gW, gH);
      const fx = new PixelGrid(gW, gH);
      renderCreatureToGrid(g, fx, en, f, isAttacking);
      g.applyOutline('#0a080c');

      const isEnraged = isBoss && en.maxHp > 0 && en.currentHp !== undefined && en.currentHp < en.maxHp * 0.5;
      if (isEnraged) {
        ctx.strokeStyle = f % 2 === 0 ? '#ff4b3e' : '#ffcf4d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 66, 58 + (f & 1) * 6, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 14; k++) {
          const sx = 12 + ((k * 11 + f * 5) % 52);
          const sy = 58 - ((k * 7 + f * 6) % 48);
          fx.set(sx, sy, k % 2 === 0 ? '#fff29c' : '#ff3d3d');
          fx.set(sx, sy - 1, k % 3 === 0 ? '#ff8b2e' : '#ff2e4c');
        }
      }

      if (isAttacking) {
        const spec = classifyCreaturePixel(en);
        const strikeCol = spec.accent || '#ff4f42';
        for (let s = 0; s < 14; s++) {
          const ang = -1.1 + (s / 13) * 2.2;
          const sx = Math.round(18 - Math.cos(ang) * 14);
          const sy = Math.round(35 + Math.sin(ang) * 18);
          fx.set(sx, sy, '#ffffff');
          fx.set(sx + 1, sy, strikeCol);
          fx.set(sx + 2, sy, strikeCol);
        }
      }

      if (isHit) {
        const flashCol = Math.floor(now / 60) % 2 === 0 ? '#ffffff' : '#ff6b6b';
        for (let i = 0; i < g.data.length; i++) {
          if (g.data[i] && g.data[i] !== '#0a080c' && g.data[i] !== 'rgba(6,4,4,0.65)') {
            g.data[i] = flashCol;
          }
        }
      }

      const scale = 3;
      const ox = Math.round(-(gW * scale) / 2 - 4);
      const oy = Math.round(66 - 64 * scale);
      g.flushToCanvas(ctx, ox, oy, scale);
      fx.flushToCanvas(ctx, ox, oy, scale);
    }

    // 3. Live 3-Zone Target Reticle on Enemy Body (Cabeza / Torso / Piernas)
    const atkZone = (combatState && combatState.attackZone) || 'head';
    const targetY = atkZone === 'head' ? -44 : atkZone === 'legs' ? 28 : -8;
    ctx.save();
    ctx.strokeStyle = '#ff4b3e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, targetY, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-22, targetY);
    ctx.lineTo(22, targetY);
    ctx.moveTo(0, targetY - 22);
    ctx.lineTo(0, targetY + 22);
    ctx.stroke();
    ctx.restore();

    // 4. Nameplate under Enemy Pedestal
    ctx.fillStyle = 'rgba(10, 8, 6, 0.92)';
    ctx.fillRect(-84, 56, 168, 18);
    ctx.strokeStyle = frameBorderColor;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-84, 56, 168, 18);
    ctx.fillStyle = '#ffd8d4';
    ctx.font = 'bold 10px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const shortEnemyName = String(en.name || 'Enemigo').split(',')[0].slice(0, 20);
    ctx.fillText(`🎯 ${shortEnemyName} [Nv.${en.level}]`, 0, 65);

    ctx.restore();
  }

  const _creatureGridCache = {};
  function getCachedCreatureGrids(enemy, f) {
    const id = String((enemy && enemy.id) || 'lobo_alba');
    const key = `${id}:${f}`;
    if (_creatureGridCache[key]) return _creatureGridCache[key];
    const g = new PixelGrid(76, 72);
    const fx = new PixelGrid(76, 72);
    renderCreatureToGrid(g, fx, enemy || { id }, f, false);
    g.applyOutline('#0a080c');

    let minX = 76, maxX = 0, minY = 72, maxY = 0;
    for (let y = 0; y < 72; y++) {
      for (let x = 0; x < 76; x++) {
        if (g.data[y * 76 + x] && g.data[y * 76 + x] !== 'rgba(6,4,4,0.65)') {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    const bw = Math.max(16, maxX - minX + 4);
    const bh = Math.max(16, maxY - minY + 4);
    const side = Math.min(72, Math.max(bw, bh));
    const cx0 = Math.max(0, Math.min(76 - side, Math.floor((minX + maxX) / 2 - side / 2)));
    const cy0 = Math.max(0, Math.min(72 - side, Math.floor((minY + maxY) / 2 - side / 2)));
    const entry = { g, fx, crop: { x: cx0, y: cy0, w: side, h: side } };
    _creatureGridCache[key] = entry;
    return entry;
  }

  function drawCreaturePortrait(canvasOrId, enemy) {
    const canvas = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;
    const isBoss = Boolean(enemy && (enemy.isBoss || enemy.isFinalBoss || enemy.isElite));
    ctx.fillStyle = isBoss ? '#220b0c' : '#160e0e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = isBoss ? 'rgba(255, 86, 56, 0.16)' : 'rgba(212, 168, 67, 0.12)';
    ctx.fillRect(2, 2, w - 4, h - 4);

    if (enemy && enemy.isPvp) {
      drawAiWarriorPortrait(canvas, enemy);
      return;
    }

    const { g, fx, crop } = getCachedCreatureGrids(enemy || { id: 'lobo_alba' }, 0);
    const scale = Math.max(0.75, Math.min(w / crop.w, h / crop.h));
    const ox = Math.floor((w - crop.w * scale) / 2);
    const oy = Math.floor((h - crop.h * scale) / 2);
    g.flushToCanvas(ctx, ox, oy, scale, crop);
    fx.flushToCanvas(ctx, ox, oy, scale, crop);
  }

  function drawHuntingCreatureSprite(ctx, x, y, ent, now) {
    const f = Math.floor((now || performance.now()) / 210) & 3;
    const { g, fx } = getCachedCreatureGrids(ent, f);

    const scale = ent.isBoss ? 1.0 : 0.72;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(x, y);
    if (ent.vx > 0) ctx.scale(-1, 1); // Face walking direction!
    const ox = Math.round(-38 * scale);
    const oy = Math.round(-38 * scale);
    g.flushToCanvas(ctx, ox, oy, scale);
    fx.flushToCanvas(ctx, ox, oy, scale);
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     11. ALL 4 RED PETS (MASCOTAS ROJAS) IN COMBAT (Detailed 26x24 Sprites)
     ------------------------------------------------------------------------ */
  function drawCombatPetPixel(ctx, x, y, petId, now) {
    if (!petId) return;
    const f = Math.floor((now || performance.now()) / 150) & 3;
    const dy = f === 1 || f === 2 ? -2 : 0;
    const g = new PixelGrid(26, 24);
    const fx = new PixelGrid(26, 24);
    const id = String(petId).toLowerCase();

    if (id.includes('lobo')) {
      // Lobo Huargo de Escarcha (Detailed Armored Frost Wolf Companion facing RIGHT)
      g.shadedEllipse(11, 14, 6.2, 3.6, PAL.ice);
      g.shadedEllipse(15, 12, 3.8, 3.8, PAL.luminita); // frost mane
      g.shadedEllipse(19, 10, 3.4, 2.8, PAL.ice);      // wolf head
      g.rect(21, 10, 3, 2, PAL.ice.l);                 // snout
      g.vline(18, 6, 3, PAL.ice.h);                    // pointed ears
      g.vline(20, 7, 2, PAL.ice.m);
      g.shadedLimb(6, 13, 2, 9 + (f & 1), 1.8, PAL.luminita); // bushy frost tail
      const stride = f & 1 ? 1 : -1;
      g.shadedLimb(8, 17, 6 - stride, 22, 1.3, PAL.ice);
      g.shadedLimb(14, 17, 16 + stride, 22, 1.3, PAL.ice);
      fx.set(20, 9, '#ffffff');
      fx.hline(9, 13, 4, '#70f2ff'); // glowing frost rune on flank
    } else if (id.includes('fenix')) {
      // Draco-Fénix de Ascua (Spreading Blazing Wings & Flowing Fire Tail)
      const wy = f % 2 === 0 ? 3 : 11;
      // Sweeping fire wings (curved multi-feather arcs)
      g.shadedLimb(11, 11 + dy, 4, wy + dy, 2.4, PAL.fire);
      g.shadedLimb(4, wy + dy, 1, wy + 4 + dy, 1.6, PAL.crimson);
      g.shadedLimb(15, 11 + dy, 22, wy + dy, 2.4, PAL.fire);
      g.shadedLimb(22, wy + dy, 25, wy + 4 + dy, 1.6, PAL.crimson);
      // Phoenix body, crest & long streaming flame tail feathers
      g.shadedEllipse(13, 12 + dy, 4.2, 3.4, PAL.crimson);
      g.shadedEllipse(16, 9 + dy, 2.8, 2.5, PAL.fire);
      g.hline(18, 9 + dy, 3, PAL.gold.h); // golden beak
      g.line(15, 6 + dy, 13, 3 + dy, PAL.gold.h); // crest
      g.shadedLimb(10, 14 + dy, 4, 20 + (f & 1), 1.6, PAL.fire);
      fx.line(10, 15 + dy, 3, 21 - (f & 1), '#fff7ba');
      fx.set(17, 8 + dy, '#fff7ba');
      fx.set(3, wy + dy, '#fff7ba');
      fx.set(23, wy + dy, '#fff7ba');
    } else if (id.includes('arconte')) {
      // Familiar de Luminita Astral (Faceted Hovering Crystal Archon + Orbiting Shards)
      g.shadedTaper(13, 3 + dy, 2, 11, 8, PAL.luminita, true);
      g.shadedTaper(13, 11 + dy, 11, 2, 9, PAL.luminita, false);
      g.hline(9, 10 + dy, 9, PAL.gold.h); // arcane belt ring
      fx.rect(12, 8 + dy, 3, 3, '#ffffff');
      // Orbiting crystal prism wings
      const ox = f & 1 ? 1 : 0;
      g.shadedTaper(4 + ox, 7 - dy, 1, 4, 6, PAL.ice, true);
      g.shadedTaper(22 - ox, 7 - dy, 1, 4, 6, PAL.ice, true);
      fx.set(4 + ox, 9 - dy, '#ffffff');
      fx.set(22 - ox, 9 - dy, '#ffffff');
    } else {
      // Halcón Solar de Vigía (Spreading Golden-Plumed Solar Falcon)
      const wy = f % 2 === 0 ? 3 : 11;
      g.shadedLimb(11, 11 + dy, 3, wy + dy, 2.4, PAL.gold);
      g.shadedLimb(3, wy + dy, 1, wy + 5 + dy, 1.5, PAL.bronze);
      g.shadedLimb(15, 11 + dy, 23, wy + dy, 2.4, PAL.gold);
      g.shadedLimb(23, wy + dy, 25, wy + 5 + dy, 1.5, PAL.bronze);
      g.shadedEllipse(13, 12 + dy, 4.2, 3.2, PAL.bronze);
      g.shadedEllipse(16, 9 + dy, 2.8, 2.5, PAL.steel);
      g.hline(18, 9 + dy, 3, PAL.gold.h); // curved beak
      g.shadedLimb(10, 14 + dy, 5, 18 + dy, 1.8, PAL.bronze);
      fx.set(17, 8 + dy, '#fff7ba');
      fx.set(13, 12 + dy, '#fff29c');
    }

    g.applyOutline('#0a080c');
    const scale = 2;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    g.flushToCanvas(ctx, Math.round(x - 13 * scale), Math.round(y - 12 * scale), scale);
    fx.flushToCanvas(ctx, Math.round(x - 13 * scale), Math.round(y - 12 * scale), scale);
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     12. ALL 13 UNIQUE HANDCRAFTED HD PIXEL-ART NPC PORTRAITS (33x33 -> 4x)
     Heroic Tactics Ogre / Fire Emblem Bust Proportions (Broad Shoulders + Open Hoods)
     ------------------------------------------------------------------------ */
  const NPC_DESIGNS = {
    comandante_aurelius: { bg: ['#3d2a12', '#17100a'], skin: 'skin_ogriy', hair: 'hair_silver', beard: true, armor: 'gold', cloak: 'crimson', head: 'bare', eye: '#61e4ff', accent: 'lion', scar: true },
    herrero_korgan:      { bg: ['#4a1e0e', '#170c08'], skin: 'skin_bronze', hair: 'hair_crimson', beard: true, armor: 'bronze', cloak: 'leather', head: 'band', eye: '#ffba33', accent: 'embers' },
    alquimista_selene:   { bg: ['#26143b', '#0d0917'], skin: 'skin_pale', hair: 'hair_black', beard: false, armor: 'violet', cloak: 'crimson', head: 'hood_diadem', eye: '#59f299', accent: 'potion', longHair: true },
    explorador_lyon:     { bg: ['#122e1d', '#08120c'], skin: 'skin_bronze', hair: 'hair_ogriy', beard: false, armor: 'leather', cloak: 'emerald', head: 'hood', eye: '#ffcf4d', accent: 'leaves' },
    tabernero_balthus:   { bg: ['#422410', '#170d08'], skin: 'skin_ogriy', hair: 'hair_ogriy', beard: true, armor: 'crimson', cloak: 'leather', head: 'bare', eye: '#ffd647', accent: 'dice' },
    maestre_eltico:      { bg: ['#102e2a', '#071211'], skin: 'skin_pale', hair: 'hair_silver', beard: true, armor: 'luminita', cloak: 'violet', head: 'diadem', eye: '#61e4ff', accent: 'cube', longHair: true },
    domador_ignis:       { bg: ['#4d170e', '#170806'], skin: 'skin_deep', hair: 'hair_black', beard: true, armor: 'crimson', cloak: 'obsidian', head: 'helm_crest', eye: '#ff7738', accent: 'embers' },
    druida_aelion:       { bg: ['#0e3020', '#06120c'], skin: 'skin_ogriy', hair: 'hair_silver', beard: true, armor: 'emerald', cloak: 'wood', head: 'antlers', eye: '#70ffa8', accent: 'leaves', longHair: true },
    oraculo_miriel:      { bg: ['#122442', '#070d1a'], skin: 'skin_pale', hair: 'hair_silver', beard: false, armor: 'luminita', cloak: 'ice', head: 'diadem', eye: '#b8f2ff', accent: 'stars', longHair: true },
    pescador_neron:      { bg: ['#0e2a38', '#061117'], skin: 'skin_bronze', hair: 'hair_silver', beard: true, armor: 'leather', cloak: 'ice', head: 'hat', eye: '#70e8ff', accent: 'stars' },
    arcanista_orian:     { bg: ['#0e2f42', '#06111a'], skin: 'skin_ogriy', hair: 'hair_gold', beard: false, armor: 'luminita', cloak: 'gold', head: 'goggles', eye: '#70f2ff', accent: 'crystal' },
    sumo_custodio_solaris:{ bg: ['#4a3510', '#171106'], skin: 'skin_ogriy', hair: 'hair_gold', beard: false, armor: 'solar', cloak: 'gold', head: 'sun_mask', eye: '#fff7ba', accent: 'halo' },
    general_auron:       { bg: ['#47120e', '#140606'], skin: 'skin_bronze', hair: 'hair_black', beard: true, armor: 'obsidian', cloak: 'crimson', head: 'helm_crest', eye: '#ff523b', accent: 'embers', scar: true }
  };

  const _npcGridCache = {};
  function getCachedNpcGrids(npcId) {
    const key = NPC_DESIGNS[npcId] ? npcId : 'comandante_aurelius';
    if (_npcGridCache[key]) return _npcGridCache[key];
    const spec = NPC_DESIGNS[key];
    const g = new PixelGrid(33, 33);
    const bg = new PixelGrid(33, 33);
    const fx = new PixelGrid(33, 33);
    const cx = 16;

    // 1. Atmospheric Dithered Portrait Backdrop + Subtle Bronze Frame
    for (let y = 0; y < 33; y++) {
      for (let x = 0; x < 33; x++) {
        const d = Math.hypot((x - cx) / 18, (y - 14) / 18);
        const bayer = (BAYER2[y & 1][x & 1] - 1.5) * 0.1;
        bg.set(x, y, d + bayer < 0.72 ? spec.bg[0] : spec.bg[1]);
      }
    }
    bg.hline(0, 0, 33, '#8c692f');
    bg.hline(0, 32, 33, '#523b18');
    bg.vline(0, 0, 33, '#8c692f');
    bg.vline(32, 0, 33, '#8c692f');

    const skinR = PAL[spec.skin] || PAL.skin_ogriy;
    const hairR = PAL[spec.hair] || PAL.hair_ogriy;
    const armR = PAL[spec.armor] || PAL.gold;
    const clkR = PAL[spec.cloak] || PAL.crimson;

    // 2. Back Hood / Long Hair Silhouette BEHIND Head & Shoulders
    if (spec.head === 'hood' || spec.head === 'hood_diadem') {
      g.shadedEllipse(cx, 15, 9.2, 9.0, clkR);
      g.shadedTaper(cx, 18, 17, 23, 8, clkR, false);
    } else if (spec.longHair) {
      g.shadedTaper(cx, 11, 15, 18, 14, hairR, true);
    }

    // 3. Broad Heroic Shoulders, High Collar & Bust Armor (Starts high at y=21 — NO skinny neck!)
    g.shadedTaper(cx, 21, 25, 31, 12, clkR, true);
    g.shadedTaper(cx, 22, 19, 24, 11, armR, true);
    g.shadedEllipse(cx - 10, 26, 5.5, 4.5, armR);
    g.shadedEllipse(cx + 10, 26, 5.5, 4.5, armR);
    // Raised Gorget / High Collar framing the neck cleanly
    g.shadedTaper(cx, 20, 14, 17, 4, clkR, true);
    g.hline(cx - 5, 22, 11, PAL.gold.l);
    if (spec.accent === 'lion') {
      g.shadedEllipse(cx - 10, 26, 2.8, 2.8, PAL.gold);
      g.shadedEllipse(cx + 10, 26, 2.8, 2.8, PAL.gold);
      g.rect(cx - 1, 26, 3, 4, PAL.gold.h);
    }

    // 4. Sturdy Short Neck & Expressive Sculpted RPG Head
    g.shadedCylinder(cx - 3, 18, 7, 4, skinR);
    g.shadedEllipse(cx, 14, 6.0, 6.4, skinR);
    g.shadedTaper(cx, 17, 10, 6, 4, skinR, false); // strong jawline

    // Expressive Brows, Eyes (sclera + colored iris), Nose & Scar
    g.hline(cx - 4, 12, 3, hairR.d);
    g.hline(cx + 2, 12, 3, hairR.d);
    g.set(cx - 4, 13, '#e8edf5');
    g.set(cx - 3, 13, spec.eye);
    g.set(cx - 2, 13, '#10141f');
    g.set(cx + 2, 13, '#10141f');
    g.set(cx + 3, 13, spec.eye);
    g.set(cx + 4, 13, '#e8edf5');
    g.vline(cx, 14, 2, skinR.d);
    if (spec.scar) {
      g.line(cx + 1, 11, cx + 4, 17, '#b8323c');
    }

    // Beard or Expressive Mouth
    if (spec.beard) {
      g.shadedTaper(cx, 16, 11, 6, 6, hairR, false);
      g.hline(cx - 3, 16, 7, hairR.l);
      g.hline(cx - 2, 17, 5, skinR.d); // mouth tucked in mustache
    } else {
      g.hline(cx - 2, 17, 5, '#964e4b');
    }

    // 5. Unique Open-Face Headgear / Hair per NPC (NEVER covering faces except Sun-Mask!)
    if (spec.head === 'hood' || spec.head === 'hood_diadem') {
      g.shadedEllipse(cx, 8, 7.6, 3.6, clkR);
      g.shadedTaper(cx, 5, 4, 13, 4, clkR, true);
      g.vline(cx - 6, 10, 10, clkR.m);
      g.vline(cx + 6, 10, 10, clkR.m);
      g.hline(cx - 5, 10, 11, hairR.d);
      if (spec.head === 'hood_diadem') {
        g.hline(cx - 4, 9, 9, PAL.gold.h);
        fx.set(cx, 9, '#59f299');
      }
    } else if (spec.head === 'hat') {
      g.shadedEllipse(cx, 8, 6.4, 3.2, PAL.leather);
      g.hline(cx - 10, 10, 21, PAL.leather.l);
      g.hline(cx - 9, 11, 19, PAL.leather.d);
      g.hline(cx - 5, 9, 11, PAL.luminita.l);
    } else if (spec.head === 'antlers') {
      g.shadedEllipse(cx, 9, 6.4, 3.2, hairR);
      g.shadedLimb(cx - 4, 8, cx - 12, 2, 1.2, PAL.wood);
      g.line(cx - 8, 5, cx - 9, 1, PAL.wood.h);
      g.shadedLimb(cx + 4, 8, cx + 12, 2, 1.2, PAL.wood);
      g.line(cx + 8, 5, cx + 9, 1, PAL.wood.h);
    } else if (spec.head === 'sun_mask') {
      g.shadedEllipse(cx, 14, 6.2, 6.5, PAL.gold);
      g.hline(cx - 4, 13, 9, '#1a0e05');
      fx.hline(cx - 3, 13, 2, '#fff7ba');
      fx.hline(cx + 2, 13, 2, '#fff7ba');
      for (let rx = -7; rx <= 7; rx += 3) g.line(cx + rx, 7, cx + Math.round(rx * 1.4), 2, PAL.solar.h);
    } else if (spec.head === 'helm_crest') {
      g.shadedEllipse(cx, 9, 6.8, 4.0, armR);
      g.vline(cx - 6, 10, 7, armR.m);
      g.vline(cx + 6, 10, 7, armR.m);
      g.hline(cx - 6, 11, 13, PAL.gold.l);
      g.shadedEllipse(cx, 5, 3.0, 2.4, PAL.crimson);
    } else if (spec.head === 'goggles') {
      g.shadedEllipse(cx, 8, 6.4, 3.4, hairR);
      g.vline(cx - 6, 10, 5, hairR.m);
      g.vline(cx + 6, 10, 5, hairR.m);
      g.rect(cx - 5, 9, 4, 3, PAL.bronze.l);
      g.rect(cx + 2, 9, 4, 3, PAL.bronze.l);
      fx.rect(cx - 4, 10, 2, 1, '#70f2ff');
      fx.rect(cx + 3, 10, 2, 1, '#70f2ff');
    } else if (spec.head === 'diadem') {
      g.shadedEllipse(cx, 9, 6.8, 3.4, hairR);
      g.vline(cx - 6, 10, 9, hairR.m);
      g.vline(cx + 6, 10, 9, hairR.m);
      g.hline(cx - 5, 9, 11, PAL.gold.h);
      fx.set(cx, 8, '#70f2ff');
    } else if (spec.head === 'band') {
      g.shadedEllipse(cx, 8, 6.6, 3.4, hairR);
      g.hline(cx - 6, 10, 13, PAL.iron.l);
      g.set(cx, 10, PAL.gold.h);
    } else {
      g.shadedEllipse(cx, 9, 6.6, 3.5, hairR);
      g.vline(cx - 6, 10, 6, hairR.d);
      g.vline(cx + 6, 10, 6, hairR.d);
    }

    // 6. Signature Floating Prop Accent (Cube, Potion, Crystal, Dice, Embers, Stars)
    if (spec.accent === 'embers') {
      fx.set(4, 20, '#ffba33'); fx.set(6, 14, '#ff6618'); fx.set(28, 17, '#ffba33'); fx.set(27, 9, '#fff7ba');
    } else if (spec.accent === 'potion') {
      fx.rect(25, 22, 4, 5, '#42b875'); fx.set(26, 21, '#9bfac2'); fx.set(27, 23, '#ffffff');
    } else if (spec.accent === 'cube') {
      fx.rect(25, 6, 4, 4, '#42b875'); fx.set(26, 7, '#ffffff'); fx.set(5, 12, '#61e4ff');
    } else if (spec.accent === 'crystal') {
      fx.line(27, 7, 27, 13, '#70f2ff'); fx.hline(25, 10, 5, '#70f2ff'); fx.set(27, 10, '#ffffff');
    } else if (spec.accent === 'dice') {
      fx.rect(25, 21, 5, 5, '#f5cc4c'); fx.set(26, 22, '#261505'); fx.set(28, 24, '#261505');
    } else if (spec.accent === 'stars') {
      fx.set(5, 6, '#ffffff'); fx.set(27, 8, '#70f2ff'); fx.set(6, 18, '#b8f2ff');
    } else if (spec.accent === 'leaves') {
      fx.set(5, 15, '#59f299'); fx.set(27, 13, '#42b875'); fx.set(26, 20, '#9bfac2');
    } else if (spec.accent === 'halo') {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        fx.set(Math.round(cx + Math.cos(a) * 11), Math.round(13 + Math.sin(a) * 11), '#fff29c');
      }
    }

    g.applyOutline('#0a080c');
    const entry = { bg, g, fx, spec };
    _npcGridCache[key] = entry;
    return entry;
  }

  function drawNpcPortrait(canvasOrId, npcId) {
    const canvas = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;

    const { bg, g, fx, spec } = getCachedNpcGrids(npcId);
    const scale = Math.max(1, Math.min(w / 33, h / 33));
    const ox = Math.floor((w - 33 * scale) / 2);
    const oy = Math.floor((h - 33 * scale) / 2);
    ctx.fillStyle = spec.bg[1];
    ctx.fillRect(0, 0, w, h);
    bg.flushToCanvas(ctx, ox, oy, scale);
    g.flushToCanvas(ctx, ox, oy, scale);
    fx.flushToCanvas(ctx, ox, oy, scale);
  }

  /* ------------------------------------------------------------------------
     13. AI WARRIOR BUST PORTRAIT + DOM BATCH HYDRATOR
     ------------------------------------------------------------------------ */
  const _aiPortraitCache = {};
  function getCachedAiPortraitGrids(warrior) {
    const key = String((warrior && (warrior.id || warrior.name)) || 'ai_default');
    if (_aiPortraitCache[key]) return _aiPortraitCache[key];
    const aiState = buildAiWarriorFakeState(warrior);
    const loadout = resolveLoadout(aiState);
    const bgG = new PixelGrid(65, 105);
    const heroG = new PixelGrid(65, 105);
    const fxG = new PixelGrid(65, 105);
    drawGothicAlcoveBg(bgG, loadout, 0);
    drawPaperDollHero(heroG, fxG, loadout, 0, 'idle');
    heroG.applyOutline('#0a080c');
    const entry = { bgG, heroG, fxG };
    _aiPortraitCache[key] = entry;
    return entry;
  }

  function drawAiWarriorPortrait(canvasOrId, warrior) {
    const canvas = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;

    const { bgG, heroG, fxG } = getCachedAiPortraitGrids(warrior);
    const crop = w < 66 ? { x: 21, y: 14, w: 22, h: 22 } : { x: 16, y: 11, w: 33, h: 33 };
    const sc = Math.max(1, Math.min(w / crop.w, h / crop.h));
    const ox = Math.floor((w - crop.w * sc) / 2);
    const oy = Math.floor((h - crop.h * sc) / 2);
    ctx.fillStyle = '#0e0a09';
    ctx.fillRect(0, 0, w, h);
    bgG.flushToCanvas(ctx, ox, oy, sc, crop);
    heroG.flushToCanvas(ctx, ox, oy, sc, crop);
    fxG.flushToCanvas(ctx, ox, oy, sc, crop);
  }

  /* ------------------------------------------------------------------------
     14. COMPANION PORTRAITS (4 MOUNTS, 4 RED PETS, 3 DISCIPLES) — CACHED
     ------------------------------------------------------------------------ */
  const _companionPortraitCache = {};

  function drawFramedBackdrop(bg, w, h, c0, c1, borderCol) {
    const cx = Math.floor(w / 2);
    const cy = Math.floor(h / 2);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const d = Math.hypot((x - cx) / (w * 0.56), (y - cy) / (h * 0.56));
        const bayer = (BAYER2[y & 1][x & 1] - 1.5) * 0.1;
        bg.set(x, y, d + bayer < 0.72 ? c0 : c1);
      }
    }
    bg.hline(0, 0, w, borderCol || '#8c692f');
    bg.hline(0, h - 1, w, '#473114');
    bg.vline(0, 0, h, borderCol || '#8c692f');
    bg.vline(w - 1, 0, h, borderCol || '#8c692f');
  }

  function flushCachedSquarePortrait(canvasOrId, entry, gridSide) {
    const canvas = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;
    const scale = Math.max(0.75, Math.min(w / gridSide, h / gridSide));
    const ox = Math.floor((w - gridSide * scale) / 2);
    const oy = Math.floor((h - gridSide * scale) / 2);
    ctx.fillStyle = entry.bgHex || '#120d0b';
    ctx.fillRect(0, 0, w, h);
    entry.bg.flushToCanvas(ctx, ox, oy, scale);
    entry.g.flushToCanvas(ctx, ox, oy, scale);
    entry.fx.flushToCanvas(ctx, ox, oy, scale);
  }

  function drawMountPortrait(canvasOrId, mountId) {
    const id = String(mountId || 'corcel_alba').toLowerCase();
    const key = 'mount:' + id;
    if (!_companionPortraitCache[key]) {
      const bg = new PixelGrid(28, 28);
      const g = new PixelGrid(28, 28);
      const fx = new PixelGrid(28, 28);
      const isIgnifer = id.includes('ignifer');
      const isGrifo = id.includes('grifo');
      const isPantera = id.includes('pantera');

      const bgColors = isIgnifer
        ? ['#4d160b', '#170705', '#ff8c24']
        : isGrifo
        ? ['#3d2b0e', '#161006', '#e6b843']
        : isPantera
        ? ['#102d20', '#06120c', '#42b875']
        : ['#182940', '#0a1019', '#61c7ff'];
      drawFramedBackdrop(bg, 28, 28, bgColors[0], bgColors[1], bgColors[2]);

      if (isGrifo) {
        // Majestic Golden-Winged Imperial Griffin Portrait
        g.shadedLimb(11, 14, 4, 6, 2.5, PAL.gold);
        g.shadedLimb(13, 14, 9, 5, 2.2, PAL.gold);
        g.shadedEllipse(11, 17, 6.2, 4.4, PAL.gold);
        g.shadedLimb(14, 15, 18, 10, 2.8, PAL.steel);
        g.shadedEllipse(19, 9, 4.2, 3.6, PAL.steel);
        g.shadedTaper(24, 9, 4, 2, 3, PAL.gold, true); // curved golden beak
        g.line(17, 6, 13, 4, PAL.gold.h); // ear tufts
        g.shadedLimb(8, 20, 7, 25, 1.5, PAL.bronze);
        g.shadedLimb(14, 20, 15, 25, 1.5, PAL.bronze);
        fx.set(20, 8, '#fff7ba');
        fx.set(5, 7, '#fff29c');
      } else if (isPantera) {
        // Shadow Panther of the Echoes Portrait
        g.shadedEllipse(12, 18, 7.2, 4.0, PAL.obsidian);
        g.shadedLimb(6, 17, 2, 11, 1.8, PAL.obsidian);
        fx.line(5, 16, 2, 11, '#59f299');
        g.shadedEllipse(19, 13, 4.2, 3.8, PAL.obsidian);
        g.vline(17, 8, 3, PAL.obsidian.l);
        g.vline(20, 8, 3, PAL.obsidian.l);
        g.shadedLimb(9, 21, 7, 25, 1.5, PAL.obsidian);
        g.shadedLimb(16, 21, 18, 25, 1.5, PAL.obsidian);
        fx.hline(19, 13, 3, '#59f299');
        fx.set(20, 13, '#ffffff');
      } else {
        // Ignifer Blazing Flame Steed or Corcel del Alba Armored Warhorse
        const bodyR = isIgnifer ? PAL.obsidian : PAL.steel;
        const maneR = isIgnifer ? PAL.fire : PAL.gold;
        const armorR = isIgnifer ? PAL.crimson : PAL.gold;
        g.shadedEllipse(11, 17, 6.8, 4.4, bodyR);
        g.shadedTaper(11, 14, 8, 6, 6, armorR, true);
        g.shadedLimb(15, 16, 18, 10, 3.2, bodyR);
        g.shadedEllipse(20, 9, 4.0, 3.0, bodyR);
        g.rect(22, 10, 3, 2, bodyR.m); // muzzle
        g.vline(19, 5, 3, bodyR.l);    // ears
        // Flowing blazing / golden mane & tail
        for (let i = 0; i < 6; i++) {
          fx.set(16 - i, 7 + Math.floor(i * 0.7), i % 2 === 0 ? maneR.h : maneR.m);
          fx.set(15 - i, 9 + Math.floor(i * 0.6), maneR.l);
        }
        g.shadedLimb(5, 16, 2, 22, 2.0, maneR);
        g.shadedLimb(7, 20, 6, 25, 1.5, bodyR);
        g.shadedLimb(15, 20, 16, 25, 1.5, bodyR);
        fx.set(21, 8, isIgnifer ? '#fff7ba' : '#61e4ff');
        if (isIgnifer) {
          fx.set(6, 25, '#ffba33');
          fx.set(16, 25, '#ffba33');
        }
      }
      g.applyOutline('#0a080c');
      _companionPortraitCache[key] = { bg, g, fx, bgHex: bgColors[1] };
    }
    flushCachedSquarePortrait(canvasOrId, _companionPortraitCache[key], 28);
  }

  function drawPetPortrait(canvasOrId, petId) {
    const id = String(petId || 'halcon_alba').toLowerCase();
    const key = 'pet:' + id;
    if (!_companionPortraitCache[key]) {
      const bg = new PixelGrid(28, 28);
      const g = new PixelGrid(28, 28);
      const fx = new PixelGrid(28, 28);
      const isLobo = id.includes('lobo');
      const isFenix = id.includes('fenix');
      const isArconte = id.includes('arconte');

      const bgColors = isFenix
        ? ['#4f160b', '#180705', '#ff6618']
        : isLobo
        ? ['#122d40', '#07111a', '#70f2ff']
        : isArconte
        ? ['#1d1847', '#0a081a', '#61e4ff']
        : ['#422d0f', '#171006', '#f5cc4c'];
      drawFramedBackdrop(bg, 28, 28, bgColors[0], bgColors[1], bgColors[2]);

      if (isLobo) {
        g.shadedEllipse(12, 17, 6.4, 3.8, PAL.ice);
        g.shadedEllipse(16, 15, 4.0, 4.0, PAL.luminita);
        g.shadedEllipse(20, 12, 3.6, 3.0, PAL.ice);
        g.rect(22, 12, 3, 2, PAL.ice.l);
        g.vline(19, 8, 3, PAL.ice.h);
        g.shadedLimb(7, 16, 3, 11, 2.0, PAL.luminita);
        g.shadedLimb(9, 20, 7, 25, 1.4, PAL.ice);
        g.shadedLimb(15, 20, 17, 25, 1.4, PAL.ice);
        fx.set(21, 11, '#ffffff');
        fx.hline(10, 16, 4, '#70f2ff');
      } else if (isFenix) {
        g.shadedLimb(12, 13, 4, 5, 2.5, PAL.fire);
        g.shadedLimb(4, 5, 2, 10, 1.6, PAL.crimson);
        g.shadedLimb(16, 13, 24, 5, 2.5, PAL.fire);
        g.shadedLimb(24, 5, 26, 10, 1.6, PAL.crimson);
        g.shadedEllipse(14, 14, 4.4, 3.6, PAL.crimson);
        g.shadedEllipse(17, 11, 3.0, 2.6, PAL.fire);
        g.hline(19, 11, 3, PAL.gold.h);
        g.shadedLimb(11, 16, 5, 23, 1.8, PAL.fire);
        fx.line(11, 17, 4, 24, '#fff7ba');
        fx.set(18, 10, '#fff7ba');
        fx.set(5, 6, '#fff7ba');
        fx.set(23, 6, '#fff7ba');
      } else if (isArconte) {
        g.shadedTaper(14, 5, 2, 12, 9, PAL.luminita, true);
        g.shadedTaper(14, 14, 12, 2, 9, PAL.luminita, false);
        g.hline(10, 13, 9, PAL.gold.h);
        fx.rect(13, 11, 3, 3, '#ffffff');
        g.shadedTaper(5, 10, 1, 4, 7, PAL.ice, true);
        g.shadedTaper(23, 10, 1, 4, 7, PAL.ice, true);
        fx.set(5, 12, '#ffffff');
        fx.set(23, 12, '#ffffff');
      } else {
        g.shadedLimb(12, 13, 4, 6, 2.5, PAL.gold);
        g.shadedLimb(4, 6, 2, 11, 1.6, PAL.bronze);
        g.shadedLimb(16, 13, 24, 6, 2.5, PAL.gold);
        g.shadedLimb(24, 6, 26, 11, 1.6, PAL.bronze);
        g.shadedEllipse(14, 14, 4.4, 3.4, PAL.bronze);
        g.shadedEllipse(17, 11, 3.0, 2.6, PAL.steel);
        g.hline(19, 11, 3, PAL.gold.h);
        g.shadedLimb(11, 16, 6, 22, 1.8, PAL.bronze);
        fx.set(18, 10, '#fff7ba');
      }
      g.applyOutline('#0a080c');
      _companionPortraitCache[key] = { bg, g, fx, bgHex: bgColors[1] };
    }
    flushCachedSquarePortrait(canvasOrId, _companionPortraitCache[key], 28);
  }

  function drawDisciplePortrait(canvasOrId, discipleId) {
    const id = String(discipleId || 'discipulo_guerrero').toLowerCase();
    const key = 'disc:' + id;
    if (!_companionPortraitCache[key]) {
      const bg = new PixelGrid(28, 28);
      const g = new PixelGrid(28, 28);
      const fx = new PixelGrid(28, 28);
      const isMage = id.includes('mago');
      const isAss = id.includes('asesino');
      const cx = 14;

      const bgColors = isMage
        ? ['#1d1442', '#0b081a', '#70f2ff']
        : isAss
        ? ['#102d1e', '#06120b', '#59f299']
        : ['#401c12', '#170a07', '#f5cc4c'];
      drawFramedBackdrop(bg, 28, 28, bgColors[0], bgColors[1], bgColors[2]);

      const clkR = isMage ? PAL.violet : isAss ? PAL.obsidian : PAL.crimson;
      const armR = isMage ? PAL.luminita : isAss ? PAL.emerald : PAL.steel;
      const skinR = PAL.skin_ogriy;

      // Shoulders & High Collar
      g.shadedTaper(cx, 17, 20, 24, 10, clkR, true);
      g.shadedTaper(cx, 18, 15, 19, 9, armR, true);
      g.shadedEllipse(cx - 8, 21, 4.2, 3.5, armR);
      g.shadedEllipse(cx + 8, 21, 4.2, 3.5, armR);
      g.shadedCylinder(cx - 2, 15, 5, 3, skinR);

      if (isMage) {
        // Pointed Arcane Hat + Glowing Eyes + Levitating Crystal Staff Tip
        g.shadedEllipse(cx, 12, 4.8, 5.0, skinR);
        g.shadedTaper(cx, 2, 2, 14, 8, PAL.violet, true);
        g.hline(cx - 9, 9, 19, PAL.violet.l);
        g.hline(cx - 5, 8, 11, PAL.gold.h);
        fx.set(cx - 2, 12, '#70f2ff');
        fx.set(cx + 2, 12, '#70f2ff');
        g.vline(23, 9, 17, PAL.wood.m);
        fx.ellipse(23, 8, 2.2, 2.2, '#70f2ff');
        fx.set(23, 8, '#ffffff');
      } else if (isAss) {
        // Shadow Hood + Face Scarf + Twin Emerald Daggers
        g.shadedEllipse(cx, 12, 6.4, 6.2, PAL.obsidian);
        g.shadedEllipse(cx, 12, 4.5, 4.4, skinR);
        g.shadedTaper(cx, 13, 9, 7, 4, PAL.emerald, false); // shadow face mask
        g.shadedEllipse(cx, 8, 6.2, 3.0, PAL.obsidian);
        fx.hline(cx - 3, 11, 2, '#59f299');
        fx.hline(cx + 2, 11, 2, '#59f299');
        g.line(4, 24, 8, 14, PAL.steel.h);
        fx.set(8, 14, '#59f299');
      } else {
        // Armored Vanguard Knight with Plumed Steel Helm & Glowing Sword
        g.shadedEllipse(cx, 12, 5.4, 5.6, PAL.steel);
        g.hline(cx - 4, 12, 9, '#0f0c12');
        fx.hline(cx - 3, 12, 2, '#ffd647');
        fx.hline(cx + 2, 12, 2, '#ffd647');
        g.shadedEllipse(cx, 5, 2.8, 2.2, PAL.crimson);
        g.line(23, 25, 23, 8, PAL.steel.h);
        g.hline(21, 20, 5, PAL.gold.h);
      }
      g.applyOutline('#0a080c');
      _companionPortraitCache[key] = { bg, g, fx, bgHex: bgColors[1] };
    }
    flushCachedSquarePortrait(canvasOrId, _companionPortraitCache[key], 28);
  }

  /* ------------------------------------------------------------------------
     15. HUNTING MODE LIVE PIXEL-ART HERO SCOUT & RESOURCE NODES
     ------------------------------------------------------------------------ */
  const _huntingResCache = {};
  function drawHuntingResourcePixel(ctx, x, y, ent, now) {
    const typeKey = `${ent.resType || ''} ${ent.prof || ''} ${ent.name || ''} ${ent.icon || ''}`.toLowerCase();
    const depleted = ent.cooldown > 0;
    const f = depleted ? 0 : Math.floor((now || performance.now()) / 320) & 1;
    const kind =
      typeKey.includes('fish') || typeKey.includes('pez') || typeKey.includes('carpa') || typeKey.includes('pesca') || typeKey.includes('🐟')
        ? 'fish'
        : typeKey.includes('ore') || typeKey.includes('mineria') || typeKey.includes('mineral') || typeKey.includes('luminita') || typeKey.includes('cristal') || typeKey.includes('mena') || typeKey.includes('💎') || typeKey.includes('⛏')
        ? 'ore'
        : 'herb';
    const key = `${kind}:${depleted ? 1 : 0}:${f}`;

    if (!_huntingResCache[key]) {
      const g = new PixelGrid(22, 22);
      const fx = new PixelGrid(22, 22);
      if (depleted) {
        g.shadedEllipse(11, 15, 6, 3.2, PAL.stone);
        g.hline(8, 13, 6, PAL.stone.d);
      } else if (kind === 'ore') {
        // Faceted Glowing Luminita & Gold Crystal Vein
        g.shadedEllipse(11, 16, 7.2, 4.0, PAL.stone);
        g.shadedTaper(11, 4, 1, 6, 11, PAL.luminita, true);
        g.shadedTaper(6, 8, 1, 5, 8, PAL.luminita, true);
        g.shadedTaper(16, 7, 1, 5, 9, PAL.ice, true);
        fx.set(11, 5 + f, '#ffffff');
        fx.set(16, 8 - f, '#70f2ff');
      } else if (kind === 'fish') {
        // Shimmering Arcane Koi Leaping Over Pixel Water Ripples
        g.hline(4, 16, 14, PAL.luminita.m);
        g.hline(6, 18, 10, PAL.ice.h);
        g.shadedEllipse(11, 11 - f, 6.0, 3.4, PAL.ice);
        g.shadedTaper(17, 9 - f, 4, 1, 5, PAL.luminita, true); // forked tail
        g.shadedTaper(11, 7 - f, 1, 4, 3, PAL.gold, true);     // dorsal fin
        fx.set(7, 10 - f, '#10141f');
        fx.set(5, 14, '#ffffff');
      } else {
        // Glowing Silver-Emerald Moonblossom Herb Cluster
        g.shadedLimb(11, 18, 6, 11, 1.5, PAL.emerald);
        g.shadedLimb(11, 18, 16, 11, 1.5, PAL.emerald);
        g.vline(11, 9, 10, PAL.emerald.l);
        g.shadedEllipse(11, 8, 3.6, 3.2, PAL.luminita);
        g.shadedEllipse(6, 10, 2.6, 2.4, PAL.emerald);
        g.shadedEllipse(16, 10, 2.6, 2.4, PAL.emerald);
        fx.set(11, 7 + f, '#ffffff');
        fx.set(11, 8, '#9bfac2');
      }
      g.applyOutline('#0a080c');
      _huntingResCache[key] = { g, fx };
    }

    const { g, fx } = _huntingResCache[key];
    const scale = 2;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    g.flushToCanvas(ctx, Math.round(x - 11 * scale), Math.round(y - 12 * scale), scale);
    fx.flushToCanvas(ctx, Math.round(x - 11 * scale), Math.round(y - 12 * scale), scale);
    ctx.restore();
  }

  function drawHuntingHeroSprite(ctx, x, y, state, now, faceLeft) {
    if (!ctx) return;
    const loadout = resolveLoadout(state);
    const f = Math.floor((now || performance.now()) / 240) & 3;
    const g = new PixelGrid(65, 105);
    const fx = new PixelGrid(65, 105);
    drawPaperDollHero(g, fx, loadout, f, 'idle');
    g.applyOutline('#0a080c');

    const scale = 0.72;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(x, y);
    // Subtle Golden Scout Camp Ring cleanly under Hero's boots
    ctx.fillStyle = 'rgba(244, 208, 104, 0.24)';
    ctx.strokeStyle = '#f4d068';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 14, 19, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (faceLeft) ctx.scale(-1, 1);
    const ox = Math.round(-32.5 * scale);
    const oy = Math.round(-75 * scale);
    g.flushToCanvas(ctx, ox, oy, scale);
    fx.flushToCanvas(ctx, ox, oy, scale);
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     16. PROCEDURAL PIXEL-ART RPG ITEM ICONS (ALL 102 ARTIFACTS) — CACHED
     14x14 crisp dark-fantasy sprites scaled 2x -> 28x28 (or 3x -> 42x42)
     ------------------------------------------------------------------------ */
  const _itemIconCache = {};

  function pickItemIconRamp(item) {
    const id = String((item && item.id) || '').toLowerCase();
    const rarity = String((item && (item.rarity || item.rareza)) || 'common').toLowerCase();
    if (id.includes('carmesi') || id.includes('sangre') || id.includes('furia') || id.includes('rubi')) return PAL.crimson;
    if (id.includes('luminita') || id.includes('prisma') || id.includes('cuarzo') || id.includes('espejo') || id.includes('mana') || id.includes('estelar')) return PAL.luminita;
    if (id.includes('imperial') || id.includes('helion') || id.includes('soberano') || id.includes('aethel') || id.includes('solar') || id.includes('oro')) return PAL.solar;
    if (id.includes('ecos') || id.includes('bosque') || id.includes('druida') || id.includes('sylvaris') || id.includes('veneno') || id.includes('hierba')) return PAL.emerald;
    if (id.includes('eclipse') || id.includes('sombra') || id.includes('vacio') || id.includes('ceniza')) return PAL.obsidian;
    if (id.includes('bronce') || id.includes('forjador') || id.includes('korgan') || id.includes('vigia')) return PAL.bronze;
    if (id.includes('cuero') || id.includes('iniciado') || id.includes('madera') || id.includes('pienso')) return PAL.leather;
    if (id.includes('escarcha') || id.includes('hielo') || id.includes('mitril')) return PAL.ice;
    if (rarity.includes('mythic') || rarity.includes('mitico')) return PAL.crimson;
    if (rarity.includes('legend')) return PAL.gold;
    if (rarity.includes('epic')) return PAL.violet;
    if (rarity.includes('rare') || rarity.includes('raro')) return PAL.luminita;
    return PAL.steel;
  }

  function getCachedItemIconGrids(item) {
    const id = String((item && item.id) || 'default_item').toLowerCase();
    if (_itemIconCache[id]) return _itemIconCache[id];
    const g = new PixelGrid(14, 14);
    const fx = new PixelGrid(14, 14);
    const r = pickItemIconRamp(item);
    const slot = String((item && item.slot) || '').toLowerCase();
    const type = String((item && (item.type || item.category)) || '').toLowerCase();

    if (slot === 'weapon' || id.includes('espada') || id.includes('mandoble') || id.includes('hacha') || id.includes('martillo') || id.includes('arco') || id.includes('baston') || id.includes('daga') || id.includes('lanza') || id.includes('tridente')) {
      if (id.includes('hacha')) {
        // Sharp Double-Crescent Battleaxe
        g.line(2, 12, 10, 4, PAL.wood.m);
        g.shadedTaper(10, 2, 2, 6, 4, r, true);
        g.shadedTaper(6, 3, 2, 5, 4, r, true);
        g.rect(7, 4, 3, 3, PAL.gold.l);
        fx.set(12, 5, '#ffffff');
      } else if (id.includes('martillo') || id.includes('maza')) {
        g.line(3, 11, 9, 5, PAL.wood.m);
        g.shadedCylinder(7, 2, 5, 4, r, true);
        fx.set(9, 3, PAL.gold.h);
      } else if (id.includes('arco')) {
        for (let t = -4; t <= 4; t++) g.set(6 + Math.round(Math.cos((t / 4) * 1.4) * 3), 7 + t, PAL.wood.l);
        g.vline(5, 3, 9, '#dce8f5');
        g.hline(4, 7, 7, PAL.gold.l);
        fx.set(11, 7, '#70f2ff');
      } else if (id.includes('baston')) {
        g.line(3, 11, 10, 4, PAL.wood.m);
        g.shadedEllipse(10, 3, 2.4, 2.4, r);
        fx.set(10, 3, '#ffffff');
      } else if (id.includes('daga')) {
        g.line(4, 10, 10, 4, r.h);
        g.line(5, 10, 10, 5, r.m);
        g.hline(3, 9, 3, PAL.gold.l);
        fx.set(10, 4, '#ffffff');
      } else if (id.includes('lanza') || id.includes('tridente')) {
        g.line(2, 12, 10, 4, PAL.wood.l);
        g.line(9, 4, 12, 1, r.h);
        if (id.includes('tridente')) {
          g.line(8, 3, 10, 1, r.l);
          g.line(10, 5, 12, 3, r.l);
        }
        fx.set(12, 1, '#ffffff');
      } else {
        // Broadsword / Runeblade / Greatsword diagonal
        g.line(4, 10, 12, 2, r.l);
        g.line(5, 10, 12, 3, r.m);
        g.line(3, 8, 6, 11, PAL.gold.h); // crossguard
        g.line(2, 12, 4, 10, PAL.leather.m);
        fx.set(12, 2, '#ffffff');
      }
    } else if (slot === 'shield' || id.includes('escudo') || id.includes('egida')) {
      g.shadedTaper(7, 2, 10, 7, 7, r, true);
      g.shadedTaper(7, 9, 7, 2, 4, r, false);
      g.vline(7, 4, 6, PAL.gold.h);
      g.hline(5, 6, 5, PAL.gold.h);
    } else if (slot === 'helm' || id.includes('yelmo') || id.includes('corona') || id.includes('capucha')) {
      if (id.includes('corona') || id.includes('diadema')) {
        g.hline(3, 9, 9, PAL.gold.l);
        g.vline(3, 5, 4, PAL.gold.h);
        g.vline(7, 4, 5, PAL.gold.h);
        g.vline(11, 5, 4, PAL.gold.h);
        fx.set(7, 7, r.h);
      } else {
        g.shadedEllipse(7, 7, 4.6, 4.6, r);
        g.hline(4, 7, 7, '#0d0910');
        fx.hline(5, 7, 5, PAL.gold.h);
      }
    } else if (slot === 'armor' || id.includes('peto') || id.includes('coraza') || id.includes('toga')) {
      g.shadedTaper(7, 2, 10, 7, 10, r, true);
      g.hline(4, 2, 7, PAL.gold.l);
      fx.rect(6, 5, 2, 2, PAL.gold.h);
    } else if (slot === 'pauldrons' || id.includes('hombreras')) {
      g.shadedEllipse(4, 7, 3.2, 3.0, r);
      g.shadedEllipse(10, 7, 3.2, 3.0, r);
      g.hline(3, 9, 9, PAL.gold.l);
    } else if (slot === 'boots' || id.includes('botas') || id.includes('grebas')) {
      g.shadedCylinder(3, 3, 3, 8, r, true);
      g.rect(3, 10, 5, 2, r.d);
      g.shadedCylinder(8, 3, 3, 8, r, true);
      g.rect(8, 10, 5, 2, r.d);
    } else if (slot === 'cuisses' || id.includes('quijotes')) {
      g.shadedCylinder(3, 2, 4, 10, r, true);
      g.shadedCylinder(7, 2, 4, 10, r, true);
      g.hline(3, 2, 8, PAL.gold.l);
    } else if (slot === 'cloak' || id.includes('capa')) {
      g.shadedTaper(7, 2, 6, 11, 10, r, true);
      g.hline(4, 2, 7, PAL.gold.h);
    } else if (slot === 'bracers' || id.includes('brazales')) {
      g.shadedCylinder(3, 4, 3, 7, r, true);
      g.shadedCylinder(8, 4, 3, 7, r, true);
    } else if (slot === 'belt' || id.includes('cinturon')) {
      g.shadedCylinder(2, 5, 10, 4, r, true);
      g.rect(6, 5, 3, 4, PAL.gold.h);
    } else if (slot === 'ring' || id.includes('anillo') || id.includes('sello')) {
      g.ellipse(7, 8, 4.2, 3.8, PAL.gold.l);
      g.ellipse(7, 8, 2.2, 2.0, '#120d0c');
      fx.rect(6, 3, 3, 3, r.h);
    } else if (slot === 'amulet' || id.includes('amuleto') || id.includes('medallon')) {
      g.line(4, 2, 7, 7, PAL.gold.l);
      g.line(10, 2, 7, 7, PAL.gold.l);
      g.shadedEllipse(7, 9, 3.2, 3.5, r);
      fx.set(7, 8, '#ffffff');
    } else if (type === 'chest' || id.includes('cofre')) {
      g.shadedCylinder(2, 4, 10, 8, r, true);
      g.hline(2, 7, 10, PAL.gold.l);
      g.rect(6, 6, 2, 3, PAL.gold.h);
    } else if (type === 'key' || id.includes('llave')) {
      g.ellipse(5, 5, 2.6, 2.6, PAL.gold.h);
      g.set(5, 5, '#120d0c');
      g.line(7, 7, 12, 12, PAL.gold.l);
      g.set(10, 12, PAL.gold.h);
      g.set(11, 11, PAL.gold.h);
    } else if (type === 'rune' || id.includes('runa')) {
      g.shadedTaper(7, 2, 6, 9, 10, PAL.stone, true);
      fx.vline(7, 4, 6, r.h);
      fx.line(5, 6, 9, 4, r.h);
      fx.line(5, 9, 9, 7, r.h);
    } else if (id.includes('pergamino') || id.includes('tratado')) {
      g.shadedCylinder(3, 3, 8, 8, PAL.gold, true);
      g.hline(4, 5, 6, PAL.leather.d);
      g.hline(4, 7, 6, PAL.leather.d);
      g.hline(4, 9, 5, PAL.leather.d);
      fx.rect(6, 9, 2, 2, '#e6483b'); // red wax seal
    } else if (type === 'tool' || id.includes('pico') || id.includes('hoz') || id.includes('cana')) {
      g.line(3, 11, 10, 4, PAL.wood.m);
      g.line(6, 2, 12, 8, r.h);
    } else if (type === 'consumable' || id.includes('pocion') || id.includes('elixir') || id.includes('frasco') || id.includes('bebida') || id.includes('pienso')) {
      const potR = id.includes('mana') || id.includes('lunar') ? PAL.luminita : id.includes('furia') || id.includes('titan') ? PAL.gold : id.includes('veneno') || id.includes('sanacion') || id.includes('antidoto') ? PAL.emerald : PAL.crimson;
      g.rect(6, 2, 3, 2, PAL.wood.l); // cork
      g.rect(6, 4, 3, 2, PAL.steel.l);
      g.shadedEllipse(7, 9, 4.2, 3.8, potR);
      fx.set(5, 8, '#ffffff');
    } else {
      // Crystal / Shard / Reagent / Trophy
      g.shadedTaper(7, 2, 2, 8, 5, r, true);
      g.shadedTaper(7, 7, 8, 2, 5, r, false);
      fx.set(6, 5, '#ffffff');
    }

    g.applyOutline('#0a080c');
    const entry = { g, fx };
    _itemIconCache[id] = entry;
    return entry;
  }

  function drawPixelItemIcon(canvasOrId, item) {
    const canvas = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    const { g, fx } = getCachedItemIconGrids(item || { id: 'default' });
    const scale = Math.max(1, Math.floor(Math.min(w / 14, h / 14)));
    const ox = Math.floor((w - 14 * scale) / 2);
    const oy = Math.floor((h - 14 * scale) / 2);
    g.flushToCanvas(ctx, ox, oy, scale);
    fx.flushToCanvas(ctx, ox, oy, scale);
  }

  /* ============================================================================
     17. PROCEDURAL PIXEL-ART COLLECTIBLE TAROT CARD DECKS (20×24 CACHED)
     ============================================================================ */
  const _cardIconCache = {};

  function getCachedCardIconGrids(deckId) {
    const key = String(deckId || 'baraja_recursos');
    if (_cardIconCache[key]) return _cardIconCache[key];

    const g = new PixelGrid(20, 24);
    const fx = new PixelGrid(20, 24);

    // Subtle fanned second card behind to read instantly as a collectible deck
    g.rect(5, 3, 13, 19, '#1a1412');
    g.hline(5, 3, 13, PAL.gold.d);
    g.vline(17, 3, 19, PAL.gold.d);
    g.hline(5, 21, 13, PAL.gold.d);

    // Theme colors per deck
    let bgDark = '#152d1c';
    let bgMid = '#1f442a';
    let trim = PAL.gold;
    if (key === 'mecenas_ii') {
      bgDark = '#102247';
      bgMid = '#1a3975';
    } else if (key === 'clanes_asteria') {
      bgDark = '#3a0e12';
      bgMid = '#5c171d';
    } else if (key === 'dones_dragon') {
      bgDark = '#290d0b';
      bgMid = '#4c1810';
    } else if (key === 'baraja_efimera') {
      bgDark = '#1c1238';
      bgMid = '#2f1e5e';
      trim = PAL.steel;
    } else if (key === 'baraja_sheara') {
      bgDark = '#3d280b';
      bgMid = '#6b4914';
      trim = PAL.solar;
    }

    // Front card body (x:2..14, y:1..19 => 13x19)
    g.rect(2, 1, 13, 19, bgMid);
    g.rect(3, 2, 11, 17, bgDark);
    // Dithered subtle card vignette
    for (let y = 3; y <= 17; y++) {
      for (let x = 4; x <= 12; x++) {
        if ((x + y) % 2 === 0 && (y < 5 || y > 15)) {
          g.set(x, y, bgMid);
        }
      }
    }

    // Ornate filigree border + corner studs
    g.hline(2, 1, 13, trim.l);
    g.hline(2, 19, 13, trim.m);
    g.vline(2, 1, 19, trim.l);
    g.vline(14, 1, 19, trim.d);
    g.set(3, 2, trim.h);
    g.set(13, 2, trim.h);
    g.set(3, 18, trim.h);
    g.set(13, 18, trim.h);

    // Distinct central handcrafted pixel sigil per deck (centered at x=8, y=10)
    if (key === 'baraja_recursos') {
      // Glowing Emerald Herb & Luminita Crystal sheaf
      g.shadedTaper(8, 5, 2, 7, 5, PAL.emerald, true);
      g.shadedTaper(8, 10, 7, 2, 5, PAL.emerald, false);
      g.line(5, 14, 11, 14, PAL.gold.l);
      g.line(8, 13, 8, 16, PAL.gold.m);
      fx.set(7, 8, '#ffffff');
      fx.set(8, 7, '#a8ffd0');
    } else if (key === 'mecenas_ii') {
      // Faceted Imperial Diamond + Ruby Crown
      g.hline(6, 5, 5, PAL.gold.l);
      g.set(6, 4, PAL.gold.h);
      g.set(8, 3, PAL.gold.h);
      g.set(10, 4, PAL.gold.h);
      g.shadedTaper(8, 7, 3, 8, 4, PAL.ice, true);
      g.shadedTaper(8, 11, 8, 2, 5, PAL.ice, false);
      fx.set(7, 9, '#ffffff');
      fx.set(9, 10, '#61e4ff');
      fx.set(8, 5, '#ff4d5a');
    } else if (key === 'clanes_asteria') {
      // Crossed Blades behind Heraldic Gold-Rimmed Shield
      g.line(4, 5, 12, 15, PAL.steel.h);
      g.line(12, 5, 4, 15, PAL.steel.l);
      g.shadedTaper(8, 6, 7, 5, 5, PAL.crimson, true);
      g.shadedTaper(8, 11, 5, 1, 5, PAL.crimson, false);
      g.vline(8, 7, 7, PAL.gold.h);
      g.hline(6, 10, 5, PAL.gold.l);
      fx.set(8, 9, '#fff7ba');
    } else if (key === 'dones_dragon') {
      // Fierce Dragon Crest & Ember Flame
      g.line(4, 5, 6, 8, PAL.gold.h);
      g.line(12, 5, 10, 8, PAL.gold.h);
      g.shadedTaper(8, 7, 8, 5, 5, PAL.crimson, true);
      g.shadedTaper(8, 12, 5, 2, 4, PAL.crimson, false);
      g.set(6, 9, '#ffdf5e');
      g.set(10, 9, '#ffdf5e');
      fx.set(6, 9, '#fff7ba');
      fx.set(10, 9, '#fff7ba');
      fx.line(7, 15, 9, 15, '#ff6d2e');
      fx.set(8, 16, '#ffd245');
    } else if (key === 'baraja_efimera') {
      // Starry Astral Starburst & Crescent Moon
      g.vline(8, 5, 11, PAL.violet.h);
      g.hline(4, 10, 9, PAL.violet.h);
      g.line(5, 7, 11, 13, PAL.violet.l);
      g.line(11, 7, 5, 13, PAL.violet.l);
      g.shadedEllipse(8, 10, 2.2, 2.2, PAL.gold);
      fx.set(8, 10, '#ffffff');
      fx.set(5, 5, '#b8a8ff');
      fx.set(11, 15, '#b8a8ff');
    } else {
      // baraja_sheara: Radiant Sun of Goddess Sheara (8 rays + divine solar disc)
      g.vline(8, 4, 13, PAL.solar.h);
      g.hline(4, 10, 9, PAL.solar.h);
      g.line(5, 7, 11, 13, PAL.gold.l);
      g.line(11, 7, 5, 13, PAL.gold.l);
      g.shadedEllipse(8, 10, 3.0, 3.0, PAL.solar);
      fx.rect(7, 9, 3, 3, '#fff9d6');
      fx.set(8, 10, '#ffffff');
    }

    g.applyOutline('#0a080c');
    const entry = { g, fx };
    _cardIconCache[key] = entry;
    return entry;
  }

  function drawPixelCardIcon(canvasOrId, deckId) {
    const canvas = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    const { g, fx } = getCachedCardIconGrids(deckId);
    const scale = Math.max(1, Math.floor(Math.min(w / 20, h / 24)));
    const ox = Math.floor((w - 20 * scale) / 2);
    const oy = Math.floor((h - 24 * scale) / 2);
    g.flushToCanvas(ctx, ox, oy, scale);
    fx.flushToCanvas(ctx, ox, oy, scale);
  }

  function hydratePixelPortraits(rootEl) {
    const scope = rootEl || document;
    if (!scope || !scope.querySelectorAll) return;
    const art = window.GDL_ART || {};

    scope.querySelectorAll('canvas[data-pixel-npc]').forEach((cv) => {
      drawNpcPortrait(cv, cv.getAttribute('data-pixel-npc'));
    });

    scope.querySelectorAll('canvas[data-pixel-creature]').forEach((cv) => {
      const cid = cv.getAttribute('data-pixel-creature');
      const cr = (art.CREATURES || []).find((c) => c.id === cid) || { id: cid };
      drawCreaturePortrait(cv, cr);
    });

    scope.querySelectorAll('canvas[data-pixel-ai]').forEach((cv) => {
      const wid = cv.getAttribute('data-pixel-ai');
      const wObj = (art.AI_WARRIORS || []).find((w) => w.id === wid) || { id: wid };
      drawAiWarriorPortrait(cv, wObj);
    });

    scope.querySelectorAll('canvas[data-pixel-mount]').forEach((cv) => {
      drawMountPortrait(cv, cv.getAttribute('data-pixel-mount'));
    });

    scope.querySelectorAll('canvas[data-pixel-pet]').forEach((cv) => {
      drawPetPortrait(cv, cv.getAttribute('data-pixel-pet'));
    });

    scope.querySelectorAll('canvas[data-pixel-disciple]').forEach((cv) => {
      drawDisciplePortrait(cv, cv.getAttribute('data-pixel-disciple'));
    });

    scope.querySelectorAll('canvas[data-pixel-item]').forEach((cv) => {
      const iid = cv.getAttribute('data-pixel-item');
      const it = (art.ARTIFACTS && art.ARTIFACTS[iid]) || { id: iid };
      drawPixelItemIcon(cv, it);
    });

    scope.querySelectorAll('canvas[data-pixel-card]').forEach((cv) => {
      drawPixelCardIcon(cv, cv.getAttribute('data-pixel-card'));
    });
  }

  const API = {
    PAL,
    APPEARANCE_OPTIONS,
    NPC_DESIGNS,
    PixelGrid,
    resolveLoadout,
    drawHeroAvatar,
    drawCombatHero,
    drawCombatMountPixel,
    drawCombatDisciplePixel,
    drawCombatPetPixel,
    drawCombatCreaturePixel,
    drawCreaturePortrait,
    drawHuntingCreatureSprite,
    drawHuntingResourcePixel,
    drawHuntingHeroSprite,
    drawNpcPortrait,
    drawAiWarriorPortrait,
    drawMountPortrait,
    drawPetPortrait,
    drawDisciplePortrait,
    drawPixelItemIcon,
    drawPixelCardIcon,
    hydratePixelPortraits,
    drawPixelBattleFx,
    drawHeroPortrait,
    startPaperDollLoop,
    stopPaperDollLoop,
    setPaperDollPose,
    getPaperDollPose,
    triggerEquipFlash
  };

  window.GDL_HERO_PIXEL = API;
  window.GDL_PIXEL_ART = API;
  return API;
})();

/* ============================================================================
   GUERREROS DE LA LUZ — 3D GLB CHARACTER & MOVEMENT ENGINE (window.GDL_HERO_3D)
   Integrates the player's custom 3D .glb character models & external animation
   clips (charged-spinning-attack.glb, low-lunging-strike-2.glb,
   hit-and-thrown-backward.glb) with Three.js + GLTFLoader + OrbitControls +
   AnimationMixer, immediate articulated metallic PBR 3D Warrior, resilient
   multi-CDN ESM loading, hidden-tab 0x0 auto-resize, and a crisp high-res
   3D-shaded smooth canvas fallback so the hero is NEVER invisible.
   ============================================================================ */
window.GDL_HERO_3D = (function () {
  'use strict';

  const RELEASE_BASE =
    'https://github.com/daynerpg98-eng/guerreros-de-la-luz/releases/download/modelos-3d/';
  const IDB_NAME = 'gdl_hero_3d_cache_v1';
  const IDB_STORE = 'glb_files';

  const MODELS = {
    model_a: {
      id: 'model_a',
      label: 'Caballero 3D',
      file: '20261209041336_bec04d8c.glb',
      preview: '612702c9-0463-44ee-8c5b-8d32ff1f2e65.webp'
    },
    model_b: {
      id: 'model_b',
      label: 'Espada y Escudo 3D',
      file: '20261209042329_f710477b.glb',
      preview: 'e5483bc2-527d-4cc7-be52-61ac9b94f181.webp'
    }
  };

  const GEAR_MODEL_FILE = '20261209042329_f710477b.glb';
  const EXPRESSION_ASSETS = {
    primary: '612702c9-0463-44ee-8c5b-8d32ff1f2e65.webp',
    secondary: 'e5483bc2-527d-4cc7-be52-61ac9b94f181.webp'
  };

  const ANIMATIONS = {
    idle:     { id: 'idle',     label: 'Guardia',         file: null,                          loop: true },
    estocada: { id: 'estocada', label: 'Estocada Baja',   file: 'low-lunging-strike-2.glb',    loop: false },
    giro:     { id: 'giro',     label: 'Giro Cargado',    file: 'charged-spinning-attack.glb', loop: false },
    derribo:  { id: 'derribo',  label: 'Impacto/Derribo', file: 'hit-and-thrown-backward.glb', loop: false },
    walk:     { id: 'walk',     label: 'Caminar',         file: null,                          loop: true },
    victory:  { id: 'victory',  label: 'Victoria',        file: null,                          loop: true }
  };

  const THREE_CDN_SOURCES = [
    {
      name: 'jsdelivr',
      three: 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js',
      gltf: 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/loaders/GLTFLoader.js',
      orbit: 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/controls/OrbitControls.js'
    },
    {
      name: 'esm.sh',
      three: 'https://esm.sh/three@0.169.0',
      gltf: 'https://esm.sh/three@0.169.0/examples/jsm/loaders/GLTFLoader.js',
      orbit: 'https://esm.sh/three@0.169.0/examples/jsm/controls/OrbitControls.js'
    }
  ];

  let THREE = null;
  let GLTFLoader = null;
  let OrbitControls = null;
  let threeReadyPromise = null;
  let webglFailed = false;
  let renderBackend = 'none'; // 'webgl' | 'canvas3d' | 'none'

  let containerEl = null;
  let stageMode = 'paperdoll'; // 'paperdoll' | 'combat'
  let renderer = null;
  let scene = null;
  let camera = null;
  let controls = null;
  let rootPivot = null;
  let currentModel = null;
  let isFallbackModel = false;
  let mixer = null;
  let activeAction = null;
  let rafId = null;
  let lastTime = 0;

  // Crisp 3D-shaded smooth canvas fallback state (used while Three.js loads or if WebGL/CDN fails)
  let fallbackCanvas = null;
  let fallbackCtx = null;
  let fallbackYaw = 0;
  let fallbackDragging = false;
  let fallbackLastX = 0;

  // Responsive stage tracking (fixes hidden-tab 0x0 bug)
  let resizeObserver = null;
  let windowResizeBound = false;
  let lastStageW = 0;
  let lastStageH = 0;
  let loadToken = 0;

  let activeModelId = 'model_a';
  let activeAnimId = 'idle';
  let animElapsed = 0;
  let isActive = false;
  let combatStageActive = false;
  let loadedClips = {};

  function setStatus(msg) {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('hero-3d-status');
    if (el) el.textContent = msg;
  }

  /* --- IndexedDB permanent browser storage for user .GLB files --- */
  function openIdb() {
    if (typeof indexedDB === 'undefined') return Promise.resolve(null);
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_e) {
        resolve(null);
      }
    });
  }

  async function idbPut(key, buffer) {
    const db = await openIdb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(buffer, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_e) {
        resolve(false);
      }
    });
  }

  async function idbGet(key) {
    const db = await openIdb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_e) {
        resolve(null);
      }
    });
  }

  function getCandidateUrls(filename) {
    if (!filename) return [];
    const safe = encodeURIComponent(filename);
    const urls = [`assets/models/${safe}`];
    if (
      typeof window !== 'undefined' &&
      window.location &&
      /^https?:\/\/(localhost|127\.0\.0\.1)/i.test(window.location.href)
    ) {
      urls.push(`/api/release-model/${safe}`);
    }
    urls.push(`${RELEASE_BASE}${safe}`);
    return urls;
  }

  function withTimeout(promise, ms, label) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          reject(new Error(`Timeout cargando ${label}`));
        }
      }, ms);
      promise.then(
        (val) => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            resolve(val);
          }
        },
        (err) => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            reject(err);
          }
        }
      );
    });
  }

  function loadThreeModules() {
    if (THREE && GLTFLoader && OrbitControls) return Promise.resolve(true);
    if (threeReadyPromise) return threeReadyPromise;
    if (typeof window === 'undefined' || !window.WebGLRenderingContext || webglFailed) {
      return Promise.reject(new Error('WebGL no disponible en este entorno'));
    }

    let dynImport;
    try {
      dynImport = new Function('u', 'return import(u)');
    } catch (err) {
      return Promise.reject(err);
    }

    threeReadyPromise = (async () => {
      let lastErr = null;
      for (let i = 0; i < THREE_CDN_SOURCES.length; i++) {
        const src = THREE_CDN_SOURCES[i];
        try {
          const [t, gltfMod, orbitMod] = await withTimeout(
            Promise.all([
              dynImport(src.three),
              dynImport(src.gltf),
              dynImport(src.orbit)
            ]),
            9000,
            `Three.js (${src.name})`
          );
          if (t && gltfMod && gltfMod.GLTFLoader && orbitMod && orbitMod.OrbitControls) {
            THREE = t;
            GLTFLoader = gltfMod.GLTFLoader;
            OrbitControls = orbitMod.OrbitControls;
            return true;
          }
        } catch (err) {
          lastErr = err;
        }
      }
      threeReadyPromise = null;
      throw lastErr || new Error('No se pudo cargar Three.js desde los CDNs');
    })();

    return threeReadyPromise;
  }

  /* --- Stage measurement & hidden-tab 0x0 auto-resize --- */
  function measureStage(el) {
    if (!el) return { w: 0, h: 0 };
    let w = el.clientWidth || 0;
    let h = el.clientHeight || 0;
    if ((!w || !h) && typeof el.getBoundingClientRect === 'function') {
      const rect = el.getBoundingClientRect();
      if (rect) {
        if (!w) w = Math.round(rect.width || 0);
        if (!h) h = Math.round(rect.height || 0);
      }
    }
    return { w, h };
  }

  function syncStageSize(force) {
    if (!containerEl) return false;
    const { w, h } = measureStage(containerEl);
    if (w <= 0 || h <= 0) return false;

    if (force || w !== lastStageW || h !== lastStageH) {
      lastStageW = w;
      lastStageH = h;

      if (renderBackend === 'webgl' && renderer && camera) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        fitCameraToModel();
        if (scene) renderer.render(scene, camera);
      } else if (renderBackend === 'canvas3d' && fallbackCanvas) {
        const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
        fallbackCanvas.width = Math.max(1, Math.round(w * dpr));
        fallbackCanvas.height = Math.max(1, Math.round(h * dpr));
        renderFallbackCanvas(0);
      }
    }
    return true;
  }

  function isPaperdollPaneHidden() {
    if (typeof document === 'undefined') return false;
    const pane = document.getElementById('module-pane-hero');
    return Boolean(pane && pane.classList && pane.classList.contains('module-hidden'));
  }

  function shouldRunRenderLoop() {
    if (!isActive && !combatStageActive) return false;
    if (stageMode === 'combat' || combatStageActive) return true;
    return !isPaperdollPaneHidden();
  }

  function resize() {
    const ok = syncStageSize(true);
    if (shouldRunRenderLoop() && !rafId) {
      startRenderLoop();
    } else if (!shouldRunRenderLoop() && rafId) {
      stopRenderLoop();
    }
    return ok;
  }

  function observeContainer(el) {
    if (resizeObserver) {
      try {
        resizeObserver.disconnect();
      } catch (_e) {}
      resizeObserver = null;
    }
    if (typeof ResizeObserver === 'function' && el) {
      try {
        resizeObserver = new ResizeObserver(() => {
          syncStageSize(false);
        });
        resizeObserver.observe(el);
      } catch (_e) {}
    }
    if (!windowResizeBound && typeof window !== 'undefined' && window.addEventListener) {
      windowResizeBound = true;
      window.addEventListener('resize', () => {
        syncStageSize(false);
      });
    }
  }

  /* --- Articulated Heroic Metallic PBR 3D Warrior (Three.js) --- */
  function buildSmoothFallback3DKnight(modelId) {
    const isAstral = modelId === 'model_b';
    const group = new THREE.Group();

    const steelMat = new THREE.MeshStandardMaterial({
      color: isAstral ? 0x4c5d7a : 0xa9bed4,
      metalness: 0.84,
      roughness: 0.24
    });
    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: isAstral ? 0x222c3f : 0x3b4859,
      metalness: 0.72,
      roughness: 0.36
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: isAstral ? 0xd9e4ff : 0xf0be4f,
      metalness: 0.9,
      roughness: 0.18
    });
    const capeMat = new THREE.MeshStandardMaterial({
      color: isAstral ? 0x1d4ed8 : 0xb31b2c,
      metalness: 0.18,
      roughness: 0.62,
      side: THREE.DoubleSide
    });
    const leatherMat = new THREE.MeshStandardMaterial({
      color: 0x3c2518,
      metalness: 0.12,
      roughness: 0.78
    });
    const glowColor = isAstral ? 0x67e8f9 : 0x7df9ff;
    const glowMat = new THREE.MeshBasicMaterial({ color: glowColor });
    const bladeEdgeMat = new THREE.MeshStandardMaterial({
      color: isAstral ? 0xdbeafe : 0xeef6ff,
      emissive: isAstral ? 0x1d4ed8 : 0x2563eb,
      emissiveIntensity: 0.35,
      metalness: 0.92,
      roughness: 0.14
    });

    // Pelvis root for full-body articulation
    const pelvisGroup = new THREE.Group();
    pelvisGroup.position.set(0, 0.86, 0);
    group.add(pelvisGroup);

    // Armored waist / belt & tassets
    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.18, 18), darkSteelMat);
    pelvisGroup.add(pelvisMesh);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.08, 20), leatherMat);
    belt.position.set(0, 0.06, 0);
    pelvisGroup.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.06), goldMat);
    buckle.position.set(0, 0.06, 0.23);
    pelvisGroup.add(buckle);

    [-0.19, 0.19].forEach((tx) => {
      const tasset = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.18), steelMat);
      tasset.position.set(tx, -0.08, 0.05);
      tasset.rotation.z = tx < 0 ? 0.18 : -0.18;
      pelvisGroup.add(tasset);
      const tassetTrim = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.035, 0.19), goldMat);
      tassetTrim.position.set(tx, -0.19, 0.05);
      tassetTrim.rotation.z = tx < 0 ? 0.18 : -0.18;
      pelvisGroup.add(tassetTrim);
    });

    // Articulated Legs (Left & Right)
    function createLeg(side) {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.145, -0.06, 0);

      // Thigh cuisse
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 0.38, 16), steelMat);
      thigh.position.set(0, -0.18, 0);
      legGroup.add(thigh);

      // Knee poleyn
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.098, 14, 14), goldMat);
      knee.position.set(0, -0.37, 0.045);
      legGroup.add(knee);

      // Lower leg greave
      const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.36, 16), steelMat);
      greave.position.set(0, -0.55, 0);
      legGroup.add(greave);
      const shinRidge = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.32, 0.06), goldMat);
      shinRidge.position.set(0, -0.55, 0.07);
      legGroup.add(shinRidge);

      // Sabaton (armored boot)
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.24), darkSteelMat);
      boot.position.set(0, -0.75, 0.055);
      legGroup.add(boot);
      const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), goldMat);
      toeCap.scale.set(1.0, 0.72, 1.15);
      toeCap.position.set(0, -0.76, 0.155);
      legGroup.add(toeCap);

      pelvisGroup.add(legGroup);
      return legGroup;
    }

    const leftLegGroup = createLeg(-1);
    const rightLegGroup = createLeg(1);

    // Torso group (pivots from waist)
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.08, 0);
    pelvisGroup.add(torsoGroup);

    // Sculpted cuirass (lower abdomen + broad chest + breastplate)
    const absMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.24, 18), darkSteelMat);
    absMesh.position.set(0, 0.12, 0);
    torsoGroup.add(absMesh);

    const chestMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.42, 20), steelMat);
    chestMesh.scale.set(1.08, 1.0, 0.84);
    chestMesh.position.set(0, 0.42, 0);
    torsoGroup.add(chestMesh);

    const breastPlate = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 16), steelMat);
    breastPlate.scale.set(1.18, 0.85, 0.62);
    breastPlate.position.set(0, 0.45, 0.12);
    torsoGroup.add(breastPlate);

    // Golden chest trim & radiant emblem
    const collarTrim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.032, 10, 24), goldMat);
    collarTrim.rotation.x = Math.PI / 2;
    collarTrim.position.set(0, 0.63, 0);
    torsoGroup.add(collarTrim);

    const emblemRing = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.022, 10, 20), goldMat);
    emblemRing.position.set(0, 0.45, 0.28);
    torsoGroup.add(emblemRing);

    const emblemCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), glowMat);
    emblemCore.position.set(0, 0.45, 0.295);
    torsoGroup.add(emblemCore);

    // Flowing Cape (pivots from upper shoulders)
    const capePivot = new THREE.Group();
    capePivot.position.set(0, 0.60, -0.22);
    torsoGroup.add(capePivot);

    const capeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.18, 0.035), capeMat);
    capeMesh.position.set(0, -0.58, -0.05);
    capeMesh.rotation.x = 0.14;
    capePivot.add(capeMesh);

    const capeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.67, 0.055, 0.042), goldMat);
    capeTrim.position.set(0, -1.14, -0.13);
    capeTrim.rotation.x = 0.14;
    capePivot.add(capeTrim);

    // Head & Plumed Greathelm (pivots at neck)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.66, 0);
    torsoGroup.add(headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.12, 14), darkSteelMat);
    neck.position.set(0, 0.05, 0);
    headGroup.add(neck);

    const helmDome = new THREE.Mesh(new THREE.SphereGeometry(0.205, 22, 20), steelMat);
    helmDome.scale.set(0.96, 1.08, 1.02);
    helmDome.position.set(0, 0.23, 0);
    headGroup.add(helmDome);

    const faceGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.145, 0.22, 16), steelMat);
    faceGuard.position.set(0, 0.15, 0.04);
    headGroup.add(faceGuard);

    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.028, 10, 24), goldMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.set(0, 0.34, 0);
    headGroup.add(crown);

    const visorSlit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.042, 0.06), glowMat);
    visorSlit.position.set(0, 0.21, 0.185);
    headGroup.add(visorSlit);

    const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.16, 0.05), goldMat);
    noseBridge.position.set(0, 0.20, 0.205);
    headGroup.add(noseBridge);

    // Heroic Plume Crest on Greathelm
    const crestMount = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.26), goldMat);
    crestMount.position.set(0, 0.44, -0.02);
    headGroup.add(crestMount);

    const plume = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), capeMat);
    plume.scale.set(0.32, 0.95, 1.55);
    plume.position.set(0, 0.49, -0.14);
    plume.rotation.x = -0.35;
    headGroup.add(plume);

    // Articulated Right Arm + Radiant Greatsword
    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(0.40, 0.54, 0);
    torsoGroup.add(rightArmGroup);

    const rPauldron = new THREE.Mesh(new THREE.SphereGeometry(0.185, 16, 14), goldMat);
    rPauldron.scale.set(1.12, 0.92, 1.05);
    rPauldron.position.set(0.03, 0.04, 0);
    rightArmGroup.add(rPauldron);

    const rUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.072, 0.30, 14), darkSteelMat);
    rUpperArm.position.set(0.02, -0.16, 0);
    rightArmGroup.add(rUpperArm);

    const rElbow = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), goldMat);
    rElbow.position.set(0.02, -0.31, 0);
    rightArmGroup.add(rElbow);

    const rForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.065, 0.28, 14), steelMat);
    rForearm.position.set(0.02, -0.44, 0.08);
    rForearm.rotation.x = -0.52;
    rightArmGroup.add(rForearm);

    const rGauntlet = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), goldMat);
    rGauntlet.position.set(0.02, -0.56, 0.16);
    rightArmGroup.add(rGauntlet);

    // Radiant Greatsword attached to right hand
    const swordGroup = new THREE.Group();
    swordGroup.position.set(0.02, -0.56, 0.18);
    swordGroup.rotation.x = 0.32;
    rightArmGroup.add(swordGroup);

    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.24, 10), leatherMat);
    hilt.position.set(0, -0.02, 0);
    swordGroup.add(hilt);

    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), goldMat);
    pommel.position.set(0, -0.15, 0);
    swordGroup.add(pommel);

    const crossguard = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.085), goldMat);
    crossguard.position.set(0, 0.11, 0);
    swordGroup.add(crossguard);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.095, 1.12, 0.032), bladeEdgeMat);
    blade.position.set(0, 0.70, 0);
    swordGroup.add(blade);

    const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.24, 4), bladeEdgeMat);
    bladeTip.rotation.y = Math.PI / 4;
    bladeTip.position.set(0, 1.38, 0);
    swordGroup.add(bladeTip);

    const bladeCore = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.96, 0.042), glowMat);
    bladeCore.position.set(0, 0.66, 0);
    swordGroup.add(bladeCore);

    // Articulated Left Arm + Kite Shield
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-0.40, 0.54, 0);
    torsoGroup.add(leftArmGroup);

    const lPauldron = new THREE.Mesh(new THREE.SphereGeometry(0.185, 16, 14), goldMat);
    lPauldron.scale.set(1.12, 0.92, 1.05);
    lPauldron.position.set(-0.03, 0.04, 0);
    leftArmGroup.add(lPauldron);

    const lUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.072, 0.30, 14), darkSteelMat);
    lUpperArm.position.set(-0.02, -0.16, 0);
    leftArmGroup.add(lUpperArm);

    const lElbow = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), goldMat);
    lElbow.position.set(-0.02, -0.31, 0);
    leftArmGroup.add(lElbow);

    const lForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.065, 0.28, 14), steelMat);
    lForearm.position.set(-0.02, -0.43, 0.10);
    lForearm.rotation.x = -0.62;
    leftArmGroup.add(lForearm);

    // Sculpted Kite Shield
    const shieldGroup = new THREE.Group();
    shieldGroup.position.set(-0.11, -0.44, 0.22);
    shieldGroup.rotation.y = -0.38;
    leftArmGroup.add(shieldGroup);

    const shieldBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.16, 0.065, 6), capeMat);
    shieldBody.rotation.x = Math.PI / 2;
    shieldBody.scale.set(0.95, 1.0, 1.38);
    shieldGroup.add(shieldBody);

    const shieldRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 8, 6), goldMat);
    shieldRim.scale.set(0.95, 1.32, 1.0);
    shieldRim.position.set(0, 0, 0.025);
    shieldGroup.add(shieldRim);

    const shieldBoss = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), goldMat);
    shieldBoss.scale.set(1.0, 1.15, 0.55);
    shieldBoss.position.set(0, 0.04, 0.055);
    shieldGroup.add(shieldBoss);

    const shieldGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), glowMat);
    shieldGem.position.set(0, 0.04, 0.085);
    shieldGroup.add(shieldGem);

    group.userData.rig = {
      pelvis: pelvisGroup,
      torso: torsoGroup,
      head: headGroup,
      cape: capePivot,
      rightArm: rightArmGroup,
      leftArm: leftArmGroup,
      sword: swordGroup,
      shield: shieldGroup,
      leftLeg: leftLegGroup,
      rightLeg: rightLegGroup
    };

    return group;
  }

  /* --- Crisp High-Res 3D-Shaded Smooth Canvas Fallback --- */
  function ensureFallbackCanvas(el, mode) {
    if (!el || typeof document === 'undefined') return false;
    containerEl = el;
    stageMode = mode || 'paperdoll';
    observeContainer(el);

    if (!fallbackCanvas) {
      fallbackCanvas = document.createElement('canvas');
      fallbackCanvas.className = 'gdl-hero-3d-canvas-fallback';
      fallbackCanvas.style.width = '100%';
      fallbackCanvas.style.height = '100%';
      fallbackCanvas.style.display = 'block';
      fallbackCanvas.style.cursor = 'grab';
      fallbackCanvas.addEventListener('pointerdown', (e) => {
        if (stageMode === 'combat') return;
        fallbackDragging = true;
        fallbackLastX = e.clientX || 0;
        fallbackCanvas.style.cursor = 'grabbing';
      });
      if (typeof window !== 'undefined' && window.addEventListener) {
        window.addEventListener('pointermove', (e) => {
          if (!fallbackDragging) return;
          const x = e.clientX || 0;
          fallbackYaw += (x - fallbackLastX) * 0.012;
          fallbackLastX = x;
        });
        window.addEventListener('pointerup', () => {
          if (!fallbackDragging) return;
          fallbackDragging = false;
          if (fallbackCanvas) fallbackCanvas.style.cursor = 'grab';
        });
      }
      try {
        fallbackCtx = fallbackCanvas.getContext('2d');
      } catch (_e) {
        fallbackCtx = null;
      }
    }

    if (fallbackCanvas.parentNode !== el) {
      el.innerHTML = '';
      el.appendChild(fallbackCanvas);
    }
    renderBackend = 'canvas3d';

    const { w, h } = measureStage(el);
    const drawW = w || (stageMode === 'combat' ? 360 : 260);
    const drawH = h || (stageMode === 'combat' ? 240 : 420);
    const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
    fallbackCanvas.width = Math.max(1, Math.round(drawW * dpr));
    fallbackCanvas.height = Math.max(1, Math.round(drawH * dpr));
    lastStageW = w;
    lastStageH = h;
    renderFallbackCanvas(0);
    return true;
  }

  function renderFallbackCanvas(dt) {
    if (!fallbackCanvas || !fallbackCtx) return;
    const ctx = fallbackCtx;
    const cw = fallbackCanvas.width;
    const ch = fallbackCanvas.height;
    if (cw <= 0 || ch <= 0) return;

    if (dt > 0) animElapsed += dt;
    const t = animElapsed;
    const isAstral = activeModelId === 'model_b';

    // Animation parameters
    let bobY = Math.sin(t * 2.4) * 3.5;
    let lungeX = 0;
    let tilt = Math.sin(t * 1.1) * 0.03;
    let swordRot = -0.35 + Math.sin(t * 2.4) * 0.06;
    let shieldOffsetY = Math.sin(t * 2.4 + 1) * 2.5;
    let capeSway = Math.sin(t * 3.1) * 8;
    let spinScaleX = Math.cos(fallbackYaw);
    let stride = 0;

    if (activeAnimId === 'walk') {
      bobY = -Math.abs(Math.sin(t * 7.0)) * 8;
      stride = Math.sin(t * 7.0);
      tilt = 0.07;
      swordRot = -0.25 + stride * 0.22;
      capeSway = 14 + Math.sin(t * 7.0) * 6;
    } else if (activeAnimId === 'estocada') {
      const p = Math.min(1, t / 0.72);
      const lunge = Math.sin(p * Math.PI);
      lungeX = lunge * 36;
      tilt = lunge * 0.24;
      swordRot = -0.35 + lunge * 1.45;
      capeSway = 26 * lunge;
      if (p >= 1) {
        activeAnimId = 'idle';
        animElapsed = 0;
      }
    } else if (activeAnimId === 'giro') {
      const p = Math.min(1, t / 0.95);
      const spin = p < 0.2 ? -p * 2.0 : (p - 0.2) / 0.8;
      spinScaleX = Math.cos(fallbackYaw + spin * Math.PI * 2.0);
      bobY = -Math.sin(p * Math.PI) * 18;
      swordRot = 1.15;
      capeSway = 28 * Math.sin(p * Math.PI);
      if (p >= 1) {
        activeAnimId = 'idle';
        animElapsed = 0;
      }
    } else if (activeAnimId === 'derribo') {
      const p = Math.min(1, t / 0.85);
      const knock = Math.sin(p * Math.PI);
      lungeX = -knock * 32;
      bobY = -knock * 12;
      tilt = -knock * 0.34;
      swordRot = -1.1 * knock;
      if (p >= 1) {
        activeAnimId = 'idle';
        animElapsed = 0;
      }
    } else if (activeAnimId === 'victory') {
      bobY = -Math.abs(Math.sin(t * 4.0)) * 11;
      swordRot = -1.35 + Math.sin(t * 4.0) * 0.14;
      capeSway = Math.sin(t * 4.5) * 12;
    }

    ctx.save();
    ctx.clearRect(0, 0, cw, ch);

    const scale = Math.min(cw / 260, ch / 340);
    const cx = cw * 0.5 + lungeX * scale;
    const baseY = ch * 0.84;

    // Glowing golden pedestal ring
    ctx.save();
    ctx.translate(cw * 0.5, baseY + 6 * scale);
    const pedGrad = ctx.createRadialGradient(0, 0, 8 * scale, 0, 0, 74 * scale);
    pedGrad.addColorStop(0, isAstral ? 'rgba(96, 165, 250, 0.32)' : 'rgba(240, 190, 79, 0.34)');
    pedGrad.addColorStop(0.65, 'rgba(212, 168, 67, 0.16)');
    pedGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = pedGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 74 * scale, 20 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isAstral ? 'rgba(147, 197, 253, 0.65)' : 'rgba(240, 190, 79, 0.68)';
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.ellipse(0, 0, 56 * scale, 14 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Warrior body transform (smooth volumetric 3D-shaded gradients)
    ctx.translate(cx, baseY + bobY * scale);
    ctx.scale(scale * (spinScaleX >= 0 ? Math.max(0.35, spinScaleX) : Math.min(-0.35, spinScaleX)), scale);
    ctx.rotate(tilt);

    const steelLight = isAstral ? '#7c93b8' : '#d5e4f2';
    const steelMid = isAstral ? '#435573' : '#8da5be';
    const steelDark = isAstral ? '#1d2738' : '#394a5e';
    const goldLight = isAstral ? '#eef4ff' : '#ffe38f';
    const goldDark = isAstral ? '#7d93b8' : '#b8821e';
    const capeMain = isAstral ? '#1d4ed8' : '#a81c2c';
    const capeDeep = isAstral ? '#0f2766' : '#570c16';
    const glowHex = isAstral ? '#67e8f9' : '#7df9ff';

    // Flowing Cape behind warrior
    const capeGrad = ctx.createLinearGradient(-35, -185, 35 + capeSway, -20);
    capeGrad.addColorStop(0, capeMain);
    capeGrad.addColorStop(1, capeDeep);
    ctx.fillStyle = capeGrad;
    ctx.beginPath();
    ctx.moveTo(-30, -182);
    ctx.lineTo(30, -182);
    ctx.quadraticCurveTo(46 + capeSway, -95, 52 + capeSway * 1.2, -16);
    ctx.lineTo(-44 + capeSway * 0.4, -18);
    ctx.quadraticCurveTo(-40, -95, -30, -182);
    ctx.closePath();
    ctx.fill();

    function drawRoundedRect(x, y, w, h, r) {
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x, y, w, h, r);
        return;
      }
      const rad = Math.min(r, w / 2, h / 2);
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
    }

    // Armored Legs & Greaves
    [-1, 1].forEach((side) => {
      const lx = side * 17 + side * stride * 8;
      const legGrad = ctx.createLinearGradient(lx - 12, -95, lx + 12, -5);
      legGrad.addColorStop(0, steelLight);
      legGrad.addColorStop(0.5, steelMid);
      legGrad.addColorStop(1, steelDark);
      ctx.fillStyle = legGrad;
      ctx.beginPath();
      drawRoundedRect(lx - 10, -96, 20, 86, 8);
      ctx.fill();

      // Gold knee guard
      const kneeGrad = ctx.createRadialGradient(lx - 2, -56, 2, lx, -54, 11);
      kneeGrad.addColorStop(0, goldLight);
      kneeGrad.addColorStop(1, goldDark);
      ctx.fillStyle = kneeGrad;
      ctx.beginPath();
      ctx.arc(lx, -54, 9.5, 0, Math.PI * 2);
      ctx.fill();

      // Armored boot
      ctx.fillStyle = steelDark;
      ctx.beginPath();
      drawRoundedRect(lx - 12, -16, 24, 14, 5);
      ctx.fill();
    });

    // Sculpted Torso Cuirass
    const torsoGrad = ctx.createLinearGradient(-32, -182, 34, -95);
    torsoGrad.addColorStop(0, steelLight);
    torsoGrad.addColorStop(0.45, steelMid);
    torsoGrad.addColorStop(1, steelDark);
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.moveTo(-34, -180);
    ctx.lineTo(34, -180);
    ctx.lineTo(24, -96);
    ctx.lineTo(-24, -96);
    ctx.closePath();
    ctx.fill();

    // Belt & gold buckle
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(-25, -106, 50, 12);
    ctx.fillStyle = goldLight;
    ctx.fillRect(-8, -107, 16, 14);

    // Radiant chest emblem
    ctx.fillStyle = glowHex;
    ctx.shadowColor = glowHex;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(0, -158);
    ctx.lineTo(10, -144);
    ctx.lineTo(0, -130);
    ctx.lineTo(-10, -144);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // Golden Pauldrons
    [-1, 1].forEach((side) => {
      const px = side * 38;
      const pGrad = ctx.createRadialGradient(px - 4, -182, 3, px, -174, 22);
      pGrad.addColorStop(0, goldLight);
      pGrad.addColorStop(1, goldDark);
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.ellipse(px, -174, 19, 15, side * 0.25, 0, Math.PI * 2);
      ctx.fill();
    });

    // Greathelm + Plume + Glowing Visor
    ctx.fillStyle = capeMain;
    ctx.beginPath();
    ctx.ellipse(-6, -238, 12, 24, -0.45, 0, Math.PI * 2);
    ctx.fill();

    const helmGrad = ctx.createRadialGradient(-6, -218, 4, 0, -210, 28);
    helmGrad.addColorStop(0, steelLight);
    helmGrad.addColorStop(0.55, steelMid);
    helmGrad.addColorStop(1, steelDark);
    ctx.fillStyle = helmGrad;
    ctx.beginPath();
    ctx.ellipse(0, -210, 21, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crown trim
    ctx.strokeStyle = goldLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-20, -222);
    ctx.lineTo(20, -222);
    ctx.stroke();

    // Glowing Visor
    ctx.fillStyle = glowHex;
    ctx.shadowColor = glowHex;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    drawRoundedRect(-13, -212, 26, 6, 3);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Right Arm & Radiant Greatsword
    ctx.save();
    ctx.translate(42, -162);
    ctx.rotate(swordRot);
    ctx.fillStyle = steelMid;
    ctx.beginPath();
    drawRoundedRect(-7, 0, 14, 42, 6);
    ctx.fill();

    // Greatsword blade
    const bladeGrad = ctx.createLinearGradient(0, -110, 12, 25);
    bladeGrad.addColorStop(0, '#ffffff');
    bladeGrad.addColorStop(0.5, glowHex);
    bladeGrad.addColorStop(1, steelMid);
    ctx.fillStyle = bladeGrad;
    ctx.beginPath();
    ctx.moveTo(0, -118);
    ctx.lineTo(9, -92);
    ctx.lineTo(7, 30);
    ctx.lineTo(-7, 30);
    ctx.lineTo(-9, -92);
    ctx.closePath();
    ctx.fill();

    // Crossguard
    ctx.fillStyle = goldLight;
    ctx.beginPath();
    drawRoundedRect(-22, 26, 44, 9, 4);
    ctx.fill();
    ctx.restore();

    // Left Arm & Kite Shield
    ctx.save();
    ctx.translate(-44, -124 + shieldOffsetY);
    const shGrad = ctx.createLinearGradient(-22, -38, 24, 46);
    shGrad.addColorStop(0, capeMain);
    shGrad.addColorStop(1, capeDeep);
    ctx.fillStyle = shGrad;
    ctx.strokeStyle = goldLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-24, -34);
    ctx.lineTo(24, -34);
    ctx.lineTo(20, 16);
    ctx.lineTo(0, 44);
    ctx.lineTo(-20, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = goldLight;
    ctx.beginPath();
    ctx.arc(0, -4, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  /* --- Three.js WebGL Scene Setup --- */
  function ensureScene(el, mode) {
    if (!THREE || !el || webglFailed) return false;
    containerEl = el;
    stageMode = mode || 'paperdoll';
    observeContainer(el);

    const measured = measureStage(el);
    const w = measured.w || (stageMode === 'combat' ? 360 : 260);
    const h = measured.h || (stageMode === 'combat' ? 240 : 420);

    if (!renderer) {
      try {
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);

        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        });
        renderer.setPixelRatio(Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';

        renderer.domElement.addEventListener('webglcontextlost', (e) => {
          if (e && e.preventDefault) e.preventDefault();
          webglFailed = true;
          renderer = null;
          if (containerEl) ensureFallbackCanvas(containerEl, stageMode);
        });

        const hemi = new THREE.HemisphereLight(0xffe8c2, 0x1b1526, 1.55);
        scene.add(hemi);
        const keyLight = new THREE.DirectionalLight(0xffd78a, 2.45);
        keyLight.position.set(2.4, 4.4, 3.2);
        scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0x61d7ff, 1.65);
        rimLight.position.set(-2.8, 2.8, -2.6);
        scene.add(rimLight);
        const torchFill = new THREE.PointLight(0xff8433, 1.35, 9);
        torchFill.position.set(-1.6, 1.3, 1.9);
        scene.add(torchFill);

        const discGeo = new THREE.RingGeometry(0.48, 0.62, 48);
        const discMat = new THREE.MeshBasicMaterial({
          color: 0xd4a843,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide
        });
        const disc = new THREE.Mesh(discGeo, discMat);
        disc.rotation.x = -Math.PI / 2;
        disc.position.y = 0.008;
        scene.add(disc);

        const innerDisc = new THREE.Mesh(
          new THREE.CircleGeometry(0.48, 40),
          new THREE.MeshBasicMaterial({
            color: 0x09070c,
            transparent: true,
            opacity: 0.52,
            side: THREE.DoubleSide
          })
        );
        innerDisc.rotation.x = -Math.PI / 2;
        innerDisc.position.y = 0.004;
        scene.add(innerDisc);

        rootPivot = new THREE.Group();
        scene.add(rootPivot);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.enablePan = false;
        controls.minDistance = 1.8;
        controls.maxDistance = 8.0;

        // Short click (without orbit drag) performs a natural martial flourish!
        let downX = 0;
        let downY = 0;
        renderer.domElement.addEventListener('pointerdown', (e) => {
          downX = e.clientX;
          downY = e.clientY;
        });
        renderer.domElement.addEventListener('pointerup', (e) => {
          if (stageMode === 'paperdoll' && Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
            playAnimation(activeAnimId === 'estocada' ? 'giro' : 'estocada');
          }
        });
      } catch (_webglErr) {
        webglFailed = true;
        renderer = null;
        return false;
      }
    }

    renderBackend = 'webgl';
    lastStageW = measured.w;
    lastStageH = measured.h;

    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    controls.enabled = stageMode !== 'combat';
    fitCameraToModel();

    if (renderer.domElement.parentNode !== el) {
      el.innerHTML = '';
      el.appendChild(renderer.domElement);
    }
    return true;
  }

  /* --- Full-Body Auto-Framing Camera (ensures Head to Boots NEVER clip!) --- */
  function fitCameraToModel() {
    if (!camera || !controls || !THREE) return;
    let modelH = 1.95;
    let modelW = 0.95;
    if (currentModel) {
      const box = new THREE.Box3().setFromObject(currentModel);
      const sz = new THREE.Vector3();
      box.getSize(sz);
      if (sz.y > 0.1) {
        modelH = sz.y;
        modelW = Math.max(sz.x, sz.z, 0.7);
      }
    }
    const vFov = (camera.fov * Math.PI) / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(0.45, camera.aspect));
    const margin = stageMode === 'combat' ? 1.24 : 1.28;
    const distV = (modelH * 0.5 * margin) / Math.tan(vFov / 2);
    const distH = (modelW * 0.5 * margin) / Math.tan(hFov / 2);
    const dist = Math.max(distV, distH, 3.2);
    const targetY = modelH * 0.50;

    if (stageMode === 'combat') {
      camera.position.set(0.25, targetY + 0.12, dist * 1.05);
    } else {
      camera.position.set(0, targetY + 0.14, dist);
    }
    controls.target.set(0, targetY, 0);
    controls.update();
  }

  /* --- Full-Body Living Animation Engine (17-Bone Humanoid Rig + Clip Retargeting + Articulated GPU Shader) --- */
  const livingUniforms = {
    uLifeTime: { value: 0 },
    uBreath: { value: 0 },
    uSway: { value: 0 },
    uLean: { value: 0 },
    uTwist: { value: 0 },
    uHeadTurn: { value: 0 },
    uHeadNod: { value: 0 },
    uRightArmSwing: { value: 0 },
    uLeftArmGuard: { value: 0 },
    uCapeWind: { value: 1.0 },
    uMinY: { value: 0 },
    uHeight: { value: 1.95 },
    uCenterX: { value: 0 },
    uWidth: { value: 0.95 },
    uCenterZ: { value: 0 }
  };
  let lifeClock = 0;
  let glbSkeletonBones = null;
  let glbBoneCount = 0;

  function normalizeBoneName(raw) {
    return String(raw || '')
      .toLowerCase()
      .replace(/^armature[|/:._-]?/, '')
      .replace(/mixamorig\d*[|/:._-]?/g, '')
      .replace(/[^a-z0-9]/g, '');
  }

  function extractSkeletonRig(model) {
    const bones = {};
    if (!model || !model.traverse) return null;
    let totalBones = 0;
    model.traverse((obj) => {
      if (!obj.isBone) return;
      totalBones++;
      const n = normalizeBoneName(obj.name);
      if (!bones.hips && /^(hips|pelvis|root|bip01pelvis)$/.test(n)) bones.hips = obj;
      else if (!bones.spine && /^spine$|^spine0$/.test(n)) bones.spine = obj;
      else if (!bones.spine1 && /^(spine1|chest|torso|upperbody)$/.test(n)) bones.spine1 = obj;
      else if (!bones.spine2 && /^(spine2|upperchest|chest1)$/.test(n)) bones.spine2 = obj;
      else if (!bones.neck && /^neck/.test(n)) bones.neck = obj;
      else if (!bones.head && /^head/.test(n)) bones.head = obj;
      else if (!bones.leftShoulder && /^(leftshoulder|shoulderl|lshoulder|claviclel|leftclavicle)$/.test(n)) bones.leftShoulder = obj;
      else if (!bones.leftArm && /^(leftarm|leftupperarm|upperarml|arml|lupperarm|larm)$/.test(n)) bones.leftArm = obj;
      else if (!bones.leftForeArm && /^(leftforearm|leftlowerarm|lowerarml|forearml|lforearm)$/.test(n)) bones.leftForeArm = obj;
      else if (!bones.leftHand && /^(lefthand|handl|lhand|leftwrist)$/.test(n)) bones.leftHand = obj;
      else if (!bones.rightShoulder && /^(rightshoulder|shoulderr|rshoulder|clavicler|rightclavicle)$/.test(n)) bones.rightShoulder = obj;
      else if (!bones.rightArm && /^(rightarm|rightupperarm|upperarmr|armr|rupperarm|rarm)$/.test(n)) bones.rightArm = obj;
      else if (!bones.rightForeArm && /^(rightforearm|rightlowerarm|lowerarmr|forearmr|rforearm)$/.test(n)) bones.rightForeArm = obj;
      else if (!bones.rightHand && /^(righthand|handr|rhand|rightwrist)$/.test(n)) bones.rightHand = obj;
      else if (!bones.leftUpLeg && /^(leftupleg|leftthigh|thighl|uplegl|lthigh)$/.test(n)) bones.leftUpLeg = obj;
      else if (!bones.leftLeg && /^(leftleg|leftshin|leftcalf|shinl|legl|lcalf)$/.test(n)) bones.leftLeg = obj;
      else if (!bones.rightUpLeg && /^(rightupleg|rightthigh|thighr|uplegr|rthigh)$/.test(n)) bones.rightUpLeg = obj;
      else if (!bones.rightLeg && /^(rightleg|rightshin|rightcalf|shinr|legr|rcalf)$/.test(n)) bones.rightLeg = obj;
    });
    glbBoneCount = totalBones;
    if (totalBones === 0) return null;
    if (!bones.spine && bones.spine1) bones.spine = bones.spine1;
    Object.values(bones).forEach((b) => {
      if (!b.userData._baseRot) {
        b.userData._baseRot = { x: b.rotation.x, y: b.rotation.y, z: b.rotation.z };
        b.userData._basePos = { x: b.position.x, y: b.position.y, z: b.position.z };
      }
    });
    return bones;
  }

  function retargetClipToModel(clip, model) {
    if (!clip || !model || !THREE || !Array.isArray(clip.tracks)) return clip;
    const boneMap = {};
    model.traverse((obj) => {
      if (obj.isBone && obj.name) {
        boneMap[normalizeBoneName(obj.name)] = obj.name;
      }
    });
    if (Object.keys(boneMap).length === 0) return clip;
    const cloned = clip.clone();
    cloned.tracks = cloned.tracks.map((tr) => {
      const dotIdx = tr.name.lastIndexOf('.');
      if (dotIdx <= 0) return tr;
      const rawNode = tr.name.slice(0, dotIdx);
      const prop = tr.name.slice(dotIdx);
      const leaf = rawNode.includes('/') ? rawNode.slice(rawNode.lastIndexOf('/') + 1) : rawNode;
      const matched = boneMap[normalizeBoneName(leaf)];
      if (matched && matched !== rawNode) {
        const nextTr = tr.clone();
        nextTr.name = matched + prop;
        return nextTr;
      }
      return tr;
    });
    return cloned;
  }

  function attachLivingShader(model, localMinY, localHeight, localCenterX, localWidth, localCenterZ) {
    if (!model || !model.traverse) return;
    livingUniforms.uMinY.value = localMinY;
    livingUniforms.uHeight.value = Math.max(0.01, localHeight);
    livingUniforms.uCenterX.value = localCenterX;
    livingUniforms.uWidth.value = Math.max(0.01, localWidth);
    livingUniforms.uCenterZ.value = localCenterZ;

    model.traverse((obj) => {
      if (!obj.isMesh || obj.isSkinnedMesh) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if (!mat || mat.userData._gdlLivingPatched) return;
        mat.userData._gdlLivingPatched = true;
        mat.onBeforeCompile = (shader) => {
          Object.keys(livingUniforms).forEach((k) => {
            shader.uniforms[k] = livingUniforms[k];
          });

          shader.vertexShader =
            `uniform float uLifeTime, uBreath, uSway, uLean, uTwist, uHeadTurn, uHeadNod, uRightArmSwing, uLeftArmGuard, uCapeWind, uMinY, uHeight, uCenterX, uWidth, uCenterZ;\n` +
            shader.vertexShader;

          shader.vertexShader = shader.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            {
              float h = clamp((position.y - uMinY) / max(0.001, uHeight), 0.0, 1.0);
              // Keep boots firmly planted on the pedestal (zero foot-sliding, zero rubbery armor stretching)
              float bodyMask = smoothstep(0.14, 0.42, h);
              float upperMask = smoothstep(0.46, 0.78, h);
              float chestMask = smoothstep(0.54, 0.74, h) * (1.0 - smoothstep(0.76, 0.88, h));
              float headMask = smoothstep(0.82, 0.92, h);

              // 1. Subtle natural breathing rise (no ballooning of steel armor)
              transformed.y += uBreath * upperMask * uHeight * 0.0065;
              transformed.z += uBreath * chestMask * uHeight * 0.0045;

              // 2. Subtle grounded weight shift & forward/back posture lean
              transformed.x += uSway * bodyMask * uHeight * 0.011;
              transformed.z += uLean * bodyMask * uHeight * 0.026;

              // 3. Gentle spine twist & natural micro head scan (never corkscrews)
              float ang = clamp(uTwist * upperMask + uHeadTurn * headMask, -0.18, 0.18);
              float cA = cos(ang);
              float sA = sin(ang);
              float rx = (transformed.x - uCenterX) * cA - (transformed.z - uCenterZ) * sA + uCenterX;
              float rz = (transformed.x - uCenterX) * sA + (transformed.z - uCenterZ) * cA + uCenterZ;
              transformed.x = rx;
              transformed.z = rz;

              // 4. Delicate wind ripple restricted to back cape/tabard cloth
              float backCloth = smoothstep(uCenterZ - 0.03, uCenterZ - 0.16, position.z) * smoothstep(0.12, 0.30, h) * (1.0 - smoothstep(0.64, 0.80, h));
              float wave = sin(uLifeTime * 2.6 - h * 6.5 + position.x * 3.5) * 0.012 * uCapeWind;
              transformed.z += wave * backCloth * uHeight;
              transformed.x += cos(uLifeTime * 1.9 - h * 4.5) * 0.007 * uCapeWind * backCloth * uHeight;
            }`
          );
        };
        mat.needsUpdate = true;
      });
    });
  }

  function dampVal(cur, target, lambda, dt) {
    return cur + (target - cur) * (1 - Math.exp(-lambda * dt));
  }

  function dampRot(obj, tx, ty, tz, lambda, dt) {
    if (!obj) return;
    const f = 1 - Math.exp(-lambda * dt);
    obj.rotation.x += (tx - obj.rotation.x) * f;
    obj.rotation.y += (ty - obj.rotation.y) * f;
    obj.rotation.z += (tz - obj.rotation.z) * f;
  }

  function dampBone(bone, dx, dy, dz, lambda, dt) {
    if (!bone || !bone.userData._baseRot) return;
    const br = bone.userData._baseRot;
    const f = 1 - Math.exp(-lambda * dt);
    bone.rotation.x += (br.x + dx - bone.rotation.x) * f;
    bone.rotation.y += (br.y + dy - bone.rotation.y) * f;
    bone.rotation.z += (br.z + dz - bone.rotation.z) * f;
  }

  function clamp01(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }
  function easeInOutSine(x) {
    const t = clamp01(x);
    return -(Math.cos(Math.PI * t) - 1) * 0.5;
  }
  function easeOutCubic(x) {
    const t = 1 - clamp01(x);
    return 1 - t * t * t;
  }
  function easeInOutCubic(x) {
    const t = clamp01(x);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /* --- Fluid, Weighty, Discontinuity-Free Motion Engine (Rigged GLB + Unrigged GLB + PBR Knight) --- */
  function resetRigPose(rig) {
    if (!rig) return;
    rig.pelvis.position.set(0, 0.86, 0);
    rig.pelvis.rotation.set(0, 0, 0);
    rig.torso.rotation.set(0, 0, 0);
    rig.head.rotation.set(0, 0, 0);
    rig.cape.rotation.set(0, 0, 0);
    rig.rightArm.rotation.set(0, 0, 0);
    rig.leftArm.rotation.set(0, 0, 0);
    rig.sword.rotation.set(0.32, 0, 0);
    rig.shield.rotation.set(0, -0.38, 0);
    rig.leftLeg.rotation.set(0, 0, 0);
    rig.rightLeg.rotation.set(0, 0, 0);
  }

  function applyProceduralMotion(dt) {
    if (!rootPivot || !currentModel) return;
    const safeDt = Math.min(Math.max(dt, 0.001), 0.05);
    animElapsed += safeDt;
    lifeClock += safeDt;
    const t = animElapsed;
    const lt = lifeClock;
    const baseYaw = stageMode === 'combat' ? Math.PI * 0.42 : 0;
    const rig = currentModel.userData && currentModel.userData.rig;

    // Calm, organic living idle rhythms
    const breath = Math.sin(lt * 1.85) * 0.85 + Math.sin(lt * 3.7) * 0.15;
    const sway = Math.sin(lt * 0.72);
    const headScan = Math.sin(lt * 0.48) * 0.09;
    const headNod = Math.sin(lt * 0.85 + 0.5) * 0.035;

    // Target transforms (damped smoothly every frame -> zero snaps!)
    let rootX = 0;
    let rootY = 0;
    let rootZ = 0;
    let rootRotX = 0;
    let rootRotY = baseYaw + sway * 0.035;
    let rootRotZ = 0;
    let instantYaw = false;

    // Shader targets (subtle, rigid-armor-safe)
    let shBreath = breath;
    let shSway = sway;
    let shLean = Math.sin(lt * 0.9) * 0.08;
    let shTwist = Math.sin(lt * 0.65) * 0.05;
    let shHead = headScan;
    let shCape = 1.0;

    // Fallback PBR 3D Knight target joint angles (combat-ready natural guard)
    let pY = 0.86 + breath * 0.010;
    let pRotY = sway * 0.03;
    let tRotX = 0.04 + breath * 0.025;
    let tRotY = sway * 0.05;
    let tRotZ = -sway * 0.015;
    let hRotX = headNod;
    let hRotY = headScan * 1.25;
    let cRotX = 0.08 + Math.sin(lt * 2.2) * 0.06;
    let rArmX = -0.22 + breath * 0.05;
    let rArmY = -0.06;
    let rArmZ = -0.09 - breath * 0.02;
    let swRotX = 0.30 + breath * 0.03;
    let swRotY = 0;
    let lArmX = -0.34 - breath * 0.035;
    let lArmY = 0.14;
    let lArmZ = 0.12;
    let shRotY = -0.36;
    let lLegX = -0.05;
    let rLegX = 0.05;

    // Safe subtle spine/head targets for rigged .GLBs (never contorts arms across differing bone axes)
    let skelSpineX = breath * 0.035;
    let skelSpineY = sway * 0.045;
    let skelHeadX = headNod;
    let skelHeadY = headScan;

    if (activeAnimId === 'walk') {
      const dur = 2.0;
      const p = clamp01(t / dur);
      const env = easeInOutSine(clamp01(p / 0.16)) * easeInOutSine(clamp01((1 - p) / 0.18));
      const stride = Math.sin(t * 5.6) * env;
      const stepLift = (1 - Math.cos(t * 11.2)) * 0.5 * env;
      rootY = stepLift * 0.038;
      rootRotX = 0.06 * env;
      rootRotZ = stride * 0.025;
      shLean = 0.22 * env;
      shTwist = -stride * 0.12;
      shSway = stride * 0.65;
      shCape = 1.0 + 1.1 * env;
      pY = 0.86 + stepLift * 0.03;
      tRotX = 0.08 * env;
      tRotY = -stride * 0.12;
      lLegX = stride * 0.44;
      rLegX = -stride * 0.44;
      rArmX = -0.18 + stride * 0.36;
      lArmX = -0.28 - stride * 0.28;
      cRotX = 0.14 + 0.18 * env + stepLift * 0.08;
      skelSpineX = 0.07 * env;
      skelSpineY = -stride * 0.08;
      if (p >= 1) {
        activeAnimId = 'idle';
        animElapsed = 0;
      }
    } else if (activeAnimId === 'estocada') {
      const dur = 0.80;
      const p = clamp01(t / dur);
      // C1-continuous 3-phase strike: windup (0->0.24) -> strike (0.24->0.50) -> recover (0.50->1.0)
      let thrust;
      if (p < 0.24) {
        thrust = -0.35 * easeInOutSine(p / 0.24);
      } else if (p < 0.50) {
        thrust = -0.35 + 1.35 * easeInOutSine((p - 0.24) / 0.26);
      } else {
        thrust = 1.0 - easeInOutSine((p - 0.50) / 0.50);
      }
      const fwd = Math.max(0, thrust);
      const wind = Math.max(0, -thrust);
      const arc = Math.sin(p * Math.PI);

      if (stageMode === 'combat') rootX = thrust * 0.68;
      else rootZ = thrust * 0.30;
      rootY = -fwd * 0.04 + arc * 0.025;
      rootRotX = thrust * 0.14;
      rootRotY = baseYaw - thrust * 0.24;
      shLean = thrust * 0.45;
      shTwist = -thrust * 0.15;
      shCape = 1.0 + arc * 1.5;

      pY = 0.86 - fwd * 0.06;
      tRotX = 0.04 + fwd * 0.24 - wind * 0.10;
      tRotY = -thrust * 0.34;
      rArmX = -0.22 - fwd * 1.08 + wind * 0.65;
      rArmZ = -0.09 - wind * 0.18;
      swRotX = 0.30 + fwd * 0.92 - wind * 0.22;
      lArmX = -0.34 + fwd * 0.22 - wind * 0.15;
      lArmZ = 0.12 + fwd * 0.22;
      shRotY = -0.36 - fwd * 0.28;
      rLegX = -0.38 * fwd + 0.12 * wind;
      lLegX = 0.36 * fwd - 0.10 * wind;
      cRotX = 0.10 + fwd * 0.36;
      skelSpineX = thrust * 0.10;
      skelSpineY = -thrust * 0.12;
      if (p >= 1) {
        activeAnimId = 'idle';
        animElapsed = 0;
      }
    } else if (activeAnimId === 'giro') {
      const dur = 0.96;
      const p = clamp01(t / dur);
      // C1-continuous anticipation + full 360-degree spin (zero teleport!)
      let spinAngle;
      if (p < 0.18) {
        spinAngle = -0.28 * easeInOutSine(p / 0.18);
      } else {
        spinAngle = -0.28 + (Math.PI * 2 + 0.28) * easeInOutCubic((p - 0.18) / 0.82);
      }
      const arc = Math.sin(p * Math.PI);
      const bladeOut = easeInOutSine(clamp01(p / 0.22)) * easeInOutSine(clamp01((1 - p) / 0.24));

      rootRotY = baseYaw + spinAngle;
      instantYaw = true;
      rootY = arc * 0.11;
      rootRotX = bladeOut * 0.12;
      if (stageMode === 'combat') rootX = arc * 0.56;
      else rootZ = arc * 0.16;
      shLean = bladeOut * 0.32;
      shTwist = bladeOut * 0.16;
      shCape = 1.0 + bladeOut * 2.0;

      tRotX = 0.04 + bladeOut * 0.16;
      rArmX = -0.22 - bladeOut * 0.35;
      rArmZ = -0.09 - bladeOut * 1.05;
      swRotX = 0.30 + bladeOut * 0.72;
      lArmX = -0.34 - bladeOut * 0.22;
      lArmZ = 0.12 + bladeOut * 0.28;
      cRotX = 0.12 + bladeOut * 0.55;
      skelSpineX = bladeOut * 0.09;
      if (p >= 1) {
        rootPivot.rotation.y = baseYaw;
        activeAnimId = 'idle';
        animElapsed = 0;
      }
    } else if (activeAnimId === 'derribo') {
      const dur = 0.85;
      const p = clamp01(t / dur);
      // Sharp impact recoil -> brief stagger -> controlled recovery
      let knock;
      if (p < 0.22) {
        knock = easeOutCubic(p / 0.22);
      } else if (p < 0.48) {
        knock = 1.0 - 0.12 * easeInOutSine((p - 0.22) / 0.26);
      } else {
        knock = 0.88 * (1.0 - easeInOutSine((p - 0.48) / 0.52));
      }

      if (stageMode === 'combat') {
        rootX = -knock * 0.45;
        rootRotZ = knock * 0.14;
      } else {
        rootZ = -knock * 0.28;
      }
      rootRotX = -knock * 0.16;
      rootY = Math.sin(p * Math.PI) * 0.04;
      shLean = -knock * 0.45;
      shTwist = knock * 0.12;
      shCape = 1.0 + knock * 1.2;

      pY = 0.86 - knock * 0.05;
      tRotX = -0.28 * knock;
      hRotX = -0.22 * knock;
      rArmX = -0.22 - 0.38 * knock;
      rArmZ = -0.09 - 0.45 * knock;
      lArmX = -0.34 - 0.48 * knock;
      lArmZ = 0.12 + 0.24 * knock;
      shRotY = -0.36 - 0.35 * knock;
      lLegX = -0.22 * knock;
      rLegX = -0.10 * knock;
      cRotX = 0.08 - 0.22 * knock;
      skelSpineX = -0.10 * knock;
      skelHeadX = -0.08 * knock;
      if (p >= 1) {
        activeAnimId = 'idle';
        animElapsed = 0;
      }
    } else if (activeAnimId === 'victory') {
      const dur = 2.2;
      const p = clamp01(t / dur);
      const env = easeInOutSine(clamp01(p / 0.20)) * easeInOutSine(clamp01((1 - p) / 0.24));
      const pulse = Math.sin(t * 4.2) * 0.04 * env;

      rootY = 0.035 * env + Math.max(0, pulse) * 0.5;
      rootRotY = baseYaw + Math.sin(t * 1.4) * 0.12 * env;
      shBreath = 0.8 + env * 0.4;
      shLean = -0.12 * env;
      shCape = 1.0 + 1.0 * env;

      tRotX = -0.08 * env;
      rArmX = -0.22 - 1.85 * env + pulse;
      rArmZ = -0.09 - 0.18 * env;
      swRotX = 0.30 - 0.14 * env;
      lArmX = -0.34 - 0.18 * env;
      lArmZ = 0.12 + 0.20 * env;
      cRotX = 0.12 + 0.22 * env;
      skelSpineX = -0.06 * env;
      if (p >= 1) {
        activeAnimId = 'idle';
        animElapsed = 0;
      }
    }

    // Smoothly damp shader uniforms (zero abrupt deformation jumps)
    const shLambda = 10.0;
    livingUniforms.uLifeTime.value = lt;
    livingUniforms.uBreath.value = dampVal(livingUniforms.uBreath.value, shBreath, shLambda, safeDt);
    livingUniforms.uSway.value = dampVal(livingUniforms.uSway.value, shSway, shLambda, safeDt);
    livingUniforms.uLean.value = dampVal(livingUniforms.uLean.value, shLean, shLambda, safeDt);
    livingUniforms.uTwist.value = dampVal(livingUniforms.uTwist.value, shTwist, shLambda, safeDt);
    livingUniforms.uHeadTurn.value = dampVal(livingUniforms.uHeadTurn.value, shHead, shLambda, safeDt);
    livingUniforms.uHeadNod.value = dampVal(livingUniforms.uHeadNod.value, headNod, shLambda, safeDt);
    livingUniforms.uCapeWind.value = dampVal(livingUniforms.uCapeWind.value, shCape, 6.0, safeDt);

    // Smoothly damp rootPivot (instantYaw used only during continuous 360 spin to avoid angle wrap)
    const rootLambda = activeAnimId === 'idle' ? 9.0 : 18.0;
    rootPivot.position.x = dampVal(rootPivot.position.x, rootX, rootLambda, safeDt);
    rootPivot.position.y = dampVal(rootPivot.position.y, rootY, rootLambda, safeDt);
    rootPivot.position.z = dampVal(rootPivot.position.z, rootZ, rootLambda, safeDt);
    rootPivot.rotation.x = dampVal(rootPivot.rotation.x, rootRotX, rootLambda, safeDt);
    rootPivot.rotation.y = instantYaw ? rootRotY : dampVal(rootPivot.rotation.y, rootRotY, rootLambda, safeDt);
    rootPivot.rotation.z = dampVal(rootPivot.rotation.z, rootRotZ, rootLambda, safeDt);
    rootPivot.scale.set(1, 1, 1);

    // Smoothly damp articulated PBR 3D Knight joints (silky transitions, zero snapping)
    if (rig) {
      const jLambda = activeAnimId === 'idle' ? 8.5 : 16.0;
      rig.pelvis.position.y = dampVal(rig.pelvis.position.y, pY, jLambda, safeDt);
      dampRot(rig.pelvis, 0, pRotY, 0, jLambda, safeDt);
      dampRot(rig.torso, tRotX, tRotY, tRotZ, jLambda, safeDt);
      dampRot(rig.head, hRotX, hRotY, 0, jLambda, safeDt);
      dampRot(rig.cape, cRotX, 0, 0, 8.0, safeDt);
      dampRot(rig.rightArm, rArmX, rArmY, rArmZ, jLambda, safeDt);
      dampRot(rig.sword, swRotX, swRotY, 0, jLambda, safeDt);
      dampRot(rig.leftArm, lArmX, lArmY, lArmZ, jLambda, safeDt);
      dampRot(rig.shield, 0, shRotY, 0, jLambda, safeDt);
      dampRot(rig.leftLeg, lLegX, 0, 0, jLambda, safeDt);
      dampRot(rig.rightLeg, rLegX, 0, 0, jLambda, safeDt);
    }

    // Safe, axis-respecting subtle spine/head life on rigged .GLBs when no external clip is active
    if (glbSkeletonBones && !activeAction) {
      const b = glbSkeletonBones;
      const damp = 8.0;
      dampBone(b.spine, skelSpineX * 0.55, skelSpineY * 0.55, 0, damp, safeDt);
      dampBone(b.spine1, skelSpineX * 0.45, skelSpineY * 0.45, 0, damp, safeDt);
      dampBone(b.neck, skelHeadX * 0.4, skelHeadY * 0.4, 0, damp, safeDt);
      dampBone(b.head, skelHeadX * 0.6, skelHeadY * 0.6, 0, damp, safeDt);
    }

    // Smoothly animate attached 3D Modeled Sword & Shield when not bone-parented
    if (heroSwordPivot && heroSwordPivot.userData._basePos && !heroSwordPivot.userData._boneParented) {
      const bp = heroSwordPivot.userData._basePos;
      const br = heroSwordPivot.userData._baseRot;
      let tx = bp.x + livingUniforms.uSway.value * 0.014;
      let ty = bp.y + livingUniforms.uBreath.value * 0.012;
      let tz = bp.z + livingUniforms.uLean.value * 0.04;
      let rx = br.x + livingUniforms.uBreath.value * 0.03;
      let ry = br.y;
      let rz = br.z;

      if (activeAnimId === 'estocada') {
        const p = clamp01(t / 0.80);
        const thrust = p < 0.24 ? -0.35 * easeInOutSine(p / 0.24) : p < 0.50 ? -0.35 + 1.35 * easeInOutSine((p - 0.24) / 0.26) : 1.0 - easeInOutSine((p - 0.50) / 0.50);
        tz += thrust * 0.30;
        ty += Math.max(0, thrust) * 0.10;
        rx = br.x + thrust * 0.88;
        ry = br.y - thrust * 0.28;
      } else if (activeAnimId === 'giro') {
        const p = clamp01(t / 0.96);
        const bladeOut = easeInOutSine(clamp01(p / 0.22)) * easeInOutSine(clamp01((1 - p) / 0.24));
        tz += bladeOut * 0.16;
        ty += bladeOut * 0.10;
        rx = br.x + bladeOut * 0.72;
        rz = br.z - bladeOut * 0.62;
      } else if (activeAnimId === 'victory') {
        const p = clamp01(t / 2.2);
        const env = easeInOutSine(clamp01(p / 0.20)) * easeInOutSine(clamp01((1 - p) / 0.24));
        ty += 0.20 * env;
        rx = br.x - 0.95 * env;
      } else if (activeAnimId === 'derribo') {
        const p = clamp01(t / 0.85);
        const knock = p < 0.22 ? easeOutCubic(p / 0.22) : 1.0 - easeInOutSine((p - 0.22) / 0.78);
        tz -= knock * 0.12;
        rx = br.x - knock * 0.35;
      }
      const wLambda = 14.0;
      heroSwordPivot.position.x = dampVal(heroSwordPivot.position.x, tx, wLambda, safeDt);
      heroSwordPivot.position.y = dampVal(heroSwordPivot.position.y, ty, wLambda, safeDt);
      heroSwordPivot.position.z = dampVal(heroSwordPivot.position.z, tz, wLambda, safeDt);
      dampRot(heroSwordPivot, rx, ry, rz, wLambda, safeDt);
    }

    if (heroShieldPivot && heroShieldPivot.userData._basePos && !heroShieldPivot.userData._boneParented) {
      const bp = heroShieldPivot.userData._basePos;
      const br = heroShieldPivot.userData._baseRot;
      let tx = bp.x + livingUniforms.uSway.value * 0.014;
      let ty = bp.y + livingUniforms.uBreath.value * 0.010;
      let tz = bp.z + livingUniforms.uLean.value * 0.03;
      let rx = br.x;
      let ry = br.y + livingUniforms.uTwist.value * 0.25;
      let rz = br.z;

      if (activeAnimId === 'derribo' || activeAnimId === 'estocada') {
        const p = clamp01(t / 0.82);
        const guardRaise = Math.sin(p * Math.PI);
        tz += guardRaise * 0.14;
        ty += guardRaise * 0.08;
        ry = br.y - guardRaise * 0.38;
      } else if (activeAnimId === 'victory') {
        const p = clamp01(t / 2.2);
        const env = easeInOutSine(clamp01(p / 0.20)) * easeInOutSine(clamp01((1 - p) / 0.24));
        ty += 0.06 * env;
      }
      const sLambda = 14.0;
      heroShieldPivot.position.x = dampVal(heroShieldPivot.position.x, tx, sLambda, safeDt);
      heroShieldPivot.position.y = dampVal(heroShieldPivot.position.y, ty, sLambda, safeDt);
      heroShieldPivot.position.z = dampVal(heroShieldPivot.position.z, tz, sLambda, safeDt);
      dampRot(heroShieldPivot, rx, ry, rz, sLambda, safeDt);
    }
  }

  /* --- High-Detail Sculpted 3D Modeled Sword & Gothic Kite Shield for Custom .GLB Knight --- */
  let heroSwordPivot = null;
  let heroShieldPivot = null;
  let lastSyncedGearKey = '';

  function resolveGearTheme(itemId, isShield) {
    const id = String(itemId || '').toLowerCase();
    if (/aethel|solar|rayo|helion|solaria/.test(id)) {
      return { blade: 0xfff3c4, metal: 0xe6b43c, trim: 0xffdf70, face: 0x7c1c1c, glow: 0xffe066 };
    }
    if (/prisma|luminita|cristal|cuarzo|astral/.test(id)) {
      return { blade: 0xc2f6ff, metal: 0x8ea8c3, trim: 0x61e4ff, face: 0x163a5f, glow: 0x61e4ff };
    }
    if (/eclipse|ceniza|vorathax|malakor|sombra/.test(id)) {
      return { blade: 0x3b2f3d, metal: 0x2a1c22, trim: 0xd49a38, face: 0x3d0d14, glow: 0xff5a36 };
    }
    if (/carmesi|sangre/.test(id)) {
      return { blade: 0xdbe4f0, metal: 0xc88a34, trim: 0xf0be4f, face: 0x8f1522, glow: 0xff6b52 };
    }
    // Default ornate Antique Bronze/Gold & Crimson matching the player's .GLB dark-fantasy knight!
    return {
      blade: isShield ? 0x6e131d : 0xcbd5e1,
      metal: 0xa67432,
      trim: 0xdca54a,
      face: 0x73141e,
      glow: 0xffc857
    };
  }

  function buildModeled3DSword(weaponId) {
    const theme = resolveGearTheme(weaponId, false);
    const group = new THREE.Group();

    const bladeMat = new THREE.MeshStandardMaterial({
      color: theme.blade,
      metalness: 0.90,
      roughness: 0.18
    });
    const guardMat = new THREE.MeshStandardMaterial({
      color: theme.metal,
      metalness: 0.86,
      roughness: 0.26
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: theme.trim,
      metalness: 0.92,
      roughness: 0.18
    });
    const gripMat = new THREE.MeshStandardMaterial({
      color: 0x3a1c12,
      metalness: 0.15,
      roughness: 0.82
    });
    const gemMat = new THREE.MeshStandardMaterial({
      color: theme.glow,
      emissive: theme.glow,
      emissiveIntensity: 0.75,
      metalness: 0.3,
      roughness: 0.15
    });

    // Leather-wrapped fluted grip (origin = hand grip center)
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.22, 12), gripMat);
    group.add(grip);

    // Ornate pommel + glowing gem
    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.044, 0), trimMat);
    pommel.position.y = -0.13;
    group.add(pommel);
    const pommelGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.024, 0), gemMat);
    pommelGem.position.set(0, -0.13, 0.025);
    group.add(pommelGem);

    // Winged Gothic Crossguard
    const guardShape = new THREE.Shape();
    guardShape.moveTo(-0.18, 0.02);
    guardShape.quadraticCurveTo(-0.08, -0.02, 0, -0.035);
    guardShape.quadraticCurveTo(0.08, -0.02, 0.18, 0.02);
    guardShape.lineTo(0.15, 0.055);
    guardShape.quadraticCurveTo(0, 0.02, -0.15, 0.055);
    guardShape.closePath();
    const guardGeo = new THREE.ExtrudeGeometry(guardShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2
    });
    guardGeo.center();
    const crossguard = new THREE.Mesh(guardGeo, guardMat);
    crossguard.position.y = 0.12;
    group.add(crossguard);

    const guardCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), gemMat);
    guardCore.scale.set(0.85, 1.1, 0.6);
    guardCore.position.set(0, 0.12, 0.025);
    group.add(guardCore);

    // Sculpted Tapered Beveled Greatsword Blade
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.052, 0);
    bladeShape.lineTo(0.052, 0);
    bladeShape.lineTo(0.036, 0.84);
    bladeShape.lineTo(0, 1.02);
    bladeShape.lineTo(-0.036, 0.84);
    bladeShape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.010,
      bevelSize: 0.009,
      bevelSegments: 2
    });
    bladeGeo.translate(0, 0, -0.007);
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.y = 0.14;
    group.add(blade);

    // Central Golden/Runic Fuller Ridge
    const fuller = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.64, 0.038), trimMat);
    fuller.position.y = 0.48;
    group.add(fuller);
    const runeLine = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.42, 0.042), gemMat);
    runeLine.position.y = 0.44;
    group.add(runeLine);

    return group;
  }

  function buildModeled3DShield(shieldId) {
    const theme = resolveGearTheme(shieldId, true);
    const group = new THREE.Group();

    const faceMat = new THREE.MeshStandardMaterial({
      color: theme.face,
      metalness: 0.42,
      roughness: 0.36
    });
    const rimMat = new THREE.MeshStandardMaterial({
      color: theme.metal,
      metalness: 0.88,
      roughness: 0.24
    });
    const crestMat = new THREE.MeshStandardMaterial({
      color: theme.trim,
      metalness: 0.92,
      roughness: 0.18
    });
    const gemMat = new THREE.MeshStandardMaterial({
      color: theme.glow,
      emissive: theme.glow,
      emissiveIntensity: 0.72,
      metalness: 0.25,
      roughness: 0.15
    });

    // Gothic Kite/Heater Shield Silhouette
    function makeShieldShape(s) {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0.36 * s);
      sh.quadraticCurveTo(0.18 * s, 0.35 * s, 0.28 * s, 0.28 * s);
      sh.quadraticCurveTo(0.27 * s, -0.04 * s, 0, -0.40 * s);
      sh.quadraticCurveTo(-0.27 * s, -0.04 * s, -0.28 * s, 0.28 * s);
      sh.quadraticCurveTo(-0.18 * s, 0.35 * s, 0, 0.36 * s);
      return sh;
    }

    // Outer Ornate Bronze/Gold Rim
    const rimGeo = new THREE.ExtrudeGeometry(makeShieldShape(1.0), {
      depth: 0.042,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 2
    });
    rimGeo.translate(0, 0, -0.021);
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    group.add(rimMesh);

    // Inner Enameled Crimson Face
    const faceGeo = new THREE.ExtrudeGeometry(makeShieldShape(0.86), {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2
    });
    faceGeo.translate(0, 0, -0.018);
    const faceMesh = new THREE.Mesh(faceGeo, faceMat);
    group.add(faceMesh);

    // Sculpted 3D Solar Cross & Boss Gem
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.56, 0.028), crestMat);
    vBar.position.set(0, -0.01, 0.036);
    group.add(vBar);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.048, 0.028), crestMat);
    hBar.position.set(0, 0.10, 0.036);
    group.add(hBar);

    const bossRing = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 10, 20), crestMat);
    bossRing.position.set(0, 0.10, 0.048);
    group.add(bossRing);
    const bossGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), gemMat);
    bossGem.scale.set(1.0, 1.0, 0.65);
    bossGem.position.set(0, 0.10, 0.054);
    group.add(bossGem);

    return group;
  }

  function detachModeledGear() {
    if (heroSwordPivot && heroSwordPivot.parent) {
      heroSwordPivot.parent.remove(heroSwordPivot);
    }
    if (heroShieldPivot && heroShieldPivot.parent) {
      heroShieldPivot.parent.remove(heroShieldPivot);
    }
    heroSwordPivot = null;
    heroShieldPivot = null;
  }

  let loadedGearGlbScene = null;
  let gearGlbLoadStarted = false;

  function normalizeGearPart(partObj, targetSize) {
    const wrapper = new THREE.Group();
    const cloned = partObj.clone(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const sz = new THREE.Vector3();
    const ctr = new THREE.Vector3();
    box.getSize(sz);
    box.getCenter(ctr);
    const maxD = Math.max(sz.x, sz.y, sz.z, 0.001);
    const s = targetSize / maxD;
    cloned.scale.setScalar(s);
    cloned.position.set(-ctr.x * s, -ctr.y * s, -ctr.z * s);
    wrapper.add(cloned);
    return wrapper;
  }

  function extractRealGearParts(gearRoot) {
    if (!gearRoot || !THREE) return { sword: null, shield: null };
    const meshes = [];
    gearRoot.traverse((obj) => {
      if (obj.isMesh || obj.isSkinnedMesh) meshes.push(obj);
    });
    if (meshes.length === 0) return { sword: null, shield: null };
    if (meshes.length === 1) {
      // Single combined or standalone weapon/shield mesh: mount as hero sword/gear
      return { sword: normalizeGearPart(meshes[0], 1.12), shield: null };
    }
    let swordMesh = null;
    let shieldMesh = null;
    let maxElongation = -1;
    let minElongation = Infinity;
    meshes.forEach((m) => {
      const n = String(m.name || '').toLowerCase();
      if (/sword|espada|blade|weapon|arma/.test(n)) swordMesh = m;
      else if (/shield|escudo|buckler|kite/.test(n)) shieldMesh = m;
    });
    if (!swordMesh || !shieldMesh) {
      meshes.forEach((m) => {
        const b = new THREE.Box3().setFromObject(m);
        const s = new THREE.Vector3();
        b.getSize(s);
        const dims = [s.x, s.y, s.z].sort((a, c) => c - a);
        const elong = dims[0] / Math.max(dims[1], 0.001);
        if (!swordMesh && elong > maxElongation) {
          maxElongation = elong;
          swordMesh = m;
        }
        if (!shieldMesh && m !== swordMesh && elong < minElongation) {
          minElongation = elong;
          shieldMesh = m;
        }
      });
    }
    return {
      sword: swordMesh ? normalizeGearPart(swordMesh, 1.15) : null,
      shield: shieldMesh && shieldMesh !== swordMesh ? normalizeGearPart(shieldMesh, 0.78) : null
    };
  }

  async function loadGearGlbModel() {
    if (loadedGearGlbScene || gearGlbLoadStarted || !GLTFLoader) return loadedGearGlbScene;
    gearGlbLoadStarted = true;
    try {
      const cached = await idbGet('gear_sword_shield');
      let gltf = null;
      if (cached) {
        gltf = await parseGlbBuffer(cached);
      } else {
        gltf = await fetchGlbFromCandidates(getCandidateUrls(GEAR_MODEL_FILE));
      }
      if (gltf && (gltf.scene || (gltf.scenes && gltf.scenes[0]))) {
        loadedGearGlbScene = gltf.scene || gltf.scenes[0];
        if (currentModel && !isFallbackModel) {
          const appState =
            typeof window !== 'undefined' && window.GDL_APP && typeof window.GDL_APP.getState === 'function'
              ? window.GDL_APP.getState()
              : null;
          attachModeledGearToHero(currentModel, appState);
          setStatus('⚔️ Caballero 3D + Espada y Escudo .GLB integrados');
        }
      }
    } catch (_ignore) {
      gearGlbLoadStarted = false;
    }
    return loadedGearGlbScene;
  }

  function attachModeledGearToHero(model, appState) {
    detachModeledGear();
    if (!THREE || !model || !rootPivot || isFallbackModel) return;

    const eq = (appState && appState.equipment) || {};
    const weaponId = eq.weapon || 'espada_carmesi';
    const shieldId = eq.shield || 'escudo_carmesi';
    lastSyncedGearKey = `${weaponId}|${shieldId}`;

    // Measure knight's scaled bounds so sword & shield sit cleanly in his hands!
    const box = new THREE.Box3().setFromObject(model);
    const sz = new THREE.Vector3();
    box.getSize(sz);
    const h = sz.y > 0.2 ? sz.y : 1.95;
    const w = sz.x > 0.2 ? sz.x : 0.92;
    const d = sz.z > 0.1 ? sz.z : 0.55;

    const realParts = loadedGearGlbScene ? extractRealGearParts(loadedGearGlbScene) : { sword: null, shield: null };

    // 1. Modeled Sword (uses user's real 20261209042329_f710477b.glb when loaded, else sculpted PBR fallback)
    heroSwordPivot = new THREE.Group();
    const swordMesh = realParts.sword || buildModeled3DSword(weaponId);
    heroSwordPivot.add(swordMesh);
    if (glbSkeletonBones && glbSkeletonBones.rightHand) {
      const invScale = 1 / Math.max(0.01, model.scale.x || 1);
      heroSwordPivot.scale.setScalar(invScale);
      heroSwordPivot.rotation.set(Math.PI * 0.5, 0, 0);
      heroSwordPivot.userData._boneParented = true;
      glbSkeletonBones.rightHand.add(heroSwordPivot);
    } else {
      heroSwordPivot.position.set(-w * 0.42, h * 0.47, d * 0.22);
      heroSwordPivot.rotation.set(0.42, 0.18, 0.26);
      heroSwordPivot.userData._basePos = { x: heroSwordPivot.position.x, y: heroSwordPivot.position.y, z: heroSwordPivot.position.z };
      heroSwordPivot.userData._baseRot = { x: heroSwordPivot.rotation.x, y: heroSwordPivot.rotation.y, z: heroSwordPivot.rotation.z };
      rootPivot.add(heroSwordPivot);
    }

    // 2. Modeled Gothic Kite Shield (uses user's real 20261209042329_f710477b.glb when loaded, else sculpted PBR fallback)
    heroShieldPivot = new THREE.Group();
    const shieldMesh = realParts.shield || buildModeled3DShield(shieldId);
    heroShieldPivot.add(shieldMesh);
    const shieldBone = glbSkeletonBones && (glbSkeletonBones.leftForeArm || glbSkeletonBones.leftHand);
    if (shieldBone) {
      const invScale = 1 / Math.max(0.01, model.scale.x || 1);
      heroShieldPivot.scale.setScalar(invScale);
      heroShieldPivot.position.set(0.06 * invScale, 0, 0.08 * invScale);
      heroShieldPivot.rotation.set(0, Math.PI * 0.35, 0);
      heroShieldPivot.userData._boneParented = true;
      shieldBone.add(heroShieldPivot);
    } else {
      heroShieldPivot.position.set(w * 0.44, h * 0.50, d * 0.28);
      heroShieldPivot.rotation.set(-0.08, 0.48, -0.06);
      heroShieldPivot.userData._basePos = { x: heroShieldPivot.position.x, y: heroShieldPivot.position.y, z: heroShieldPivot.position.z };
      heroShieldPivot.userData._baseRot = { x: heroShieldPivot.rotation.x, y: heroShieldPivot.rotation.y, z: heroShieldPivot.rotation.z };
      rootPivot.add(heroShieldPivot);
    }
  }

  function syncEquipment(appState) {
    if (!currentModel || isFallbackModel) return false;
    const eq = (appState && appState.equipment) || {};
    const key = `${eq.weapon || 'espada_carmesi'}|${eq.shield || 'escudo_carmesi'}`;
    if (key === lastSyncedGearKey && heroSwordPivot && heroShieldPivot) return false;
    attachModeledGearToHero(currentModel, appState);
    return true;
  }

  function startRenderLoop() {
    if (!shouldRunRenderLoop()) {
      stopRenderLoop();
      return;
    }
    if (rafId || typeof requestAnimationFrame !== 'function') return;
    lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    function tick(now) {
      if (!shouldRunRenderLoop()) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Per-frame size check: fixes hidden-tab 0x0 bug the instant the tab becomes visible
      syncStageSize(false);

      if (renderBackend === 'webgl') {
        if (mixer) {
          mixer.update(dt);
        }
        if (!activeAction) {
          applyProceduralMotion(dt);
        } else if (rootPivot) {
          rootPivot.position.set(0, 0, 0);
          rootPivot.rotation.set(0, stageMode === 'combat' ? Math.PI * 0.42 : 0, 0);
        }

        if (controls) controls.update();
        if (renderer && scene && camera) {
          renderer.render(scene, camera);
        }
      } else if (renderBackend === 'canvas3d') {
        renderFallbackCanvas(dt);
      }

      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  function stopRenderLoop() {
    if (rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
    }
    rafId = null;
  }

  function pauseRenderLoop() {
    stopRenderLoop();
  }

  function mountLoadedGltf(gltf, label, fallbackFlag = false) {
    if (!THREE || !rootPivot) return;
    detachModeledGear();
    if (currentModel) {
      rootPivot.remove(currentModel);
    }
    if (mixer) {
      mixer.stopAllAction();
      mixer = null;
    }
    activeAction = null;
    isFallbackModel = fallbackFlag;
    glbSkeletonBones = null;

    const model = gltf.scene || (gltf.scenes && gltf.scenes[0]) || gltf;
    if (!model) return;

    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = 1.95 / maxDim;
    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

    if (!fallbackFlag) {
      glbSkeletonBones = extractSkeletonRig(model);
      attachLivingShader(model, box.min.y, size.y, center.x, size.x, center.z);
    }

    rootPivot.add(model);
    currentModel = model;
    mixer = new THREE.AnimationMixer(model);
    mixer.addEventListener('finished', () => {
      activeAction = null;
      activeAnimId = 'idle';
      animElapsed = 0;
    });

    if (!fallbackFlag) {
      const appState =
        typeof window !== 'undefined' && window.GDL_APP && typeof window.GDL_APP.getState === 'function'
          ? window.GDL_APP.getState()
          : null;
      attachModeledGearToHero(model, appState);
    }

    if (Array.isArray(gltf.animations) && gltf.animations.length > 0) {
      gltf.animations.forEach((clip, idx) => {
        const key = idx === 0 ? 'idle' : String(clip.name || `clip_${idx}`).toLowerCase();
        loadedClips[key] = retargetClipToModel(clip, model);
      });
    }

    if (fallbackFlag) {
      setStatus('✨ Guerrero 3D vivo — Pulsa «📂 .GLB» para cargar tu modelo');
    } else {
      const rigTag = glbBoneCount > 0 ? `🦴 ${glbBoneCount} huesos activos` : '✨ Malla viva GPU';
      setStatus(`⚔️ ${label} (${rigTag}) — Arrastra • Clic ataca`);
    }
    playAnimation(activeAnimId);
    fitCameraToModel();
    syncStageSize(true);
  }

  function parseGlbBuffer(arrayBuffer) {
    const loader = new GLTFLoader();
    return new Promise((resolve, reject) => {
      loader.parse(arrayBuffer, '', resolve, reject);
    });
  }

  function fetchGlbFromCandidates(urls, onProgress) {
    const loader = new GLTFLoader();
    let idx = 0;
    return new Promise((resolve, reject) => {
      function next(lastErr) {
        if (idx >= urls.length) {
          reject(lastErr || new Error('No se pudo descargar el archivo .glb'));
          return;
        }
        const url = urls[idx++];
        loader.load(
          url,
          (gltf) => resolve(gltf),
          (xhr) => {
            if (onProgress && xhr && xhr.total) {
              onProgress(Math.round((xhr.loaded / xhr.total) * 100));
            }
          },
          (err) => next(err)
        );
      }
      next();
    });
  }

  async function restoreCachedAnimations() {
    if (!GLTFLoader) return;
    const keys = ['estocada', 'giro', 'derribo', 'walk'];
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (loadedClips[k]) continue;
      const buf = await idbGet(`anim_${k}`);
      if (buf) {
        try {
          const gltf = await parseGlbBuffer(buf);
          if (gltf && gltf.animations && gltf.animations.length > 0) {
            loadedClips[k] = retargetClipToModel(gltf.animations[0], currentModel);
            continue;
          }
        } catch (_ignore) {}
      }
      // Auto-fetch official combat animation .glb from same-origin assets/models/ (or release)
      const animSpec = ANIMATIONS[k];
      if (animSpec && animSpec.file) {
        try {
          const gltf = await fetchGlbFromCandidates(getCandidateUrls(animSpec.file));
          if (gltf && gltf.animations && gltf.animations.length > 0) {
            loadedClips[k] = retargetClipToModel(gltf.animations[0], currentModel);
          }
        } catch (_ignoreNet) {}
      }
    }
    // Also auto-load the user's real 3D modeled Sword & Shield GLB
    loadGearGlbModel();
  }

  let expressionHudEl = null;
  const EXPRESSION_MAP = {
    idle:     { img: EXPRESSION_ASSETS.secondary, pos: '50% 35%', label: 'Guardia',  tone: 'idle' },
    walk:     { img: EXPRESSION_ASSETS.secondary, pos: '50% 35%', label: 'Marcha',   tone: 'idle' },
    estocada: { img: EXPRESSION_ASSETS.primary,   pos: '18% 25%', label: '¡Ataque!', tone: 'attack' },
    giro:     { img: EXPRESSION_ASSETS.primary,   pos: '82% 25%', label: '¡Furia!',  tone: 'super' },
    derribo:  { img: EXPRESSION_ASSETS.primary,   pos: '18% 78%', label: '¡Impacto!',tone: 'hit' },
    victory:  { img: EXPRESSION_ASSETS.primary,   pos: '82% 78%', label: '¡Victoria!', tone: 'victory' }
  };

  function ensureBattleExpressionHud() {
    if (typeof document === 'undefined' || !containerEl) return null;
    let el = containerEl.querySelector('.hero-expression-hud');
    if (!el) {
      el = document.createElement('div');
      el.className = 'hero-expression-hud';
      el.setAttribute('data-tone', 'idle');
      el.innerHTML = `<div class="hero-expression-face"></div><span class="hero-expression-tag">Guardia</span>`;
      containerEl.appendChild(el);
    }
    expressionHudEl = el;
    return el;
  }

  function updateBattleExpression(animId) {
    const hud = ensureBattleExpressionHud();
    if (!hud) return;
    const cfg = EXPRESSION_MAP[animId] || EXPRESSION_MAP.idle;
    const faceEl = hud.querySelector('.hero-expression-face');
    const tagEl = hud.querySelector('.hero-expression-tag');
    const url = `assets/models/${encodeURIComponent(cfg.img)}`;
    hud.setAttribute('data-tone', cfg.tone);
    hud.classList.toggle('is-combat', stageMode === 'combat');
    if (faceEl) {
      faceEl.style.backgroundImage = `url("${url}")`;
      faceEl.style.backgroundPosition = cfg.pos;
    }
    if (tagEl) tagEl.textContent = cfg.label;
  }

  async function loadModelById(modelId) {
    const entry = MODELS[modelId] || MODELS.model_a;
    activeModelId = entry.id;
    const myToken = ++loadToken;

    if ((!isActive && !combatStageActive) || !containerEl) return false;

    // Guarantee immediate visibility even before Three.js finishes downloading
    if (renderBackend === 'none') {
      ensureFallbackCanvas(containerEl, stageMode);
      startRenderLoop();
    }

    try {
      await loadThreeModules();
      if (myToken !== loadToken || (!isActive && !combatStageActive) || !containerEl) return false;

      const sceneOk = ensureScene(containerEl, stageMode);
      if (!sceneOk) {
        ensureFallbackCanvas(containerEl, stageMode);
        startRenderLoop();
        setStatus('🛡️ Guerrero 3D activo (Renderizado suave)');
        return false;
      }

      // Immediately mount our articulated metallic PBR 3D Warrior so stage is NEVER blank
      mountLoadedGltf(buildSmoothFallback3DKnight(entry.id), entry.label, true);
      startRenderLoop();

      // Background check 1: permanent browser IndexedDB cache (instant, zero CORS)
      const cachedBuf = await idbGet(`model_${entry.id}`);
      if (myToken !== loadToken) return false;
      if (cachedBuf) {
        const gltf = await parseGlbBuffer(cachedBuf);
        if (myToken !== loadToken) return false;
        mountLoadedGltf(gltf, entry.label, false);
        await restoreCachedAnimations();
        return true;
      }

      // Background check 2: same-origin assets/models/ -> local proxy -> GitHub Release
      try {
        const gltf = await fetchGlbFromCandidates(getCandidateUrls(entry.file), (pct) => {
          if (myToken === loadToken) setStatus(`⏳ Cargando ${entry.label}: ${pct}%`);
        });
        if (myToken !== loadToken) return false;
        mountLoadedGltf(gltf, entry.label, false);
        await restoreCachedAnimations();
        return true;
      } catch (_netErr) {
        // Keep the heroic metallic PBR 3D Warrior mounted cleanly
        return false;
      }
    } catch (_err) {
      if (myToken === loadToken && containerEl) {
        ensureFallbackCanvas(containerEl, stageMode);
        startRenderLoop();
        setStatus('🛡️ Guerrero 3D activo (Modo compatible)');
      }
      return false;
    }
  }

  async function loadLocalFiles(fileList) {
    if (!fileList || !fileList.length) return false;
    try {
      await loadThreeModules();
      const stageEl = containerEl || (typeof document !== 'undefined' && document.getElementById('gdl-hero-3d-stage'));
      if (!stageEl) return false;
      if (!ensureScene(stageEl, stageMode)) {
        ensureFallbackCanvas(stageEl, stageMode);
        startRenderLoop();
        setStatus('⚠️ WebGL no disponible para archivos .GLB en este navegador');
        return false;
      }
      startRenderLoop();
      loadToken++;

      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        const lower = String(file.name || '').toLowerCase();
        const arrayBuf = await file.arrayBuffer();
        const gltf = await parseGlbBuffer(arrayBuf.slice(0));

        let hasMesh = false;
        if (gltf.scene) {
          gltf.scene.traverse((obj) => {
            if (obj.isMesh || obj.isSkinnedMesh) hasMesh = true;
          });
        }
        const isGearFile =
          lower.includes('f710477b') ||
          lower.includes('sword') ||
          lower.includes('espada') ||
          lower.includes('shield') ||
          lower.includes('escudo');
        const isAnimFile =
          lower.includes('spinning') ||
          lower.includes('lunging') ||
          lower.includes('thrown') ||
          lower.includes('attack') ||
          lower.includes('strike') ||
          lower.includes('walk') ||
          lower.includes('idle') ||
          (!hasMesh && gltf.animations && gltf.animations.length > 0);

        if (isGearFile && gltf.scene) {
          loadedGearGlbScene = gltf.scene;
          await idbPut('gear_sword_shield', arrayBuf);
          if (currentModel && !isFallbackModel) {
            const appState =
              typeof window !== 'undefined' && window.GDL_APP && typeof window.GDL_APP.getState === 'function'
                ? window.GDL_APP.getState()
                : null;
            attachModeledGearToHero(currentModel, appState);
          }
          setStatus(`⚔️ Espada y Escudo .GLB acoplados: ${file.name}`);
        } else if (isAnimFile && gltf.animations && gltf.animations.length > 0 && currentModel) {
          const animKey = lower.includes('spinning')
            ? 'giro'
            : lower.includes('lunging')
            ? 'estocada'
            : lower.includes('thrown') || lower.includes('hit')
            ? 'derribo'
            : lower.includes('walk')
            ? 'walk'
            : 'estocada';
          loadedClips[animKey] = retargetClipToModel(gltf.animations[0], currentModel);
          await idbPut(`anim_${animKey}`, arrayBuf);
          setStatus(`🎬 Animación guardada: ${file.name} → [${ANIMATIONS[animKey].label}]`);
          playAnimation(animKey);
        } else {
          await idbPut(`model_${activeModelId}`, arrayBuf);
          mountLoadedGltf(gltf, file.name, false);
          await restoreCachedAnimations();
        }
      }
      return true;
    } catch (err) {
      setStatus(`⚠️ Error al leer .GLB: ${err && err.message ? err.message : 'formato inválido'}`);
      return false;
    }
  }

  function playAnimation(animId) {
    const spec = ANIMATIONS[animId] || ANIMATIONS.idle;
    activeAnimId = spec.id;
    animElapsed = 0;
    updateBattleExpression(activeAnimId);

    if (typeof document !== 'undefined') {
      const bar = document.getElementById('hero-3d-studio-bar');
      if (bar && bar.querySelectorAll) {
        bar.querySelectorAll('[data-hero-3d-anim]').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-hero-3d-anim') === activeAnimId);
        });
      }
    }

    if (mixer && THREE && loadedClips[activeAnimId]) {
      const nextAct = mixer.clipAction(loadedClips[activeAnimId]);
      nextAct.reset();
      nextAct.setLoop(spec.loop ? THREE.LoopRepeat : THREE.LoopOnce, spec.loop ? Infinity : 1);
      nextAct.clampWhenFinished = !spec.loop;
      if (activeAction && activeAction !== nextAct) {
        activeAction.crossFadeTo(nextAct, 0.2, false);
      }
      nextAct.play();
      activeAction = nextAct;
      setStatus(`🎬 Movimiento 3D: ${spec.label} (Esqueleto GLB)`);
    } else {
      if (activeAction) {
        activeAction.stop();
        activeAction = null;
      }
      if (currentModel && !isFallbackModel) {
        setStatus(`🎬 Movimiento 3D: ${spec.label}`);
      }
    }
    return activeAnimId;
  }

  function activate(stageEl, modelId) {
    isActive = true;
    combatStageActive = false;
    stageMode = 'paperdoll';
    containerEl = stageEl || (typeof document !== 'undefined' && document.getElementById('gdl-hero-3d-stage'));
    if (modelId && MODELS[modelId]) activeModelId = modelId;
    if (containerEl) {
      containerEl.classList.remove('hidden');
      observeContainer(containerEl);
    }

    if (containerEl) {
      if (renderBackend === 'webgl' && currentModel && renderer) {
        ensureScene(containerEl, 'paperdoll');
        startRenderLoop();
        syncStageSize(true);
      } else {
        // Immediately render smooth 3D-shaded fallback canvas so stage is never blank,
        // then upgrade to Three.js WebGL + PBR 3D Warrior / .glb in background
        ensureFallbackCanvas(containerEl, 'paperdoll');
        startRenderLoop();
        loadModelById(activeModelId);
      }
    }
    return true;
  }

  function mountCombatStage(stageEl, modelId) {
    if (!stageEl) return false;
    isActive = true;
    combatStageActive = true;
    stageMode = 'combat';
    containerEl = stageEl;
    if (modelId && MODELS[modelId]) activeModelId = modelId;
    containerEl.classList.remove('hidden');
    observeContainer(containerEl);

    if (renderBackend === 'webgl' && currentModel && renderer) {
      ensureScene(containerEl, 'combat');
      startRenderLoop();
      syncStageSize(true);
    } else {
      ensureFallbackCanvas(containerEl, 'combat');
      startRenderLoop();
      loadModelById(activeModelId);
    }
    return true;
  }

  function unmountCombatStage() {
    combatStageActive = false;
    stageMode = 'paperdoll';
    const heroStage = typeof document !== 'undefined' ? document.getElementById('gdl-hero-3d-stage') : null;
    if (isActive && heroStage) {
      containerEl = heroStage;
      observeContainer(heroStage);
      if (renderBackend === 'webgl' && renderer) {
        ensureScene(heroStage, 'paperdoll');
      } else if (renderBackend === 'canvas3d') {
        ensureFallbackCanvas(heroStage, 'paperdoll');
      }
      syncStageSize(true);
      if (shouldRunRenderLoop()) {
        startRenderLoop();
      } else {
        stopRenderLoop();
      }
    } else {
      stopRenderLoop();
    }
  }

  function deactivate() {
    isActive = false;
    combatStageActive = false;
    stopRenderLoop();
    if (containerEl) {
      containerEl.classList.add('hidden');
    }
  }

  return {
    RELEASE_BASE,
    MODELS,
    ANIMATIONS,
    activate,
    deactivate,
    mountCombatStage,
    unmountCombatStage,
    loadModelById,
    loadLocalFiles,
    playAnimation,
    syncEquipment,
    resize,
    pauseRenderLoop,
    getActiveModelId: () => activeModelId,
    getActiveAnimationId: () => activeAnimId,
    isActive: () => isActive,
    isCombatStageActive: () => combatStageActive,
    getRenderBackend: () => renderBackend
  };
})();


