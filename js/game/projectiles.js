/*
 * Полёт снарядов: строго вверх, удаление за верхней границей поля.
 * Коллизии обрабатываются в combat.js.
 */
(function (PD) {
  'use strict';

  function update(state, dt) {
    var list = state.projectiles;
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (p.dead) continue;
      p.y -= p.speed * dt;
      if (p.y + p.h < 0) p.dead = true;
    }
  }

  PD.projectiles = { update: update };
})(globalThis.PD = globalThis.PD || {});
