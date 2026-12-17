/* Территория комфорта — карточка проекта. */
(function () {
  'use strict';

  var root = document.getElementById('project-root');
  if (!root) return;

  var projects = (window.TC && TC.projects) ? TC.projects : [];
  var params = new URLSearchParams(window.location.search);
  var id = params.get('id');
  var project = projects.filter(function (item) { return item.id === id; })[0];

  function notFound() {
    document.title = 'Проект не найден — Территория комфорта';
    var crumb = document.getElementById('project-crumb');
    if (crumb) crumb.textContent = 'Проект не найден';
    root.innerHTML = [
      '<div class="project-page__empty">',
      '  <p class="eyebrow">Проект</p>',
      '  <h1 class="project-page__title">Такого проекта пока нет</h1>',
      '  <p class="project-page__body">Возможно, ссылка устарела. Откройте портфолио и выберите другой объект.</p>',
      '  <a class="btn" href="projects.html">Все проекты</a>',
      '</div>'
    ].join('');
  }

  if (!project) {
    notFound();
    return;
  }

  document.title = project.title + ' — Территория комфорта';
  var meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', project.excerpt);
  var crumb = document.getElementById('project-crumb');
  if (crumb) crumb.textContent = project.title;

  root.innerHTML = [
    '<div class="project-page__media">',
    '  <img src="' + project.image + '" alt="' + project.imageAlt + '">',
    '</div>',
    '<div class="project-page__content">',
    '  <p class="eyebrow">' + project.categoryLabel + ' · ' + project.year + '</p>',
    '  <h1 class="project-page__title">' + project.title + '</h1>',
    '  <div class="project-page__meta">',
    '    <div><strong>Локация</strong>' + project.location + '</div>',
    '    <div><strong>Площадь</strong>' + project.area + '</div>',
    '    <div><strong>Срок</strong>' + project.duration + '</div>',
    '    <div><strong>Бюджет</strong>' + project.budget + '</div>',
    '  </div>',
    '  <div class="project-page__body">',
    '    <p>' + project.description + '</p>',
    '    <h2>Что вошло в проект</h2>',
    '    <ul>' + project.scope.map(function (item) { return '<li>' + item + '</li>'; }).join('') + '</ul>',
    '    <h2>Этапы работы</h2>',
    '    <ul>' + project.stages.map(function (item) { return '<li>' + item + '</li>'; }).join('') + '</ul>',
    '    <a class="btn" href="contacts.html">Обсудить похожий проект</a>',
    '  </div>',
    '</div>'
  ].join('');
})();
