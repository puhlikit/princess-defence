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

  PD.notices = { add: add, update: update, allyGotText: allyGotText };
})(globalThis.PD = globalThis.PD || {});
