/* Территория комфорта — витрина проектов и фильтры. */
(function () {
  'use strict';

  var projects = (window.TC && TC.projects) ? TC.projects : [];

  function card(project) {
    return [
      '<article class="project-card">',
      '  <a class="project-card__media" href="project.html?id=' + encodeURIComponent(project.id) + '" aria-label="' + project.title + '">',
      '    <img src="' + project.image + '" alt="' + project.imageAlt + '" loading="lazy">',
      '  </a>',
      '  <div class="project-card__body">',
      '    <div class="project-card__meta"><span>' + project.categoryLabel + '</span><span>' + project.year + '</span></div>',
      '    <h3><a href="project.html?id=' + encodeURIComponent(project.id) + '">' + project.title + '</a></h3>',
      '    <div class="project-card__facts">',
      '      <span>' + project.location + '</span>',
      '      <span>' + project.area + '</span>',
      '    </div>',
      '  </div>',
      '</article>'
    ].join('');
  }

  var featured = document.querySelector('[data-featured-projects]');
  if (featured) {
    var selected = projects.filter(function (project) { return project.featured; }).slice(0, 3);
    featured.innerHTML = selected.map(card).join('');
  }

  var grid = document.getElementById('projects-grid');
  if (grid) {
    var chips = Array.prototype.slice.call(document.querySelectorAll('.filter-chip'));
    var sort = document.getElementById('projects-sort');
    var count = document.getElementById('projects-count');
    var state = { filter: 'all', sort: 'new' };

    function render() {
      var list = projects.filter(function (project) {
        return state.filter === 'all' || project.category === state.filter;
      });
      if (state.sort === 'title') {
        list.sort(function (a, b) { return a.title.localeCompare(b.title, 'ru'); });
      } else if (state.sort === 'area') {
        list.sort(function (a, b) { return b.areaValue - a.areaValue; });
      } else {
        list.sort(function (a, b) { return b.year - a.year; });
      }
      grid.innerHTML = list.length
        ? list.map(card).join('')
        : '<p class="project-grid__empty">В этой категории пока нет проектов. Выберите другой раздел.</p>';
      if (count) {
        var word = list.length === 1 ? 'проект' : (list.length > 1 && list.length < 5 ? 'проекта' : 'проектов');
        count.textContent = 'Найдено: ' + list.length + ' ' + word;
      }
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (item) { item.classList.remove('is-active'); item.setAttribute('aria-pressed', 'false'); });
        chip.classList.add('is-active');
        chip.setAttribute('aria-pressed', 'true');
        state.filter = chip.getAttribute('data-filter') || 'all';
        render();
      });
    });
    if (sort) {
      sort.addEventListener('change', function () {
        state.sort = sort.value;
        render();
      });
    }
    render();
  }
})();
