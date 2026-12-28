/*
 * Игровой цикл: requestAnimationFrame + dt с ограничением.
 * Логика и отрисовка вызываются через колбэк onStep(dt).
 */
(function (PD) {
  'use strict';

  var MAX_DT = 0.033; // с — защита от «прыжков» после сворачивания вкладки и лагов

  function createLoop(onStep) {
    var running = false;
    var rafId = 0;
    var lastTime = 0;

    function frame(now) {
      if (!running) return;
      var dt = (now - lastTime) / 1000;
      lastTime = now;
      if (!(dt > 0)) dt = 0;
      if (dt > MAX_DT) dt = MAX_DT;
      onStep(dt);
      rafId = requestAnimationFrame(frame);
    }

    function start() {
      if (running) return;
      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    }

    // Сбросить отсчёт времени (например, после возврата на вкладку).
    function resync() {
      lastTime = performance.now();
    }

    return { start: start, stop: stop, resync: resync };
  }

  PD.loop = { createLoop: createLoop, MAX_DT: MAX_DT };
})(globalThis.PD = globalThis.PD || {});
