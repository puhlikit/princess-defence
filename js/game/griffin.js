/*
 * Грифон (из разбитой колбы): убивает только монстров из state.monsters
 * на момент срабатывания эффекта. Очередь спавна волны не трогает,
 * боксы/колбы и союзники не затрагиваются. Эффект одноразовый, чисто визуальный маркер.
 */
(function (PD) {
  'use strict';

  function trigger(state) {
    var cfg = PD.config;

    // Снимок списка монстров на момент эффекта.
    var monsters = state.monsters.slice();
    for (var i = 0; i < monsters.length; i++) {
      var m = monsters[i];
      if (m.dead) continue;
      m.hp = 0;
      m.dead = true;
      state.stats.kills += 1;
    }

    PD.effects.add(state, 'griffin', cfg.world.width, cfg.griffin.y, cfg.griffin.effectTtl, {
      size: cfg.griffin.size
    });
    PD.notices.add(state, cfg.notices.texts.griffin);
  }

  PD.griffin = { trigger: trigger };
})(globalThis.PD = globalThis.PD || {});
