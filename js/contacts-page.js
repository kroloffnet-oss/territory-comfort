/* Территория комфорта — отправка формы обратной связи. */
(function () {
  'use strict';

  var form = document.getElementById('contact-form');
  if (!form) return;
  var success = document.getElementById('contact-ok');
  var successName = document.getElementById('contact-success-name');
  TCForms.bindLive(form);

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!TCForms.validate(form)) return;
    var name = document.getElementById('contact-name').value.trim();
    if (successName) successName.textContent = name;
    if (success) success.hidden = false;
    form.hidden = true;
    if (success) success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  var reset = document.getElementById('contact-more');
  if (reset) {
    reset.addEventListener('click', function () {
      form.reset();
      TCForms.clearErrors(form);
      form.hidden = false;
      success.hidden = true;
      var first = form.querySelector('input');
      if (first) first.focus();
    });
  }
})();
