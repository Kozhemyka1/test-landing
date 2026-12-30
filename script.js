(() => {
  /* ---------- Фото: показываем, только если файл на месте ---------- */
  const portrait = document.querySelector('[data-portrait]');
  if (portrait) {
    const sources = ['photo.jpg', 'photo.jpeg', 'photo.png', 'photo.webp'];
    let index = 0;

    const tryNext = () => {
      index += 1;
      if (index < sources.length) {
        portrait.src = sources[index];
      } else {
        portrait.remove();
      }
    };

    portrait.addEventListener('error', tryNext);
    if (portrait.complete && portrait.naturalWidth === 0) tryNext();
  }

  /* ---------- Форма записи ---------- */
  const form = document.getElementById('signup-form');
  if (!form) return;

  const body = form.querySelector('.form__body');
  const success = form.querySelector('.form__success');
  const nameInput = document.getElementById('name');
  const phoneInput = document.getElementById('phone');
  const nameError = document.getElementById('name-error');
  const phoneError = document.getElementById('phone-error');
  const consent = document.getElementById('consent');
  const consentError = document.getElementById('consent-error');
  const formError = document.getElementById('form-error');
  const consentLabel = consent.closest('.consent');
  const submitBtn = form.querySelector('button[type="submit"]');

  const successTitle = success.querySelector('h3');
  const successText = success.querySelector('p');


  const telegramLink = success.querySelector('[data-telegram-link]');
  const resetBtn = form.querySelector('[data-reset-form]');
  const summary = form.querySelector('.form__errors');
  const summaryList = summary.querySelector('ul');

  function updateSummary() {
    summaryList.replaceChildren();
    for (const input of [nameInput, phoneInput, consent]) {
      if (input.getAttribute('aria-invalid') !== 'true') continue;
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#' + input.id;
      link.textContent = document.getElementById(input.id + '-error').textContent;
      link.addEventListener('click', event => {
        event.preventDefault();
        focusTarget(input);
      });
      item.append(link);
      summaryList.append(item);
    }
    summary.hidden = !summaryList.childElementCount;
  }
  function focusTarget(el) {
    el.focus({preventScroll:true});
    el.scrollIntoView({block:'center', behavior:'auto'});
  }
  submitBtn.disabled = false;



  /* ---------- Маска телефона: +7 (999) 123-45-67 ---------- */
  function formatPhone(raw) {
    let digits = raw.replace(/\D/g, '');

    if (digits.startsWith('8')) digits = '7' + digits.slice(1);
    if (digits && !digits.startsWith('7')) digits = '7' + digits;
    if (!digits) return '';
    digits = digits.slice(0, 11);

    const rest = digits.slice(1);
    let out = '+7';

    if (rest.length) out += ' (' + rest.slice(0, 3);
    if (rest.length > 3) out += ')';
    if (rest.length > 3) out += ' ' + rest.slice(3, 6);
    if (rest.length > 6) out += '-' + rest.slice(6, 8);
    if (rest.length > 8) out += '-' + rest.slice(8, 10);

    return out;
  }

  phoneInput.addEventListener('input', (event) => {
    if (event.inputType === 'deleteContentBackward' && phoneInput.value === '+7') phoneInput.value = '';
    const atEnd = phoneInput.selectionStart === phoneInput.value.length;
    phoneInput.value = formatPhone(phoneInput.value);
    if (atEnd) phoneInput.setSelectionRange(phoneInput.value.length, phoneInput.value.length);
    if (phoneInput.getAttribute('aria-invalid') === 'true') validatePhone();
  });

  /* ---------- Валидация ---------- */
  function setError(input, errorEl, message) {
    errorEl.textContent = message;
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (!summary.hidden) updateSummary();
    return !message;
  }

  function validateName() {
    const value = nameInput.value.trim().replace(/\s+/g, ' ');
    const words = value.split(' ').filter(Boolean);

    if (!value) return setError(nameInput, nameError, 'Укажите фамилию и имя.');
    if (words.length < 2) return setError(nameInput, nameError, 'Введите фамилию и имя полностью.');
    if (!words.every((word) => /^[\p{L}]+(?:[-’'][\p{L}]+)*$/u.test(word))) {
      return setError(nameInput, nameError, 'Используйте буквы, дефис или апостроф.');
    }
    if (value.length > 80) return setError(nameInput, nameError, 'Слишком длинное значение.');

    return setError(nameInput, nameError, '');
  }

  function validatePhone() {
    const digits = phoneInput.value.replace(/\D/g, '');

    if (!digits) return setError(phoneInput, phoneError, 'Укажите номер телефона.');
    if (digits.length !== 11) return setError(phoneInput, phoneError, 'Введите номер полностью: +7 (999) 123-45-67.');

    return setError(phoneInput, phoneError, '');
  }

  function validateConsent() {
    const message = consent.checked ? '' : 'Отметьте согласие на обработку персональных данных.';
    consentError.textContent = message;
    consent.setAttribute('aria-invalid', message ? 'true' : 'false');
    consentLabel.classList.toggle('is-invalid', Boolean(message));
    if (!summary.hidden) updateSummary();
    return !message;
  }

  consent.addEventListener('change', () => {
    validateConsent();
  });

  nameInput.addEventListener('blur', validateName);
  phoneInput.addEventListener('blur', validatePhone);

  nameInput.addEventListener('input', () => {
    if (nameInput.getAttribute('aria-invalid') === 'true') validateName();
  });

  const program = document.getElementById('program');
  const radios = Array.from(document.querySelectorAll('.tracks input'));
  const panels = Array.from(document.querySelectorAll('.detail'));
  const enrol = document.querySelector('[data-enrol]');
  const names = ['5–8 классы, школьная программа', '9 класс, ОГЭ', '10–11 классы, ЕГЭ'];

  function updateTrack(index) {
    radios[index].checked = true;
    panels.forEach((panel, i) => panel.hidden = i !== index);
    enrol.textContent = 'Записаться за ' + ['750 ₽', '1 000 ₽', '1 250 ₽'][index];
  }
  function updateDraft() {
    const lines = ['Здравствуйте, Ирина! Хочу записаться на первый урок.'];
    if (program.value) lines.push('Программа: ' + names[program.value]);
    lines.push('Имя: ' + nameInput.value.trim(), 'Телефон: ' + phoneInput.value);
    telegramLink.href = 'https://t.me/irinatumbusova?text=' + encodeURIComponent(lines.join('\n'));
    success.querySelector('p').textContent =
      (program.value ? names[program.value] + '. ' : '') +
      'Заявка ещё не отправлена. Откройте Telegram и отправьте сообщение в чате.';
  }
  function setProgram(index) {
    program.value = String(index);
    updateTrack(index);
    if (!success.hidden) updateDraft();
  }
  radios.forEach((radio, i) => {
    radio.addEventListener('change', () => setProgram(i));
    radio.addEventListener('click', () => setProgram(i));
  });
  program.addEventListener('change', () => {
    if (program.value) updateTrack(Number(program.value));
  });
  updateTrack(program.value ? Number(program.value) : Math.max(0, radios.findIndex(r=>r.checked)));

  form.addEventListener('submit', event => {
    event.preventDefault();
    const valid = [validateName(), validatePhone(), validateConsent()].every(Boolean);
    updateSummary();
    if (!valid) {
      focusTarget(summary);
      return;
    }
    updateDraft();
    telegramLink.hidden = false;
    body.hidden = true;
    success.hidden = false;
    focusTarget(successTitle);
  });
  resetBtn.addEventListener('click', () => {
    telegramLink.hidden = true;
    telegramLink.removeAttribute('href');
    success.hidden = true;
    body.hidden = false;
    focusTarget(program);
  });
  document.querySelectorAll('[data-focus-form]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      if (link === enrol) setProgram(radios.findIndex(r => r.checked));
      focusTarget(body.hidden ? successTitle : (program.value ? nameInput : program));
    });
  });
  const lesson = document.querySelector('.math');
  const next = document.getElementById('next');
  const steps = [
    ['½ + ⅓ = ?', 'Половинки и трети разного размера.', 'Разделить на шестые'],
    ['3/6 + 2/6 = ?', 'В половине три шестых, а в трети две шестых. Теперь части одинаковые.', 'Сложить части'],
    ['3/6 + 2/6 = 5/6', 'Получилось пять кусочков из шести. До целой плитки не хватает одной шестой.', 'Попробовать ещё раз']
  ];
  let step = 0;
  next.addEventListener('click', () => {
    step = (step + 1) % steps.length;
    lesson.dataset.step = step;
    const [sum, hint, label] = steps[step];
    document.getElementById('sum').textContent = sum;
    document.getElementById('hint').textContent = hint;
    next.textContent = label;
    lesson.querySelector('.total').hidden = step !== 2;
  });
})();