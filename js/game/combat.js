/*
 * Бой: коллизии снаряд<->объект, урон, смерть, счётчик убийств, награды.
 * Снаряд бьёт первый объект на пути (самый нижний из пересечённых) и исчезает.
 * Коллизии — по хитбоксу снаряда (шире визуала).
 * Маг (aoeRadius > 0) дополнительно наносит урон всем монстрам в радиусе от точки попадания.
 */
(function (PD) {
  'use strict';

  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // Хитбокс снаряда шире визуала: центрированный прямоугольник hitboxW x hitboxH.
  function hitRectOf(p) {
    var hw = p.hitboxW || p.w;
    var hh = p.hitboxH || p.h;
    return { x: p.x - (hw - p.w) / 2, y: p.y - (hh - p.h) / 2, w: hw, h: hh };
  }

  function findHit(state, projectile) {
    var rect = hitRectOf(projectile);
    var best = null;
    var bestBottom = -Infinity;
    var lists = [state.monsters, state.targets];
    for (var l = 0; l < lists.length; l++) {
      var list = lists[l];
      for (var i = 0; i < list.length; i++) {
        var obj = list[i];
        if (obj.dead) continue;
        if (!overlap(rect, obj)) continue;
        var bottom = obj.y + obj.h;
        if (bottom > bestBottom) {
          bestBottom = bottom;
          best = obj;
        }
      }
    }
    return best;
  }

  // Клетка с союзником: разбита — в кучу идёт союзник того типа, что сидел в клетке.
  function onCageBroken(state, cage) {
    var cfg = PD.config;
    var type = cage.allyType || PD.allies.pickRandomType();
    var placed = PD.allies.addAlly(state, type);
    if (placed) {
      PD.effects.add(state, 'allyJoin', placed.x + placed.w / 2, placed.y + placed.h / 2, cfg.effects.unitTtl, {
        allyType: type
      });
      PD.notices.add(state, PD.notices.allyGotText(type));
      return;
    }
    // Все слоты кучи заняты — +1 HP Суперлучникy (потолок maxHp).
    var sa = state.superArcher;
    if (sa.hp < sa.maxHp) {
      sa.hp += 1;
      PD.effects.add(state, 'heal', sa.x + sa.w / 2, sa.y - 6, cfg.effects.healTtl);
      PD.notices.add(state, cfg.notices.texts.heal);
    }
  }

  // Бокс с прокачкой: глобальный множитель атакспида (Суперлучник + все союзники), потолок ×3.0.
  function onUpgradeBoxBroken(state, box) {
    var cfg = PD.config;
    var mods = state.modifiers;
    var cap = cfg.upgrade.fireRateCap;
    var step = cfg.upgrade.fireRateStep;
    mods.superArcher.fireRateMultiplier = Math.min(cap, mods.superArcher.fireRateMultiplier * step);
    mods.ally.fireRateMultiplier = Math.min(cap, mods.ally.fireRateMultiplier * step);
    var mult = mods.superArcher.fireRateMultiplier;
    PD.effects.add(state, 'upgrade', box.x + box.w / 2, box.y + box.h / 2, cfg.effects.unitTtl);
    PD.notices.add(state, PD.notices.upgradeGotText(mult));
  }

  function applyDamage(state, obj, amount) {
    if (obj.dead) return;
    obj.hp -= amount;
    if (obj.hp > 0) return;
    obj.hp = 0;
    obj.dead = true;
    if (obj.kind === 'cage') onCageBroken(state, obj);
    else if (obj.kind === 'upgradeBox') onUpgradeBoxBroken(state, obj);
    else if (obj.kind === 'flask') PD.griffin.trigger(state);
    else state.stats.kills += 1;
  }

  function explode(state, projectile, hitObj) {
    var cfg = PD.config;
    var cx = hitObj.x + hitObj.w / 2;
    var cy = hitObj.y + hitObj.h / 2;
    var r = projectile.aoeRadius;
    PD.effects.add(state, 'explosion', cx, cy, cfg.effects.explosionTtl, { radius: r });

    var monsters = state.monsters.slice();
    for (var i = 0; i < monsters.length; i++) {
      var m = monsters[i];
      if (m === hitObj || m.dead) continue;
      var dx = (m.x + m.w / 2) - cx;
      var dy = (m.y + m.h / 2) - cy;
      if (dx * dx + dy * dy <= r * r) applyDamage(state, m, 1);
    }
  }

  function resolve(state) {
    var list = state.projectiles;
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (p.dead) continue;
      var hit = findHit(state, p);
      if (!hit) continue;
      p.dead = true;
      applyDamage(state, hit, p.damage);
      if (p.aoeRadius > 0) explode(state, p, hit);
    }
  }

  PD.combat = { resolve: resolve, applyDamage: applyDamage, overlap: overlap, hitRectOf: hitRectOf };
})(globalThis.PD = globalThis.PD || {});
