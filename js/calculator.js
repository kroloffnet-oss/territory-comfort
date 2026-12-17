/* Территория комфорта — калькулятор стоимости строительства и ремонта. */
(function () {
  'use strict';

  var form = document.getElementById('calculator-form');
  if (!form) return;

  var result = document.getElementById('calc-result');
  var request = document.getElementById('calc-request');
  var requestOpen = document.getElementById('calc-request-toggle');
  var requestForm = document.getElementById('calc-request-form');
  var success = document.getElementById('calc-request-success');
  var successText = document.getElementById('calc-request-success-text');
  var areaRange = document.getElementById('calc-area');
  var areaNumber = document.getElementById('calc-area-number');
  var areaOutput = document.getElementById('calc-area-output');
  var typeInputs = form.querySelectorAll('input[name="calc-type"]');
  var finishInputs = form.querySelectorAll('input[name="calc-finish"]');
  var optionInputs = form.querySelectorAll('input[name="calc-option"]');

  var TYPES = {
    house: { label: 'Строительство дома', base: 68000, term: function (a) { return 4 + a / 45; } },
    repair: { label: 'Ремонт и отделка', base: 21000, term: function (a) { return 1 + a / 60; } },
    design: { label: 'Дизайн-проект', base: 2800, term: function (a) { return 0.5 + a / 180; } }
  };
  var FINISHES = {
    base: { label: 'Базовая', factor: 1 },
    comfort: { label: 'Комфорт', factor: 1.22 },
    premium: { label: 'Премиум', factor: 1.55 }
  };
  var OPTIONS = {
    project: { label: 'Проект и инженерия', factor: 0.08 },
    supervision: { label: 'Авторский надзор', factor: 0.04 },
    landscape: { label: 'Благоустройство', factor: 0.12 }
  };
  var last = null;

  function number(value) {
    return Math.round(value / 1000) * 1000;
  }
  function money(value) {
    return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(value) + ' ₽';
  }
  function monthsLabel(value) {
    var rounded = Math.max(1, Math.round(value * 2) / 2);
    var text = String(rounded).replace('.', ',');
    if (rounded === 1) return text + ' месяц';
    if (rounded > 1 && rounded < 5) return text + ' месяца';
    return text + ' месяцев';
  }
  function radioValue(name) {
    var checked = form.querySelector('input[name="' + name + '"]:checked');
    return checked ? checked.value : '';
  }

  function calculate() {
    var area = Math.max(20, Math.min(500, Number(areaRange.value) || 120));
    var type = TYPES[radioValue('calc-type')] || TYPES.house;
    var finish = FINISHES[radioValue('calc-finish')] || FINISHES.base;
    var options = [];
    optionInputs.forEach(function (input) {
      if (input.checked && OPTIONS[input.value]) options.push(input.value);
    });

    var baseCost = area * type.base;
    var finishCost = baseCost * (finish.factor - 1);
    var optionFactor = options.reduce(function (sum, key) { return sum + OPTIONS[key].factor; }, 0);
    var optionCost = baseCost * optionFactor;
    var total = baseCost + finishCost + optionCost;
    var min = number(total * 0.92);
    var max = number(total * 1.08);
    var term = type.term(area) * (1 + (finish.factor - 1) * 0.08);
    last = {
      area: area,
      type: type.label,
      finish: finish.label,
      options: options.map(function (key) { return OPTIONS[key].label; }),
      min: min,
      max: max,
      total: number(total),
      term: monthsLabel(term)
    };

    areaOutput.textContent = area + ' м²';
    areaNumber.value = area;
    document.getElementById('calc-price').textContent = 'от ' + money(min);
    document.getElementById('calc-price-second').textContent = 'до ' + money(max);
    document.getElementById('calc-term').textContent = last.term;
    document.getElementById('calc-base').textContent = money(number(baseCost));
    document.getElementById('calc-finish-amount').textContent = money(number(finishCost));
    document.getElementById('calc-options-amount').textContent = money(number(optionCost));
    document.getElementById('calc-total').textContent = money(last.total);
    document.getElementById('calc-area-caption').textContent = area + ' м² · ' + type.label;

    if (requestForm) requestForm.hidden = true;
    if (success) success.hidden = true;
  }

  function setArea(value) {
    var area = Math.max(20, Math.min(500, Number(value) || 20));
    areaRange.value = area;
    calculate();
  }

  typeInputs.forEach(function (input) { input.addEventListener('change', calculate); });
  finishInputs.forEach(function (input) { input.addEventListener('change', calculate); });
  optionInputs.forEach(function (input) { input.addEventListener('change', calculate); });
  areaRange.addEventListener('input', function () { setArea(areaRange.value); });
  areaNumber.addEventListener('input', function () {
    if (areaNumber.value === '') return;
    setArea(areaNumber.value);
  });

  if (requestOpen && request) {
    requestOpen.addEventListener('click', function () {
      request.hidden = false;
      if (requestForm) requestForm.hidden = false;
      if (success) success.hidden = true;
      request.scrollIntoView({ behavior: 'smooth', block: 'start' });
      var first = request.querySelector('input');
      if (first) setTimeout(function () { first.focus(); }, 350);
    });
  }

  if (requestForm) {
    TCForms.bindLive(requestForm);
    requestForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!TCForms.validate(requestForm)) return;
      var numberText = 'TC-2026-' + String(Math.floor(10000 + Math.random() * 89999));
      var name = document.getElementById('calc-name').value.trim();
      if (successText) {
        successText.textContent = name + ', заявка ' + numberText + ' принята. В расчёте: ' +
          last.area + ' м², ' + last.type.toLowerCase() + ', уровень «' + last.finish.toLowerCase() +
          '». Ориентир — от ' + money(last.min) + ' до ' + money(last.max) + '.';
      }
      if (success) success.hidden = false;
      requestForm.hidden = true;
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  calculate();
})();
