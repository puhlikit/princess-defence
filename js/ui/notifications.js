/*
 * DOM-тосты уведомлений («Получен маг!», «Грифон!», «+1 HP», «Бокс упущен» и т.д.).
 * Только читает state.notices: текст и время жизни задаёт/тикает логика (game/notices.js).
 * Сообщения складываются в стек #notices и исчезают по истечении ttl.
 */
(function (PD) {
  'use strict';

  var MAX_VISIBLE = 5;

  function create(doc) {
    var host = doc.getElementById('notices');
    var nodes = {}; // id -> DOM-элемент тоста
    var order = []; // id в порядке появления

    function removeNode(id) {
      var el = nodes[id];
      if (el && el.parentNode === host) host.removeChild(el);
      delete nodes[id];
    }

    function update(state) {
      var list = state.notices;
      var alive = {};
      var i, id;

      for (i = 0; i < list.length; i++) alive[list[i].id] = true;

      // Убрать исчезнувшие (истёк ttl или забег сброшен).
      for (i = order.length - 1; i >= 0; i--) {
        id = order[i];
        if (!alive[id]) {
          removeNode(id);
          order.splice(i, 1);
        }
      }

      // Добавить новые (старые сверху, новые снизу).
      for (i = 0; i < list.length; i++) {
        id = list[i].id;
        if (!nodes[id]) {
          var el = doc.createElement('div');
          el.className = 'notice';
          el.textContent = list[i].text;
          host.appendChild(el);
          nodes[id] = el;
          order.push(id);
        }
      }

      // Не копить слишком много тостов одновременно.
      while (order.length > MAX_VISIBLE) {
        id = order.shift();
        removeNode(id);
      }
    }

    return { update: update };
  }

  PD.notifications = { create: create, MAX_VISIBLE: MAX_VISIBLE };
})(globalThis.PD = globalThis.PD || {});
