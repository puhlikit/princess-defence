/*
 * DOM-HUD: волна, HP Суперлучника (деления), счётчик убийств, состав кучи союзников,
 * полоска HP босса (видна только пока босс на экране). Пишет в DOM только при изменении.
 */
(function (PD) {
  'use strict';

  var ALLY_ORDER = ['mage', 'shooter', 'javelin'];

  // Состав кучи: «2 мага, 1 стрелка»; пустая куча — «0».
  function alliesText(state) {
    var cfg = PD.config;
    var counts = { mage: 0, shooter: 0, javelin: 0 };
    for (var i = 0; i < state.allies.length; i++) {
      var t = state.allies[i].type;
      if (counts[t] !== undefined) counts[t] += 1;
    }
    var parts = [];
    for (var k = 0; k < ALLY_ORDER.length; k++) {
      var type = ALLY_ORDER[k];
      if (counts[type] > 0) parts.push(counts[type] + ' ' + cfg.allies.types[type].gen);
    }
    return parts.length ? parts.join(', ') : '0';
  }

  function create(doc) {
    var elWave = doc.getElementById('hud-wave-value');
    var elPips = doc.getElementById('hud-hp-pips');
    var elKills = doc.getElementById('hud-kills-value');
    var elAllies = doc.getElementById('hud-allies-value');
    var elFireRate = doc.getElementById('hud-fire-rate-value');
    var elBoss = doc.getElementById('hud-boss');
    var elBossName = doc.getElementById('hud-boss-name');
    var elBossFill = doc.getElementById('hud-boss-fill');

    var lastWave = -1;
    var lastHp = -1;
    var lastKills = -1;
    var lastAlliesText = null;
    var lastFireRateText = null;
    var lastBossKind = null;
    var lastBossRatio = -1;
    var pips = [];
    var pipsBuilt = -1;

    function buildPips(maxHp) {
      elPips.textContent = '';
      pips = [];
      for (var i = 0; i < maxHp; i++) {
        var pip = doc.createElement('span');
        pip.className = 'pip';
        elPips.appendChild(pip);
        pips.push(pip);
      }
      pipsBuilt = maxHp;
      lastHp = -1;
    }

    function findBoss(state) {
      if (state.phase !== 'playing') return null;
      for (var i = 0; i < state.monsters.length; i++) {
        var m = state.monsters[i];
        if (m.isBoss && !m.dead) return m;
      }
      return null;
    }

    function updateBoss(state) {
      var boss = findBoss(state);
      if (!boss) {
        if (lastBossKind !== null) {
          elBoss.classList.add('is-hidden');
          lastBossKind = null;
          lastBossRatio = -1;
        }
        return;
      }
      var ratio = boss.maxHp > 0 ? boss.hp / boss.maxHp : 0;
      if (ratio < 0) ratio = 0;
      if (ratio > 1) ratio = 1;
      if (lastBossKind !== boss.kind) {
        elBossName.textContent = PD.config.bosses[boss.kind].name;
        elBoss.classList.remove('is-hidden');
        lastBossKind = boss.kind;
        lastBossRatio = -1;
      }
      if (ratio !== lastBossRatio) {
        elBossFill.style.width = (ratio * 100).toFixed(2) + '%';
        lastBossRatio = ratio;
      }
    }

    function update(state) {
      var sa = state.superArcher;

      if (state.wave !== lastWave) {
        elWave.textContent = String(state.wave);
        lastWave = state.wave;
      }

      if (pipsBuilt !== sa.maxHp) buildPips(sa.maxHp);
      if (sa.hp !== lastHp) {
        for (var i = 0; i < pips.length; i++) {
          if (i < sa.hp) pips[i].classList.add('is-full');
          else pips[i].classList.remove('is-full');
        }
        lastHp = sa.hp;
      }

      if (state.stats.kills !== lastKills) {
        elKills.textContent = String(state.stats.kills);
        lastKills = state.stats.kills;
      }

      var aText = alliesText(state);
      if (aText !== lastAlliesText) {
        elAllies.textContent = aText;
        lastAlliesText = aText;
      }

      if (elFireRate) {
        var frText = '×' + PD.notices.formatMult(state.modifiers.superArcher.fireRateMultiplier);
        if (frText !== lastFireRateText) {
          elFireRate.textContent = frText;
          lastFireRateText = frText;
        }
      }

      updateBoss(state);
    }

    return { update: update };
  }

  PD.hud = { create: create, alliesText: alliesText };
})(globalThis.PD = globalThis.PD || {});
