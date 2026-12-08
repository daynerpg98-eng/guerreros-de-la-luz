/* ==========================================================================
   GUERREROS DE LA LUZ — public/js/uiShell.js
   Dark-Epic Skeuomorphic Fantasy UI Shell:
   - Top HUD Renderer: 3D Liquid Crystal Orbs (HP Crimson & MP Sapphire) +
     XP with 33/66% ticks, Orange Valor bar, Multi-Currency Plates, Wax Seals
   - Hero Sanctuary Panel: Gothic Cathedral Arch 12-Slot Paperdoll, 3D Emerald
     Eltic Cube Chamber, Aged Leather Parchment Calligraphy Stats & Illustrated
     Gold/Silver/Copper Coin Stack Pouch
   - Right / Mochila Dock: 3-Column Integrated Layout (Gothic Paperdoll Summary,
     10x6 Forged Iron Backpack Grid + 3D Eltic Cube Chamber, Aged Parchment
     Stats + Illustrated Coin Pouch + Golden Filigree Tooltip #artifact_alt)
   ========================================================================== */

window.GDL_UI = (function () {
  'use strict';

  const ART = window.GDL_ART;

  /* ------------------------------------------------------------------------
     PAPER DOLL 10-LAYER RENDERER, ICON/STAT HELPERS & FLOATING TOOLTIP
     ------------------------------------------------------------------------ */
  const STAT_LABELS_ES = {
    str: 'Fuerza',
    fuerza: 'Fuerza',
    agi: 'Agilidad',
    agilidad: 'Agilidad',
    vit: 'Vitalidad',
    vitalidad: 'Vitalidad',
    wis: 'Sabiduría',
    sabiduria: 'Sabiduría',
    atk: 'Ataque',
    ataque: 'Ataque',
    def: 'Defensa',
    defensa: 'Defensa',
    crit: 'Crítico',
    critico: 'Crítico',
    dodge: 'Esquiva',
    esquiva: 'Esquiva',
    hp: 'Salud',
    maxHp: 'Salud',
    salud: 'Salud',
    mp: 'Maná',
    maxMp: 'Maná',
    mana: 'Maná'
  };

  function formatStatsLine(statsObj) {
    if (!statsObj) return '';
    return Object.entries(statsObj)
      .filter(([, v]) => typeof v === 'number' && v !== 0)
      .map(([k, v]) => {
        const label = STAT_LABELS_ES[k] || k.toUpperCase();
        const suffix = k === 'crit' || k === 'critico' || k === 'dodge' || k === 'esquiva' ? '%' : '';
        return `${v > 0 ? '+' : ''}${v}${suffix} ${label}`;
      })
      .join(' • ');
  }

  function getRarityBorderClass(it) {
    if (!it) return '';
    const itemsDb = window.GDL_ITEMS;
    const raw = it.rareza || it.rarity || 'common';
    const normEs = itemsDb ? itemsDb.normalizeRarity(raw) : String(raw).toLowerCase();
    const classes = [`rarity-border-${normEs}`];
    if (it.rarity && it.rarity !== normEs) {
      classes.push(`rarity-border-${it.rarity}`);
    }
    if (it.rareza && it.rareza !== normEs) {
      classes.push(`rarity-border-${it.rareza}`);
    }
    return classes.join(' ');
  }

  function renderItemIconHtml(it, imgClass, fallbackEmoji) {
    if (it && it.icono && (it.icono.includes('/') || it.icono.startsWith('data:image/'))) {
      const safeAlt = String(it.name || it.nombre || '').replace(/"/g, '&quot;');
      return `<img class="${imgClass}" src="${it.icono}" alt="${safeAlt}" />`;
    }
    if (it && it.id) {
      const safeAlt = String(it.name || it.nombre || '').replace(/"/g, '&quot;');
      return `<canvas class="${imgClass} pixel-art-canvas" width="28" height="28" data-pixel-item="${it.id}" aria-label="${safeAlt}"></canvas>`;
    }
    return fallbackEmoji || '📦';
  }

  function positionTooltip(tt, evt) {
    if (!tt || !evt) return;
    const x = (evt.clientX || 0) + 14;
    const y = (evt.clientY || 0) + 14;
    const maxX = (window.innerWidth || 1280) - 285;
    const maxY = (window.innerHeight || 800) - 180;
    tt.style.left = `${Math.max(8, Math.min(x, maxX))}px`;
    tt.style.top = `${Math.max(8, Math.min(y, maxY))}px`;
  }

  function showItemTooltip(it, hintText, evt) {
    const tt = document.getElementById('gdl-item-tooltip');
    if (!tt || !it) return;
    const statsText = formatStatsLine(it.stats || it.runeStats || it.crystalStats);
    const rarityLabel = it.rareza || it.rarity || 'común';
    tt.innerHTML = `
      <div class="gdl-tt-title">${it.name || it.nombre}</div>
      <div class="gdl-tt-rarity">${rarityLabel}${it.set ? ' • ' + it.set : ''}</div>
      ${statsText ? `<div class="gdl-tt-stats">${statsText}</div>` : ''}
      ${it.desc ? `<div class="gdl-tt-desc">${it.desc}</div>` : ''}
      ${hintText ? `<div class="gdl-tt-hint">${hintText}</div>` : ''}
    `;
    tt.classList.remove('hidden');
    positionTooltip(tt, evt);
  }

  function hideItemTooltip() {
    const tt = document.getElementById('gdl-item-tooltip');
    if (tt) tt.classList.add('hidden');
  }

  function bindItemTooltip(el, it, hintText) {
    if (!el || !it) return;
    el.addEventListener('mouseenter', (evt) => showItemTooltip(it, hintText, evt));
    el.addEventListener('mousemove', (evt) => {
      const tt = document.getElementById('gdl-item-tooltip');
      if (tt && !tt.classList.contains('hidden')) positionTooltip(tt, evt);
    });
    el.addEventListener('mouseleave', hideItemTooltip);
  }

  function renderPaperDollLayers(state) {
    const itemsDb = window.GDL_ITEMS;
    const bgImg = document.getElementById('layer-bg');
    const baseImg = document.getElementById('layer-base');
    const bgSrc = (itemsDb && itemsDb.BASE_LAYERS && itemsDb.BASE_LAYERS.bg) || 'assets/personaje/bg_hornacina.svg';
    const baseSrc = (itemsDb && itemsDb.BASE_LAYERS && itemsDb.BASE_LAYERS.base) || 'assets/personaje/base_guerrero.svg';

    if (bgImg) {
      bgImg.setAttribute('src', bgSrc);
      bgImg.src = bgSrc;
      bgImg.style.display = 'block';
    }
    if (baseImg) {
      baseImg.setAttribute('src', baseSrc);
      baseImg.src = baseSrc;
      baseImg.style.display = 'block';
    }

    const gearLayers = [
      { canonSlot: 'cloak', layerId: 'layer-cape' },
      { canonSlot: 'boots', layerId: 'layer-boots' },
      { canonSlot: 'cuisses', layerId: 'layer-legs' },
      { canonSlot: 'armor', layerId: 'layer-chest' },
      { canonSlot: 'pauldrons', layerId: 'layer-shoulders' },
      { canonSlot: 'helm', layerId: 'layer-helmet' },
      { canonSlot: 'weapon', layerId: 'layer-weapon' },
      { canonSlot: 'shield', layerId: 'layer-shield' }
    ];

    gearLayers.forEach(({ canonSlot, layerId }) => {
      const img = document.getElementById(layerId);
      if (!img) return;
      const itemId = state && state.equipment ? state.equipment[canonSlot] : null;
      const capaVisual = itemId && itemsDb ? itemsDb.getCapaVisual(itemId, canonSlot) : null;
      if (itemId && capaVisual) {
        const it = ART.ARTIFACTS[itemId];
        img.setAttribute('src', capaVisual);
        img.src = capaVisual;
        if (it) img.setAttribute('alt', it.name || it.nombre || layerId);
        img.style.display = 'block';
      } else {
        img.removeAttribute('src');
        img.style.display = 'none';
      }
    });
  }

  /* ------------------------------------------------------------------------
     OPTIONAL & MUTEABLE WEB AUDIO API FANTASY SYNTHESIZER
     ------------------------------------------------------------------------ */
  const AudioFX = {
    ctx: null,
    muted: false,
    ensure() {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Ctx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    },
    tone(freq, type, dur, vol = 0.07, slide = null) {
      if (this.muted) return;
      try {
        this.ensure();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slide) osc.frequency.exponentialRampToValueAtTime(slide, now + dur);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + dur);
      } catch (e) {}
    },
    strike() {
      this.tone(190, 'sawtooth', 0.14, 0.08, 70);
    },
    superBlow() {
      this.tone(480, 'triangle', 0.2, 0.11, 920);
      setTimeout(() => this.tone(240, 'sawtooth', 0.22, 0.09, 95), 70);
    },
    coin() {
      this.tone(880, 'sine', 0.12, 0.06, 1320);
    },
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => this.tone(f, 'triangle', 0.26, 0.08), i * 100);
      });
    }
  };

  /* ------------------------------------------------------------------------
     HELPER: ILLUSTRATED COIN STACK POUCH (GOLD / SILVER / BRONZE)
     ------------------------------------------------------------------------ */
  function buildIllustratedCoinPouchHtml(h) {
    const totalCopper = Math.max(0, Math.floor(h.copper || 0));
    const gold = Math.floor(totalCopper / 10000);
    const silver = Math.floor((totalCopper % 10000) / 100);
    const bronze = totalCopper % 100;

    return `
      <div class="coin-stack-card gold-stack" title="Monedas de Oro Imperial (1o = 100p)">
        <div class="coin-pile-visual">
          <span class="coin-disc g1"></span>
          <span class="coin-disc g2"></span>
          <span class="coin-disc g3"></span>
        </div>
        <div class="coin-stack-meta">
          <small>Oro</small>
          <strong class="curr-g">${gold}o</strong>
        </div>
      </div>
      <div class="coin-stack-card silver-stack" title="Monedas de Plata Lunar (1p = 100c)">
        <div class="coin-pile-visual">
          <span class="coin-disc s1"></span>
          <span class="coin-disc s2"></span>
          <span class="coin-disc s3"></span>
        </div>
        <div class="coin-stack-meta">
          <small>Plata</small>
          <strong class="curr-s">${silver}p</strong>
        </div>
      </div>
      <div class="coin-stack-card bronze-stack" title="Monedas de Bronce Forjado">
        <div class="coin-pile-visual">
          <span class="coin-disc b1"></span>
          <span class="coin-disc b2"></span>
          <span class="coin-disc b3"></span>
        </div>
        <div class="coin-stack-meta">
          <small>Bronce</small>
          <strong class="curr-c">${bronze}c</strong>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     RENDER TOP HEADER BAR (3D LIQUID CRYSTAL ORBS, 33/66% XP, VALOR, COINS)
     ------------------------------------------------------------------------ */
  function renderTopHeader(state) {
    const h = state.hero;
    const hpPct = Math.max(0, Math.min(100, Math.round((h.hp / Math.max(1, h.maxHp)) * 100)));
    const mpPct = Math.max(0, Math.min(100, Math.round((h.mp / Math.max(1, h.maxMp)) * 100)));
    const xpPct = Math.max(0, Math.min(100, Math.round((h.xp / Math.max(1, h.xpNext)) * 100)));

    const hpTextEl = document.getElementById('hud-hp-text');
    const mpTextEl = document.getElementById('hud-mp-text');
    const xpTextEl = document.getElementById('hud-xp-text');
    if (hpTextEl) hpTextEl.textContent = `${h.hp} / ${h.maxHp}`;
    if (mpTextEl) mpTextEl.textContent = `${h.mp} / ${h.maxMp}`;
    if (xpTextEl) xpTextEl.textContent = `${h.xp} / ${h.xpNext}`;

    const hpBarLabel = document.getElementById('hud-hp-bar-label');
    const mpBarLabel = document.getElementById('hud-mp-bar-label');
    if (hpBarLabel) hpBarLabel.textContent = `${hpPct}%`;
    if (mpBarLabel) mpBarLabel.textContent = `${mpPct}%`;

    const hpBarEl = document.getElementById('hud-hp-bar');
    const mpBarEl = document.getElementById('hud-mp-bar');
    const xpBarEl = document.getElementById('hud-xp-bar');
    if (hpBarEl) hpBarEl.style.width = `${hpPct}%`;
    if (mpBarEl) mpBarEl.style.width = `${mpPct}%`;
    if (xpBarEl) xpBarEl.style.width = `${xpPct}%`;

    // 3D Liquid Crystal Orbs Fill Height
    const hpOrbFill = document.getElementById('hud-hp-orb-fill');
    const mpOrbFill = document.getElementById('hud-mp-orb-fill');
    if (hpOrbFill) hpOrbFill.style.height = `${hpPct}%`;
    if (mpOrbFill) mpOrbFill.style.height = `${mpPct}%`;

    // Orange Valor Bar & Military Rank
    const vInfo = ART.getValorRank(h.valor || 0);
    const valorRankEl = document.getElementById('hud-valor-rank');
    const valorTextEl = document.getElementById('hud-valor-text');
    const valorBarEl = document.getElementById('hud-valor-bar');
    if (valorRankEl) valorRankEl.textContent = vInfo.title;
    if (valorTextEl) valorTextEl.textContent = `${vInfo.valor} / ${vInfo.nextMin}`;
    if (valorBarEl) valorBarEl.style.width = `${vInfo.pct}%`;

    // Multi-currency strip
    const currEl = document.getElementById('hud-currency-box');
    const diaEl = document.getElementById('hud-diamonds-box');
    const rubEl = document.getElementById('hud-rubies-box');
    const troEl = document.getElementById('hud-trophies-box');
    const onlEl = document.getElementById('hud-online-box');
    if (currEl) currEl.innerHTML = ART.formatCurrencyBadge(h.copper);
    if (diaEl) diaEl.textContent = h.diamonds || 0;
    if (rubEl) rubEl.textContent = h.rubies || 0;
    if (troEl) troEl.textContent = h.trophyCoins || 0;
    if (onlEl) onlEl.textContent = h.onlineTokens || 0;

    // Faction & Aura Badges
    const fac = ART.FACTIONS[h.faction || 'ogriy'] || ART.FACTIONS.ogriy;
    const facCrestEl = document.getElementById('hud-faction-crest');
    const facSubEl = document.getElementById('hud-faction-subtitle');
    const facBadgeEl = document.getElementById('hud-faction-badge');
    if (facCrestEl) facCrestEl.innerHTML = `<span>${fac.icon}</span>`;
    if (facSubEl) facSubEl.textContent = `${fac.name} • ${fac.capital}`;
    if (facBadgeEl) {
      facBadgeEl.textContent = `${fac.icon} ${h.faction === 'khair' ? 'Khair' : 'Ogriy'}`;
      facBadgeEl.classList.toggle('active', true);
    }

    const antiXpActive = Boolean(
      h.antiXp || h.antiXpActive || (state.equipment && state.equipment.ring === 'anillo_anti_xp')
    );
    const antiXpEl = document.getElementById('hud-antixp-badge');
    if (antiXpEl) {
      antiXpEl.textContent = `💍 Антиопыт: ${antiXpActive ? 'ON' : 'OFF'}`;
      antiXpEl.classList.toggle('active', antiXpActive);
    }

    const unbreakActive = Boolean(h.unbreakable || h.unbreakableBuff);
    const unbreakEl = document.getElementById('hud-unbreakable-badge');
    if (unbreakEl) {
      unbreakEl.textContent = `🛡️ Неслом: ${unbreakActive ? 'ON' : 'OFF'}`;
      unbreakEl.classList.toggle('active', unbreakActive);
    }

    const injEl = document.getElementById('hud-injury-badge');
    if (injEl) {
      if (h.injury) {
        injEl.classList.remove('hidden');
        injEl.textContent = `🩸 ${h.injury.name} (Curar)`;
      } else {
        injEl.classList.add('hidden');
      }
    }

    // Live procedural Pixel-Art Hero mini-portrait in Top HUD
    if (window.GDL_AVATAR && typeof window.GDL_AVATAR.drawHeroPortrait === 'function') {
      window.GDL_AVATAR.drawHeroPortrait('hud-hero-mini-portrait', state);
    }
  }

  /* ------------------------------------------------------------------------
     HELPER: BUILD 12 PAPERDOLL SLOTS HTML
     ------------------------------------------------------------------------ */
  const LEFT_SLOTS = [
    { slot: 'helm', label: 'Yelmo', icon: '🪖' },
    { slot: 'pauldrons', label: 'Hombreras', icon: '🛡️' },
    { slot: 'amulet', label: 'Amuleto', icon: '📿' },
    { slot: 'weapon', label: 'Arma', icon: '🗡️' },
    { slot: 'armor', label: 'Coraza', icon: '🥋' },
    { slot: 'bracers', label: 'Brazales', icon: '🧤' }
  ];
  const RIGHT_SLOTS = [
    { slot: 'shield', label: 'Escudo', icon: '🛡️' },
    { slot: 'cloak', label: 'Manto', icon: '🧥' },
    { slot: 'cuisses', label: 'Quijotes', icon: '👖' },
    { slot: 'ring', label: 'Sortija', icon: '💍' },
    { slot: 'belt', label: 'Cinturón', icon: '🎗️' },
    { slot: 'boots', label: 'Grebas', icon: '🥾' }
  ];

  function buildPaperdollSlotsHtml(slots, state, useInspectAttr = true) {
    return slots
      .map((s) => {
        const itemId = state.equipment[s.slot];
        const it = itemId ? ART.ARTIFACTS[itemId] : null;
        const rawDur = state.equipmentDurability && state.equipmentDurability[s.slot];
        const maxDur = (it && it.maxDurability) || 60;
        const durObj = it
          ? typeof rawDur === 'number'
            ? { cur: rawDur, max: maxDur }
            : rawDur && typeof rawDur.cur === 'number'
            ? rawDur
            : { cur: maxDur, max: maxDur }
          : null;
        const durPct = durObj ? Math.max(0, Math.min(100, Math.round((durObj.cur / Math.max(1, durObj.max)) * 100))) : 100;
        const runeId = state.equipmentRunes && state.equipmentRunes[s.slot];
        const runeObj = runeId ? ART.ARTIFACTS[runeId] : null;
        const attrName = useInspectAttr ? `data-inspect-slot="${s.slot}"` : `data-combat-paperdoll-slot="${s.slot}"`;
        const iconHtml = renderItemIconHtml(it, 'rg-icon-img', s.icon);

        return `
          <div class="ragdoll-slot skeuo-beveled-slot ${it ? 'equipped rarity-border-' + it.rarity : ''}" ${attrName} title="${
          it
            ? `${it.name} (Durabilidad: ${durObj.cur}/${durObj.max})${
                runeObj ? ' • Runa: ' + runeObj.name : ''
              } — Clic: Inspeccionar / Doble clic: Desequipar`
            : s.label + ' (Vacío)'
        }">
            ${runeObj ? `<span class="rg-rune-dot" title="${runeObj.name}">${runeObj.icon}</span>` : ''}
            <span class="rg-icon">${iconHtml}</span>
            <span class="rg-label">${it ? it.name : s.label}</span>
            ${
              it && durObj
                ? `<div class="rg-dur-bar"><div class="rg-dur-fill" style="width:${durPct}%;background:${
                    durPct > 35 ? 'var(--xp-bright)' : 'var(--crimson-bright)'
                  }"></div></div>`
                : ''
            }
          </div>
        `;
      })
      .join('');
  }

  /* ------------------------------------------------------------------------
     RENDER LEFT HERO 12-SLOT PAPERDOLL, ELTIC CUBE & PARCHMENT STATS PANEL
     ------------------------------------------------------------------------ */
  function renderHeroLeftPanel(state, derivedStats, actions) {
    const h = state.hero;
    const fac = ART.FACTIONS[h.faction || 'ogriy'] || ART.FACTIONS.ogriy;
    const style = ART.COMBAT_STYLES[h.combatStyle || 'titan'] || ART.COMBAT_STYLES.titan;

    const nameEl = document.getElementById('hero-name-title');
    const clanEl = document.getElementById('hero-clan-subtitle');
    const lvlEl = document.getElementById('hero-level-badge');
    const styleHeadEl = document.getElementById('hero-style-header-label');

    if (nameEl) nameEl.textContent = h.name;
    if (clanEl) clanEl.textContent = `Clan: ${h.clan} • ${fac.icon} ${fac.id.toUpperCase()}`;
    if (lvlEl) lvlEl.textContent = h.level;
    if (styleHeadEl) styleHeadEl.textContent = `${style.icon} ${style.shortName}`;

    // Faction & Combat Style Switcher
    const fsBar = document.getElementById('hero-faction-style-bar');
    if (fsBar) {
      fsBar.innerHTML = `
        <div class="fs-row">
          ${Object.values(ART.FACTIONS)
            .map(
              (f) => `
            <button class="fs-btn skeuo-bronze-leather-plate ${h.faction === f.id ? 'active' : ''}" data-set-faction="${f.id}" title="${f.desc}">
              ${f.icon} ${f.name.split(' ')[2] || f.name}
            </button>
          `
            )
            .join('')}
        </div>
        <div class="fs-row">
          ${Object.values(ART.COMBAT_STYLES)
            .map(
              (st) => `
            <button class="fs-btn skeuo-bronze-leather-plate ${h.combatStyle === st.id ? 'active' : ''}" data-set-style="${st.id}" title="${st.desc}">
              ${st.icon} ${st.shortName}
            </button>
          `
            )
            .join('')}
        </div>
      `;

      fsBar.querySelectorAll('[data-set-faction]').forEach((btn) => {
        btn.addEventListener('click', () => actions.setFaction(btn.getAttribute('data-set-faction')));
      });
      fsBar.querySelectorAll('[data-set-style]').forEach((btn) => {
        btn.addEventListener('click', () => actions.setCombatStyle(btn.getAttribute('data-set-style')));
      });
    }

    // Draw live HD Procedural Pixel-Art Hero Canvas (preserves T1-F02-5) & sync 10-Layer Paper Doll
    window.GDL_AVATAR.drawHeroAvatar('gdl-hero-avatar-canvas', state);
    renderPaperDollLayers(state);

    // Sync & bind interactive Pixel-Art Pose Controls (Guardia / Embate / Conjuro / Victoria + Ocultar Yelmo)
    const poseBar = document.getElementById('paperdoll-pose-bar');
    if (poseBar && window.GDL_AVATAR.setPaperDollPose) {
      const curPose = window.GDL_AVATAR.getPaperDollPose ? window.GDL_AVATAR.getPaperDollPose() : 'idle';
      poseBar.querySelectorAll('[data-hero-pose]').forEach((btn) => {
        const p = btn.getAttribute('data-hero-pose');
        btn.classList.toggle('active', p === curPose);
        btn.onclick = () => {
          window.GDL_AVATAR.setPaperDollPose(p);
          poseBar.querySelectorAll('[data-hero-pose]').forEach((b) => {
            b.classList.toggle('active', b.getAttribute('data-hero-pose') === p);
          });
        };
      });
    }
    const hideHelmBtn = document.getElementById('btn-toggle-hide-helm');
    const curApp = (h && h.appearance) || {};
    if (hideHelmBtn) {
      hideHelmBtn.classList.toggle('active', Boolean(curApp.hideHelm));
      hideHelmBtn.onclick = () => {
        if (actions.setHeroAppearance) {
          actions.setHeroAppearance('hideHelm', !curApp.hideHelm);
        }
      };
    }

    // 3D-Only GLB Hero Model & Movement Studio Controls (window.GDL_HERO_3D)
    const active3dModel = curApp.model3dId || 'model_a';
    const stage3dEl = document.getElementById('gdl-hero-3d-stage');
    const studio3dBar = document.getElementById('hero-3d-studio-bar');
    if (stage3dEl && studio3dBar && window.GDL_HERO_3D) {
      stage3dEl.classList.remove('hidden');
      studio3dBar.classList.remove('hidden');
      window.GDL_HERO_3D.activate(stage3dEl, active3dModel);
      if (typeof window.GDL_HERO_3D.syncEquipment === 'function') {
        window.GDL_HERO_3D.syncEquipment(state);
      }
      if (typeof window.GDL_HERO_3D.resize === 'function') {
        window.GDL_HERO_3D.resize();
      }
      const heroTabBtn = document.querySelector('[data-module-tab="hero"]');
      if (heroTabBtn && !heroTabBtn._hero3dTabBound) {
        heroTabBtn._hero3dTabBound = true;
        heroTabBtn.addEventListener('click', () => {
          const stEl = document.getElementById('gdl-hero-3d-stage');
          const curState =
            window.GDL_APP && typeof window.GDL_APP.getState === 'function'
              ? window.GDL_APP.getState()
              : state;
          const mdlId =
            (curState && curState.hero && curState.hero.appearance && curState.hero.appearance.model3dId) ||
            'model_a';
          if (stEl && window.GDL_HERO_3D) {
            stEl.classList.remove('hidden');
            if (typeof window.GDL_HERO_3D.activate === 'function') {
              window.GDL_HERO_3D.activate(stEl, mdlId);
            }
            if (typeof window.GDL_HERO_3D.resize === 'function') {
              window.GDL_HERO_3D.resize();
              if (typeof requestAnimationFrame === 'function') {
                requestAnimationFrame(() => {
                  if (window.GDL_HERO_3D && typeof window.GDL_HERO_3D.resize === 'function') {
                    window.GDL_HERO_3D.resize();
                  }
                });
              }
            }
          }
        });
      }
      studio3dBar.querySelectorAll('[data-hero-3d-model]').forEach((btn) => {
        const mid = btn.getAttribute('data-hero-3d-model');
        btn.classList.toggle('active', mid === active3dModel);
        btn.onclick = () => {
          if (actions.setHeroAppearance) actions.setHeroAppearance('model3dId', mid);
          if (window.GDL_HERO_3D) window.GDL_HERO_3D.loadModelById(mid);
        };
      });
      studio3dBar.querySelectorAll('[data-hero-3d-anim]').forEach((btn) => {
        const aid = btn.getAttribute('data-hero-3d-anim');
        btn.classList.toggle('active', aid === window.GDL_HERO_3D.getActiveAnimationId());
        btn.onclick = () => {
          window.GDL_HERO_3D.playAnimation(aid);
          studio3dBar.querySelectorAll('[data-hero-3d-anim]').forEach((b) => {
            b.classList.toggle('active', b.getAttribute('data-hero-3d-anim') === aid);
          });
        };
      });
      const uploadBtn = document.getElementById('btn-hero-3d-upload');
      const fileInput = document.getElementById('gdl-hero-3d-file-input');
      if (uploadBtn && fileInput) {
        uploadBtn.onclick = () => fileInput.click();
        fileInput.onchange = () => {
          if (fileInput.files && fileInput.files.length) {
            window.GDL_HERO_3D.loadLocalFiles(fileInput.files);
          }
        };
      }
      if (!stage3dEl._dropBound) {
        stage3dEl._dropBound = true;
        stage3dEl.addEventListener('dragover', (e) => {
          e.preventDefault();
          stage3dEl.classList.add('drag-over');
        });
        stage3dEl.addEventListener('dragleave', () => {
          stage3dEl.classList.remove('drag-over');
        });
        stage3dEl.addEventListener('drop', (e) => {
          e.preventDefault();
          stage3dEl.classList.remove('drag-over');
          if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
            window.GDL_HERO_3D.loadLocalFiles(e.dataTransfer.files);
          }
        });
      }
    }

    const heroCanvasEl = document.getElementById('gdl-hero-avatar-canvas');
    if (heroCanvasEl && window.GDL_AVATAR.setPaperDollPose) {
      heroCanvasEl.onclick = () => {
        const order = ['idle', 'attack', 'cast', 'victory'];
        const cur = window.GDL_AVATAR.getPaperDollPose ? window.GDL_AVATAR.getPaperDollPose() : 'idle';
        const next = order[(order.indexOf(cur) + 1) % order.length];
        window.GDL_AVATAR.setPaperDollPose(next);
        if (poseBar) {
          poseBar.querySelectorAll('[data-hero-pose]').forEach((b) => {
            b.classList.toggle('active', b.getAttribute('data-hero-pose') === next);
          });
        }
      };
    }

    // Render interactive Hero Pixel-Art Appearance Customizer (Skin / Hair / Eyes / Beard-Scar)
    const appPanel = document.getElementById('hero-appearance-panel');
    const appOpts = window.GDL_AVATAR && window.GDL_AVATAR.APPEARANCE_OPTIONS;
    if (appPanel && appOpts) {
      const activeSkin = curApp.skin || 'claro';
      const activeHair = curApp.hair || 'castano';
      const activeEyes = curApp.eyes || (h.faction === 'khair' ? 'oro' : 'zafiro');
      const activeFacial = curApp.facial || 'none';
      const activeBody = curApp.body || 'guerrero';
      const activeHairstyle = curApp.hairstyle || 'corto';

      appPanel.innerHTML = `
        <div class="app-cust-row">
          <span class="app-cust-label">Complexión</span>
          <div class="app-swatch-group">
            ${(appOpts.body || [])
              .map(
                (o) =>
                  `<button class="app-pill-btn ${activeBody === o.id ? 'active' : ''}" data-app-key="body" data-app-val="${o.id}">${o.label}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="app-cust-row">
          <span class="app-cust-label">Piel</span>
          <div class="app-swatch-group">
            ${appOpts.skin
              .map(
                (o) =>
                  `<button class="app-swatch-btn ${activeSkin === o.id ? 'active' : ''}" style="background:${o.swatch}" data-app-key="skin" data-app-val="${o.id}" title="${o.label}"></button>`
              )
              .join('')}
          </div>
        </div>
        <div class="app-cust-row">
          <span class="app-cust-label">Cabello</span>
          <div class="app-swatch-group">
            ${appOpts.hair
              .map(
                (o) =>
                  `<button class="app-swatch-btn ${activeHair === o.id ? 'active' : ''}" style="background:${o.swatch}" data-app-key="hair" data-app-val="${o.id}" title="${o.label}"></button>`
              )
              .join('')}
          </div>
        </div>
        <div class="app-cust-row">
          <span class="app-cust-label">Peinado</span>
          <div class="app-swatch-group">
            ${(appOpts.hairstyle || [])
              .map(
                (o) =>
                  `<button class="app-pill-btn ${activeHairstyle === o.id ? 'active' : ''}" data-app-key="hairstyle" data-app-val="${o.id}">${o.label}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="app-cust-row">
          <span class="app-cust-label">Ojos / Visor</span>
          <div class="app-swatch-group">
            ${appOpts.eyes
              .map(
                (o) =>
                  `<button class="app-swatch-btn ${activeEyes === o.id ? 'active' : ''}" style="background:${o.swatch}" data-app-key="eyes" data-app-val="${o.id}" title="${o.label}"></button>`
              )
              .join('')}
          </div>
        </div>
        <div class="app-cust-row">
          <span class="app-cust-label">Rasgo</span>
          <div class="app-swatch-group">
            ${appOpts.facial
              .map(
                (o) =>
                  `<button class="app-pill-btn ${activeFacial === o.id ? 'active' : ''}" data-app-key="facial" data-app-val="${o.id}">${o.label}</button>`
              )
              .join('')}
          </div>
        </div>
      `;

      appPanel.querySelectorAll('[data-app-key]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (actions.setHeroAppearance) {
            actions.setHeroAppearance(btn.getAttribute('data-app-key'), btn.getAttribute('data-app-val'));
          }
        });
      });
    }

    // 12 Equipment Slots (6 Left, 6 Right)
    const leftSlots = [
      { slot: 'helm', label: 'Yelmo', icon: '🪖' },
      { slot: 'pauldrons', label: 'Hombreras', icon: '🛡️' },
      { slot: 'amulet', label: 'Amuleto', icon: '📿' },
      { slot: 'weapon', label: 'Arma', icon: '🗡️' },
      { slot: 'armor', label: 'Coraza', icon: '🥋' },
      { slot: 'bracers', label: 'Brazales', icon: '🧤' }
    ];
    const rightSlots = [
      { slot: 'shield', label: 'Escudo', icon: '🛡️' },
      { slot: 'cloak', label: 'Manto', icon: '🧥' },
      { slot: 'cuisses', label: 'Quijotes', icon: '👖' },
      { slot: 'ring', label: 'Sortija', icon: '💍' },
      { slot: 'belt', label: 'Cinturón', icon: '🎗️' },
      { slot: 'boots', label: 'Grebas', icon: '🥾' }
    ];

    const buildSlotsHtml = (slots) =>
      slots
        .map((s) => {
          const itemId = state.equipment[s.slot];
          const it = itemId ? ART.ARTIFACTS[itemId] : null;
          const rawDur = state.equipmentDurability && state.equipmentDurability[s.slot];
          const maxDur = (it && it.maxDurability) || 60;
          const durObj = it
            ? typeof rawDur === 'number'
              ? { cur: rawDur, max: maxDur }
              : rawDur && typeof rawDur.cur === 'number'
              ? rawDur
              : { cur: maxDur, max: maxDur }
            : null;
          const durPct = durObj ? Math.max(0, Math.min(100, Math.round((durObj.cur / Math.max(1, durObj.max)) * 100))) : 100;
          const runeId = state.equipmentRunes && state.equipmentRunes[s.slot];
          const runeObj = runeId ? ART.ARTIFACTS[runeId] : null;
          const statsPreview = it && it.stats ? formatStatsLine(it.stats) : '';
          const rarityClasses = it ? `equipped ${getRarityBorderClass(it)}` : '';
          const iconHtml = renderItemIconHtml(it, 'rg-icon-img', s.icon);

          return `
            <div class="ragdoll-slot skeuo-iron-cell ${rarityClasses}" data-inspect-slot="${
            s.slot
          }" title="${
            it
              ? `${it.name}${statsPreview ? ' (' + statsPreview + ')' : ''} [Durabilidad: ${durObj.cur}/${durObj.max}]${
                  runeObj ? ' • Runa: ' + runeObj.name : ''
                } — Clic para desequipar`
              : s.label + ' (Vacío)'
          }">
              ${runeObj ? `<span class="rg-rune-dot" title="${runeObj.name}">${runeObj.icon}</span>` : ''}
              <span class="rg-icon">${iconHtml}</span>
              <span class="rg-label">${it ? it.name : s.label}</span>
              ${
                it && durObj
                  ? `<div class="rg-dur-bar"><div class="rg-dur-fill" style="width:${durPct}%;background:${
                      durPct > 35 ? 'var(--xp-bright)' : 'var(--crimson-bright)'
                    }"></div></div>`
                  : ''
              }
            </div>
          `;
        })
        .join('');

    const leftSlotsEl = document.getElementById('ragdoll-left-slots');
    const rightSlotsEl = document.getElementById('ragdoll-right-slots');
    if (leftSlotsEl) leftSlotsEl.innerHTML = buildSlotsHtml(leftSlots);
    if (rightSlotsEl) rightSlotsEl.innerHTML = buildSlotsHtml(rightSlots);

    // Active Mount, Red Pet & Disciple Status Strip with Mini Pixel Portraits
    const activeMountObj = ART.MOUNTS.find((m) => m.id === state.mounts.active);
    const activePetObj = ART.PETS.find((p) => p.id === state.pets.active);
    const activeDiscObj = ART.DISCIPLES.find((d) => d.id === (state.disciples && state.disciples.active));

    const compStrip = document.getElementById('hero-companions-strip');
    if (compStrip) {
      compStrip.innerHTML = `
        <span class="comp-chip skeuo-bronze-leather-plate" data-open-special="mounts" title="Montura Activa">
          ${
            activeMountObj
              ? `<canvas class="comp-pixel-mini pixel-art-canvas" width="28" height="28" data-pixel-mount="${activeMountObj.id}" aria-label="${activeMountObj.name}"></canvas><span>${activeMountObj.name.split(' ')[0]}</span>`
              : '🐎 Sin Montura'
          }
        </span>
        <span class="comp-chip skeuo-bronze-leather-plate" data-open-special="mounts" title="Mascota Roja Activa (Saciada: ${
          (state.pets && state.pets.satiety) || 0
        })">
          ${
            activePetObj
              ? `<canvas class="comp-pixel-mini pixel-art-canvas" width="28" height="28" data-pixel-pet="${activePetObj.id}" aria-label="${activePetObj.name}"></canvas><span>${activePetObj.name.split(' ')[0]}</span>`
              : '🦅 Sin Mascota'
          }
        </span>
        <span class="comp-chip skeuo-bronze-leather-plate" data-open-special="mounts" style="grid-column:1 / -1" title="Academia de Discípulos (Ученики)">
          ${
            activeDiscObj
              ? `<canvas class="comp-pixel-mini pixel-art-canvas" width="28" height="28" data-pixel-disciple="${activeDiscObj.id}" aria-label="${activeDiscObj.name}"></canvas><span>${activeDiscObj.name} (Nv.${
                  (state.disciples && state.disciples.levels && state.disciples.levels[activeDiscObj.id]) || 1
                })</span>`
              : '🎓 Academia: Sin Discípulo Activo'
          }
        </span>
      `;
    }

    if (window.GDL_AVATAR && typeof window.GDL_AVATAR.hydratePixelPortraits === 'function') {
      if (leftSlotsEl) window.GDL_AVATAR.hydratePixelPortraits(leftSlotsEl);
      if (rightSlotsEl) window.GDL_AVATAR.hydratePixelPortraits(rightSlotsEl);
      if (compStrip) window.GDL_AVATAR.hydratePixelPortraits(compStrip);
    }

    // Attributes & Stat Allocation on Aged Leather Parchment
    const unspentEl = document.getElementById('hero-unspent-pts');
    if (unspentEl) {
      if (h.unspentPoints > 0) {
        unspentEl.style.display = 'inline-block';
        unspentEl.textContent = `+${h.unspentPoints} PTS`;
      } else {
        unspentEl.style.display = 'none';
      }
    }

    const attrs = [
      { key: 'str', label: 'Fuerza' },
      { key: 'agi', label: 'Agilidad' },
      { key: 'vit', label: 'Vitalidad' },
      { key: 'wis', label: 'Sabiduría' }
    ];

    const attrsHtml = attrs
      .map(
        (a) => `
        <div class="attr-row parchment-stat-row">
          <span class="attr-label">${a.label}</span>
          <div class="attr-val-wrap">
            <span class="attr-val" id="stat-${a.key}">${derivedStats[a.key]}</span>
            ${
              h.unspentPoints > 0
                ? `<button class="btn-plus-stat" data-add-stat="${a.key}">+</button>`
                : ''
            }
          </div>
        </div>
      `
      )
      .join('');

    const derivedHtml = `
      <div class="attr-row parchment-stat-row"><span class="attr-label">Ataque Total</span><span class="attr-val gold" id="stat-atk">${derivedStats.atk}</span></div>
      <div class="attr-row parchment-stat-row"><span class="attr-label">Defensa Total</span><span class="attr-val cyan" id="stat-def">${derivedStats.def}</span></div>
      <div class="attr-row parchment-stat-row"><span class="attr-label">Crítico Solar</span><span class="attr-val green" id="stat-crit">${derivedStats.crit}%</span></div>
      <div class="attr-row parchment-stat-row"><span class="attr-label">Esquiva / Estilo</span><span class="attr-val gold" id="stat-dodge">${derivedStats.dodge || 0}%</span></div>
    `;

    const attrGrid = document.getElementById('hero-attributes-grid');
    if (attrGrid) attrGrid.innerHTML = attrsHtml + derivedHtml;

    const pouchEl = document.getElementById('hero-illustrated-pouch');
    if (pouchEl) {
      pouchEl.innerHTML = buildIllustratedCoinPouchHtml(h);
    }

    // Bind stat buttons
    document.querySelectorAll('[data-add-stat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        actions.allocateStat(btn.getAttribute('data-add-stat'));
      });
    });

    // Bind companion chips & Eltic Cube pedestal
    document.querySelectorAll('[data-open-special]').forEach((el) => {
      el.addEventListener('click', () => {
        actions.openSpecialModal(el.getAttribute('data-open-special'));
      });
    });

    // Bind floating tooltip & single-click unequip on equipped side slots
    document.querySelectorAll('[data-inspect-slot]').forEach((el) => {
      const slot = el.getAttribute('data-inspect-slot');
      const id = state.equipment[slot];
      const it = id ? ART.ARTIFACTS[id] : null;
      if (it) {
        bindItemTooltip(el, it, '🖱️ Clic para desequipar y devolver a la mochila');
      }
      el.addEventListener('click', () => {
        if (state.equipment[slot]) {
          hideItemTooltip();
          if (actions.desequiparObjeto) actions.desequiparObjeto(slot);
          else actions.unequipSlot(slot);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     RENDER RIGHT DOCK: 10x6 IRON BACKPACK, ELTIC CUBE, PARCHMENT & #artifact_alt
     ------------------------------------------------------------------------ */
  function renderRightDock(state, actions) {
    document.querySelectorAll('[data-right-dock-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-right-dock-tab') === state.ui.rightTab);
    });

    const container = document.getElementById('right-dock-content');
    if (!container) return;

    if (state.ui.rightTab === 'quests') {
      renderRightQuestsList(container, state, actions);
    } else if (state.ui.rightTab === 'specials') {
      renderRightSpecialsHub(container, state, actions);
    } else {
      renderRightInventoryBag(container, state, actions);
    }
  }

  function renderRightInventoryBag(container, state, actions) {
    const activeCat = (state.ui && state.ui.bagCategory) || 'all';
    const categories = [
      { id: 'all', label: '📦 Todos' },
      { id: 'gear', label: '⚔️ Equipo' },
      { id: 'elixirs', label: '🧪 Elixires' },
      { id: 'materials', label: '🧱 Materiales' },
      { id: 'cards_relics', label: '🧰 Reliquias/Cofres' },
      { id: 'runes_tools', label: '🔮 Runas/Taller' }
    ];

    const filteredInv = state.inventory.filter((entry) => {
      const it = ART.ARTIFACTS[entry.itemId];
      if (!it) return false;
      if (activeCat === 'all') return true;
      return it.category === activeCat;
    });

    // Forged Iron 10x6 Backpack Grid (Minimum 60 cells = 10 columns x 6 rows, expands in multiples of 10 so nothing is ever truncated)
    const totalCells = Math.max(60, Math.ceil((filteredInv.length + 1) / 10) * 10);
    const cellsHtml = [];

    for (let i = 0; i < totalCells; i++) {
      const entry = filteredInv[i];
      const it = entry ? ART.ARTIFACTS[entry.itemId] : null;
      if (it) {
        const isSel = state.ui.selectedItem === it.id;
        const rarityCls = getRarityBorderClass(it);
        const iconHtml = renderItemIconHtml(it, 'inv-icon-img', '📦');
        const statsPreview = it.stats ? formatStatsLine(it.stats) : '';
        const isGear =
          it.category === 'gear' ||
          it.slot === 'ring2' ||
          (state.equipment && state.equipment[it.slot] !== undefined);
        cellsHtml.push(`
          <div class="inv-slot skeuo-iron-cell ${rarityCls} ${isSel ? 'selected' : ''}" data-inv-item="${
          it.id
        }" title="${it.name} (x${entry.qty})${statsPreview ? ' — ' + statsPreview : ''}${
          isGear ? ' — Clic para equipar' : ''
        }">
            <span class="inv-icon">${iconHtml}</span>
            <span class="inv-qty">x${entry.qty}</span>
          </div>
        `);
      } else {
        cellsHtml.push(`<div class="inv-slot skeuo-iron-cell empty"></div>`);
      }
    }

    const selId =
      state.ui.selectedItem ||
      (filteredInv[0] && filteredInv[0].itemId) ||
      (state.inventory[0] && state.inventory[0].itemId);
    const selItem = selId ? ART.ARTIFACTS[selId] : null;

    let inspectorHtml = `
      <div class="item-detail-card skeuo-artifact-tooltip" id="artifact_alt" data-testid="artifact_alt">
        <div class="artifact-filigree-crown"><span>⚜️ Códice de Reliquia (#artifact_alt) ⚜️</span></div>
        <span style="color:var(--text-muted)">Selecciona un artefacto de tu Mochila de Hierro (10x6) o de las 12 ranuras de armadura para equipar, desequipar, reparar o engastar runas.</span>
      </div>`;

    if (selItem) {
      const qty = actions.getItemQty(selItem.id);
      const equippedSlot = Object.keys(state.equipment).find((sl) => state.equipment[sl] === selItem.id);
      const isEq = Boolean(equippedSlot);
      const rawDur =
        equippedSlot && state.equipmentDurability && state.equipmentDurability[equippedSlot] !== undefined
          ? state.equipmentDurability[equippedSlot]
          : null;
      const maxDur = selItem.maxDurability || 60;
      const durObj =
        rawDur !== null
          ? typeof rawDur === 'number'
            ? { cur: rawDur, max: maxDur }
            : rawDur
          : null;
      const runeId =
        equippedSlot && state.equipmentRunes && state.equipmentRunes[equippedSlot]
          ? state.equipmentRunes[equippedSlot]
          : null;
      const runeObj = runeId ? ART.ARTIFACTS[runeId] : null;

      const availableRunes = ['runa_mira', 'runa_sina', 'runa_inevitabilidad'].filter(
        (rId) => actions.getItemQty(rId) > 0
      );

      let statsLine = 'Material / Herramienta de Profesión';
      if (selItem.stats) {
        statsLine = formatStatsLine(selItem.stats) || statsLine;
      } else if (selItem.runeStats) {
        statsLine = 'Runa: ' + formatStatsLine(selItem.runeStats);
      } else if (selItem.crystalStats) {
        statsLine = 'Cristal Mascota: ' + formatStatsLine(selItem.crystalStats);
      } else if (selItem.healHp || selItem.healMp || selItem.directEnemyDmg) {
        statsLine = `Salud/Maná: +${selItem.healHp || 0} HP / +${selItem.healMp || 0} MP${
          selItem.directEnemyDmg ? ` • Daño: ${selItem.directEnemyDmg}` : ''
        }`;
      }

      inspectorHtml = `
        <div class="item-detail-card skeuo-artifact-tooltip ${getRarityBorderClass(selItem)}" id="artifact_alt" data-testid="artifact_alt">
          <div class="artifact-filigree-crown">
            <span>⚜️ RELIQUIA DE ASTERIA • ${(selItem.rarity || 'común').toUpperCase()} ⚜️</span>
          </div>
          <div class="idc-header">
            <span class="idc-title">${renderItemIconHtml(selItem, 'idc-pixel-icon', selItem.icon)} ${selItem.name}</span>
            <span class="idc-price">${ART.formatCurrencyBadge(Math.floor(selItem.price * 0.5))}</span>
          </div>
          <div class="idc-stats">${statsLine}</div>
          ${
            durObj
              ? `<div style="font-size:11px;color:var(--gold-bright)">🔧 Durabilidad: <strong>${durObj.cur}/${durObj.max}</strong> ${
                  runeObj ? `• 🔮 Engaste: <strong>${runeObj.name}</strong>` : ''
                }</div>`
              : ''
          }
          <p class="idc-desc">${selItem.desc}</p>
          <div class="idc-actions" style="flex-wrap:wrap">
            ${
              qty > 0 && selItem.slot === 'chest'
                ? `<button class="btn-asteria sm gold" id="btn-inv-open-chest">🧰 Abrir Cofre</button>`
                : ''
            }
            ${
              qty > 0 && selItem.slot === 'rune'
                ? `<button class="btn-asteria sm gold" id="btn-inv-use-rune">🔮 Engastar en Arma/Coraza</button>`
                : ''
            }
            ${
              qty > 0 &&
              !['material', 'tool', 'key', 'chest', 'rune', 'crystal'].includes(selItem.slot)
                ? `<button class="btn-asteria sm gold" id="btn-inv-use">
                    ${selItem.slot === 'consumable' ? '🧪 Usar Elixir' : '⚔️ Equipar'}
                  </button>`
                : ''
            }
            ${
              isEq
                ? `<button class="btn-asteria sm crimson" id="btn-inv-unequip" data-unequip-slot="${equippedSlot}">📤 Desequipar</button>`
                : ''
            }
            ${
              isEq && availableRunes.length > 0
                ? `<button class="btn-asteria sm gold" id="btn-inv-socket-slot" data-socket-slot="${equippedSlot}" data-rune-id="${availableRunes[0]}">💎 Engastar ${ART.ARTIFACTS[availableRunes[0]].name.split(' ')[0]}</button>`
                : ''
            }
            ${
              qty > 0 && selItem.slot === 'consumable'
                ? `<button class="btn-asteria sm" id="btn-inv-assign-belt">🎗️ Al Cinturón</button>`
                : ''
            }
            ${
              qty > 0
                ? `<button class="btn-asteria sm" id="btn-inv-sell">🪙 Vender 1</button>`
                : ''
            }
            ${isEq ? `<span class="entity-badge">✓ Equipado (${equippedSlot})</span>` : ''}
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="skeuo-bag-chamber-layout">
        <!-- CENTER: FORGED IRON 10x6 BACKPACK GRID + 3D EMERALD ELTIC CUBE CHAMBER -->
        <div class="skeuo-bag-iron-column">
          <div class="bag-filter-tabs">
            ${categories
              .map(
                (c) => `
              <button class="bag-cat-btn skeuo-wax-seal-tab ${activeCat === c.id ? 'active' : ''}" data-bag-cat="${c.id}" data-bag-filter="${c.id}">
                ${c.label}
              </button>
            `
              )
              .join('')}
          </div>
          <div class="bag-toolbar-strip">
            <span>Rejilla de Hierro Forjado (10x6): <strong>${filteredInv.length}</strong> / ${state.inventory.length} tipos</span>
            <div style="display:flex;gap:4px">
              <button class="btn-asteria sm skeuo-wax-seal" id="btn-bag-repair-all" title="Reparar las 12 piezas equipadas al 100%">🔧 Reparar Todo</button>
              <button class="btn-asteria sm skeuo-wax-seal ${state.hero.antiXpActive ? 'gold' : ''}" id="btn-bag-toggle-antixp" title="Activar/Desactivar Anillo Anti-XP">💍 Anti-XP</button>
            </div>
          </div>

          <!-- 10x6 FORGED IRON BACKPACK GRID -->
          <div class="inv-grid-expandable skeuo-iron-grid-10x6" data-testid="iron-backpack-10x6">
            ${cellsHtml.join('')}
          </div>

          <!-- DEDICATED EMERALD 3D ELTIC CUBE RUNIC CHAMBER -->
          <div class="skeuo-bag-eltic-chamber" data-testid="eltic-cube-chamber">
            <img src="assets/ui/eltic_cube_3d.jpg" alt="Cubo Éltico 3D" class="bag-eltic-thumb" />
            <div class="bag-eltic-info">
              <div class="box-header-ornate" style="border:none;padding:0">
                <span>🧊 Cámara Rúnica del Cubo Éltico 3D</span>
                <span class="entity-badge" style="border-color:var(--xp-bright);color:var(--xp-bright)">Fulgor Esmeralda</span>
              </div>
              <p style="font-size:11px;color:var(--text-muted);margin:3px 0">Sintetiza Fragmentos Élticos, Luminita y Núcleos de Obsidiana en artefactos míticos.</p>
            </div>
            <button class="btn-asteria sm gold skeuo-bronze-leather-plate" id="btn-bag-open-eltic-cube">🧊 Abrir Cubo Éltico</button>
          </div>
        </div>

        <!-- RIGHT: GOLDEN FILIGREE TOOLTIP (#artifact_alt) & ILLUSTRATED COIN POUCH -->
        <div class="skeuo-bag-inspector-column">
          ${inspectorHtml}
          <div class="skeuo-aged-parchment-scroll" style="margin-top:8px;padding:10px">
            <div class="box-header-ornate parchment-ink-header">
              <span>🪙 Monedero Ilustrado (Oro / Plata / Bronce)</span>
              <span>Tesoro</span>
            </div>
            <div class="skeuo-illustrated-coin-pouch" style="margin-top:6px">
              ${buildIllustratedCoinPouchHtml(state.hero)}
            </div>
          </div>
        </div>
      </div>
    `;

    // Hydrate procedural pixel-art item icons in 10x6 Backpack Grid
    if (window.GDL_AVATAR && typeof window.GDL_AVATAR.hydratePixelPortraits === 'function') {
      window.GDL_AVATAR.hydratePixelPortraits(container);
    }

    // Category filter click
    container.querySelectorAll('[data-bag-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ui.bagCategory = btn.getAttribute('data-bag-cat');
        renderRightInventoryBag(container, state, actions);
      });
    });

    // Open Eltic Cube modal from dedicated chamber
    const cubeBtn = container.querySelector('#btn-bag-open-eltic-cube');
    if (cubeBtn) {
      cubeBtn.addEventListener('click', () => actions.openSpecialModal('cube'));
    }

    // Repair all button
    const repBtn = container.querySelector('#btn-bag-repair-all');
    if (repBtn) {
      repBtn.addEventListener('click', () => actions.repairAllEquipment());
    }

    // Anti-XP toggle button
    const axpBtn = container.querySelector('#btn-bag-toggle-antixp');
    if (axpBtn) {
      axpBtn.addEventListener('click', () => actions.toggleAntiXp());
    }

    // Inventory cell tooltip, single-click equip (for gear) & double-click use
    container.querySelectorAll('[data-inv-item]').forEach((cell) => {
      const itemId = cell.getAttribute('data-inv-item');
      const it = ART.ARTIFACTS[itemId];
      const isGear =
        it &&
        (it.category === 'gear' ||
          it.slot === 'ring2' ||
          (state.equipment && state.equipment[it.slot] !== undefined));
      if (it) {
        bindItemTooltip(
          cell,
          it,
          isGear ? '🖱️ Clic para equipar inmediatamente' : '🖱️ Clic para inspeccionar • Doble clic para usar'
        );
      }
      cell.addEventListener('click', () => {
        state.ui.selectedItem = itemId;
        if (isGear) {
          hideItemTooltip();
          if (actions.equiparObjeto) actions.equiparObjeto(itemId);
          else actions.useItem(itemId);
        } else {
          renderRightInventoryBag(container, state, actions);
        }
      });
      cell.addEventListener('dblclick', () => {
        if (it && it.slot === 'chest') actions.openLockedChest(itemId);
        else if (!isGear) actions.useItem(itemId);
      });
    });

    const useBtn = container.querySelector('#btn-inv-use');
    if (useBtn && selItem) {
      useBtn.addEventListener('click', () => actions.useItem(selItem.id));
    }

    const openChestBtn = container.querySelector('#btn-inv-open-chest');
    if (openChestBtn && selItem) {
      openChestBtn.addEventListener('click', () => actions.openLockedChest(selItem.id));
    }

    const useRuneBtn = container.querySelector('#btn-inv-use-rune');
    if (useRuneBtn && selItem) {
      useRuneBtn.addEventListener('click', () => {
        const targetSlot = state.ui.selectedSlot || (state.equipment.weapon ? 'weapon' : 'armor');
        actions.socketRune(targetSlot, selItem.id);
      });
    }

    const unequipBtn = container.querySelector('#btn-inv-unequip');
    if (unequipBtn) {
      unequipBtn.addEventListener('click', () => {
        actions.unequipSlot(unequipBtn.getAttribute('data-unequip-slot'));
      });
    }

    const socketSlotBtn = container.querySelector('#btn-inv-socket-slot');
    if (socketSlotBtn) {
      socketSlotBtn.addEventListener('click', () => {
        actions.socketRune(
          socketSlotBtn.getAttribute('data-socket-slot'),
          socketSlotBtn.getAttribute('data-rune-id')
        );
      });
    }

    const beltBtn = container.querySelector('#btn-inv-assign-belt');
    if (beltBtn && selItem) {
      beltBtn.addEventListener('click', () => actions.assignToBelt(selItem.id));
    }

    const sellBtn = container.querySelector('#btn-inv-sell');
    if (sellBtn && selItem) {
      sellBtn.addEventListener('click', () => actions.sellItem(selItem.id));
    }
  }

  function renderRightQuestsList(container, state, actions) {
    const html = ART.QUESTS.map((q) => {
      const prog = actions.getQuestProgress(q);
      const claimed = Boolean(state.quests.claimed[q.id]);
      const ready = prog >= q.targetCount && !claimed;
      const pct = Math.round((prog / q.targetCount) * 100);

      return `
        <div class="compact-quest-card skeuo-aged-parchment-card ${claimed ? 'done' : ''} ${ready ? 'ready' : ''}">
          <div class="cq-head">
            <strong>📜 ${q.title}</strong>
            <span>${prog}/${q.targetCount}</span>
          </div>
          <p class="cq-desc">${q.desc}</p>
          <div class="asteria-bar-track skeuo-beveled-track"><div class="asteria-bar-fill xp" style="width:${pct}%"></div></div>
          <div class="cq-foot">
            <span>${ART.formatCurrencyBadge(q.rewardCopper)} • +${q.rewardXp} XP</span>
            ${
              ready
                ? `<button class="btn-asteria sm gold skeuo-wax-seal" data-quick-claim="${q.id}">Reclamar</button>`
                : claimed
                ? `<span style="color:var(--xp-bright);font-size:11px">✓ Cumplida</span>`
                : ''
            }
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `<div class="compact-quests-stack">${html}</div>`;
    container.querySelectorAll('[data-quick-claim]').forEach((btn) => {
      btn.addEventListener('click', () => actions.claimQuest(btn.getAttribute('data-quick-claim')));
    });
  }

  function renderRightSpecialsHub(container, state, actions) {
    const systems = [
      { id: 'battlefields', icon: '🚩', title: 'Campos de Batalla (Поля битв)', sub: 'Cuevas Cristalinas, Tallaar y Valor' },
      { id: 'instances', icon: '🕳️', title: 'La Gruta (ГРОТ) e Instancias', sub: '6 Mazmorras, Piedras y Diamantes' },
      { id: 'estate', icon: '🏛️', title: 'Hacienda (Поместье)', sub: '6 Edificios, Riolita y Enfermería' },
      { id: 'reputations', icon: '🎖️', title: '10+ Reputaciones y Culto', sub: 'Arkona, Tahúr (Катала) y Medallas' },
      { id: 'mounts', icon: '🔥', title: 'Academia, Ignifer y Mascotas', sub: 'Discípulos (Ученики) y Cristales' },
      { id: 'decks', icon: '🃏', title: 'Barajas de Cartas (Колоды)', sub: '6 Colecciones y Recursos Semanales' },
      { id: 'professions', icon: '⚒️', title: '9 Profesiones y Taller', sub: 'Herrería, Sanador, Cerrajero, Runas' },
      { id: 'fair', icon: '🎡', title: 'Feria, Rueda y Hazañas', sub: 'Ярмарка, Колесо фортуны y Online' },
      { id: 'bank', icon: '🏦', title: 'Banco Imperial y Subasta', sub: 'Счастливый вклад y Mercado IA' },
      { id: 'profile', icon: '👤', title: 'Perfil, Regalos y Promos', sub: '9LETASTERII, DLEO-3947-URHF-3846' },
      { id: 'library', icon: '📚', title: 'Biblioteca y Balagures', sub: 'Enciclopedia de Faeo y Acertijos' },
      { id: 'cube', icon: '🧊', title: 'Cubo Éltico', sub: 'Síntesis de Reliquias y Runas' },
      { id: 'tavern', icon: '🎲', title: 'Taberna: Dados y Cartas', sub: 'Triple Solar y Duelo Arcomage' },
      { id: 'mirror', icon: '🪞', title: 'Espejo Mágico de Solaria', sub: 'Bendiciones Permanentes' },
      { id: 'arena', icon: '⚔️', title: 'Coliseo PvP y Clanes', sub: '16 Guerreros IA y Talentos de Clan' },
      { id: 'save', icon: '💾', title: 'Exportar / Importar Crónica', sub: 'Respaldo Local y JSON' }
    ];

    container.innerHTML = `
      <div class="specials-hub-grid">
        ${systems
          .map(
            (s) => `
          <button class="special-hub-btn skeuo-bronze-leather-plate" data-hub-modal="${s.id}">
            <span class="sh-icon">${s.icon}</span>
            <div class="sh-meta">
              <strong>${s.title}</strong>
              <small>${s.sub}</small>
            </div>
          </button>
        `
          )
          .join('')}
      </div>
    `;

    container.querySelectorAll('[data-hub-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        actions.openSpecialModal(btn.getAttribute('data-hub-modal'));
      });
    });
  }

  return {
    AudioFX,
    LEFT_SLOTS,
    RIGHT_SLOTS,
    buildPaperdollSlotsHtml,
    buildIllustratedCoinPouchHtml,
    renderTopHeader,
    renderHeroLeftPanel,
    renderPaperDollLayers,
    renderRightDock
  };
})();
