/* ==========================================================================
   GUERREROS DE LA LUZ — public/js/combatCanvas.js
   60fps Animated HTML5 Tactical Battle Stage (DWAR / Diablo II / BG3 Style):
   - Full Illustrated Oil-Painted Hero & Creature Battle Portraits on Canvas
   - Composite Articulated Vector Knight (with Equipped Weapon/Shield/Armor)
     & Detailed Articulated Creature/Boss Anatomy alongside Painted Portraits
   - Dynamic Lunge, Recoil, Weapon Slash Arcs, Super-Blow Lightning Pillars &
     Arcane Spell Shockwaves
   - Live 3-Zone Anatomical Target Crosshair on Enemy (Cabeza, Torso, Piernas)
     and Shield Guard Indicator on Hero
   - Summoned Morok/Mount (Ignifer), Disciple (Ученик) & Red Pet Companions
   ========================================================================== */

window.GDL_COMBAT_CANVAS = (function () {
  'use strict';

  const imgCache = {};
  let floatingTexts = [];
  let flashEffect = null;
  let animFrameId = null;
  let activeCanvasId = null;
  let activeCombatState = null;
  let activeLocationObj = null;

  // Lunge & shake animation state
  let heroLungeOffset = 0;
  let enemyLungeOffset = 0;
  let enemyHitShake = 0;
  let heroHitShake = 0;

  const COMBAT_SPRITE_PATHS = {
    hero_ogriy: 'assets/combat/hero_paladin.jpg',
    hero_khair: 'assets/combat/hero_magmar.jpg',
    creature_beast: 'assets/combat/creature_beast.jpg',
    creature_colossus: 'assets/combat/creature_colossus.jpg',
    creature_inquisitor: 'assets/combat/creature_inquisitor.jpg',
    creature_dragon: 'assets/combat/creature_dragon.jpg'
  };

  function loadImg(src) {
    if (!src) return null;
    if (imgCache[src]) return imgCache[src];
    const img = new Image();
    img.src = src;
    imgCache[src] = img;
    return img;
  }

  function getCreaturePortraitPath(enemy) {
    if (!enemy) return COMBAT_SPRITE_PATHS.creature_beast;
    const id = String(enemy.id || '').toLowerCase();
    const type = String(enemy.type || '').toLowerCase();
    if (
      id.includes('vorathax') ||
      id.includes('malakor') ||
      id.includes('leviatan') ||
      id.includes('mirmidon') ||
      id.includes('caballero_ceniza') ||
      type.includes('dragón') ||
      type.includes('supremo') ||
      type.includes('magma')
    ) {
      return COMBAT_SPRITE_PATHS.creature_dragon;
    }
    if (
      id.includes('krystallos') ||
      id.includes('golem') ||
      id.includes('maniqui') ||
      id.includes('elemental') ||
      id.includes('serafin') ||
      id.includes('escorpion') ||
      id.includes('devorador') ||
      type.includes('constructo') ||
      type.includes('coloso')
    ) {
      return COMBAT_SPRITE_PATHS.creature_colossus;
    }
    if (
      id.includes('espectro') ||
      id.includes('sylvaris') ||
      id.includes('inquisidor') ||
      id.includes('vaelen') ||
      id.includes('sirena') ||
      id.includes('centinela') ||
      type.includes('espectro') ||
      type.includes('custodio') ||
      enemy.isPvp
    ) {
      return COMBAT_SPRITE_PATHS.creature_inquisitor;
    }
    return COMBAT_SPRITE_PATHS.creature_beast;
  }

  function triggerCombatEffect(type, dmgText, side = 'enemy', isCrit = false) {
    floatingTexts.push({
      text: dmgText,
      side,
      isCrit,
      alpha: 1.0,
      offsetY: 0,
      createdAt: performance.now()
    });
    flashEffect = {
      type,
      side,
      alpha: 0.95
    };
    if (side === 'enemy') {
      heroLungeOffset = 28;
      enemyHitShake = 14;
    } else {
      enemyLungeOffset = -24;
      heroHitShake = 12;
    }
  }

  /* ------------------------------------------------------------------------
     DRAW HD PROCEDURAL PIXEL-ART HERO KNIGHT IN BATTLE STANCE (NO STATIC JPG)
     ------------------------------------------------------------------------ */
  function drawHeroCombatant(ctx, x, y, now, combatState, stanceColor) {
    const appState =
      window.GDL_APP && typeof window.GDL_APP.getState === 'function'
        ? window.GDL_APP.getState()
        : null;

    if (window.GDL_AVATAR && typeof window.GDL_AVATAR.drawCombatHero === 'function') {
      window.GDL_AVATAR.drawCombatHero(ctx, x, y, combatState, appState, {
        now,
        lunge: heroLungeOffset,
        hitShake: heroHitShake,
        flash: flashEffect,
        stanceColor
      });
    }
  }

  /* ------------------------------------------------------------------------
     DRAW ARTICULATED ENEMY CREATURE / BOSS & 3-ZONE TARGET RETICLE
     ------------------------------------------------------------------------ */
  function drawEnemyCombatant(ctx, x, y, bob, combatState) {
    const en = combatState.enemy || { name: 'Criatura', level: 1, icon: '👹' };
    const portraitSrc = getCreaturePortraitPath(en);
    const enemyImg = loadImg(portraitSrc);
    const isBoss = Boolean(en.isBoss || en.isFinalBoss || en.isElite);
    const frameBorderColor = isBoss ? '#ff4b3e' : '#d4a843';

    ctx.save();
    ctx.translate(x, y);

    // 1. Enemy Runic Pedestal
    ctx.strokeStyle = frameBorderColor;
    ctx.lineWidth = isBoss ? 3 : 2;
    ctx.fillStyle = isBoss ? 'rgba(230, 72, 59, 0.28)' : 'rgba(180, 50, 40, 0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 66, 80, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 2. HD Painted Creature / Boss Card Frame (Right-back of pedestal)
    const cardW = isBoss ? 114 : 104;
    const cardH = isBoss ? 144 : 136;
    const cardX = -28;
    const cardY = (isBoss ? -82 : -74) - bob * 0.6;

    ctx.fillStyle = '#120b0a';
    ctx.fillRect(cardX, cardY, cardW, cardH);
    if (enemyImg && enemyImg.complete && enemyImg.naturalWidth > 0) {
      ctx.drawImage(enemyImg, cardX + 2, cardY + 2, cardW - 4, cardH - 4);
    }
    ctx.strokeStyle = frameBorderColor;
    ctx.lineWidth = isBoss ? 3 : 2.2;
    ctx.strokeRect(cardX, cardY, cardW, cardH);

    // Corner rivets
    ctx.fillStyle = frameBorderColor;
    ctx.fillRect(cardX - 2, cardY - 2, 5, 5);
    ctx.fillRect(cardX + cardW - 3, cardY - 2, 5, 5);
    ctx.fillRect(cardX - 2, cardY + cardH - 3, 5, 5);
    ctx.fillRect(cardX + cardW - 3, cardY + cardH - 3, 5, 5);

    // 3. Articulated Creature / Boss Silhouette in Foreground (Left of Portrait, facing Hero)
    const ex = -36;
    const ey = 2 - bob * 0.8;

    // Aura glow behind creature
    const auraGrad = ctx.createRadialGradient(ex, ey - 10, 6, ex, ey - 10, 48);
    auraGrad.addColorStop(0, isBoss ? 'rgba(255, 75, 62, 0.45)' : 'rgba(212, 168, 67, 0.28)');
    auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(ex, ey - 10, 48, 0, Math.PI * 2);
    ctx.fill();

    // Creature Armored Body & Limbs
    ctx.fillStyle = portraitSrc.includes('colossus')
      ? '#163d4a'
      : portraitSrc.includes('dragon')
      ? '#3d100c'
      : '#261d18';
    ctx.strokeStyle = portraitSrc.includes('colossus') ? '#4ac0f0' : frameBorderColor;
    ctx.lineWidth = 2;

    // Legs
    ctx.fillRect(ex - 14, ey + 16, 11, 35);
    ctx.strokeRect(ex - 14, ey + 16, 11, 35);
    ctx.fillRect(ex + 3, ey + 16, 11, 35);
    ctx.strokeRect(ex + 3, ey + 16, 11, 35);

    // Torso
    ctx.beginPath();
    ctx.moveTo(ex - 22, ey - 32);
    ctx.lineTo(ex + 20, ey - 32);
    ctx.lineTo(ex + 15, ey + 18);
    ctx.lineTo(ex - 15, ey + 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head / Horned Crown
    ctx.beginPath();
    ctx.arc(ex, ey - 46, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Horns
    ctx.beginPath();
    ctx.moveTo(ex - 10, ey - 54);
    ctx.lineTo(ex - 20, ey - 68);
    ctx.lineTo(ex - 4, ey - 58);
    ctx.moveTo(ex + 10, ey - 54);
    ctx.lineTo(ex + 20, ey - 68);
    ctx.lineTo(ex + 4, ey - 58);
    ctx.fill();
    ctx.stroke();

    // Glowing Creature Eyes
    ctx.fillStyle = portraitSrc.includes('colossus') ? '#58e8ff' : '#ff4b3e';
    ctx.fillRect(ex - 9, ey - 48, 5, 3);
    ctx.fillRect(ex - 1, ey - 48, 5, 3);

    // Creature Weapon / Claw pointing left toward Hero
    ctx.save();
    ctx.translate(ex - 24, ey - 8);
    ctx.rotate(enemyLungeOffset < -2 ? -0.45 : 0.25);
    ctx.fillStyle = portraitSrc.includes('colossus') ? '#6ee7ff' : '#ff6859';
    ctx.strokeStyle = '#f4d068';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, 12);
    ctx.lineTo(-6, -46);
    ctx.lineTo(0, -60);
    ctx.lineTo(6, -46);
    ctx.lineTo(4, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 4. Live 3-Zone Target Crosshair on Enemy Body (Cabeza / Torso / Piernas)
    const atkZone = combatState.attackZone || 'head';
    const targetY = atkZone === 'head' ? ey - 46 : atkZone === 'legs' ? ey + 32 : ey - 8;
    ctx.save();
    ctx.strokeStyle = '#ff4b3e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ex, targetY, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ex - 21, targetY);
    ctx.lineTo(ex + 21, targetY);
    ctx.moveTo(ex, targetY - 21);
    ctx.lineTo(ex, targetY + 21);
    ctx.stroke();
    ctx.restore();

    // 5. Nameplate under Enemy Pedestal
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

  function drawFrame() {
    const canvas = activeCanvasId ? document.getElementById(activeCanvasId) : null;
    if (!canvas || !activeCombatState) {
      stopBattleLoop();
      return;
    }

    const combatState = activeCombatState;
    const locationObj = activeLocationObj;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const now = performance.now();
    const bob = Math.sin(now * 0.0045) * 3.5;

    // Decay lunge and hit-shake offsets smoothly
    heroLungeOffset *= 0.82;
    enemyLungeOffset *= 0.82;
    enemyHitShake *= 0.78;
    heroHitShake *= 0.78;

    const heroShakeX = heroHitShake > 0.5 ? (Math.random() - 0.5) * heroHitShake : 0;
    const enemyShakeX = enemyHitShake > 0.5 ? (Math.random() - 0.5) * enemyHitShake : 0;

    ctx.clearRect(0, 0, w, h);

    // 1. Draw HD Oil-Painted Location Background
    const bgImg = locationObj ? loadImg(locationObj.img) : null;
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.drawImage(bgImg, 0, 0, w, h);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#1f1710');
      grad.addColorStop(1, '#090706');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Dark atmospheric battle vignette
    ctx.fillStyle = 'rgba(7, 5, 4, 0.54)';
    ctx.fillRect(0, 0, w, h);

    // Arena Stone Floor Shadow
    const floorGrad = ctx.createRadialGradient(w * 0.5, h * 0.84, 20, w * 0.5, h * 0.84, w * 0.46);
    floorGrad.addColorStop(0, 'rgba(212, 168, 67, 0.22)');
    floorGrad.addColorStop(1, 'rgba(0, 0, 0, 0.82)');
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.84, w * 0.44, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Hero Combatant (Left Side: 100% Code-Rendered HD Procedural Pixel-Art Hero)
    const heroX = w * 0.23 + heroLungeOffset + heroShakeX;
    const heroY = h * 0.54;
    const stance = combatState.stance || 'guardia_solar';
    const stanceColor =
      stance === 'furia_dragon'
        ? '#e6483b'
        : stance === 'velo_sombra'
        ? '#4ed679'
        : '#4ac0f0';

    drawHeroCombatant(ctx, heroX, heroY, now, combatState, stanceColor);

    // 2b. Pixel-Art Summoned Morok / Mount & Disciple Companions alongside Hero
    if (combatState.summonedMorok && combatState.summonedMorok.hp > 0) {
      const m = combatState.summonedMorok;
      if (window.GDL_AVATAR && typeof window.GDL_AVATAR.drawCombatMountPixel === 'function') {
        window.GDL_AVATAR.drawCombatMountPixel(ctx, heroX + 94, heroY + 26, m, now);
      }
    }

    if (combatState.activeDiscipleIcon) {
      if (window.GDL_AVATAR && typeof window.GDL_AVATAR.drawCombatDisciplePixel === 'function') {
        window.GDL_AVATAR.drawCombatDisciplePixel(ctx, heroX - 90, heroY + 26, combatState.activeDiscipleIcon, now);
      }
    }

    // 3. Enemy Combatant (Right Side: Full Painted Creature Portrait + Articulated Creature + 3-Zone Reticle)
    const enemyX = w * 0.77 + enemyLungeOffset + enemyShakeX;
    const enemyY = h * 0.54;
    drawEnemyCombatant(ctx, enemyX, enemyY, bob, combatState);

    // 4. Center VS Turn Medallion & 3-Step Combo Chain Pips
    ctx.save();
    ctx.fillStyle = 'rgba(18, 14, 11, 0.92)';
    ctx.strokeStyle = '#d4a843';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.22, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f4d068';
    ctx.font = 'bold 12px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`T${combatState.turn}`, w * 0.5, h * 0.22);

    // Draw 3 directional combo pips under the turn circle
    const chain = combatState.comboChain || [];
    for (let i = 0; i < 3; i++) {
      const px = w * 0.5 + (i - 1) * 22;
      const py = h * 0.39;
      const z = chain[i];
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fillStyle = z ? 'rgba(212, 168, 67, 0.92)' : 'rgba(20, 16, 12, 0.85)';
      ctx.strokeStyle = '#f4d068';
      ctx.lineWidth = 1.4;
      ctx.fill();
      ctx.stroke();
      if (z) {
        ctx.fillStyle = '#120e0b';
        ctx.font = 'bold 9px Inter, sans-serif';
        ctx.fillText(z === 'head' ? 'C' : z === 'torso' ? 'T' : 'P', px, py);
      }
    }
    ctx.restore();

    // 5. Crisp Retro Pixel-Art Weapon Slash / Super-Blow Lightning / Spell Shockwave FX
    if (flashEffect && flashEffect.alpha > 0.03) {
      const targetX = flashEffect.side === 'enemy' ? enemyX - 24 : heroX + 18;
      const targetY = flashEffect.side === 'enemy' ? enemyY - 8 : heroY - 8;
      if (window.GDL_AVATAR && typeof window.GDL_AVATAR.drawPixelBattleFx === 'function') {
        window.GDL_AVATAR.drawPixelBattleFx(ctx, targetX, targetY, h, flashEffect);
      }
      flashEffect.alpha *= 0.85;
    }

    // 6. Floating Damage Texts
    floatingTexts = floatingTexts.filter((ft) => ft.alpha > 0.04);
    floatingTexts.forEach((ft) => {
      const tx = ft.side === 'enemy' ? enemyX - 15 : heroX + 10;
      const ty = (ft.side === 'enemy' ? enemyY : heroY) - 54 - ft.offsetY;
      ctx.save();
      ctx.font = ft.isCrit ? 'bold 21px Cinzel, serif' : 'bold 16px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = ft.isCrit
        ? `rgba(255, 224, 115, ${ft.alpha})`
        : ft.side === 'enemy'
        ? `rgba(255, 115, 100, ${ft.alpha})`
        : `rgba(110, 225, 255, ${ft.alpha})`;
      ctx.shadowColor = '#000';
      ctx.shadowBlur = 6;
      ctx.fillText(ft.text, tx, ty);
      ctx.restore();
      ft.offsetY += 1.15;
      ft.alpha *= 0.94;
    });

    animFrameId = requestAnimationFrame(drawFrame);
  }

  function renderBattleCanvas(canvasId, combatState, locationObj) {
    activeCanvasId = canvasId;
    activeCombatState = combatState;
    activeLocationObj = locationObj;
    if (!animFrameId) {
      animFrameId = requestAnimationFrame(drawFrame);
    }
  }

  function stopBattleLoop() {
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    activeCombatState = null;
  }

  return {
    COMBAT_SPRITE_PATHS,
    getCreaturePortraitPath,
    triggerCombatEffect,
    renderBattleCanvas,
    stopBattleLoop
  };
})();
