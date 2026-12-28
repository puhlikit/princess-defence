/*
 * Отрисовка состояния: тёмное фэнтези, силуэты + узнаваемые детали.
 * Только читает state, ничего не меняет. Палитра — config.palette.
 * Рисует в мировых координатах (трансформация задаётся в canvas.js).
 */
(function (PD) {
  'use strict';

  var C = PD.config.palette;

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
    // Ночное поле: вертикальный градиент глубокой сине-зелёной гаммы
    var g = ctx.createLinearGradient(0, 0, 0, 690);
    g.addColorStop(0, C.skyTop);
    g.addColorStop(1, C.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 690);
    // Бледная луна
    ctx.fillStyle = C.moon;
    ctx.beginPath();
    ctx.arc(396, 86, 34, 0, Math.PI * 2);
    ctx.fill();
    // Укрепление: тёмно-серый камень
    fill(ctx, C.wall, 0, 690, W, H - 690);
    fill(ctx, C.wallTop, 0, 690, W, 6);
    fill(ctx, C.wallEdge, 0, 690, W, 2);
    // Швы кладки
    ctx.strokeStyle = C.wallSeam;
    ctx.lineWidth = 2;
    var y;
    for (y = 726; y < H; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    for (var i = 0; i < 6; i++) {
      var bx = 40 + i * 84 + ((i % 2) * 42);
      ctx.beginPath();
      ctx.moveTo(bx, 692);
      ctx.lineTo(bx, H);
      ctx.stroke();
    }
    // Едва заметные линии обороны
    fill(ctx, C.defenseLine, 0, cfg.defenseLineY, W, 2);
    var ay = cfg.superArcher.y + cfg.superArcher.h / 2;
    fill(ctx, C.archerLine, 0, ay, W, 1);
  }

  // Силуэт союзника по типу (без букв); size — сторона условного бокса 30x30.
  // маг — высокая шляпа с полями + мантия + посох с сияющим навершием;
  // стрелок — округлый капюшон + плащ + арбалет перед телом;
  // копейщик — шлем с обручем + длинное тонкое копьё по диагонали.
  function drawAllyFigure(ctx, type, x, y, size) {
    var k = size / 30;
    var w = 30 * k;
    var h = 30 * k;
    var cx = x + w / 2;
    var body = C.ally[type] || C.ally.shooter;
    var detail = C.allyDetail[type] || C.allyDetail.shooter;

    if (type === 'mage') {
      // мантия (трапеция) и голова
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(cx - 6 * k, y + 13 * k);
      ctx.lineTo(cx + 6 * k, y + 13 * k);
      ctx.lineTo(x + w - 1 * k, y + h);
      ctx.lineTo(x + 1 * k, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, y + 10 * k, 3.5 * k, 0, Math.PI * 2);
      ctx.fill();
      // высокая остроконечная шляпа с полями
      fill(ctx, detail, cx - 10 * k, y + 8.5 * k, 20 * k, 2.5 * k);
      ctx.fillStyle = detail;
      ctx.beginPath();
      ctx.moveTo(cx, y - 1 * k);
      ctx.lineTo(cx + 6 * k, y + 8.5 * k);
      ctx.lineTo(cx - 6 * k, y + 8.5 * k);
      ctx.closePath();
      ctx.fill();
      // вертикальный посох с сияющим навершием (круг + лучи)
      ctx.strokeStyle = detail;
      ctx.lineWidth = Math.max(2, 3 * k);
      ctx.beginPath();
      ctx.moveTo(x + 26 * k, y + 9 * k);
      ctx.lineTo(x + 26 * k, y + h);
      ctx.stroke();
      ctx.strokeStyle = C.staffGlow;
      ctx.lineWidth = Math.max(1.2, 1.5 * k);
      ctx.beginPath();
      ctx.moveTo(x + 20 * k, y + 6 * k);
      ctx.lineTo(x + 32 * k, y + 6 * k);
      ctx.moveTo(x + 26 * k, y);
      ctx.lineTo(x + 26 * k, y + 12 * k);
      ctx.stroke();
      ctx.fillStyle = C.staffGlow;
      ctx.beginPath();
      ctx.arc(x + 26 * k, y + 6 * k, 3.5 * k, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (type === 'shooter') {
      // плащ
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(cx - 8 * k, y + 12 * k);
      ctx.lineTo(cx + 8 * k, y + 12 * k);
      ctx.lineTo(x + w - 2 * k, y + h);
      ctx.lineTo(x + 2 * k, y + h);
      ctx.closePath();
      ctx.fill();
      // округлый капюшон и тёмный проём лица
      ctx.fillStyle = detail;
      ctx.beginPath();
      ctx.arc(cx, y + 10 * k, 7.5 * k, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = C.figureShadow;
      ctx.beginPath();
      ctx.arc(cx, y + 10.5 * k, 4 * k, Math.PI, 0);
      ctx.fill();
      // арбалет перед телом: ложе + поперечная дуга
      ctx.strokeStyle = detail;
      ctx.lineWidth = Math.max(2, 3 * k);
      ctx.beginPath();
      ctx.moveTo(x + 2 * k, y + 21 * k);
      ctx.lineTo(x + 25 * k, y + 21 * k);
      ctx.stroke();
      ctx.lineWidth = Math.max(1.5, 2 * k);
      ctx.beginPath();
      ctx.arc(x + 24 * k, y + 21 * k, 7 * k, -1.35, 1.35);
      ctx.stroke();
      return;
    }

    // копейщик: корпус, шлем с обручем, длинное тонкое копьё
    fill(ctx, body, x + 8 * k, y + 14 * k, 14 * k, 16 * k);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(cx, y + 9 * k, 5 * k, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = detail;
    ctx.beginPath();
    ctx.arc(cx, y + 9 * k, 6 * k, Math.PI, 0);
    ctx.fill();
    fill(ctx, detail, cx - 7 * k, y + 8.5 * k, 14 * k, 2.5 * k);
    ctx.strokeStyle = detail;
    ctx.lineWidth = Math.max(1.5, 2 * k);
    ctx.beginPath();
    ctx.moveTo(x + 3 * k, y + 29 * k);
    ctx.lineTo(x + 26 * k, y + 1 * k);
    ctx.stroke();
    ctx.fillStyle = C.spearTip;
    ctx.beginPath();
    ctx.moveTo(x + 32.4 * k, y - 5.4 * k);
    ctx.lineTo(x + 27.6 * k, y + 2.6 * k);
    ctx.lineTo(x + 24.4 * k, y - 0.6 * k);
    ctx.closePath();
    ctx.fill();
  }

  // Клетка с союзником: тёмная решётка (прутья), внутри — силуэт союзника своего типа.
  function drawCage(ctx, t) {
    fill(ctx, C.cageBg, t.x, t.y, t.w, t.h);
    var fig = 20;
    drawAllyFigure(ctx, t.allyType, t.x + (t.w - fig) / 2, t.y + (t.h - fig) / 2 + 1, fig);

    // прутья: рамка + вертикальные + горизонтальная перекладина
    ctx.strokeStyle = C.cageBars;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(t.x + 1.25, t.y + 1.25, t.w - 2.5, t.h - 2.5);
    var bars = 4;
    for (var i = 1; i < bars; i++) {
      var bx = t.x + (t.w * i) / bars;
      ctx.beginPath();
      ctx.moveTo(bx, t.y + 2);
      ctx.lineTo(bx, t.y + t.h - 2);
      ctx.stroke();
    }
    ctx.strokeStyle = C.cageBarsDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(t.x + 2, t.y + t.h / 2);
    ctx.lineTo(t.x + t.w - 2, t.y + t.h / 2);
    ctx.stroke();
  }

  // Бокс с прокачкой: янтарный сундук с шевроном вверх (заметно отличается от клетки).
  function drawUpgradeBox(ctx, t) {
    var cx = t.x + t.w / 2;
    fill(ctx, C.upgradeBox, t.x, t.y, t.w, t.h);
    // крышка сундука
    fill(ctx, C.upgradeBoxLid, t.x + 2, t.y + 2, t.w - 4, 8);
    strokeBox(ctx, C.upgradeBoxEdge, t.x, t.y, t.w, t.h, 3);
    fill(ctx, C.upgradeBoxEdge, cx - 4, t.y + 8, 8, 4); // замочная скоба
    // шеврон вверх
    var cy = t.y + t.h / 2 + 4;
    ctx.strokeStyle = C.upgradeMark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy + 5);
    ctx.lineTo(cx, cy - 7);
    ctx.lineTo(cx + 9, cy + 5);
    ctx.stroke();
  }

  // Колба с грифоном: стеклянный сосуд с бликом и силуэтом грифона внутри.
  function drawFlask(ctx, t) {
    var x = t.x, y = t.y, w = t.w, h = t.h;
    fill(ctx, C.flaskGlass, x, y, w, h);
    strokeBox(ctx, C.flaskEdge, x, y, w, h, 2);
    fill(ctx, C.flaskEdge, x + w / 2 - 4, y - 5, 8, 6); // «горлышко»
    fill(ctx, C.flaskShine, x + 4, y + 5, 4, h - 16);  // блик стекла
    // силуэт грифона внутри: тело + крыло + голова
    var cx = x + w / 2 + 2;
    var cy = y + h / 2 + 4;
    ctx.fillStyle = C.flaskGriffin;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy - 3);
    ctx.lineTo(cx + 6, cy - 13);
    ctx.lineTo(cx + 9, cy - 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 9, cy - 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawTarget(ctx, t) {
    if (t.dead) return;
    if (t.kind === 'cage') drawCage(ctx, t);
    else if (t.kind === 'upgradeBox') drawUpgradeBox(ctx, t);
    else drawFlask(ctx, t);
    if (t.hp < t.maxHp) drawHpBar(ctx, t.x, t.y - 8, t.w, 4, t.hp / t.maxHp);
  }

  function drawMonster(ctx, m) {
    if (m.dead) return;
    if (m.kind === 'dragon') drawDragon(ctx, m);
    else if (m.kind === 'goblinKing') drawBossGoblin(ctx, m);
    else drawGoblin(ctx, m);
    // Полоска HP над гоблином с HP > 1 (чтобы читались «2 попадания»); у боссов полоска в HUD.
    if (!m.isBoss && m.maxHp > 1) drawHpBar(ctx, m.x, m.y - 8, m.w, 4, m.hp / m.maxHp);
  }

  // Гоблин: зелёный, с ушами, глазами и клыками.
  function drawGoblin(ctx, m) {
    var x = m.x, y = m.y, w = m.w, h = m.h;
    fill(ctx, C.goblinEar, x + 1, y - 4, 7, 9);
    fill(ctx, C.goblinEar, x + w - 8, y - 4, 7, 9);
    fill(ctx, C.goblin, x, y, w, h);
    fill(ctx, C.goblinDark, x, y + h - 6, w, 6);
    fill(ctx, C.goblinEye, x + 6, y + 8, 4, 3);
    fill(ctx, C.goblinEye, x + w - 10, y + 8, 4, 3);
    fill(ctx, C.goblinFang, x + 7, y + h - 11, 3, 5);
    fill(ctx, C.goblinFang, x + w - 10, y + h - 11, 3, 5);
  }

  // Огромный гоблин-босс: тёмно-зелёный, с рогами-ушами, клыками и дубиной.
  function drawBossGoblin(ctx, m) {
    var x = m.x, y = m.y, w = m.w, h = m.h;
    ctx.fillStyle = C.bossGoblinDark;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 26);
    ctx.lineTo(x - 4, y + 4);
    ctx.lineTo(x + 24, y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w - 6, y + 26);
    ctx.lineTo(x + w + 4, y + 4);
    ctx.lineTo(x + w - 24, y + 12);
    ctx.closePath();
    ctx.fill();
    fill(ctx, C.bossGoblin, x, y + 10, w, h - 10);
    fill(ctx, C.bossGoblinDark, x, y + h - 14, w, 14);
    fill(ctx, C.bossGoblinEye, x + 22, y + 32, 10, 6);
    fill(ctx, C.bossGoblinEye, x + w - 32, y + 32, 10, 6);
    fill(ctx, C.goblinFang, x + 26, y + 64, 8, 12);
    fill(ctx, C.goblinFang, x + w - 34, y + 64, 8, 12);
    // дубина в руке (справа)
    ctx.strokeStyle = C.clubWood;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x + w - 10, y + h - 22);
    ctx.lineTo(x + w - 2, y + 22);
    ctx.stroke();
    ctx.fillStyle = C.clubHead;
    ctx.beginPath();
    ctx.arc(x + w - 2, y + 14, 15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Дракон: красный, с крыльями, хвостом и рогами.
  function drawDragon(ctx, m) {
    var x = m.x, y = m.y, w = m.w, h = m.h;
    // крылья
    ctx.fillStyle = C.dragonWing;
    ctx.beginPath();
    ctx.moveTo(x + 22, y + 28);
    ctx.lineTo(x - 14, y + 4);
    ctx.lineTo(x - 6, y + 60);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w - 22, y + 28);
    ctx.lineTo(x + w + 14, y + 4);
    ctx.lineTo(x + w + 6, y + 60);
    ctx.closePath();
    ctx.fill();
    // хвост
    ctx.strokeStyle = C.dragon;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(x + 20, y + h - 20);
    ctx.quadraticCurveTo(x - 10, y + h - 4, x + 4, y + h - 46);
    ctx.stroke();
    // тело и брюхо
    fill(ctx, C.dragon, x + 14, y + 18, w - 28, h - 30);
    fill(ctx, C.dragonBelly, x + 36, y + 46, w - 72, h - 60);
    // голова, глаза, рога
    fill(ctx, C.dragon, x + w / 2 - 18, y + 2, 36, 24);
    fill(ctx, C.dragonEye, x + w / 2 - 10, y + 10, 6, 4);
    fill(ctx, C.dragonEye, x + w / 2 + 4, y + 10, 6, 4);
    fill(ctx, C.dragonDark, x + w / 2 - 14, y - 6, 5, 10);
    fill(ctx, C.dragonDark, x + w / 2 + 9, y - 6, 5, 10);
  }

  // Союзники: три чётко разных силуэта по типу (букв нет).
  function drawAlly(ctx, a) {
    drawAllyFigure(ctx, a.type, a.x, a.y, a.w);
  }

  // Суперлучник: рыцарь в шлеме — плащ/кольчуга, шлем с прорезью, дуга лука.
  function drawSuperArcher(ctx, sa) {
    var x = sa.x, y = sa.y, w = sa.w, h = sa.h;
    // плащ за спиной
    ctx.fillStyle = C.knightCloak;
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 13);
    ctx.lineTo(x + w - 3, y + 13);
    ctx.lineTo(x + w - 1, y + h - 1);
    ctx.lineTo(x + 1, y + h - 1);
    ctx.closePath();
    ctx.fill();
    // кольчуга/корпус и пояс
    fill(ctx, C.knightArmor, x + 7, y + 12, w - 14, h - 12);
    fill(ctx, C.knightArmorDark, x + 7, y + h - 8, w - 14, 3);
    // шлем с прорезью
    fill(ctx, C.knightHelmet, x + 8, y, w - 16, 12);
    fill(ctx, C.knightVisor, x + 11, y + 4, w - 22, 3);
    // лук справа: дуга + тетива
    var bcx = x + w - 4;
    var bcy = y + 18;
    var br = 11;
    var a = 1.15;
    ctx.strokeStyle = C.bow;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(bcx, bcy, br, -a, a);
    ctx.stroke();
    ctx.strokeStyle = C.bowString;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bcx + br * Math.cos(-a), bcy + br * Math.sin(-a));
    ctx.lineTo(bcx + br * Math.cos(a), bcy + br * Math.sin(a));
    ctx.stroke();
  }

  // Принцесса: платье, корпус, голова и корона — у укрепления.
  function drawPrincess(ctx, p) {
    var x = p.x, y = p.y, w = p.w, h = p.h;
    var cx = x + w / 2;
    // платье (трапеция)
    ctx.fillStyle = C.princessDress;
    ctx.beginPath();
    ctx.moveTo(cx - 12, y + 28);
    ctx.lineTo(cx + 12, y + 28);
    ctx.lineTo(x + w - 4, y + h);
    ctx.lineTo(x + 4, y + h);
    ctx.closePath();
    ctx.fill();
    // корпус и голова
    fill(ctx, C.princessBody, cx - 11, y + 14, 22, 16);
    ctx.fillStyle = C.princessBody;
    ctx.beginPath();
    ctx.arc(cx, y + 9, 9, 0, Math.PI * 2);
    ctx.fill();
    // корона: ободок и зубцы
    fill(ctx, C.crown, cx - 11, y - 3, 22, 6);
    fill(ctx, C.crown, cx - 11, y - 10, 4, 8);
    fill(ctx, C.crown, cx - 2, y - 12, 4, 10);
    fill(ctx, C.crown, cx + 7, y - 10, 4, 8);
  }

  // Снаряды: стрела (древко + наконечник) у Суперлучника и стрелка,
  // светящийся шар у мага, копьё у метателя копий.
  function drawProjectile(ctx, p) {
    if (p.dead) return;
    var cx = p.x + p.w / 2;
    var top = p.y;
    var bottom = p.y + p.h;

    if (p.owner === 'ally' && p.allyType === 'mage') {
      // светящийся шар
      ctx.fillStyle = C.orbGlow;
      ctx.beginPath();
      ctx.arc(cx, p.y + p.h / 2, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.orbCore;
      ctx.beginPath();
      ctx.arc(cx, p.y + p.h / 2, 6, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (p.owner === 'ally' && p.allyType === 'javelin') {
      // копьё: древко + наконечник
      fill(ctx, C.spearShaft, cx - 2, top + 6, 4, p.h - 6);
      ctx.fillStyle = C.spearTip;
      ctx.beginPath();
      ctx.moveTo(cx, top - 2);
      ctx.lineTo(cx + 5, top + 8);
      ctx.lineTo(cx - 5, top + 8);
      ctx.closePath();
      ctx.fill();
      return;
    }

    // стрела: древко, наконечник, оперение
    fill(ctx, C.arrowShaft, cx - 2, top + 5, 4, p.h - 5);
    ctx.fillStyle = C.arrowTip;
    ctx.beginPath();
    ctx.moveTo(cx, top - 2);
    ctx.lineTo(cx + 5, top + 7);
    ctx.lineTo(cx - 5, top + 7);
    ctx.closePath();
    ctx.fill();
    fill(ctx, C.arrowFletch, cx - 4, bottom - 5, 3, 5);
    fill(ctx, C.arrowFletch, cx + 1, bottom - 5, 3, 5);
  }

  function drawEffect(ctx, fx) {
    var k = fx.maxTtl > 0 ? fx.ttl / fx.maxTtl : 0; // 1 -> 0
    if (k < 0) k = 0;
    if (k > 1) k = 1;

    if (fx.kind === 'explosion') {
      // взрыв мага: кольцо + внутренняя вспышка
      var flash = fx.radius * (0.5 + 0.3 * (1 - k));
      ctx.globalAlpha = k * 0.25;
      ctx.fillStyle = C.explosionFlash;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, flash, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = k;
      ctx.strokeStyle = C.explosionRing;
      ctx.lineWidth = 3;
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

    if (fx.kind === 'allyDown' || fx.kind === 'archerHit' || fx.kind === 'allyJoin' || fx.kind === 'upgrade') {
      var col = fx.kind === 'allyJoin' ? (C.ally[fx.allyType] || '#ffffff')
        : (fx.kind === 'upgrade' ? C.upgradeMark : C.danger);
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
      var prog = 1 - k;
      var size = fx.size || 90;
      var gx = W - prog * (W + size);
      drawGriffin(ctx, gx, fx.y, size);
    }
  }

  // Грифон: крупный силуэт птицы — тело, крылья, голова с клювом, хвост (летит влево).
  function drawGriffin(ctx, x, cy, size) {
    var u = size / 90;
    var cx = x + size / 2;
    // крылья (верхнее и нижнее)
    ctx.fillStyle = C.griffinWing;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6 * u);
    ctx.lineTo(cx - 40 * u, cy - 46 * u);
    ctx.lineTo(cx + 22 * u, cy - 30 * u);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy + 4 * u);
    ctx.lineTo(cx - 28 * u, cy + 40 * u);
    ctx.lineTo(cx + 20 * u, cy + 28 * u);
    ctx.closePath();
    ctx.fill();
    // тело
    ctx.fillStyle = C.griffinBody;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34 * u, 15 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    // голова и клюв (влево)
    ctx.beginPath();
    ctx.arc(cx - 32 * u, cy - 6 * u, 12 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.griffinBeak;
    ctx.beginPath();
    ctx.moveTo(cx - 42 * u, cy - 10 * u);
    ctx.lineTo(cx - 62 * u, cy - 2 * u);
    ctx.lineTo(cx - 42 * u, cy + 2 * u);
    ctx.closePath();
    ctx.fill();
    // хвост
    ctx.fillStyle = C.griffinBody;
    ctx.beginPath();
    ctx.moveTo(cx + 30 * u, cy - 4 * u);
    ctx.lineTo(cx + 54 * u, cy - 16 * u);
    ctx.lineTo(cx + 48 * u, cy + 10 * u);
    ctx.closePath();
    ctx.fill();
    // глаз
    ctx.fillStyle = C.griffinEye;
    ctx.beginPath();
    ctx.arc(cx - 35 * u, cy - 9 * u, 2.5 * u, 0, Math.PI * 2);
    ctx.fill();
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
