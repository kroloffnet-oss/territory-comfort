/* Территория комфорта — проверка форм без перезагрузки страницы. */
(function () {
  'use strict';

  function messageFor(field) {
    var rule = field.getAttribute('data-rule') || '';
    var isBox = field.type === 'checkbox';
    var value = isBox ? field.checked : field.value.trim();
    var rules = rule.split(/\s+/);

    if (rules.indexOf('required') > -1) {
      if (isBox && !value) return 'Нужно ваше согласие.';
      if (!isBox && !value) return field.tagName === 'SELECT' ? 'Выберите вариант.' : 'Заполните это поле.';
    }
    if (!value) return '';

    if (rules.indexOf('phone') > -1) {
      var digits = value.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) {
        return 'Введите телефон, например +7 812 234-56-78.';
      }
    }
    if (rules.indexOf('email') > -1) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        return 'Введите почту, например name@mail.ru.';
      }
    }
    if (rules.indexOf('message') > -1 && value.length < 10) {
      return 'Напишите чуть подробнее — хотя бы 10 символов.';
    }
    if (field.getAttribute('data-minlength')) {
      var min = parseInt(field.getAttribute('data-minlength'), 10);
      if (min && value.length < min) return 'Минимум ' + min + ' символов.';
    }
    return '';
  }

  function markField(field, message) {
    var wrap = field.closest ? field.closest('.field') : null;
    if (!wrap) return;
    wrap.classList.toggle('is-invalid', !!message);
    var error = wrap.querySelector('.field__error');
    if (error) error.textContent = message || '';
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validate(form) {
    var fields = form.querySelectorAll('[data-rule]');
    var firstBad = null;
    var ok = true;
    for (var i = 0; i < fields.length; i++) {
      var message = messageFor(fields[i]);
      markField(fields[i], message);
      if (message) {
        if (!firstBad) firstBad = fields[i];
        ok = false;
      }
    }
    if (firstBad) firstBad.focus();
    return ok;
  }

  function clearErrors(form) {
    var wraps = form.querySelectorAll('.field.is-invalid');
    for (var i = 0; i < wraps.length; i++) wraps[i].classList.remove('is-invalid');
    var fields = form.querySelectorAll('[data-rule]');
    for (var j = 0; j < fields.length; j++) fields[j].setAttribute('aria-invalid', 'false');
  }

  function bindLive(form) {
    if (!form) return;
    var fields = form.querySelectorAll('[data-rule]');
    for (var i = 0; i < fields.length; i++) {
      (function (field) {
        var eventName = field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'input';
        field.addEventListener(eventName, function () {
          var wrap = field.closest ? field.closest('.field') : null;
          if (wrap && wrap.classList.contains('is-invalid')) {
            markField(field, messageFor(field));
          }
        });
      })(fields[i]);
    }
  }

  window.TCForms = {
    validate: validate,
    clearErrors: clearErrors,
    bindLive: bindLive
  };
})();
