/*
 * Отрисовка состояния квадратами. Только читает state, ничего не меняет.
 * Рисует в мировых координатах (трансформация задаётся в canvas.js).
 */
(function (PD) {
  'use strict';

  var C = {
    field: '#1b1724',
    wall: '#33271b',
    wallEdge: '#5a4630',
    defenseLine: 'rgba(190,160,90,0.55)',
    archerLine: 'rgba(120,110,90,0.35)',
    princess: '#e26fa5',
    crown: '#f2c14e',
    superBody: '#3f7fd1',
    superHelmet: '#d9e0ea',
    superVisor: '#1d2129',
    ally: { mage: '#8e67d6', shooter: '#2fae9b', javelin: '#e08a2e' },
    goblin: '#57a043',
    bossGoblin: '#2f6b28',
    dragon: '#c23b2e',
    monsterBand: 'rgba(0,0,0,0.22)',
    box: '#a8794a',
    boxEdge: '#6b4a28',
    flask: 'rgba(143,216,207,0.85)',
    flaskEdge: '#e3f4f0',
    shotSuper: '#f7e9a6',
    shotAlly: { mage: '#b48cff', shooter: '#7fe3d2', javelin: '#ffb066' },
    hpBack: 'rgba(0,0,0,0.55)',
    hpFill: '#e0564a',
    danger: '#ff5b4d',
    heal: '#8ef58f',
    griffinBody: '#e8d59a',
    griffinWing: '#b89a52',
    griffinEye: '#7a642f'
  };

  function fill(ctx, color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function strokeBox(ctx, color, x, y, w, h, lw) {
    var l = lw || 2;
    ctx.strokeStyle = color;
    ctx.lineWidth = l;
    ctx.strokeRect(x + l / 2, y + l / 2, w - l, h - l);
  }

  function drawHpBar(ctx, x, y, w, h, ratio) {
    fill(ctx, C.hpBack, x, y, w, h);
    if (ratio > 0) {
      var innerW = Math.max(0, (w - 2) * ratio);
      fill(ctx, C.hpFill, x + 1, y + 1, innerW, h - 2);
    }
  }

  function drawBackground(ctx) {
    var cfg = PD.config;
    var W = cfg.world.width;
    var H = cfg.world.height;
    fill(ctx, C.field, 0, 0, W, H);
    fill(ctx, C.wall, 0, 690, W, H - 690);
    fill(ctx, C.wallEdge, 0, 690, W, 3);
    fill(ctx, C.defenseLine, 0, cfg.defenseLineY, W, 2);
    var ay = cfg.superArcher.y + cfg.superArcher.h / 2;
    fill(ctx, C.archerLine, 0, ay, W, 1);
  }

  function drawTarget(ctx, t) {
    if (t.dead) return;
    if (t.kind === 'box') {
      fill(ctx, C.box, t.x, t.y, t.w, t.h);
      strokeBox(ctx, C.boxEdge, t.x, t.y, t.w, t.h, 3);
      // «обвязка» крест-накрест
      ctx.strokeStyle = C.boxEdge;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(t.x + 3, t.y + 3);
      ctx.lineTo(t.x + t.w - 3, t.y + t.h - 3);
      ctx.moveTo(t.x + t.w - 3, t.y + 3);
      ctx.lineTo(t.x + 3, t.y + t.h - 3);
      ctx.stroke();
    } else {
      fill(ctx, C.flask, t.x, t.y, t.w, t.h);
      strokeBox(ctx, C.flaskEdge, t.x, t.y, t.w, t.h, 2);
      fill(ctx, C.flaskEdge, t.x + t.w / 2 - 4, t.y - 5, 8, 6); // «горлышко»
    }
    if (t.hp < t.maxHp) drawHpBar(ctx, t.x, t.y - 8, t.w, 4, t.hp / t.maxHp);
  }

  function drawMonster(ctx, m) {
    if (m.dead) return;
    var color = m.kind === 'dragon' ? C.dragon : (m.kind === 'goblinKing' ? C.bossGoblin : C.goblin);
    fill(ctx, color, m.x, m.y, m.w, m.h);
    var band = Math.max(4, m.h * 0.18);
    fill(ctx, C.monsterBand, m.x, m.y + m.h - band, m.w, band);
  }

  function drawAlly(ctx, a) {
    fill(ctx, C.ally[a.type] || C.ally.shooter, a.x, a.y, a.w, a.h);
    // Буква типа: «М» (маг), «С» (стрелок), «К» (метатель копий).
    var typeCfg = PD.config.allies.types[a.type];
    if (typeCfg && typeCfg.letter) {
      var cx = a.x + a.w / 2;
      var cy = a.y + a.h / 2 + 1;
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.strokeText(typeCfg.letter, cx, cy);
      ctx.fillStyle = '#fff6e0';
      ctx.fillText(typeCfg.letter, cx, cy);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
  }

  function drawSuperArcher(ctx, sa) {
    fill(ctx, C.superBody, sa.x, sa.y, sa.w, sa.h);
    fill(ctx, C.superHelmet, sa.x, sa.y, sa.w, sa.h * 0.42);        // шлем
    fill(ctx, C.superVisor, sa.x + 6, sa.y + sa.h * 0.14, sa.w - 12, 4); // прорезь
  }

  function drawPrincess(ctx, p) {
    fill(ctx, C.princess, p.x, p.y, p.w, p.h);
    fill(ctx, C.crown, p.x + p.w / 2 - 14, p.y - 8, 28, 8);         // корона
  }

  function drawProjectile(ctx, p) {
    if (p.dead) return;
    var color = p.owner === 'superArcher' ? C.shotSuper : (C.shotAlly[p.allyType] || '#ffffff');
    fill(ctx, color, p.x, p.y, p.w, p.h);
  }

  function drawEffect(ctx, fx) {
    var k = fx.maxTtl > 0 ? fx.ttl / fx.maxTtl : 0; // 1 -> 0
    if (k < 0) k = 0;
    if (k > 1) k = 1;

    if (fx.kind === 'explosion') {
      ctx.globalAlpha = k * 0.35;
      ctx.fillStyle = C.shotAlly.mage;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = k;
      ctx.strokeStyle = C.shotAlly.mage;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }

    if (fx.kind === 'miss') {
      // сигнал «не успел»: короткий красный крест на линии обороны
      var grow = (1 - k) * 6;
      ctx.globalAlpha = k;
      ctx.strokeStyle = C.danger;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fx.x - 10 - grow, fx.y - 14 - grow);
      ctx.lineTo(fx.x + 10 + grow, fx.y + 10 + grow);
      ctx.moveTo(fx.x + 10 + grow, fx.y - 14 - grow);
      ctx.lineTo(fx.x - 10 - grow, fx.y + 10 + grow);
      ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }

    if (fx.kind === 'heal') {
      ctx.globalAlpha = k;
      ctx.fillStyle = C.heal;
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+1 HP', fx.x, fx.y - (1 - k) * 22);
      ctx.textAlign = 'left';
      ctx.globalAlpha = 1;
      return;
    }

    if (fx.kind === 'allyDown' || fx.kind === 'archerHit' || fx.kind === 'allyJoin') {
      var col = (fx.kind === 'allyJoin') ? (C.ally[fx.allyType] || '#ffffff') : C.danger;
      ctx.globalAlpha = k * 0.8;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, 14 + (1 - k) * 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      return;
    }

    if (fx.kind === 'griffin') {
      var W = PD.config.world.width;
      var p = 1 - k;
      var size = fx.size || 90;
      var gx = W - p * (W + size);
      var gy = fx.y - size / 2;
      fill(ctx, C.griffinBody, gx, gy, size, size);
      fill(ctx, C.griffinWing, gx, gy, size, size * 0.25);
      fill(ctx, C.griffinEye, gx + size * 0.3, gy + size * 0.45, size * 0.4, size * 0.12);
    }
  }

  function drawScene(ctx, state) {
    drawBackground(ctx);

    var i;
    for (i = 0; i < state.targets.length; i++) drawTarget(ctx, state.targets[i]);
    for (i = 0; i < state.monsters.length; i++) drawMonster(ctx, state.monsters[i]);
    for (i = 0; i < state.allies.length; i++) drawAlly(ctx, state.allies[i]);
    drawSuperArcher(ctx, state.superArcher);
    drawPrincess(ctx, state.princess);
    for (i = 0; i < state.projectiles.length; i++) drawProjectile(ctx, state.projectiles[i]);
    for (i = 0; i < state.effects.length; i++) drawEffect(ctx, state.effects[i]);
  }

  function drawCutscene(ctx, state) {
    var cs = state.cutscene;
    drawBackground(ctx);
    if (!cs) return;
    for (var i = 0; i < cs.movers.length; i++) {
      var m = cs.movers[i];
      drawMonster(ctx, {
        kind: m.kind, x: m.x, y: m.y, w: m.w, h: m.h,
        isBoss: m.kind !== 'goblin', dead: false
      });
    }
    drawPrincess(ctx, cs.princess);
  }

  function render(ctx, state) {
    if (state.phase === 'cutscene') {
      drawCutscene(ctx, state);
      return;
    }
    drawScene(ctx, state);
  }

  PD.renderer = { render: render, COLORS: C };
})(globalThis.PD = globalThis.PD || {});
