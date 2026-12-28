/*
 * Шаг симуляции. Порядок систем зафиксирован:
 * волны -> Суперлучник -> союзники -> снаряды -> монстры -> цели ->
 * бой -> эффекты -> чистка -> конец волны -> конец забега (катсцена).
 */
(function (PD) {
  'use strict';

  function cleanup(state) {
    filterInPlace(state.monsters, function (o) { return !o.dead; });
    filterInPlace(state.targets, function (o) { return !o.dead; });
    filterInPlace(state.projectiles, function (o) { return !o.dead; });
  }

  function filterInPlace(list, keep) {
    var w = 0;
    for (var i = 0; i < list.length; i++) {
      if (keep(list[i])) list[w++] = list[i];
    }
    list.length = w;
  }

  function update(state, dt) {
    if (state.phase === 'playing') {
      state.time += dt;

      PD.waves.update(state, dt);
      PD.superArcher.update(state, dt);
      PD.allies.update(state, dt);
      PD.projectiles.update(state, dt);
      PD.enemies.update(state, dt);
      PD.targets.update(state, dt);
      PD.combat.resolve(state);
      PD.notices.update(state, dt);
      PD.effects.update(state, dt);
      cleanup(state);
      PD.waves.checkComplete(state);

      if (state.superArcher.hp <= 0) PD.cutscene.start(state);
      return;
    }

    if (state.phase === 'cutscene') {
      PD.cutscene.update(state, dt);
    }
    // фаза 'gameover': симуляция стоит
  }

  PD.update = { update: update };
})(globalThis.PD = globalThis.PD || {});
