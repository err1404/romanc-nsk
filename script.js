(function () {
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobile-menu');
  var iconOpen = document.getElementById('burger-open');
  var iconClose = document.getElementById('burger-close');

  function setMenu(open) {
    menu.classList.toggle('hidden', !open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    iconOpen.classList.toggle('hidden', open);
    iconClose.classList.toggle('hidden', !open);
  }
  burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      burger.focus();
    }
  });

  var list = document.getElementById('calc-list');
  var totalEl = document.getElementById('calc-total');
  var noteEl = document.getElementById('calc-note');
  var errorEl = document.getElementById('calc-error');
  var tg = document.getElementById('send-tg');
  var wa = document.getElementById('send-wa');
  var car = document.getElementById('car');
  var comment = document.getElementById('comment');
  var services = [];

  function fmt(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  }

  document.querySelectorAll('[data-svc]').forEach(function (el, i) {
    var price = el.getAttribute('data-price');
    var svc = {
      id: 'svc-' + i,
      name: el.getAttribute('data-svc'),
      price: price ? Number(price) : null,
      fixed: el.getAttribute('data-fixed') === '1'
    };
    services.push(svc);
    var label = document.createElement('label');
    label.className = 'flex min-h-[56px] items-center gap-3 py-2 hover:bg-graphite';
    label.setAttribute('for', svc.id);
    var input = document.createElement('input');
    input.type = 'checkbox';
    input.id = svc.id;
    input.className = 'h-6 w-6 shrink-0 accent-amber';
    var text = document.createElement('span');
    text.className = 'flex-1';
    text.textContent = svc.name;
    var cost = document.createElement('span');
    cost.className = 'shrink-0 text-right font-semibold ' + (svc.price ? 'text-amber' : 'text-mute');
    cost.textContent = svc.price ? (svc.fixed ? '' : 'от ') + fmt(svc.price) + '\u00A0₽' : 'после осмотра';
    label.append(input, text, cost);
    list.appendChild(label);
    svc.input = input;
  });

  function selected() {
    return services.filter(function (s) { return s.input.checked; });
  }

  function buildText(items) {
    var sum = 0, anyFrom = false, unpriced = false;
    var lines = items.map(function (s) {
      if (s.price) {
        sum += s.price;
        if (!s.fixed) anyFrom = true;
        return '- ' + s.name + ': ' + (s.fixed ? '' : 'от ') + fmt(s.price) + ' ₽';
      }
      unpriced = true;
      return '- ' + s.name + ': цена после осмотра';
    });
    var msg = 'Здравствуйте! Хочу записаться в Romanc` detailing.\nУслуги:\n' + lines.join('\n');
    if (sum) msg += '\nПредварительно: ' + (anyFrom ? 'от ' : '') + fmt(sum) + ' ₽ (по ценам 2GIS)';
    if (car.value.trim()) msg += '\nАвтомобиль: ' + car.value.trim();
    if (comment.value.trim()) msg += '\nКомментарий: ' + comment.value.trim();
    return msg;
  }

  function update() {
    var items = selected();
    if (!items.length) {
      totalEl.textContent = 'Ничего не выбрано';
      noteEl.textContent = 'Отметьте хотя бы одну услугу слева.';
      tg.href = 'https://t.me/romantsov1';
      wa.href = 'https://wa.me/79963800668';
      return;
    }
    errorEl.classList.add('hidden');
    var sum = 0, anyFrom = false, unpriced = 0;
    items.forEach(function (s) {
      if (s.price) { sum += s.price; if (!s.fixed) anyFrom = true; } else { unpriced++; }
    });
    totalEl.textContent = sum ? (anyFrom ? 'от ' : '') + fmt(sum) + '\u00A0₽' : 'Цену назовём после осмотра';
    noteEl.textContent = 'Цены по данным 2GIS, финальная стоимость после осмотра авто.' +
      (unpriced && sum ? ' ' + unpriced + ' поз. без цены в сумму не входит.' : '');
    var text = encodeURIComponent(buildText(items));
    tg.href = 'https://t.me/romantsov1?text=' + text;
    wa.href = 'https://wa.me/79963800668?text=' + text;
  }

  list.addEventListener('change', update);
  car.addEventListener('input', update);
  comment.addEventListener('input', update);
  [tg, wa].forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!selected().length) {
        e.preventDefault();
        errorEl.classList.remove('hidden');
        list.querySelector('input').focus();
      }
    });
  });
  document.getElementById('calc-form').addEventListener('submit', function (e) { e.preventDefault(); });
  update();

  var box = document.getElementById('lightbox');
  var boxImg = document.getElementById('lightbox-img');
  var opener = null;
  document.querySelectorAll('[data-lightbox]').forEach(function (b) {
    b.addEventListener('click', function () {
      opener = b;
      boxImg.src = b.getAttribute('data-lightbox');
      boxImg.alt = b.getAttribute('data-alt');
      boxImg.width = Number(b.getAttribute('data-w'));
      boxImg.height = Number(b.getAttribute('data-h'));
      box.showModal();
    });
  });
  function closeBox() { box.close(); }
  document.getElementById('lightbox-close').addEventListener('click', closeBox);
  box.addEventListener('click', function (e) { if (e.target === box) closeBox(); });
  box.addEventListener('close', function () { if (opener) opener.focus(); });
})();
