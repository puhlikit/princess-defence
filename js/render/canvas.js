/*
 * Canvas: размер под экран с сохранением пропорций мира, учёт DPR,
 * трансформация «мир -> экран» для отрисовки в мировых координатах.
 */
(function (PD) {
  'use strict';

  function create(canvas, stageEl) {
    var view = { scale: 1, cssW: 0, cssH: 0, dpr: 1 };

    function resize() {
      var W = PD.config.world.width;
      var H = PD.config.world.height;
      var availW = stageEl.clientWidth || window.innerWidth || W;
      var availH = stageEl.clientHeight || window.innerHeight || H;
      var scale = Math.min(availW / W, availH / H);
      if (!(scale > 0)) scale = 1;

      var cssW = Math.max(1, Math.floor(W * scale));
      var cssH = Math.max(1, Math.floor(H * scale));
      var dpr = window.devicePixelRatio || 1;

      view.scale = cssW / W;
      view.cssW = cssW;
      view.cssH = cssH;
      view.dpr = dpr;

      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
    }

    function applyTransform(ctx) {
      var k = view.scale * view.dpr;
      ctx.setTransform(k, 0, 0, k, 0, 0);
    }

    return { view: view, resize: resize, applyTransform: applyTransform };
  }

  PD.canvas = { create: create };
})(globalThis.PD = globalThis.PD || {});
