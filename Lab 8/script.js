/* Лабораторная работа № 8 — JavaScript, DOM и события.
   Скрипт подключён ко всем страницам сайта и использует отдельные обработчики событий. */
'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Общие элементы: переключение темы и часы в подвале.
function setupThemeAndClock() {
  const header = $('.site-header');
  if (header && !$('#theme-toggle')) {
    const button = document.createElement('button');
    button.id = 'theme-toggle';
    button.type = 'button';
    button.className = 'theme-toggle';
    button.textContent = 'Тёмная тема';
    button.setAttribute('aria-pressed', 'false');
    header.append(button);
    const savedTheme = localStorage.getItem('site-theme');
    if (savedTheme === 'dark') applyTheme(true);
    button.addEventListener('click', () => {
      const dark = !document.body.classList.contains('dark-theme');
      applyTheme(dark);
      localStorage.setItem('site-theme', dark ? 'dark' : 'light');
    });
  }
  const footer = $('.site-footer');
  if (footer && !$('#site-clock')) {
    const clock = document.createElement('p');
    clock.id = 'site-clock';
    clock.className = 'site-clock';
    clock.setAttribute('aria-live', 'off');
    footer.append(clock);
    const updateClock = () => {
      const now = new Date();
      clock.textContent = `Текущее время: ${now.toLocaleTimeString('ru-RU')}`;
    };
    updateClock();
    window.setInterval(updateClock, 1000);
  }
}
function applyTheme(isDark) {
  document.body.classList.toggle('dark-theme', isDark);
  const button = $('#theme-toggle');
  if (button) {
    button.textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
    button.setAttribute('aria-pressed', String(isDark));
  }
}

