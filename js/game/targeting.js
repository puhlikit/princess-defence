/*
 * Выбор цели для стрелка (Суперлучник или союзник).
 * Колонна = горизонтальная проекция стрелка +- laneHalfWidth.
 * Цель — объект (монстр или цель: бокс/колба), пересекающий колонну,
 * ближайший к линии обороны (самый нижний, первый на пути снаряда вверх).
 */
(function (PD) {
  'use strict';

  function overlapsLane(obj, laneCenterX) {
    var hw = PD.config.laneHalfWidth;
    return obj.x < laneCenterX + hw && obj.x + obj.w > laneCenterX - hw;
  }

  function pickTarget(state, laneCenterX) {
    var lineY = PD.config.defenseLineY;
    var best = null;
    var bestBottom = -Infinity;
    var lists = [state.monsters, state.targets];
    for (var l = 0; l < lists.length; l++) {
      var list = lists[l];
      for (var i = 0; i < list.length; i++) {
        var obj = list[i];
        if (obj.dead) continue;
        var bottom = obj.y + obj.h;
        if (bottom > lineY + 0.5) continue;
        if (!overlapsLane(obj, laneCenterX)) continue;
        if (bottom > bestBottom) {
          bestBottom = bottom;
          best = obj;
        }
      }
    }
    return best;
  }

  PD.targeting = { pickTarget: pickTarget, overlapsLane: overlapsLane };
})(globalThis.PD = globalThis.PD || {});
