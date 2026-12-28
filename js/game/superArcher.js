/*
 * Суперлучник (игрок): движение влево-вправо по своей линии к позиции указателя
 * и автоматическая стрельба вверх по ближайшему к линии обороны объекту в колонне.
 */
(function (PD) {
  'use strict';

  function fireInterval(state) {
    var cfg = PD.config;
    var mult = state.modifiers.superArcher.fireRateMultiplier;
    if (!(mult > 0)) mult = 1; // защита от нулевых/отрицательных значений
    return Math.max(cfg.minFireInterval, cfg.superArcher.baseInterval / mult);
  }

  function update(state, dt) {
    var cfg = PD.config;
    var sa = state.superArcher;
    var control = state.control;

    // Движение к цели ввода (сам не бежит, X зажат в границах поля).
    if (control && control.active && control.targetX !== null && control.targetX !== undefined) {
      var desired = control.targetX - sa.w / 2;
      if (desired < cfg.superArcher.minX) desired = cfg.superArcher.minX;
      if (desired > cfg.superArcher.maxX) desired = cfg.superArcher.maxX;
      var maxStep = cfg.superArcher.followSpeed * dt;
      var dx = desired - sa.x;
      if (dx > maxStep) dx = maxStep;
      if (dx < -maxStep) dx = -maxStep;
      sa.x += dx;
      if (sa.x < cfg.superArcher.minX) sa.x = cfg.superArcher.minX;
      if (sa.x > cfg.superArcher.maxX) sa.x = cfg.superArcher.maxX;
    }

    // Автострельба вверх.
    if (sa.fireCooldown > 0) sa.fireCooldown -= dt;
    if (sa.fireCooldown <= 0) {
      var laneX = sa.x + sa.w / 2;
      var target = PD.targeting.pickTarget(state, laneX);
      if (target) {
        var pw = cfg.projectile.w;
        var ph = cfg.projectile.h;
        state.projectiles.push(PD.entities.createProjectile({
          owner: 'superArcher',
          x: laneX - pw / 2,
          y: sa.y - ph,
          speed: cfg.superArcher.projectileSpeed,
          damage: 1,
          target: target
        }));
        sa.fireCooldown = fireInterval(state);
      } else {
        sa.fireCooldown = 0;
      }
    }
  }

  PD.superArcher = { update: update, fireInterval: fireInterval };
})(globalThis.PD = globalThis.PD || {});
