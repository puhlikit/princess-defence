/*
 * Фабрики сущностей. Все сущности — простые объекты:
 * x, y — левый верхний угол; w, h — размеры; dead — флаг удаления.
 */
(function (PD) {
  'use strict';

  function cfg() { return PD.config; }

  function createPrincess() {
    var c = cfg().princess;
    return { kind: 'princess', x: c.x, y: c.y, w: c.w, h: c.h };
  }

  function createSuperArcher() {
    var c = cfg().superArcher;
    return {
      kind: 'superArcher',
      x: c.startX, y: c.y, w: c.w, h: c.h,
      hp: c.startHp, maxHp: c.maxHp,
      fireCooldown: 0
    };
  }

  // clusterX — текущий центр «кучки»; союзник встаёт на слот относительно него.
  function createAlly(type, slotIndex, clusterX) {
    var c = cfg().allies;
    var slot = c.slots[slotIndex];
    return {
      kind: 'ally',
      type: type,
      slot: slotIndex,
      x: clusterX + slot.dx - c.w / 2, y: slot.y, w: c.w, h: c.h,
      hp: 1, maxHp: 1,
      fireCooldown: 0
    };
  }

  // hp — HP гоблина по ступеням волны (см. waves.goblinHpForWave); по умолчанию базовое.
  function createGoblin(x, speed, hp) {
    var c = cfg().goblin;
    var maxHp = hp || c.hp;
    return {
      kind: 'goblin', isBoss: false,
      x: x, y: -c.h, w: c.w, h: c.h,
      hp: maxHp, maxHp: maxHp,
      speed: speed,
      dead: false
    };
  }

  // kind: 'goblinKing' | 'dragon'; repeats — сколько раз этот тип босса уже появлялся.
  // Рост мультипликативный: HP x 1.4^k за каждый повтор типа.
  function createBoss(kind, x, repeats) {
    var c = cfg().bosses[kind];
    var hp = Math.round(c.hp * Math.pow(cfg().bosses.hpGrowthFactor, repeats));
    return {
      kind: kind, isBoss: true,
      x: x, y: -c.h, w: c.w, h: c.h,
      hp: hp, maxHp: hp,
      speed: c.speed,
      attackInterval: c.attackInterval,
      attackCooldown: 0,
      atLine: false,
      dead: false
    };
  }

  // Клетка с союзником: allyType выбирается при спавне (веса в config.allies.typeWeights).
  function createCage(x, allyType) {
    var c = cfg().cage;
    return {
      kind: 'cage',
      x: x, y: -c.h, w: c.w, h: c.h,
      hp: c.hp, maxHp: c.hp,
      speed: c.speed,
      allyType: allyType || null,
      dead: false
    };
  }

  // Бокс с прокачкой атакспида.
  function createUpgradeBox(x) {
    var c = cfg().upgradeBox;
    return { kind: 'upgradeBox', x: x, y: -c.h, w: c.w, h: c.h, hp: c.hp, maxHp: c.hp, speed: c.speed, dead: false };
  }

  function createFlask(x) {
    var c = cfg().flask;
    return { kind: 'flask', x: x, y: -c.h, w: c.w, h: c.h, hp: c.hp, maxHp: c.hp, speed: c.speed, dead: false };
  }

  // spec: { owner, allyType, x, y, speed, damage, aoeRadius, target }
  // target — для лёгкого доворота снаряда (projectiles.js); хитбокс шире визуала.
  function createProjectile(spec) {
    var p = cfg().projectile;
    return {
      kind: 'projectile',
      owner: spec.owner,
      allyType: spec.allyType || null,
      x: spec.x, y: spec.y, w: p.w, h: p.h,
      hitboxW: p.hitboxW,
      hitboxH: p.hitboxH,
      speed: spec.speed,
      damage: spec.damage,
      aoeRadius: spec.aoeRadius || 0,
      target: spec.target || null,
      dead: false
    };
  }

  PD.entities = {
    createPrincess: createPrincess,
    createSuperArcher: createSuperArcher,
    createAlly: createAlly,
    createGoblin: createGoblin,
    createBoss: createBoss,
    createCage: createCage,
    createUpgradeBox: createUpgradeBox,
    createFlask: createFlask,
    createProjectile: createProjectile
  };
})(globalThis.PD = globalThis.PD || {});
