/*
 * Монстры: гоблины и боссы.
 * Гоблин спускается вниз, при достижении линии обороны бьёт ближайшего по X
 * живого союзника (мясной щит), а если союзников нет — Суперлучника; после удара исчезает.
 * Босс у линии остаётся и бьёт с интервалом; Суперлучника убивает с одного удара.
 */
(function (PD) {
  'use strict';

  function strike(state, monster) {
    var cfg = PD.config;
    var cx = monster.x + monster.w / 2;

    var ally = PD.allies.nearestAllyByX(state, cx);
    if (ally) {
      PD.allies.removeAlly(state, ally);
      PD.effects.add(state, 'allyDown', ally.x + ally.w / 2, ally.y + ally.h / 2, cfg.effects.unitTtl);
      return;
    }

    var sa = state.superArcher;
    if (monster.isBoss) sa.hp = 0;                                        // босс убивает с одного удара
    else sa.hp = Math.max(0, sa.hp - cfg.goblin.superArcherDamage);       // обычный гоблин снимает 1 HP
    PD.effects.add(state, 'archerHit', sa.x + sa.w / 2, sa.y + sa.h / 2, cfg.effects.unitTtl);
  }

  function update(state, dt) {
    var cfg = PD.config;
    var lineY = cfg.defenseLineY;
    var list = state.monsters;
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.dead) continue;

      if (m.isBoss && m.atLine) {
        m.attackCooldown -= dt;
        if (m.attackCooldown <= 0) {
          strike(state, m);
          m.attackCooldown = m.attackInterval;
        }
        continue;
      }

      m.y += m.speed * dt;
      if (m.y + m.h >= lineY) {
        if (m.isBoss) {
          m.y = lineY - m.h;
          m.atLine = true;
          strike(state, m);
          m.attackCooldown = m.attackInterval;
        } else {
          strike(state, m);
          m.dead = true;
        }
      }
    }
  }

  PD.enemies = { update: update, strike: strike };
})(globalThis.PD = globalThis.PD || {});
