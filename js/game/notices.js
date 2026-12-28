/*
 * Уведомления (всплывающие сообщения для игрока) — чистые данные: state.notices.
 * Логика добавляет текст и тикает время жизни; отрисовкой занимается js/ui/notifications.js.
 */
(function (PD) {
  'use strict';

  function add(state, text) {
    var notice = { id: state.noticeSeq, text: text, ttl: PD.config.notices.ttl };
    state.noticeSeq += 1;
    state.notices.push(notice);
    return notice;
  }

  function update(state, dt) {
    var list = state.notices;
    for (var i = list.length - 1; i >= 0; i--) {
      list[i].ttl -= dt;
      if (list[i].ttl <= 0) list.splice(i, 1);
    }
  }

  // Текст «Получен <имя>!» по типу союзника.
  function allyGotText(type) {
    var cfg = PD.config;
    var name = cfg.allies.types[type] ? cfg.allies.types[type].name : type;
    return cfg.notices.texts.allyGot.replace('{name}', name);
  }

  // Множитель атакспида для HUD и уведомлений: до 2 знаков, без хвостовых нулей,
  // но минимум один знак после запятой: 1.15 -> «1.15», 1.3225 -> «1.32», 4 -> «4.0».
  function formatMult(v) {
    var s = (Math.round(v * 100) / 100).toFixed(2);
    s = s.replace(/0+$/, '');
    if (s.charAt(s.length - 1) === '.') s += '0';
    return s;
  }

  // Текст «Скорость стрельбы ×1.2!».
  function upgradeGotText(mult) {
    return PD.config.notices.texts.upgradeGot.replace('{mult}', formatMult(mult));
  }

  PD.notices = {
    add: add,
    update: update,
    allyGotText: allyGotText,
    formatMult: formatMult,
    upgradeGotText: upgradeGotText
  };
})(globalThis.PD = globalThis.PD || {});
