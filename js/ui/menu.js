/*
 * Меню и пауза: стартовый экран, кнопка «Пауза» в HUD и оверлей паузы.
 * Управляет только фазой state.phase ('menu' | 'pause' | 'playing')
 * и видимостью оверлеев; игровую логику (js/game/*) не трогает.
 * В фазах menu/pause main.js не тикает update — симуляция стоит.
 */
(function (PD) {
  'use strict';

  function create(doc, state, actions) {
    // actions: { restart: fn } — полный сброс забега (как «Заново»)
    var elMenu = doc.getElementById('menu');
    var elPause = doc.getElementById('pause');
    var btnPlay = doc.getElementById('btn-play');
    var btnPause = doc.getElementById('btn-pause');
    var btnResume = doc.getElementById('btn-resume');
    var btnRestart = doc.getElementById('btn-pause-restart');
    var elWave = doc.getElementById('pause-wave');
    var elKills = doc.getElementById('pause-kills');
    var elTime = doc.getElementById('pause-time');
    var elAllies = doc.getElementById('pause-allies');
    var elFireRate = doc.getElementById('pause-fire-rate');

    var lastPhase = null;

    function setPhase(phase) { state.phase = phase; }

    function show(el, visible) {
      if (visible) el.classList.remove('hidden');
      else el.classList.add('hidden');
    }

    // Статистика текущего забега для оверлея паузы.
    function fillPauseStats() {
      elWave.textContent = String(state.wave);
      elKills.textContent = String(state.stats.kills);
      elTime.textContent = PD.gameover.formatTime(state.time);
      elAllies.textContent = String(state.allies.length);
      elFireRate.textContent = '×' + PD.notices.formatMult(state.modifiers.superArcher.fireRateMultiplier);
    }

    btnPlay.addEventListener('click', function () {
      if (state.phase === 'menu') {
        setPhase('playing');
        update();
      }
    });

    btnPause.addEventListener('click', function () {
      if (state.phase === 'playing') {
        setPhase('pause');
        update();
      }
    });

    btnResume.addEventListener('click', function () {
      if (state.phase === 'pause') {
        setPhase('playing');
        update();
      }
    });

    btnRestart.addEventListener('click', function () {
      if (state.phase === 'pause') {
        actions.restart(); // полный сброс -> фаза 'playing' (state.create)
        update();
      }
    });

    function update() {
      var phase = state.phase;
      show(elMenu, phase === 'menu');
      show(elPause, phase === 'pause');
      if (btnPause) btnPause.disabled = phase !== 'playing';
      if (phase === 'pause' && lastPhase !== 'pause') fillPauseStats();
      lastPhase = phase;
    }

    // Стартовый экран при загрузке (забег не идёт до нажатия «Играть»).
    function openStart() {
      setPhase('menu');
      update();
    }

    return { update: update, openStart: openStart };
  }

  PD.menu = { create: create };
})(globalThis.PD = globalThis.PD || {});
