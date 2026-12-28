/*
 * Волны: пауза -> спавн по расписанию -> волна завершена (очередь пуста и нет
 * монстров/целей на поле) -> пауза -> следующая волна.
 * Каждая 5-я волна — босс: 5 -> огромный гоблин (goblinKing), 10 -> дракон (dragon), 15 -> снова гоблин...
 */
(function (PD) {
  'use strict';

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function isBossWave(n) {
    return n % PD.config.waves.bossEvery === 0;
  }

  function bossKindForWave(n) {
    var cycle = n / PD.config.waves.bossEvery; // 1, 2, 3, ...
    return (cycle % 2 === 1) ? 'goblinKing' : 'dragon';
  }

  function randomX(width) {
    var cfg = PD.config;
    var min = cfg.waves.spawnMarginX;
    var max = cfg.world.width - cfg.waves.spawnMarginX - width;
    if (max < min) max = min;
    return rand(min, max);
  }

  function byTime(a, b) {
    return a.t - b.t;
  }

  // План волны: массив { t, kind, x }. kind: 'goblin' | 'cage' | 'upgradeBox' | 'goblinKing' | 'dragon'.
  // Колба с грифоном в план волны не входит (отдельный таймер в targets.js).
  function buildPlan(state, n) {
    var cfg = PD.config;
    var w = cfg.waves;
    var items = [];
    var i;

    if (isBossWave(n)) {
      var bossKind = bossKindForWave(n);
      items.push({ t: w.bossSpawnT, kind: bossKind, x: randomX(cfg.bosses[bossKind].w) });
      var gt = w.bossSpawnT + 1.0;
      for (i = 0; i < w.bossWaveGoblins; i++) {
        items.push({ t: gt + i * w.bossWaveGoblinInterval, kind: 'goblin', x: randomX(cfg.goblin.w) });
      }
      for (i = 0; i < w.bossWaveCages; i++) {
        items.push({ t: gt + 0.5 + i * 1.5, kind: 'cage', x: randomX(cfg.cage.w) });
      }
      if (Math.random() < w.upgradeBoxChance) {
        items.push({ t: gt + 1.2, kind: 'upgradeBox', x: randomX(cfg.upgradeBox.w) });
      }
      items.sort(byTime);
      return items;
    }

    var count = w.goblinBaseCount + w.goblinPerWave * (n - 1);
    var interval = Math.max(w.spawnIntervalMin, w.spawnIntervalBase - w.spawnIntervalDecay * (n - 1));
    var t = 0;
    for (i = 0; i < count; i++) {
      if (i > 0) t += interval * (1 + rand(-w.spawnJitter, w.spawnJitter));
      items.push({ t: t, kind: 'goblin', x: randomX(cfg.goblin.w) });
    }

    var total = Math.max(t, 1);
    var cageCount = n >= w.cageLateFromWave ? w.cageCountLate : w.cageCountEarly;
    for (i = 0; i < cageCount; i++) {
      items.push({ t: rand(0.4, total), kind: 'cage', x: randomX(cfg.cage.w) });
    }
    if (Math.random() < w.upgradeBoxChance) {
      items.push({ t: rand(0.4, total), kind: 'upgradeBox', x: randomX(cfg.upgradeBox.w) });
    }

    items.sort(byTime);
    return items;
  }

  // HP обычного гоблина по ступеням: волны 1–3 -> 1, 4–6 -> 2, 7–9 -> 3, 10–12 -> 4, ...
  function goblinHpForWave(n) {
    return 1 + Math.floor((n - 1) / 3);
  }

  function spawnItem(state, item) {
    var cfg = PD.config;
    if (item.kind === 'goblin') {
      var speed = Math.min(cfg.goblin.maxSpeed, cfg.goblin.speed + cfg.goblin.speedPerWave * (state.wave - 1));
      state.monsters.push(PD.entities.createGoblin(item.x, speed, goblinHpForWave(state.wave)));
    } else if (item.kind === 'cage') {
      // Тип союзника выбирается при спавне и виден в клетке.
      state.targets.push(PD.entities.createCage(item.x, PD.allies.pickRandomType()));
    } else if (item.kind === 'upgradeBox') {
      state.targets.push(PD.entities.createUpgradeBox(item.x));
    } else {
      // Босс: HP растёт с каждым повторным появлением этого типа.
      var repeats = state.bossRepeats[item.kind] || 0;
      state.bossRepeats[item.kind] = repeats + 1;
      state.monsters.push(PD.entities.createBoss(item.kind, item.x, repeats));
    }
  }

  function update(state, dt) {
    var ws = state.waveState;

    if (ws.phase === 'pause') {
      ws.timer -= dt;
      if (ws.timer <= 0) {
        ws.plan = buildPlan(state, state.wave);
        ws.index = 0;
        ws.elapsed = 0;
        ws.phase = 'active';
      }
      return;
    }

    ws.elapsed += dt;
    while (ws.index < ws.plan.length && ws.plan[ws.index].t <= ws.elapsed) {
      spawnItem(state, ws.plan[ws.index]);
      ws.index += 1;
    }
  }

  // Волну держат монстры, клетки и боксы прокачки; колба с грифоном волну не держит.
  function waveTargetsRemain(state) {
    var list = state.targets;
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      if (t.dead) continue;
      if (t.kind === 'flask') continue;
      return true;
    }
    return false;
  }

  // Вызывается после чистки списков: effects, уведомления и снаряды в полёте волну не держат.
  function checkComplete(state) {
    var ws = state.waveState;
    if (ws.phase !== 'active') return false;
    if (ws.index < ws.plan.length) return false;
    if (state.monsters.length > 0 || waveTargetsRemain(state)) return false;

    state.wave += 1;
    ws.phase = 'pause';
    ws.timer = PD.config.waves.intermission;
    ws.plan = [];
    ws.index = 0;
    ws.elapsed = 0;
    return true;
  }

  PD.waves = {
    update: update,
    checkComplete: checkComplete,
    buildPlan: buildPlan,
    goblinHpForWave: goblinHpForWave,
    waveTargetsRemain: waveTargetsRemain,
    isBossWave: isBossWave,
    bossKindForWave: bossKindForWave
  };
})(globalThis.PD = globalThis.PD || {});
