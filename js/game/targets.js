/*
 * Цели на пути: бокс с юнитом ('box') и колба с грифоном ('flask').
 * Спускаются вниз; неразбитые удаляются сразу при достижении линии обороны
 * и оставляют визуальный эффект «не успел» (state.effects), без штрафа.
 */
(function (PD) {
  'use strict';

  function update(state, dt) {
    var cfg = PD.config;
    var lineY = cfg.defenseLineY;
    var list = state.targets;
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      if (t.dead) continue;
      t.y += t.speed * dt;
      if (t.y + t.h >= lineY) {
        t.dead = true;
        PD.effects.add(state, 'miss', t.x + t.w / 2, lineY, cfg.effects.missTtl, { targetKind: t.kind });
        PD.notices.add(state, t.kind === 'box' ? cfg.notices.texts.boxMissed : cfg.notices.texts.flaskMissed);
      }
    }
  }

  PD.targets = { update: update };
})(globalThis.PD = globalThis.PD || {});
