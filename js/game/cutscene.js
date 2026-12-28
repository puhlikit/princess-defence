/*
 * Катсцена: Суперлучник пал — монстры сходятся к принцессе, хватают её
 * и уносят вверх за экран. Таймлайн — чистая функция от времени катсцены.
 * После duration фаза переходит в 'gameover'.
 */
(function (PD) {
  'use strict';

  // Точки «захвата» относительно центра принцессы (для до трёх монстров).
  var GRAB_OFFSETS = [
    { x: -42, y: 6 },
    { x: 42, y: 6 },
    { x: 0, y: -46 }
  ];

  function easeOut(p) {
    return 1 - (1 - p) * (1 - p);
  }

  function smoothstep(p) {
    return p * p * (3 - 2 * p);
  }

  function start(state) {
    if (state.phase === 'cutscene') return;
    var cfg = PD.config;
    var princess = state.princess;
    var pcx = princess.x + princess.w / 2;
    var pcy = princess.y + princess.h / 2;

    // Берём до трёх живых монстров с поля; если их меньше — добавляем «статистов»-гоблинов.
    var sources = [];
    var monsters = state.monsters.slice();
    for (var i = 0; i < monsters.length && sources.length < GRAB_OFFSETS.length; i++) {
      var m = monsters[i];
      if (m.dead) continue;
      sources.push({ kind: m.kind, x: m.x, y: m.y, w: m.w, h: m.h });
    }
    var g = cfg.goblin;
    var k = 0;
    while (sources.length < GRAB_OFFSETS.length) {
      sources.push({ kind: 'goblin', x: 50 + k * 160, y: 180 + k * 70, w: g.w, h: g.h });
      k += 1;
    }

    var movers = [];
    for (var j = 0; j < sources.length; j++) {
      var s = sources[j];
      movers.push({
        kind: s.kind, w: s.w, h: s.h,
        fromX: s.x, fromY: s.y,
        grabX: pcx + GRAB_OFFSETS[j].x - s.w / 2,
        grabY: pcy + GRAB_OFFSETS[j].y - s.h / 2,
        x: s.x, y: s.y
      });
    }

    state.phase = 'cutscene';
    state.cutscene = {
      t: 0,
      duration: cfg.cutscene.duration,
      approachTime: cfg.cutscene.approachTime,
      grabHoldUntil: cfg.cutscene.grabHoldUntil,
      movers: movers,
      princessStartY: princess.y,
      princess: { x: princess.x, y: princess.y, w: princess.w, h: princess.h }
    };
    state.projectiles.length = 0;
  }

  function update(state, dt) {
    var cs = state.cutscene;
    if (!cs) return;
    cs.t += dt;
    var t = cs.t;

    var approach = cs.approachTime > 0 ? Math.min(1, t / cs.approachTime) : 1;
    var approachE = easeOut(approach);

    var carryDur = Math.max(0.001, cs.duration - cs.grabHoldUntil);
    var carryP = Math.max(0, Math.min(1, (t - cs.grabHoldUntil) / carryDur));
    var carryE = smoothstep(carryP);
    var carryOffset = -(cs.princessStartY + 140) * carryE; // принцесса уходит за верх экрана

    for (var i = 0; i < cs.movers.length; i++) {
      var m = cs.movers[i];
      m.x = m.fromX + (m.grabX - m.fromX) * approachE;
      m.y = m.fromY + (m.grabY - m.fromY) * approachE + carryOffset;
    }
    cs.princess.y = cs.princessStartY + carryOffset;

    if (t >= cs.duration) {
      state.phase = 'gameover';
    }
  }

  PD.cutscene = { start: start, update: update };
})(globalThis.PD = globalThis.PD || {});
