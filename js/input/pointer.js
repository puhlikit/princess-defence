/*
 * Pointer Events (мышь и тач) -> намерение управления в state.control:
 * { active, targetX } в мировых координатах.
 * Мышь: Суперлучник следует за указателем при движении.
 * Тач/перо: только при касании (drag), с захватом указателя.
 */
(function (PD) {
  'use strict';

  function attach(canvas, getState) {
    var activePointerId = null;

    function toWorldX(clientX) {
      var rect = canvas.getBoundingClientRect();
      if (!rect || rect.width <= 0) return null;
      var W = PD.config.world.width;
      var x = (clientX - rect.left) / rect.width * W;
      if (x < 0) x = 0;
      if (x > W) x = W;
      return x;
    }

    function setTarget(e) {
      var x = toWorldX(e.clientX);
      if (x === null) return;
      var control = getState().control;
      control.targetX = x;
      control.active = true;
    }

    function onDown(e) {
      activePointerId = e.pointerId;
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      setTarget(e);
      if (e.preventDefault) e.preventDefault();
    }

    function onMove(e) {
      if (e.pointerType === 'mouse') {
        setTarget(e);
        return;
      }
      if (e.pointerId === activePointerId) setTarget(e);
    }

    function release(e) {
      if (e.pointerId !== activePointerId) return;
      activePointerId = null;
      if (e.pointerType !== 'mouse') {
        getState().control.active = false;
      }
    }

    function onLeave(e) {
      if (e.pointerType === 'mouse' && activePointerId === null) {
        getState().control.active = false;
      }
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  PD.pointer = { attach: attach };
})(globalThis.PD = globalThis.PD || {});
