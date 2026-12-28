/*
 * Цели на пути: клетка с союзником ('cage'), бокс с прокачкой ('upgradeBox')
 * и колба с грифоном ('flask').
 * Клетки/боксы приходят из плана волны, колба — по отдельному таймеру (вне волн).
 * Неразбитые удаляются сразу при достижении линии обороны с эффектом «не успел»
 * и уведомлением, без штрафа.
 */
(function (PD) {
  'use strict';

  function missText(cfg, kind) {
    if (kind === 'cage') return cfg.notices.texts.cageMissed;
    if (kind === 'upgradeBox') return cfg.notices.texts.upgradeBoxMissed;
    return cfg.notices.texts.flaskMissed;
  }

  function hasFlask(state) {
    for (var i = 0; i < state.targets.length; i++) {
      var t = state.targets[i];
      if (!t.dead && t.kind === 'flask') return true;
    }
    return false;
  }

  // Колба с грифоном не привязана к волне: спавн раз в 25–35 с, не чаще одной на экране.
  function updateFlaskSpawn(state, dt) {
    var cfg = PD.config;
    state.flaskTimer -= dt;
    if (state.flaskTimer > 0) return;
    if (hasFlask(state)) {
      state.flaskTimer = 0; // ждём, пока экран освободится
      return;
    }
    state.targets.push(PD.entities.createFlask(cfg.flask.spawnX));
    state.flaskTimer = cfg.flask.spawnMin + Math.random() * (cfg.flask.spawnMax - cfg.flask.spawnMin);
  }

  function update(state, dt) {
    var cfg = PD.config;
    var lineY = cfg.defenseLineY;

    updateFlaskSpawn(state, dt);

    var list = state.targets;
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      if (t.dead) continue;
      t.y += t.speed * dt;
      if (t.y + t.h >= lineY) {
        t.dead = true;
        PD.effects.add(state, 'miss', t.x + t.w / 2, lineY, cfg.effects.missTtl, { targetKind: t.kind });
        PD.notices.add(state, missText(cfg, t.kind));
      }
    }
  }

  PD.targets = { update: update, updateFlaskSpawn: updateFlaskSpawn, hasFlask: hasFlask };
})(globalThis.PD = globalThis.PD || {});
