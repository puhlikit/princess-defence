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
    laneHalfWidth: 12,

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

    projectile: { w: 6, h: 16 },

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
      hp: 1,
      speed: 90, speedPerWave: 4, maxSpeed: 150,
      superArcherDamage: 1    // сколько HP снимает обычный гоблин с Суперлучника
    },

    box: { w: 34, h: 34, hp: 3, speed: 26 },
    flask: { w: 36, h: 40, hp: 12, speed: 16, spawnX: 404 },

    bosses: {
      goblinKing: { name: 'Огромный гоблин', w: 96, h: 96, hp: 50, speed: 36, attackInterval: 1.0 },
      dragon: { name: 'Дракон', w: 104, h: 104, hp: 70, speed: 42, attackInterval: 0.8 },
      hpGrowthPerRepeat: 0.4  // HP x (1 + 0.4 * k), k — сколько раз этот тип босса уже появлялся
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
        boxMissed: 'Бокс упущен',
        flaskMissed: 'Колба упущена'
      }
    },

    waves: {
      firstDelay: 0.8,
      intermission: 0.6,
      bossEvery: 5,
      goblinBaseCount: 8,
      goblinPerWave: 3,
      spawnIntervalBase: 0.6,
      spawnIntervalDecay: 0.05,
      spawnIntervalMin: 0.25,
      spawnJitter: 0.2,
      spawnMarginX: 30,
      boxCountEarly: 1,
      boxCountLate: 2,
      boxLateFromWave: 3,
      flaskChance: 0.2,
      bossSpawnT: 0.5,
      bossWaveGoblins: 3,
      bossWaveGoblinInterval: 0.9,
      bossWaveBoxes: 1
    },

    cutscene: {
      duration: 3.0,
      approachTime: 0.8,
      grabHoldUntil: 1.2,
      captions: {
        fallen: 'Суперлучник пал…',
        taken: 'Монстры уносят принцессу…'
      }
    }
  };
})(globalThis.PD = globalThis.PD || {});
