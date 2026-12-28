/*
 * Оверлей конца забега (счёт + «Заново» + «В меню») и субтитр катсцены.
 * Реакция на state.phase ('menu' | 'playing' | 'pause' | 'cutscene' | 'gameover').
 */
(function (PD) {
  'use strict';

  function formatTime(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function create(doc, onRestart, onMenu) {
    var overlay = doc.getElementById('gameover');
    var subtitle = doc.getElementById('subtitle');
    var elKills = doc.getElementById('go-kills');
    var elWave = doc.getElementById('go-wave');
    var elTime = doc.getElementById('go-time');
    var elAllies = doc.getElementById('go-allies');
    var elFireRate = doc.getElementById('go-fire-rate');
    var btn = doc.getElementById('btn-restart');
    var btnMenu = doc.getElementById('btn-to-menu');

    var lastPhase = null;
    var lastCaption = null;

    btn.addEventListener('click', function () { onRestart(); });
    if (btnMenu) {
      btnMenu.addEventListener('click', function () {
        if (onMenu) onMenu();
      });
    }

    function setSubtitle(text) {
      if (text === lastCaption) return;
      lastCaption = text;
      if (text) {
        subtitle.textContent = text;
        subtitle.classList.remove('hidden');
      } else {
        subtitle.classList.add('hidden');
      }
    }

    function update(state) {
      if (state.phase === 'cutscene') {
        overlay.classList.add('hidden');
        var c = PD.config.cutscene;
        var early = state.cutscene && state.cutscene.t < c.grabHoldUntil;
        setSubtitle(early ? c.captions.fallen : c.captions.taken);
      } else if (state.phase === 'gameover') {
        setSubtitle(null);
        if (lastPhase !== 'gameover') {
          elKills.textContent = String(state.stats.kills);
          elWave.textContent = String(state.wave);
          elTime.textContent = formatTime(state.time);
          elAllies.textContent = String(state.stats.alliesRecruited);
          if (elFireRate) {
            elFireRate.textContent = '×' + PD.notices.formatMult(state.modifiers.superArcher.fireRateMultiplier);
          }
          overlay.classList.remove('hidden');
        }
      } else {
        setSubtitle(null);
        if (lastPhase !== 'playing') overlay.classList.add('hidden');
      }
      lastPhase = state.phase;
    }

    return { update: update };
  }

  PD.gameover = { create: create, formatTime: formatTime };
})(globalThis.PD = globalThis.PD || {});
