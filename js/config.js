/*
 * Конфигурация этапа 1. Все числа баланса — здесь.
 * Координаты сущностей: x, y — левый верхний угол; w, h — размеры (мировые единицы).
 * Мир: 480 x 800, вертикальная ориентация.
 */
(function (PD) {
  'use strict';

  PD.config = {
    world: { width: 480, height: 800 },

    // Гоблин (и босс) бьёт, когда его нижний край дошёл до этой горизонтали.
    defenseLineY: 544,
    // Полуширина колонны стрельбы: стрелок попадает по объектам, пересекающим его колонну.
    laneHalfWidth: 20,

    // Принцесса — декорация, её не атакуют.
    princess: { x: 205, y: 706, w: 70, h: 70 },

    superArcher: {
      w: 34, h: 34,
      startX: 223,            // по центру, позади кучи союзников
      y: 623,                 // линия Суперлучника (позади кучи)
      minX: 8,
      maxX: 438,
      maxHp: 5,
      startHp: 5,
      followSpeed: 1800,      // ед/с — почти мгновенно, но без рывка
      baseInterval: 0.35,     // базовый интервал выстрела, с
      projectileSpeed: 900    // ед/с
    },

    /*
     * Множители скорости стрельбы (этап 1 — 1).
     * Фактический интервал = baseInterval / fireRateMultiplier.
     * Прокачка этапа 2 меняет state.modifiers, не трогая логику стрельбы.
     */
    fireRate: {
      superArcher: 1,
      ally: 1
    },
    minFireInterval: 0.05,

    /*
     * Снаряд: w/h — визуал; hitboxW/hitboxH — хитбокс (шире визуала, центрирован по снаряду);
     * homingSpeed — лёгкий доворот к цели по X, ед/с.
     */
    projectile: { w: 10, h: 20, hitboxW: 22, hitboxH: 32, homingSpeed: 140 },

    allies: {
      w: 30, h: 30,
      // Куча следует за Суперлучником с задержкой: якорь догоняет его центр с этой скоростью.
      clusterFollowSpeed: 1800,
      clusterMargin: 12,      // отступ кучи от краёв поля
      /*
       * Слоты «кучки»: dx — смещение центра слота относительно центра кучи (якоря),
       * y — верхний край ряда. Порядок: передний ряд от центра, затем задний.
       */
      slots: [
        { dx: -24, y: 533 }, { dx: 24, y: 533 }, { dx: -72, y: 533 }, { dx: 72, y: 533 },
        { dx: -24, y: 581 }, { dx: 24, y: 581 }, { dx: -72, y: 581 }, { dx: 72, y: 581 }
      ],
      typeWeights: { mage: 1, shooter: 1, javelin: 1 },
      types: {
        mage: {
          baseInterval: 0.9, projectileSpeed: 800, aoeRadius: 70,
          name: 'маг', gen: 'мага', letter: 'М'
        },
        shooter: {
          baseInterval: 0.6, projectileSpeed: 800, aoeRadius: 0,
          name: 'стрелок', gen: 'стрелка', letter: 'С'
        },
        javelin: {
          baseInterval: 0.6, projectileSpeed: 800, aoeRadius: 0,
          name: 'метатель копий', gen: 'метателя копий', letter: 'К'
        }
      }
    },

    goblin: {
      w: 28, h: 28,
      hp: 1,                  // базовое HP (волны 1–3); дальше ступени: 1 + floor((n - 1) / 3)
      speed: 110, speedPerWave: 4, maxSpeed: 180,
      superArcherDamage: 1    // сколько HP снимает обычный гоблин с Суперлучника
    },

    // Клетка с союзником: внутри виден союзник (тип выбирается при спавне).
    cage: { w: 34, h: 34, hp: 3, speed: 26 },
    // Бокс с прокачкой атакспида: отдельная моделька.
    upgradeBox: { w: 34, h: 34, hp: 4, speed: 20 },
    // Прокачка из бокса: глобальный множитель атакспида (Суперлучник + все союзники).
    upgrade: { fireRateStep: 1.15, fireRateCap: 4.0 },
    // Колба с грифоном: спавнится по отдельному таймеру, не привязана к волне.
    flask: { w: 36, h: 40, hp: 30, speed: 16, spawnX: 404, spawnMin: 25, spawnMax: 35 },

    bosses: {
      goblinKing: { name: 'Огромный гоблин', w: 96, h: 96, hp: 120, speed: 36, attackInterval: 0.7 },
      dragon: { name: 'Дракон', w: 104, h: 104, hp: 180, speed: 42, attackInterval: 0.6 },
      hpGrowthFactor: 1.4  // HP x 1.4^k за каждый повтор типа (k — сколько раз тип уже появлялся)
    },

    griffin: { effectTtl: 0.8, size: 90, y: 240 },

    effects: {
      missTtl: 0.4,
      explosionTtl: 0.25,
      healTtl: 0.8,
      unitTtl: 0.3
    },

    // Уведомления (DOM-тосты): время жизни одного сообщения, с.
    notices: {
      ttl: 1.8,
      texts: {
        allyGot: 'Получен {name}!',
        griffin: 'Грифон!',
        heal: '+1 HP',
        cageMissed: 'Клетка упущена',
        upgradeBoxMissed: 'Бокс упущен',
        upgradeGot: 'Скорость стрельбы ×{mult}!',
        flaskMissed: 'Колба упущена'
      }
    },

    waves: {
      firstDelay: 0.8,
      intermission: 0.6,
      bossEvery: 5,
      goblinBaseCount: 10,
      goblinPerWave: 4,
      spawnIntervalBase: 0.4,
      spawnIntervalDecay: 0.05,
      spawnIntervalMin: 0.25,
      spawnJitter: 0.2,
      spawnMarginX: 30,
      cageCountEarly: 1,
      cageCountLate: 2,
      cageLateFromWave: 3,
      upgradeBoxChance: 0.7,
      bossSpawnT: 0.5,
      bossWaveGoblins: 3,
      bossWaveGoblinInterval: 0.9,
      bossWaveCages: 1
    },

    cutscene: {
      duration: 3.0,
      approachTime: 0.8,
      grabHoldUntil: 1.2,
      captions: {
        fallen: 'Суперлучник пал…',
        taken: 'Монстры уносят принцессу…'
      }
    },

    /*
     * Палитра отрисовки: тёмное фэнтези, ночная сине-зелёная гамма.
     * Используется только js/render/renderer.js; на логику и баланс не влияет.
     */
    palette: {
      // фон и укрепление
      skyTop: '#08141a',
      skyBottom: '#12262c',
      moon: 'rgba(190, 220, 215, 0.10)',
      wall: '#262b31',
      wallTop: '#313840',
      wallSeam: 'rgba(0, 0, 0, 0.35)',
      wallEdge: '#4d565f',
      defenseLine: 'rgba(140, 190, 180, 0.18)',
      archerLine: 'rgba(140, 190, 180, 0.09)',

      // принцесса
      princessDress: '#d95f9f',
      princessBody: '#f29ac4',
      crown: '#f4c84e',

      // Суперлучник: рыцарь с луком
      knightArmor: '#3d6fa6',
      knightArmorDark: '#294f7a',
      knightHelmet: '#7fa7cf',
      knightVisor: '#0a141c',
      knightCloak: '#26445f',
      bow: '#e2b96a',
      bowString: 'rgba(240, 240, 220, 0.55)',

      // союзники
      ally: { mage: '#8a63d8', shooter: '#2fa38f', javelin: '#d9862f' },
      allyDetail: { mage: '#c4a8ff', shooter: '#7fe0c8', javelin: '#ffc27a' },
      allyLetter: '#fff6e0',
      allyLetterOutline: 'rgba(0, 0, 0, 0.75)',

      // клетка и бокс прокачки
      cageBg: 'rgba(4, 12, 16, 0.62)',
      cageBars: '#71838d',
      cageBarsDark: '#3c4a52',
      upgradeBox: '#c8952f',
      upgradeBoxLid: '#e6b64a',
      upgradeBoxEdge: '#6a4a18',
      upgradeMark: '#fff0c0',

      // колба с грифоном
      flaskGlass: 'rgba(120, 205, 200, 0.26)',
      flaskEdge: '#9fe0d8',
      flaskShine: 'rgba(225, 250, 246, 0.5)',
      flaskGriffin: '#f0e2a8',

      // гоблины и боссы
      goblin: '#69b844',
      goblinDark: '#3f7a2c',
      goblinEar: '#4f9331',
      goblinFang: '#e8f0d0',
      goblinEye: '#1a2a10',
      bossGoblin: '#357a2c',
      bossGoblinDark: '#224f1c',
      bossGoblinEye: '#ff7a52',
      clubWood: '#7a5a36',
      clubHead: '#9c7a4e',
      dragon: '#c23b2e',
      dragonDark: '#7d1f1a',
      dragonWing: '#9c2c22',
      dragonBelly: '#e07a4a',
      dragonEye: '#ffe36a',

      // грифон (эффект)
      griffinBody: '#f0d98c',
      griffinWing: '#c2a24e',
      griffinBeak: '#e8893a',
      griffinEye: '#3a2c10',

      // снаряды
      arrowShaft: '#eadfae',
      arrowTip: '#d3dbe2',
      arrowFletch: '#d05a4a',
      orbCore: '#f0e6ff',
      orbGlow: 'rgba(180, 140, 255, 0.4)',
      spearShaft: '#e0b070',
      spearTip: '#d6dee6',

      // эффекты и полосы HP
      explosionRing: '#b48cff',
      explosionFlash: '#efe4ff',
      danger: '#ff5b4d',
      heal: '#8ef58f',
      hpBack: 'rgba(0, 0, 0, 0.6)',
      hpFill: '#e0564a'
    }
  };
})(globalThis.PD = globalThis.PD || {});
