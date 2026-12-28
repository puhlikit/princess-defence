/*
 * Эффекты — чисто визуальные маркеры с временем жизни (state.effects).
 * В коллизиях, выборе цели и завершении волны не участвуют.
 * kind: 'miss' | 'explosion' | 'heal' | 'allyDown' | 'archerHit' | 'allyJoin' | 'griffin'
 */
(function (PD) {
  'use strict';

  function add(state, kind, x, y, ttl, extra) {
    var fx = { kind: kind, x: x, y: y, ttl: ttl, maxTtl: ttl };
    if (extra) {
      for (var k in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, k)) fx[k] = extra[k];
      }
    }
    state.effects.push(fx);
    return fx;
  }

  function update(state, dt) {
    var list = state.effects;
    for (var i = list.length - 1; i >= 0; i--) {
      list[i].ttl -= dt;
      if (list[i].ttl <= 0) list.splice(i, 1);
    }
  }

  PD.effects = { add: add, update: update };
})(globalThis.PD = globalThis.PD || {});
