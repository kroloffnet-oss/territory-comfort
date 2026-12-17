/* Территория комфорта — общие элементы интерфейса. */
(function () {
  'use strict';

  var panel = document.getElementById('nav-panel');
  var openButton = document.getElementById('menu-toggle');
  var closeButton = document.getElementById('menu-close');

  function setMenu(open) {
    if (!panel || !openButton) return;
    panel.hidden = !open;
    openButton.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('menu-open', open);
    if (open && closeButton) {
      closeButton.focus();
    } else if (!open && openButton) {
      openButton.focus();
    }
  }

  if (openButton) {
    openButton.addEventListener('click', function () {
      setMenu(panel.hidden);
    });
  }
  if (closeButton) {
    closeButton.addEventListener('click', function () {
      setMenu(false);
    });
  }
  if (panel) {
    panel.addEventListener('click', function (event) {
      var link = event.target.closest('a');
      if (link) setMenu(false);
    });
  }
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && panel && !panel.hidden) {
      setMenu(false);
    }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 980 && panel && !panel.hidden) setMenu(false);
  });
})();
