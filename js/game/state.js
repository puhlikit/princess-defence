/*
 * Состояние забега: создание и сброс. Фазы: 'playing' -> 'cutscene' -> 'gameover'.
 * state.modifiers хранит множители скорости стрельбы (копия из config.js);
 * прокачка этапа 2 будет менять именно их.
 */
(function (PD) {
  'use strict';

  function createControl() {
    return { active: false, targetX: null };
  }

  function create() {
    var cfg = PD.config;
    return {
      phase: 'playing',
      time: 0,                 // время забега (только фаза playing)
      wave: 1,
      waveState: { phase: 'pause', timer: cfg.waves.firstDelay, plan: [], index: 0, elapsed: 0 },
      monsters: [],
      targets: [],
      allies: [],
      projectiles: [],
      effects: [],
      notices: [],
      noticeSeq: 0,            // счётчик id уведомлений (для DOM-тостов)
      clusterX: cfg.superArcher.startX + cfg.superArcher.w / 2, // якорь «кучки» союзников
      princess: PD.entities.createPrincess(),
      superArcher: PD.entities.createSuperArcher(),
      stats: { kills: 0, alliesRecruited: 0 },
      bossRepeats: { goblinKing: 0, dragon: 0 },
      // Таймер спавна колбы с грифоном (не привязан к волне): первый — случайно 25–35 с.
      flaskTimer: cfg.flask.spawnMin + Math.random() * (cfg.flask.spawnMax - cfg.flask.spawnMin),
      modifiers: {
        superArcher: { fireRateMultiplier: cfg.fireRate.superArcher },
        ally: { fireRateMultiplier: cfg.fireRate.ally }
      },
      control: createControl(),
      cutscene: null
    };
  }

  // Сброс на месте: тот же объект state и тот же control (на него ссылается ввод).
  function reset(state) {
    var fresh = create();
    var control = state.control;
    var keys = Object.keys(state);
    var i;
    for (i = 0; i < keys.length; i++) delete state[keys[i]];
    keys = Object.keys(fresh);
    for (i = 0; i < keys.length; i++) state[keys[i]] = fresh[keys[i]];
    state.control = control;
    control.active = false;
    control.targetX = null;
    return state;
  }

  PD.state = { create: create, reset: reset };
})(globalThis.PD = globalThis.PD || {});
