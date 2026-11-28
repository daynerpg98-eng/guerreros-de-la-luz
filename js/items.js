/**
 * ============================================================================
 * GUERREROS DE LA LUZ — BASE DE DATOS DE EQUIPO PAPER DOLL (items.js)
 * ============================================================================
 * Define el catálogo modular de objetos equipables con soporte de capas
 * visuales (260x420px), iconos cuadrados (64x64px), rarezas en español y
 * puente bidireccional hacia window.GDL_ART.ARTIFACTS.
 */
window.GDL_ITEMS = (function () {
  'use strict';

  /* --------------------------------------------------------------------------
     MAPEO BIDIRECCIONAL DE RANURAS (Paper Doll <-> Canónicas de 12 ranuras)
     -------------------------------------------------------------------------- */
  const SLOT_TO_CANONICAL = {
    helmet: 'helm',
    shoulders: 'pauldrons',
    chest: 'armor',
    legs: 'cuisses',
    boots: 'boots',
    weapon: 'weapon',
    shield: 'shield',
    cape: 'cloak',
    amulet: 'amulet',
    ring1: 'ring',
    ring2: 'ring2',
    belt: 'belt',
    // Identidad para claves canónicas existentes
    helm: 'helm',
    pauldrons: 'pauldrons',
    armor: 'armor',
    cuisses: 'cuisses',
    cloak: 'cloak',
    ring: 'ring',
    bracers: 'bracers'
  };

  const CANONICAL_TO_SLOT = {
    helm: 'helmet',
    pauldrons: 'shoulders',
    armor: 'chest',
    cuisses: 'legs',
    boots: 'boots',
    weapon: 'weapon',
    shield: 'shield',
    cloak: 'cape',
    amulet: 'amulet',
    ring: 'ring1',
    ring2: 'ring2',
    belt: 'belt',
    bracers: 'shoulders'
  };

  /* --------------------------------------------------------------------------
     MAPA DE CAPAS VISUALES (z-index 1..10 en #paperdoll-stage)
     -------------------------------------------------------------------------- */
  const BASE_LAYERS = {
    bg: 'assets/personaje/bg_hornacina.svg',
    base: 'assets/personaje/base_guerrero.svg'
  };

  const LAYER_MAP = {
    cape: 'layer-cape',
    cloak: 'layer-cape',
    boots: 'layer-boots',
    legs: 'layer-legs',
    cuisses: 'layer-legs',
    chest: 'layer-chest',
    armor: 'layer-chest',
    shoulders: 'layer-shoulders',
    pauldrons: 'layer-shoulders',
    helmet: 'layer-helmet',
    helm: 'layer-helmet',
    weapon: 'layer-weapon',
    shield: 'layer-shield'
  };

  /* --------------------------------------------------------------------------
     NORMALIZACIÓN DE RAREZAS (Español <-> Clases CSS)
     -------------------------------------------------------------------------- */
  function normalizeRarity(r) {
    if (!r) return 'comun';
    const clean = String(r)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (clean === 'common' || clean === 'comun') return 'comun';
    if (clean === 'uncommon' || clean === 'poco_comun') return 'uncommon';
    if (clean === 'rare' || clean === 'raro') return 'raro';
    if (clean === 'epic' || clean === 'epico') return 'epico';
    if (clean === 'legendary' || clean === 'mitico' || clean === 'mythic') return 'mitico';
    return clean;
  }

  function rarityToLegacy(r) {
    const norm = normalizeRarity(r);
    if (norm === 'comun') return 'common';
    if (norm === 'raro') return 'rare';
    if (norm === 'epico') return 'epic';
    if (norm === 'mitico') return 'legendary';
    return norm;
  }

  /* --------------------------------------------------------------------------
     CATÁLOGO DE SETS COMPLETOS DE PRUEBA (Nivel 1, equipables al instante)
     1) Set de Recluta de Hierro (común / raro)
     2) Set de Caballero Carmesí (épico / mítico)
     -------------------------------------------------------------------------- */
  const ITEMS = [
    // ==================== SET DE RECLUTA DE HIERRO ====================
    {
      id: 'hierro_yelmo',
      nombre: 'Yelmo de Recluta de Hierro',
      set: 'Set de Recluta de Hierro',
      slot: 'helmet',
      rareza: 'común',
      emoji: '🪖',
      icono: 'assets/personaje/icons/iron_helmet_icon.svg',
      capaVisual: 'assets/personaje/iron_helmet.svg',
      price: 120,
      minLevel: 1,
      maxDurability: 60,
      stats: { fuerza: 2, agilidad: 1, vitalidad: 3, sabiduria: 0, ataque: 1, defensa: 6, critico: 1, esquiva: 0 },
      desc: 'Casco nasal de hierro remachado entregado a los reclutas de la Ciudadela de la Luz.'
    },
    {
      id: 'hierro_hombreras',
      nombre: 'Hombreras de Recluta de Hierro',
      set: 'Set de Recluta de Hierro',
      slot: 'shoulders',
      rareza: 'común',
      emoji: '🛡️',
      icono: 'assets/personaje/icons/iron_shoulders_icon.svg',
      capaVisual: 'assets/personaje/iron_shoulders.svg',
      price: 130,
      minLevel: 1,
      maxDurability: 60,
      stats: { fuerza: 2, agilidad: 1, vitalidad: 2, sabiduria: 0, ataque: 2, defensa: 5, critico: 0, esquiva: 1 },
      desc: 'Guardahombros y brazales de acero cepillado que desvían tajos laterales.'
    },
    {
      id: 'hierro_peto',
      nombre: 'Peto de Recluta de Hierro',
      set: 'Set de Recluta de Hierro',
      slot: 'chest',
      rareza: 'raro',
      emoji: '🥋',
      icono: 'assets/personaje/icons/iron_chest_icon.svg',
      capaVisual: 'assets/personaje/iron_chest.svg',
      price: 220,
      minLevel: 1,
      maxDurability: 70,
      stats: { fuerza: 3, agilidad: 1, vitalidad: 5, sabiduria: 1, ataque: 2, defensa: 11, critico: 1, esquiva: 1 },
      desc: 'Coraza forjada en hierro templado con cincha de cuero curtido.'
    },
    {
      id: 'hierro_quijotes',
      nombre: 'Quijotes de Recluta de Hierro',
      set: 'Set de Recluta de Hierro',
      slot: 'legs',
      rareza: 'común',
      emoji: '👖',
      icono: 'assets/personaje/icons/iron_legs_icon.svg',
      capaVisual: 'assets/personaje/iron_legs.svg',
      price: 140,
      minLevel: 1,
      maxDurability: 60,
      stats: { fuerza: 1, agilidad: 2, vitalidad: 3, sabiduria: 0, ataque: 1, defensa: 7, critico: 0, esquiva: 2 },
      desc: 'Musleras articuladas y rodilleras de acero oscuro para largas marchas.'
    },
    {
      id: 'hierro_botas',
      nombre: 'Grebas de Recluta de Hierro',
      set: 'Set de Recluta de Hierro',
      slot: 'boots',
      rareza: 'común',
      emoji: '🥾',
      icono: 'assets/personaje/icons/iron_boots_icon.svg',
      capaVisual: 'assets/personaje/iron_boots.svg',
      price: 115,
      minLevel: 1,
      maxDurability: 60,
      stats: { fuerza: 1, agilidad: 3, vitalidad: 2, sabiduria: 0, ataque: 0, defensa: 5, critico: 1, esquiva: 3 },
      desc: 'Botas reforzadas con placas metálicas que brindan firmeza en combate.'
    },
    {
      id: 'hierro_espada',
      nombre: 'Espada de Recluta de Hierro',
      set: 'Set de Recluta de Hierro',
      slot: 'weapon',
      rareza: 'raro',
      emoji: '⚔️',
      icono: 'assets/personaje/icons/iron_weapon_icon.svg',
      capaVisual: 'assets/personaje/iron_weapon.svg',
      price: 240,
      minLevel: 1,
      maxDurability: 70,
      stats: { fuerza: 4, agilidad: 2, vitalidad: 1, sabiduria: 0, ataque: 12, defensa: 2, critico: 3, esquiva: 1 },
      desc: 'Hoja recta de doble filo equilibrada por los herreros de la Guardia.'
    },
    {
      id: 'hierro_escudo',
      nombre: 'Escudo de Recluta de Hierro',
      set: 'Set de Recluta de Hierro',
      slot: 'shield',
      rareza: 'raro',
      emoji: '🛡️',
      icono: 'assets/personaje/icons/iron_shield_icon.svg',
      capaVisual: 'assets/personaje/iron_shield.svg',
      price: 195,
      minLevel: 1,
      maxDurability: 70,
      stats: { fuerza: 2, agilidad: 0, vitalidad: 4, sabiduria: 0, ataque: 1, defensa: 10, critico: 0, esquiva: 1 },
      desc: 'Escudo cometa de hierro con umbo central capaz de frenar embestidas.'
    },
    {
      id: 'hierro_capa',
      nombre: 'Capa de Recluta de Hierro',
      set: 'Set de Recluta de Hierro',
      slot: 'cape',
      rareza: 'común',
      emoji: '🧥',
      icono: 'assets/personaje/icons/iron_cape_icon.svg',
      capaVisual: 'assets/personaje/iron_cape.svg',
      price: 110,
      minLevel: 1,
      maxDurability: 60,
      stats: { fuerza: 1, agilidad: 2, vitalidad: 2, sabiduria: 2, ataque: 1, defensa: 4, critico: 1, esquiva: 2 },
      desc: 'Manto gris de lana gruesa usado por los centinelas de las fronteras.'
    },
    {
      id: 'hierro_cinturon',
      nombre: 'Cinturón de Recluta de Hierro',
      set: 'Set de Recluta de Hierro',
      slot: 'belt',
      rareza: 'común',
      emoji: '🎗️',
      icono: 'assets/personaje/icons/iron_belt_icon.svg',
      capaVisual: null,
      price: 95,
      minLevel: 1,
      maxDurability: 60,
      stats: { fuerza: 1, agilidad: 1, vitalidad: 2, sabiduria: 1, ataque: 1, defensa: 3, critico: 0, esquiva: 1 },
      desc: 'Fajín de cuero grueso con hebilla de hierro forjado.'
    },
    {
      id: 'hierro_amuleto',
      nombre: 'Amuleto de Vigía de Hierro',
      set: 'Set de Recluta de Hierro',
      slot: 'amulet',
      rareza: 'raro',
      emoji: '📿',
      icono: 'assets/personaje/icons/iron_amulet_icon.svg',
      capaVisual: null,
      price: 160,
      minLevel: 1,
      maxDurability: 65,
      stats: { fuerza: 1, agilidad: 1, vitalidad: 2, sabiduria: 3, ataque: 2, defensa: 3, critico: 2, esquiva: 1 },
      desc: 'Colgante con gema azulada que aguza la concentración del recluta.'
    },
    {
      id: 'hierro_anillo',
      nombre: 'Anillo de Juramento de Hierro',
      set: 'Set de Recluta de Hierro',
      slot: 'ring1',
      rareza: 'común',
      emoji: '💍',
      icono: 'assets/personaje/icons/iron_ring_icon.svg',
      capaVisual: null,
      price: 110,
      minLevel: 1,
      maxDurability: 65,
      stats: { fuerza: 2, agilidad: 1, vitalidad: 1, sabiduria: 1, ataque: 2, defensa: 2, critico: 2, esquiva: 1 },
      desc: 'Sortija sobria que acredita el servicio en la Orden del Alba.'
    },

    // ==================== SET DE CABALLERO CARMESÍ ====================
    {
      id: 'carmesi_yelmo',
      nombre: 'Yelmo de Caballero Carmesí',
      set: 'Set de Caballero Carmesí',
      slot: 'helmet',
      rareza: 'épico',
      emoji: '🪖',
      icono: 'assets/personaje/icons/crimson_helmet_icon.svg',
      capaVisual: 'assets/personaje/crimson_helmet.svg',
      price: 680,
      minLevel: 1,
      maxDurability: 85,
      stats: { fuerza: 6, agilidad: 3, vitalidad: 7, sabiduria: 3, ataque: 5, defensa: 15, critico: 4, esquiva: 2 },
      desc: 'Gran yelmo cerrado de acero carmesí con visera dorada y penacho de sangre.'
    },
    {
      id: 'carmesi_hombreras',
      nombre: 'Hombreras de Caballero Carmesí',
      set: 'Set de Caballero Carmesí',
      slot: 'shoulders',
      rareza: 'épico',
      emoji: '🛡️',
      icono: 'assets/personaje/icons/crimson_shoulders_icon.svg',
      capaVisual: 'assets/personaje/crimson_shoulders.svg',
      price: 720,
      minLevel: 1,
      maxDurability: 85,
      stats: { fuerza: 7, agilidad: 3, vitalidad: 6, sabiduria: 2, ataque: 6, defensa: 14, critico: 3, esquiva: 2 },
      desc: 'Hombreras con púas doradas y guanteletes rúnicos de la guardia carmesí.'
    },
    {
      id: 'carmesi_peto',
      nombre: 'Peto de Caballero Carmesí',
      set: 'Set de Caballero Carmesí',
      slot: 'chest',
      rareza: 'mítico',
      emoji: '🥋',
      icono: 'assets/personaje/icons/crimson_chest_icon.svg',
      capaVisual: 'assets/personaje/crimson_chest.svg',
      price: 1150,
      minLevel: 1,
      maxDurability: 95,
      stats: { fuerza: 8, agilidad: 4, vitalidad: 12, sabiduria: 4, ataque: 7, defensa: 24, critico: 4, esquiva: 2 },
      desc: 'Coraza mítica templada en fuego dracónico con emblema solar de oro bruñido.'
    },
    {
      id: 'carmesi_quijotes',
      nombre: 'Quijotes de Caballero Carmesí',
      set: 'Set de Caballero Carmesí',
      slot: 'legs',
      rareza: 'épico',
      emoji: '👖',
      icono: 'assets/personaje/icons/crimson_legs_icon.svg',
      capaVisual: 'assets/personaje/crimson_legs.svg',
      price: 690,
      minLevel: 1,
      maxDurability: 85,
      stats: { fuerza: 5, agilidad: 5, vitalidad: 7, sabiduria: 2, ataque: 4, defensa: 16, critico: 2, esquiva: 4 },
      desc: 'Escarpelas y rodilleras carmesí ribeteadas en oro para cargas implacables.'
    },
    {
      id: 'carmesi_botas',
      nombre: 'Grebas de Caballero Carmesí',
      set: 'Set de Caballero Carmesí',
      slot: 'boots',
      rareza: 'épico',
      emoji: '🥾',
      icono: 'assets/personaje/icons/crimson_boots_icon.svg',
      capaVisual: 'assets/personaje/crimson_boots.svg',
      price: 640,
      minLevel: 1,
      maxDurability: 85,
      stats: { fuerza: 4, agilidad: 6, vitalidad: 6, sabiduria: 2, ataque: 3, defensa: 13, critico: 3, esquiva: 5 },
      desc: 'Grebas escarlata con bandas doradas que aligeran cada paso en batalla.'
    },
    {
      id: 'carmesi_espada',
      nombre: 'Espada Rúnica Carmesí',
      set: 'Set de Caballero Carmesí',
      slot: 'weapon',
      rareza: 'mítico',
      emoji: '⚔️',
      icono: 'assets/personaje/icons/crimson_weapon_icon.svg',
      capaVisual: 'assets/personaje/crimson_weapon.svg',
      price: 1280,
      minLevel: 1,
      maxDurability: 95,
      stats: { fuerza: 10, agilidad: 5, vitalidad: 4, sabiduria: 3, ataque: 28, defensa: 4, critico: 8, esquiva: 2 },
      desc: 'Espada legendaria de hoja rubí incandescente con guarda alada de oro.'
    },
    {
      id: 'carmesi_escudo',
      nombre: 'Baluarte de Caballero Carmesí',
      set: 'Set de Caballero Carmesí',
      slot: 'shield',
      rareza: 'mítico',
      emoji: '🛡️',
      icono: 'assets/personaje/icons/crimson_shield_icon.svg',
      capaVisual: 'assets/personaje/crimson_shield.svg',
      price: 1050,
      minLevel: 1,
      maxDurability: 95,
      stats: { fuerza: 5, agilidad: 2, vitalidad: 10, sabiduria: 3, ataque: 4, defensa: 25, critico: 2, esquiva: 3 },
      desc: 'Escudo torre carmesí coronado por la cruz solar dorada de Asteria.'
    },
    {
      id: 'carmesi_capa',
      nombre: 'Manto de Caballero Carmesí',
      set: 'Set de Caballero Carmesí',
      slot: 'cape',
      rareza: 'épico',
      emoji: '🧥',
      icono: 'assets/personaje/icons/crimson_cape_icon.svg',
      capaVisual: 'assets/personaje/crimson_cape.svg',
      price: 620,
      minLevel: 1,
      maxDurability: 80,
      stats: { fuerza: 3, agilidad: 5, vitalidad: 5, sabiduria: 5, ataque: 4, defensa: 10, critico: 4, esquiva: 5 },
      desc: 'Capa regia tejida en terciopelo sangre con bordado dorado imperial.'
    },
    {
      id: 'carmesi_cinturon',
      nombre: 'Cinturón de Caballero Carmesí',
      set: 'Set de Caballero Carmesí',
      slot: 'belt',
      rareza: 'épico',
      emoji: '🎗️',
      icono: 'assets/personaje/icons/crimson_belt_icon.svg',
      capaVisual: null,
      price: 520,
      minLevel: 1,
      maxDurability: 80,
      stats: { fuerza: 4, agilidad: 3, vitalidad: 6, sabiduria: 2, ataque: 4, defensa: 8, critico: 2, esquiva: 2 },
      desc: 'Fajín de guerra escarlata con broche romboidal de oro.'
    },
    {
      id: 'carmesi_amuleto',
      nombre: 'Amuleto del Corazón Carmesí',
      set: 'Set de Caballero Carmesí',
      slot: 'amulet',
      rareza: 'mítico',
      emoji: '📿',
      icono: 'assets/personaje/icons/crimson_amulet_icon.svg',
      capaVisual: null,
      price: 890,
      minLevel: 1,
      maxDurability: 90,
      stats: { fuerza: 4, agilidad: 4, vitalidad: 7, sabiduria: 8, ataque: 6, defensa: 8, critico: 6, esquiva: 3 },
      desc: 'Talismán engastado con un rubí solar que potencia el espíritu del guerrero.'
    },
    {
      id: 'carmesi_anillo',
      nombre: 'Sortija de Sangre Solar',
      set: 'Set de Caballero Carmesí',
      slot: 'ring1',
      rareza: 'épico',
      emoji: '💍',
      icono: 'assets/personaje/icons/crimson_ring_icon.svg',
      capaVisual: null,
      price: 580,
      minLevel: 1,
      maxDurability: 85,
      stats: { fuerza: 5, agilidad: 4, vitalidad: 4, sabiduria: 4, ataque: 6, defensa: 5, critico: 5, esquiva: 3 },
      desc: 'Anillo dorado con rubí tallado que infunde precisión letal.'
    },
    {
      id: 'carmesi_anillo_sello',
      nombre: 'Sello Imperial Carmesí',
      set: 'Set de Caballero Carmesí',
      slot: 'ring2',
      rareza: 'mítico',
      emoji: '💍',
      icono: 'assets/personaje/icons/crimson_ring2_icon.svg',
      capaVisual: null,
      price: 750,
      minLevel: 1,
      maxDurability: 90,
      stats: { fuerza: 5, agilidad: 5, vitalidad: 5, sabiduria: 6, ataque: 8, defensa: 6, critico: 6, esquiva: 4 },
      desc: 'Segunda sortija de la Orden Carmesí reservada para los campeones.'
    }
  ];

  const ITEMS_BY_ID = {};
  ITEMS.forEach((item) => {
    ITEMS_BY_ID[item.id] = item;
  });

  /* --------------------------------------------------------------------------
     AUTO-REGISTRO EN window.GDL_ART.ARTIFACTS
     Mantiene it.icon como emoji corto (para modales/chat de texto) y
     it.icono como ruta SVG (para Mochila y Ranuras Paper Doll).
     -------------------------------------------------------------------------- */
  if (window.GDL_ART && window.GDL_ART.ARTIFACTS) {
    ITEMS.forEach((item) => {
      const canonicalSlot = SLOT_TO_CANONICAL[item.slot] || item.slot;
      window.GDL_ART.ARTIFACTS[item.id] = {
        id: item.id,
        name: item.nombre,
        nombre: item.nombre,
        set: item.set,
        slot: canonicalSlot,
        paperDollSlot: item.slot,
        category: 'gear',
        rarity: rarityToLegacy(item.rareza),
        rareza: item.rareza,
        icon: item.emoji || '⚔️',
        icono: item.icono,
        capaVisual: item.capaVisual,
        price: item.price || 150,
        minLevel: item.minLevel || 1,
        maxDurability: item.maxDurability || 70,
        stats: Object.assign({}, item.stats),
        desc: item.desc
      };
    });
  }

  /* --------------------------------------------------------------------------
     FALLBACK VISUAL PARA ARTIFACTS LEGACY (starter gear y equipo de Asteria)
     -------------------------------------------------------------------------- */
  const FALLBACK_VISUALS_IRON = {
    helm: 'assets/personaje/iron_helmet.svg',
    helmet: 'assets/personaje/iron_helmet.svg',
    pauldrons: 'assets/personaje/iron_shoulders.svg',
    shoulders: 'assets/personaje/iron_shoulders.svg',
    armor: 'assets/personaje/iron_chest.svg',
    chest: 'assets/personaje/iron_chest.svg',
    cuisses: 'assets/personaje/iron_legs.svg',
    legs: 'assets/personaje/iron_legs.svg',
    boots: 'assets/personaje/iron_boots.svg',
    weapon: 'assets/personaje/iron_weapon.svg',
    shield: 'assets/personaje/iron_shield.svg',
    cloak: 'assets/personaje/iron_cape.svg',
    cape: 'assets/personaje/iron_cape.svg'
  };

  const FALLBACK_VISUALS_CRIMSON = {
    helm: 'assets/personaje/crimson_helmet.svg',
    helmet: 'assets/personaje/crimson_helmet.svg',
    pauldrons: 'assets/personaje/crimson_shoulders.svg',
    shoulders: 'assets/personaje/crimson_shoulders.svg',
    armor: 'assets/personaje/crimson_chest.svg',
    chest: 'assets/personaje/crimson_chest.svg',
    cuisses: 'assets/personaje/crimson_legs.svg',
    legs: 'assets/personaje/crimson_legs.svg',
    boots: 'assets/personaje/crimson_boots.svg',
    weapon: 'assets/personaje/crimson_weapon.svg',
    shield: 'assets/personaje/crimson_shield.svg',
    cloak: 'assets/personaje/crimson_cape.svg',
    cape: 'assets/personaje/crimson_cape.svg'
  };

  function getItem(id) {
    if (!id) return null;
    if (ITEMS_BY_ID[id]) return ITEMS_BY_ID[id];
    if (window.GDL_ART && window.GDL_ART.ARTIFACTS && window.GDL_ART.ARTIFACTS[id]) {
      return window.GDL_ART.ARTIFACTS[id];
    }
    return null;
  }

  function getCapaVisual(itemId, slot) {
    if (!itemId) return null;
    const direct = ITEMS_BY_ID[itemId];
    if (direct) {
      return direct.capaVisual || null;
    }
    const legacy = window.GDL_ART && window.GDL_ART.ARTIFACTS && window.GDL_ART.ARTIFACTS[itemId];
    if (legacy && legacy.capaVisual) {
      return legacy.capaVisual;
    }
    const targetSlot = slot || (legacy && legacy.slot);
    if (!targetSlot || !LAYER_MAP[targetSlot]) return null;
    const rarity = legacy ? normalizeRarity(legacy.rareza || legacy.rarity) : 'comun';
    if (rarity === 'epico' || rarity === 'mitico') {
      return FALLBACK_VISUALS_CRIMSON[targetSlot] || null;
    }
    return FALLBACK_VISUALS_IRON[targetSlot] || null;
  }

  return {
    ITEMS,
    ITEMS_BY_ID,
    SLOT_TO_CANONICAL,
    CANONICAL_TO_SLOT,
    LAYER_MAP,
    BASE_LAYERS,
    getItem,
    getCapaVisual,
    normalizeRarity
  };
})();
