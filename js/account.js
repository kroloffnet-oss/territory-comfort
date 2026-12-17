/* Территория комфорта — демонстрационный личный кабинет, материалы и чат. */
(function () {
  'use strict';

  var loginSection = document.getElementById('account-login');
  var dashboard = document.getElementById('account-dashboard');
  if (!loginSection || !dashboard) return;

  var SESSION_KEY = 'tc_session_v1';
  var CHAT_KEY = 'tc_chat_v1';
  var MATERIALS_KEY = 'tc_materials_v1';
  var DEMO_PHONE = '+7 900 123-45-67';
  var DEMO_CODE = '2468';
  var loginForm = document.getElementById('login-form');
  var loginError = document.getElementById('login-error');
  var phoneInput = document.getElementById('login-phone');
  var codeInput = document.getElementById('login-code');
  var logoutButton = document.getElementById('logout-button');
  var chatMessages = document.getElementById('chat-messages');
  var chatForm = document.getElementById('chat-form');
  var chatInput = document.getElementById('chat-input');
  var typing = document.getElementById('chat-typing');
  var chatList = [];
  var replies = [
    'Принял. Уточню у прораба и вернусь с ответом до конца дня.',
    'Хороший вопрос. Проверю по графику работ и напишу сюда.',
    'Спасибо, зафиксировал. Добавлю задачу в ближайший обход объекта.'
  ];

  var defaultMaterials = [
    { id: 'blocks', label: 'Газобетонные блоки', note: '2 400 шт., поставка закрыта', done: true },
    { id: 'rebar', label: 'Арматура', note: '2,8 т, сертификат в папке объекта', done: true },
    { id: 'concrete', label: 'Бетон', note: '46 м³, плита и лента', done: true },
    { id: 'waterproofing', label: 'Гидроизоляция', note: 'обрешётка и битумная мастика', done: true },
    { id: 'roof', label: 'Кровельная черепица', note: 'доставка 18 января', done: false },
    { id: 'windows', label: 'Окна', note: 'замер 22 января', done: false },
    { id: 'insulation', label: 'Утеплитель', note: 'закупка после кровли', done: false },
    { id: 'door', label: 'Входная дверь', note: 'выбор до 30 января', done: false }
  ];
  var defaultChat = [
    { role: 'manager', author: 'Андрей Малиновский', text: 'Добрый день! Смета по фундаменту закрыта, акт подписан. Следующий платёж — после кровли.', time: '10:42' },
    { role: 'foreman', author: 'Игорь Соколов', text: 'Сегодня закончили армирование стен второго этажа. Завтра планируем заливку.', time: '11:08' },
    { role: 'designer', author: 'Анна Лебедева', text: 'Прислала подборку фасадных светильников. Добавила их в список закупок.', time: '11:31' },
    { role: 'client', author: 'Алексей', text: 'Спасибо, посмотрю. Подскажите, успеваем по срокам?', time: '12:03' },
    { role: 'manager', author: 'Андрей Малиновский', text: 'Да, идём по графику. Небольшой запас — две недели.', time: '12:11' }
  ];

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var data = JSON.parse(raw);
      return data && typeof data === 'object' ? data : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function digits(value) { return String(value || '').replace(/\D/g, ''); }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
    });
  }

  function setAccountView(loggedIn) {
    loginSection.hidden = loggedIn;
    dashboard.hidden = !loggedIn;
  }

  function currentSession() {
    var session = read(SESSION_KEY, null);
    return session && session.name ? session : null;
  }

  function login(phone, code) {
    var raw = digits(phone);
    if (raw.length < 10 || raw.length > 15 || code !== DEMO_CODE) {
      if (loginError) {
        loginError.hidden = false;
        loginError.textContent = 'Не удалось войти. Проверьте телефон и код. Для демо используйте данные ниже.';
      }
      return false;
    }
    write(SESSION_KEY, { name: 'Алексей', phone: DEMO_PHONE, loggedInAt: new Date().toISOString() });
    if (loginError) loginError.hidden = true;
    renderDashboard();
    setAccountView(true);
    if (window.location.hash === '#chat') selectTab('chat');
    return true;
  }

  function renderDashboard() {
    var session = currentSession();
    if (!session) return;
    var name = document.getElementById('account-name');
    if (name) name.textContent = 'Здравствуйте, ' + session.name + '!';
    renderMaterials();
    renderChat();
  }

  function renderMaterials() {
    var materials = read(MATERIALS_KEY, null);
    if (!Array.isArray(materials) || materials.length !== defaultMaterials.length) {
      materials = defaultMaterials.map(function (item) { return Object.assign({}, item); });
      write(MATERIALS_KEY, materials);
    }
    var bought = materials.filter(function (item) { return item.done; });
    var todo = materials.filter(function (item) { return !item.done; });
    var boughtBox = document.getElementById('materials-bought');
    var todoBox = document.getElementById('materials-todo');
    var boughtCount = document.getElementById('materials-bought-count');
    var todoCount = document.getElementById('materials-todo-count');
    if (boughtBox) {
      boughtBox.innerHTML = bought.length ? bought.map(function (item) {
        return '<div class="material-item"><span class="material-item__check" aria-hidden="true">✓</span><span class="material-item__text">' +
          escapeHtml(item.label) + '<small>' + escapeHtml(item.note) + '</small></span></div>';
      }).join('') : '<p class="account-card__text">Все материалы закуплены.</p>';
    }
    if (todoBox) {
      todoBox.innerHTML = todo.length ? todo.map(function (item) {
        return '<div class="material-item material-item--todo"><span class="material-item__check" aria-hidden="true">○</span><span class="material-item__text">' +
          escapeHtml(item.label) + '<small>' + escapeHtml(item.note) + '</small></span><button class="material-item__mark" type="button" data-material-mark="' +
          item.id + '">Отметить</button></div>';
      }).join('') : '<p class="account-card__text">Список закупок закрыт — можно переходить к следующему этапу.</p>';
    }
    if (boughtCount) boughtCount.textContent = bought.length + ' позиции';
    if (todoCount) todoCount.textContent = todo.length + ' позиции';
  }

  function renderChat() {
    if (!chatMessages) return;
    var stored = read(CHAT_KEY, null);
    if (!Array.isArray(stored) || !stored.length) {
      chatList = defaultChat.map(function (item) { return Object.assign({}, item); });
      write(CHAT_KEY, chatList);
    } else {
      chatList = stored;
    }
    chatMessages.innerHTML = chatList.map(function (message) {
      var role = message.role || 'manager';
      return '<div class="chat-message chat-message--' + role + '">' +
        '<span class="chat-message__avatar" aria-hidden="true">' + escapeHtml(message.author.slice(0, 1)) + '</span>' +
        '<div class="chat-message__body"><div class="chat-message__meta"><strong>' + escapeHtml(message.author) + '</strong><span>' + escapeHtml(message.time) + '</span></div>' +
        '<p>' + escapeHtml(message.text) + '</p></div></div>';
    }).join('');
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function addChatMessage(role, author, text) {
    var now = new Date();
    var time = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    chatList.push({ role: role, author: author, text: text, time: time });
    write(CHAT_KEY, chatList);
    renderChat();
  }

  function selectTab(name) {
    var tabs = document.querySelectorAll('[data-account-tab]');
    var panels = document.querySelectorAll('[data-account-panel]');
    tabs.forEach(function (tab) {
      var active = tab.getAttribute('data-account-tab') === name;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
    });
    panels.forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-account-panel') !== name;
    });
    if (name === 'materials') renderMaterials();
    if (name === 'chat') {
      renderChat();
      if (chatInput) chatInput.focus();
    }
  }

  if (loginForm) {
    loginForm.addEventListener('submit', function (event) {
      event.preventDefault();
      login(phoneInput.value, codeInput.value.trim());
    });
  }
  var demoButton = document.getElementById('login-demo');
  if (demoButton) {
    demoButton.addEventListener('click', function () {
      phoneInput.value = DEMO_PHONE;
      codeInput.value = DEMO_CODE;
      login(DEMO_PHONE, DEMO_CODE);
    });
  }
  if (logoutButton) {
    logoutButton.addEventListener('click', function () {
      try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
      setAccountView(false);
      if (loginError) loginError.hidden = true;
    });
  }

  document.querySelectorAll('[data-account-tab]').forEach(function (tab) {
    tab.addEventListener('click', function () { selectTab(tab.getAttribute('data-account-tab')); });
  });
  document.querySelectorAll('[data-open-chat]').forEach(function (button) {
    button.addEventListener('click', function () { selectTab('chat'); });
  });

  var materialsPanel = document.getElementById('materials-bought');
  if (materialsPanel) {
    document.addEventListener('click', function (event) {
      var button = event.target.closest('[data-material-mark]');
      if (!button) return;
      var materials = read(MATERIALS_KEY, null);
      if (!Array.isArray(materials)) return;
      materials.forEach(function (item) {
        if (item.id === button.getAttribute('data-material-mark')) item.done = true;
      });
      write(MATERIALS_KEY, materials);
      renderMaterials();
    });
  }

  if (chatForm) {
    chatForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var text = chatInput.value.trim();
      if (!text) return;
      chatInput.value = '';
      addChatMessage('client', 'Алексей', text);
      if (typing) typing.classList.add('is-visible');
      setTimeout(function () {
        if (typing) typing.classList.remove('is-visible');
        addChatMessage('manager', 'Андрей Малиновский', replies[Math.floor(Math.random() * replies.length)]);
      }, 900);
    });
  }
  document.querySelectorAll('[data-chat-quick]').forEach(function (button) {
    button.addEventListener('click', function () {
      if (!chatInput) return;
      chatInput.value = button.getAttribute('data-chat-quick');
      chatInput.focus();
    });
  });

  if (currentSession()) {
    renderDashboard();
    setAccountView(true);
    if (window.location.hash === '#chat') selectTab('chat');
  } else {
    setAccountView(false);
  }
})();
