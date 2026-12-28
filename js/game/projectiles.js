/*
 * Полёт снарядов: вверх с лёгким доворотом к цели по X, удаление за верхней границей поля.
 * Доворот ограничен homingSpeed (px/с); если цель погибла — снаряд летит строго вверх.
 * Коллизии обрабатываются в combat.js.
 */
(function (PD) {
  'use strict';

  function update(state, dt) {
    var cfg = PD.config;
    var W = cfg.world.width;
    var homing = cfg.projectile.homingSpeed;
    var list = state.projectiles;
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (p.dead) continue;

      var target = p.target;
      if (target && !target.dead) {
        var targetCx = target.x + target.w / 2;
        var projCx = p.x + p.w / 2;
        var dx = targetCx - projCx;
        var maxStep = homing * dt;
        if (dx > maxStep) dx = maxStep;
        if (dx < -maxStep) dx = -maxStep;
        p.x += dx;
        if (p.x < 0) p.x = 0;
        if (p.x > W - p.w) p.x = W - p.w;
      }

      p.y -= p.speed * dt;
      if (p.y + p.h < 0) p.dead = true;
    }
  }

  PD.projectiles = { update: update };
})(globalThis.PD = globalThis.PD || {});
