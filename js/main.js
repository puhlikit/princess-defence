/*
 * Точка сборки: состояние, canvas, ввод, цикл, HUD, оверлеи (меню/пауза/конец забега).
 * Единственное место связывания логики (js/game/*) с отрисовкой и DOM.
 */
(function (PD) {
  'use strict';

  function boot() {
    var canvasEl = document.getElementById('game');
    var stageEl = document.getElementById('stage');
    var ctx = canvasEl.getContext('2d');

    var state = PD.state.create();
    var canvasView = PD.canvas.create(canvasEl, stageEl);

    PD.pointer.attach(canvasEl, function () { return state; });

    var hud = PD.hud.create(document);
    var gameoverUI = PD.gameover.create(document,
      function () { PD.state.reset(state); },            // «Заново» — полный сброс (фаза playing)
      function () { PD.state.reset(state); state.phase = 'menu'; } // «В меню» из конца забега
    );
    var notificationsUI = PD.notifications.create(document);
    var menuUI = PD.menu.create(document, state, {
      restart: function () { PD.state.reset(state); }    // «Заново» из паузы — полный сброс
    });

    // При загрузке открыто стартовое меню: забег не идёт до нажатия «Играть».
    menuUI.openStart();

    function onResize() {
      canvasView.resize();
    }

    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    if (typeof ResizeObserver !== 'undefined') {
      var ro = new ResizeObserver(onResize);
      ro.observe(stageEl);
    }
    onResize();

    var loop = PD.loop.createLoop(function (dt) {
      // В фазах menu / pause / gameover симуляция не тикает — update не вызывается.
      if (state.phase === 'playing' || state.phase === 'cutscene') {
        PD.update.update(state, dt);
      }
      canvasView.applyTransform(ctx);
      PD.renderer.render(ctx, state);
      hud.update(state);
      gameoverUI.update(state);
      notificationsUI.update(state);
      menuUI.update();
    });

    // После возврата на вкладку не даём dt «прыгнуть».
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) loop.resync();
    });

    loop.start();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  PD.main = { boot: boot };
})(globalThis.PD = globalThis.PD || {});