// Базовый уровень: приветствие, показ подробностей, добавление друга, галерея, расписание.
function setupBasicInteractions() {
  $('#greet-button')?.addEventListener('click', () => window.alert('Добро пожаловать на мой учебный сайт!'));

  const detailsButton = $('#details-toggle');
  const details = $('#bio-details');
  detailsButton?.addEventListener('click', () => {
    const isHidden = details.hidden;
    details.hidden = !isHidden;
    detailsButton.textContent = isHidden ? 'Скрыть подробности' : 'Показать подробности';
    detailsButton.setAttribute('aria-expanded', String(isHidden));
  });

  const addFriendToggle = $('#add-friend-toggle');
  const addFriendForm = $('#add-friend-form');
  addFriendToggle?.addEventListener('click', () => {
    addFriendForm.hidden = !addFriendForm.hidden;
    if (!addFriendForm.hidden) $('#new-friend-name')?.focus();
  });
  addFriendForm?.addEventListener('submit', event => {
    event.preventDefault();
    const input = $('#new-friend-name');
    const name = input.value.trim();
    if (name.length < 2) { input.setCustomValidity('Введите имя не короче двух символов.'); input.reportValidity(); return; }
    input.setCustomValidity('');
    const item = document.createElement('li');
    const strong = document.createElement('strong');
    strong.textContent = `${name}.`;
    item.append(strong, document.createTextNode(' Добавлен в список на этой странице.'));
    $('#friends-list')?.append(item);
    input.value = '';
    addFriendForm.hidden = true;
    addFriendToggle.textContent = 'Добавить ещё одного друга';
  });

  const mainImage = $('#gallery-main');
  $$('.gallery-thumb').forEach(button => {
    button.setAttribute('aria-pressed', String(button.classList.contains('is-selected')));
    button.addEventListener('click', () => {
    if (!mainImage) return;
    mainImage.src = button.dataset.image;
    mainImage.alt = button.dataset.alt || 'Изображение из галереи';
    const caption = $('#gallery-caption');
    if (caption) caption.textContent = button.dataset.caption || mainImage.alt;
    $$('.gallery-thumb').forEach(item => {
      const selected = item === button;
      item.classList.toggle('is-selected', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    });
  });

  const scheduleButton = $('#schedule-toggle');
  const schedule = $('#schedule-content');
  scheduleButton?.addEventListener('click', () => {
    const willShow = schedule.hidden;
    schedule.hidden = !willShow;
    scheduleButton.textContent = willShow ? 'Скрыть расписание' : 'Показать расписание';
    scheduleButton.setAttribute('aria-expanded', String(willShow));
  });
}

// Средний уровень: валидация всех форм, слайдер, фильтр списка группы.
function setupForms() {
  $$('.lab-form').forEach(form => {
    const fields = $$('input:not([type="checkbox"]), textarea', form);
    fields.forEach(field => {
      let error = field.nextElementSibling;
      if (!error || !error.classList.contains('field-error')) {
        error = document.createElement('span');
        error.className = 'field-error';
        error.setAttribute('aria-live', 'polite');
        field.insertAdjacentElement('afterend', error);
      }
      const validate = () => {
        const value = field.value.trim();
        let message = '';
        if (field.required && !value) message = 'Это поле обязательно для заполнения.';
        else if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = 'Введите корректный email.';
        else if (field.minLength > 0 && value.length < field.minLength) message = `Минимальная длина: ${field.minLength} символа(ов).`;
        else if (field.type === 'number' && value && !field.checkValidity()) message = `Введите число от ${field.min} до ${field.max}.`;
        error.textContent = message;
        field.classList.toggle('input-invalid', Boolean(message));
        field.setAttribute('aria-invalid', String(Boolean(message)));
        return !message;
      };
      field.addEventListener('input', validate);
      field.addEventListener('blur', validate);
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      let valid = true;
      fields.forEach(field => {
        const error = field.nextElementSibling?.classList.contains('field-error') ? field.nextElementSibling : null;
        const value = field.value.trim();
        let message = '';
        if (field.required && !value) message = 'Это поле обязательно для заполнения.';
        else if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = 'Введите корректный email.';
        else if (field.minLength > 0 && value.length < field.minLength) message = `Минимальная длина: ${field.minLength} символа(ов).`;
        else if (field.type === 'number' && value && !field.checkValidity()) message = `Введите число от ${field.min} до ${field.max}.`;
        if (error) error.textContent = message;
        field.classList.toggle('input-invalid', Boolean(message));
        field.setAttribute('aria-invalid', String(Boolean(message)));
        if (message) valid = false;
      });
      const checkbox = $('input[type="checkbox"][required]', form);
      checkbox?.addEventListener('change', () => checkbox.setCustomValidity(''));
      if (checkbox && !checkbox.checked) { checkbox.setCustomValidity('Необходимо подтвердить согласие.'); valid = false; }
      if (!valid) { form.reportValidity(); return; }
      let status = $('.form-status', form);
      if (!status) { status = document.createElement('p'); status.className = 'form-status'; status.setAttribute('role','status'); form.append(status); }
      status.textContent = 'Данные проверены. Демонстрационная форма успешно обработана.';
      form.reset();
      fields.forEach(field => { field.classList.remove('input-invalid'); field.setAttribute('aria-invalid','false'); if (field.nextElementSibling?.classList.contains('field-error')) field.nextElementSibling.textContent=''; });
    });
  });

  const search = $('#group-search');
  const rows = $$('#group-members-table tbody tr');
  const status = $('#group-search-status');
  search?.addEventListener('input', () => {
    const query = search.value.trim().toLocaleLowerCase('ru');
    let visible = 0;
    rows.forEach(row => {
      const match = row.textContent.toLocaleLowerCase('ru').includes(query);
      row.hidden = !match;
      if (match) visible++;
    });
    if (status) status.textContent = `Найдено участников: ${visible}`;
  });
}

// Слайдер картинок: добавлен на главную страницу как демонстрация массива изображений.
function setupSlider() {
  const main = $('#main-content');
  if (!main || document.body.classList.contains('sps-page') || $('#site-slider')) return;
  const card = document.createElement('article');
  card.id = 'site-slider';
  card.className = 'site-slider';
  card.innerHTML = `<h2>Галерея сайта</h2><div class="slider-frame"><img id="slider-image" src="assets/index.webp" alt="Иллюстрация главной страницы"></div><div class="slider-controls"><button type="button" id="slider-prev" class="action-button">Назад</button><span id="slider-counter" aria-live="polite">1 / 4</span><button type="button" id="slider-next" class="action-button">Вперёд</button></div>`;
  main.append(card);
  const images = [
    {src:'assets/index.webp', alt:'Главная страница сайта'},
    {src:'assets/about.webp', alt:'Страница обо мне'},
    {src:'assets/friends.webp', alt:'Страница друзей'},
    {src:'assets/gruppa.webp', alt:'Страница группы'}
  ];
  let current = 0;
  const render = () => {
    $('#slider-image').src = images[current].src;
    $('#slider-image').alt = images[current].alt;
    $('#slider-counter').textContent = `${current + 1} / ${images.length}`;
  };
  $('#slider-prev').addEventListener('click', () => { current = (current - 1 + images.length) % images.length; render(); });
  $('#slider-next').addEventListener('click', () => { current = (current + 1) % images.length; render(); });
}

// Повышенный уровень: To-Do с localStorage.
function setupTodo() {
  const form = $('#todo-form');
  const list = $('#todo-list');
  if (!form || !list) return;
  let tasks = [];
  try { tasks = JSON.parse(localStorage.getItem('site-tasks') || '[]'); if (!Array.isArray(tasks)) tasks = []; }
  catch { tasks = []; }
  const save = () => localStorage.setItem('site-tasks', JSON.stringify(tasks));
  const render = () => {
    list.replaceChildren();
    tasks.forEach(task => {
      const item = document.createElement('li');
      item.className = 'todo-item';
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox'; checkbox.checked = task.done;
      checkbox.addEventListener('change', () => { task.done = checkbox.checked; save(); render(); });
      const text = document.createElement('span'); text.textContent = task.text;
      if (task.done) text.classList.add('task-done');
      label.append(checkbox, text);
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'small-button'; remove.textContent = 'Удалить';
      remove.addEventListener('click', () => { tasks = tasks.filter(entry => entry.id !== task.id); save(); render(); });
      item.append(label, remove); list.append(item);
    });
    $('#todo-empty').hidden = tasks.length > 0;
  };
  form.addEventListener('submit', event => {
    event.preventDefault();
    const input = $('#todo-input'); const value = input.value.trim();
    if (!value) { input.setCustomValidity('Введите текст задачи.'); input.reportValidity(); return; }
    tasks.push({id: `${Date.now()}-${Math.random()}`, text:value, done:false});
    save(); render(); input.value = ''; input.focus();
  });
  render();
}

// Повышенный уровень: карта без внешних API, координаты рассчитываются внутри блока.
function setupMap() {
  const map = $('#component-map');
  if (!map) return;
  const marker = $('#map-marker');
  const output = $('#map-coordinates');
  map.addEventListener('click', event => {
    const rect = map.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
    marker.hidden = false;
    marker.style.left = `${x}%`; marker.style.top = `${y}%`;
    output.textContent = `Метка: X = ${x.toFixed(1)}%, Y = ${y.toFixed(1)}%.`;
  });
}

// Повышенный уровень: интерактивная архитектура и фильтрация реестра компонентов.
function setupArchitecture() {
  const layerButtons = $$('.layer-button');
  const nodes = $$('[data-component]');
  const levels = $$('[data-architecture-level]');
  const description = $('#layer-description');
  const labels = {
    context:'Контекст: внешние системы и пользователи взаимодействуют с платформой обмена сообщениями.',
    containers:'Контейнеры: сервис-отправитель передаёт событие брокеру, а сервис-получатель обрабатывает его.',
    components:'Компоненты: Producer формирует событие, Broker маршрутизирует его, Consumer выполняет обработку.'
  };
  const storedLayer = localStorage.getItem('sps-layer');
  const savedLayer = ['context', 'containers', 'components'].includes(storedLayer) ? storedLayer : 'context';
  const setLayer = layer => {
    levels.forEach(level => { level.hidden = level.dataset.architectureLevel !== layer; });
    nodes.forEach(node => { node.hidden = layer !== 'components'; });
    layerButtons.forEach(button => button.classList.toggle('is-active', button.dataset.layer === layer));
    if (description) description.textContent = labels[layer] || labels.context;
    localStorage.setItem('sps-layer', layer);
  };
  layerButtons.forEach(button => button.addEventListener('click', () => setLayer(button.dataset.layer)));
  if (layerButtons.length) setLayer(savedLayer);

  const filter = $('#component-search');
  const tableRows = $$('.sps-page article table tbody tr');
  filter?.addEventListener('input', () => {
    const query = filter.value.trim().toLocaleLowerCase('ru');
    tableRows.forEach(row => { row.hidden = !row.textContent.toLocaleLowerCase('ru').includes(query); });
  });
}

// Анимация появления при прокрутке через Intersection Observer.
function setupScrollReveal() {
  const items = $$('[data-reveal], main > section, main > article, main > aside');
  if (!('IntersectionObserver' in window)) { items.forEach(item => item.classList.add('is-visible')); return; }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    });
  }, {threshold:0.12});
  items.forEach(item => { item.classList.add('reveal-item'); observer.observe(item); });
}

// Дополнительное событие mouseover: краткая подсказка для архитектурных узлов.
function setupHoverHints() {
  const nodes = $$('.flow-node');
  const description = $('#layer-description');
  const defaultText = description?.textContent || '';
  nodes.forEach(node => {
    node.addEventListener('mouseover', () => {
      if (description) description.textContent = `${node.querySelector('h3')?.textContent || 'Компонент'}: ${node.querySelector('p')?.textContent || 'описание отсутствует'}`;
    });
    node.addEventListener('mouseout', () => {
      if (description) description.textContent = defaultText;
    });
  });
}

// Инициализация после построения DOM.
document.addEventListener('DOMContentLoaded', () => {
  setupThemeAndClock();
  setupBasicInteractions();
  setupForms();
  setupSlider();
  setupTodo();
  setupMap();
  setupArchitecture();
  setupHoverHints();
  setupScrollReveal();
});
