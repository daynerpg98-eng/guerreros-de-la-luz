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

  // Lunge & shake animation state + sequenced counter-attack queue
  let heroLungeOffset = 0;
  let enemyLungeOffset = 0;
  let enemyHitShake = 0;
  let heroHitShake = 0;
  let lastHeroStrikeAt = 0;
  let pendingEffects = [];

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

  function applyCombatEffectNow(type, dmgText, side, isCrit, now) {
    floatingTexts.push({
      text: dmgText,
      side,
      isCrit,
      alpha: 1.0,
      offsetY: 0,
      createdAt: now
    });
    flashEffect = {
      type,
      side,
      alpha: 1.0
    };
    if (side === 'enemy') {
      heroLungeOffset = 78;
      enemyHitShake = 16;
      lastHeroStrikeAt = now;
      if (
        window.GDL_HERO_3D &&
        typeof window.GDL_HERO_3D.playAnimation === 'function' &&
        ((window.GDL_HERO_3D.isActive && window.GDL_HERO_3D.isActive()) ||
          (window.GDL_HERO_3D.isCombatStageActive && window.GDL_HERO_3D.isCombatStageActive()))
      ) {
        window.GDL_HERO_3D.playAnimation(type === 'super' ? 'giro' : 'estocada');
      }
    } else {
      enemyLungeOffset = -128;
      heroHitShake = 16;
      if (
        window.GDL_HERO_3D &&
        typeof window.GDL_HERO_3D.playAnimation === 'function' &&
        ((window.GDL_HERO_3D.isActive && window.GDL_HERO_3D.isActive()) ||
          (window.GDL_HERO_3D.isCombatStageActive && window.GDL_HERO_3D.isCombatStageActive()))
      ) {
        window.GDL_HERO_3D.playAnimation('derribo');
      }
    }
  }

  function triggerCombatEffect(type, dmgText, side = 'enemy', isCrit = false) {
    const now = performance.now();
    // Sequence monster counter-attack 340ms after Hero's strike so both lunges & VFX are unmistakably visible!
    if (side === 'hero' && type !== 'super' && now - lastHeroStrikeAt < 120) {
      pendingEffects.push({
        type,
        dmgText,
        side,
        isCrit,
        triggerAt: now + 340
      });
      return;
    }
    applyCombatEffectNow(type, dmgText, side, isCrit, now);
  }

  /* ------------------------------------------------------------------------
     DRAW HERO COMBATANT (3D-ONLY IN BROWSERS; PIXEL FALLBACK IN HEADLESS NODE)
     ------------------------------------------------------------------------ */
  function drawHeroCombatant(ctx, x, y, now, combatState, stanceColor) {
    if (typeof window !== 'undefined' && window.WebGLRenderingContext) {
      return;
    }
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
     DRAW HD PROCEDURAL PIXEL-ART ENEMY CREATURE / BOSS / PVP WARRIOR (NO JPG)
     ------------------------------------------------------------------------ */
  function drawEnemyCombatant(ctx, x, y, now, combatState) {
    const en = combatState.enemy || { id: 'lobo_alba', name: 'Criatura', level: 1, icon: '👹' };
    if (window.GDL_AVATAR && typeof window.GDL_AVATAR.drawCombatCreaturePixel === 'function') {
      window.GDL_AVATAR.drawCombatCreaturePixel(ctx, x, y, en, combatState, {
        now,
        lunge: enemyLungeOffset,
        hitShake: enemyHitShake
      });
    }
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

    // Fire any sequenced monster counter-attack effects once their beat arrives
    if (pendingEffects.length > 0) {
      const stillPending = [];
      for (let i = 0; i < pendingEffects.length; i++) {
        const eff = pendingEffects[i];
        if (now >= eff.triggerAt) {
          applyCombatEffectNow(eff.type, eff.dmgText, eff.side, eff.isCrit, now);
        } else {
          stillPending.push(eff);
        }
      }
      pendingEffects = stillPending;
    }

    // Decay lunge and hit-shake offsets smoothly with bold, readable momentum
    heroLungeOffset *= 0.88;
    enemyLungeOffset *= 0.88;
    enemyHitShake *= 0.80;
    heroHitShake *= 0.80;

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

    // 2b. Pixel-Art Summoned Morok / Mount, Disciple & Active Red Pet Companions alongside Hero
    const appState =
      window.GDL_APP && typeof window.GDL_APP.getState === 'function'
        ? window.GDL_APP.getState()
        : null;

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

    if (appState && appState.pets && appState.pets.active) {
      if (window.GDL_AVATAR && typeof window.GDL_AVATAR.drawCombatPetPixel === 'function') {
        window.GDL_AVATAR.drawCombatPetPixel(ctx, heroX - 66, heroY - 46, appState.pets.active, now);
      }
    }

    // 3. Enemy Combatant (Right Side: 100% Code-Rendered HD Procedural Pixel-Art Creature / Boss / PvP Warrior)
    const enemyX = w * 0.77 + enemyLungeOffset + enemyShakeX;
    const enemyY = h * 0.54;
    drawEnemyCombatant(ctx, enemyX, enemyY, now, combatState);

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

    // 5. Crisp Retro Pixel-Art Weapon Slash / Super-Blow Lightning / Elemental Boss & Spell Shockwave FX
    if (flashEffect && flashEffect.alpha > 0.03) {
      const targetX = flashEffect.side === 'enemy' ? enemyX - 24 : heroX + 18;
      const targetY = flashEffect.side === 'enemy' ? enemyY - 8 : heroY - 8;
      if (window.GDL_AVATAR && typeof window.GDL_AVATAR.drawPixelBattleFx === 'function') {
        window.GDL_AVATAR.drawPixelBattleFx(ctx, targetX, targetY, h, flashEffect, combatState);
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
    pendingEffects = [];
    heroLungeOffset = 0;
    enemyLungeOffset = 0;
  }

  return {
    COMBAT_SPRITE_PATHS,
    getCreaturePortraitPath,
    triggerCombatEffect,
    renderBattleCanvas,
    stopBattleLoop
  };
})();
