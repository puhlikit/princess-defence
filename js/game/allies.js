/*
 * Союзники: типы «маг» (mage), «стрелок» (shooter), «метатель копий» (javelin).
 * Стоят в «кучке» на слотах, сами стреляют по ближайшему к линии обороны объекту
 * в своей колонне. Маг бьёт по площади (aoeRadius), стрелок и метатель копий
 * механически одинаковы.
 */
(function (PD) {
  'use strict';

  function fireInterval(state, type) {
    var cfg = PD.config;
    var mult = state.modifiers.ally.fireRateMultiplier;
    if (!(mult > 0)) mult = 1; // защита от нулевых/отрицательных значений
    return Math.max(cfg.minFireInterval, cfg.allies.types[type].baseInterval / mult);
  }

  // Куча следует за Суперлучником: якорь догоняет его центр с задержкой,
  // союзники держат относительные смещения слотов вокруг якоря.
  function updateCluster(state, dt) {
    var cfg = PD.config;
    var sa = state.superArcher;
    var slots = cfg.allies.slots;

    // Полуширина кучи (макс. смещение слота + полуширина союзника) и границы якоря.
    var half = 0;
    for (var s = 0; s < slots.length; s++) {
      var a = Math.abs(slots[s].dx);
      if (a > half) half = a;
    }
    half += cfg.allies.w / 2;
    var minX = cfg.allies.clusterMargin + half;
    var maxX = cfg.world.width - cfg.allies.clusterMargin - half;
    if (maxX < minX) { minX = maxX = cfg.world.width / 2; }

    var target = sa.x + sa.w / 2;
    if (target < minX) target = minX;
    if (target > maxX) target = maxX;

    var maxStep = cfg.allies.clusterFollowSpeed * dt;
    var dx = target - state.clusterX;
    if (dx > maxStep) dx = maxStep;
    if (dx < -maxStep) dx = -maxStep;
    state.clusterX += dx;
    if (state.clusterX < minX) state.clusterX = minX;
    if (state.clusterX > maxX) state.clusterX = maxX;

    for (var i = 0; i < state.allies.length; i++) {
      var ally = state.allies[i];
      var slot = slots[ally.slot];
      ally.x = state.clusterX + slot.dx - ally.w / 2;
      ally.y = slot.y;
    }
  }

  function update(state, dt) {
    var cfg = PD.config;

    updateCluster(state, dt);

    var list = state.allies;
    for (var i = 0; i < list.length; i++) {
      var ally = list[i];
      if (ally.fireCooldown > 0) ally.fireCooldown -= dt;
      if (ally.fireCooldown > 0) continue;

      var laneX = ally.x + ally.w / 2;
      var target = PD.targeting.pickTarget(state, laneX);
      if (!target) {
        ally.fireCooldown = 0;
        continue;
      }

      var typeCfg = cfg.allies.types[ally.type];
      var pw = cfg.projectile.w;
      var ph = cfg.projectile.h;
      state.projectiles.push(PD.entities.createProjectile({
        owner: 'ally',
        allyType: ally.type,
        x: laneX - pw / 2,
        y: ally.y - ph,
        speed: typeCfg.projectileSpeed,
        damage: 1,
        aoeRadius: typeCfg.aoeRadius,
        target: target
      }));
      ally.fireCooldown = fireInterval(state, ally.type);
    }
  }

  function findFreeSlot(state) {
    var slots = PD.config.allies.slots;
    var used = {};
    for (var i = 0; i < state.allies.length; i++) used[state.allies[i].slot] = true;
    for (var s = 0; s < slots.length; s++) {
      if (!used[s]) return s;
    }
    return -1;
  }

  function pickRandomType() {
    var weights = PD.config.allies.typeWeights;
    var types = Object.keys(weights);
    var total = 0;
    var i;
    for (i = 0; i < types.length; i++) total += weights[types[i]];
    var r = Math.random() * total;
    for (i = 0; i < types.length; i++) {
      r -= weights[types[i]];
      if (r <= 0) return types[i];
    }
    return types[types.length - 1];
  }

  // Вернуть созданного союзника или null, если свободных слотов нет.
  function addAlly(state, type) {
    var slot = findFreeSlot(state);
    if (slot < 0) return null;
    var ally = PD.entities.createAlly(type, slot, state.clusterX);
    state.allies.push(ally);
    state.stats.alliesRecruited += 1;
    return ally;
  }

  function removeAlly(state, ally) {
    var idx = state.allies.indexOf(ally);
    if (idx >= 0) state.allies.splice(idx, 1);
  }

  // Ближайший по X живой союзник (мясной щит: не обязательно на вертикали гоблина).
  function nearestAllyByX(state, x) {
    var best = null;
    var bestDist = Infinity;
    for (var i = 0; i < state.allies.length; i++) {
      var a = state.allies[i];
      var d = Math.abs(a.x + a.w / 2 - x);
      if (d < bestDist) {
        bestDist = d;
        best = a;
      }
    }
    return best;
  }

  PD.allies = {
    update: update,
    updateCluster: updateCluster,
    fireInterval: fireInterval,
    findFreeSlot: findFreeSlot,
    pickRandomType: pickRandomType,
    addAlly: addAlly,
    removeAlly: removeAlly,
    nearestAllyByX: nearestAllyByX
  };
})(globalThis.PD = globalThis.PD || {});
