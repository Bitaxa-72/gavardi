import './global.css';
import './components/header/header.css';
import './components/hero/hero.css';
import './components/step1/step1.css';
import './components/step2/step2.css';
import './components/step3/step3.css';
import './components/contacts/contacts.css';
import './theme.css';

import headerTemplate from './components/header/header.html?raw';
import heroTemplate from './components/hero/hero.html?raw';
import step1Template from './components/step1/step1.html?raw';
import step2Template from './components/step2/step2.html?raw';
import step3Template from './components/step3/step3.html?raw';
import contactsTemplate from './components/contacts/contacts.html?raw';

function load(targetSelector, template) {
  const target = document.querySelector(targetSelector);

  if (!target) {
    return;
  }

  target.innerHTML = template.trim();
}

load('#header-slot', headerTemplate);
load('#hero-slot', heroTemplate);
load('#step1-slot', step1Template);
load('#step2-slot', step2Template);
load('#step3-slot', step3Template);
load('#contacts-slot', contactsTemplate);

function initThemeSwitcher() {
  const fixedTheme = 'forest';
  const storageKey = 'gavardi-theme';
  const root = document.documentElement;

  root.dataset.theme = fixedTheme;
  window.localStorage.setItem(storageKey, fixedTheme);
}

function initAnchorOffset() {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');

  if (!root || !header) {
    return;
  }

  const syncAnchorOffset = () => {
    root.style.setProperty('--anchor-offset', `${header.getBoundingClientRect().height}px`);
  };

  syncAnchorOffset();
  window.addEventListener('resize', syncAnchorOffset);

  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(syncAnchorOffset);
    resizeObserver.observe(header);
  }
}

function scrollToSection(selector) {
  document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function initSingleSelect(cardSelector, onChange) {
  const cards = document.querySelectorAll(cardSelector);
  const inputs = Array.from(document.querySelectorAll(`${cardSelector} input[type="checkbox"]`));

  cards.forEach((card) => {
    const input = card.querySelector('input[type="checkbox"]');

    if (!input) {
      return;
    }

    const syncState = () => {
      card.classList.toggle('is-selected', input.checked);
    };

    syncState();

    input.addEventListener('change', () => {
      if (input.checked) {
        inputs.forEach((otherInput) => {
          if (otherInput !== input) {
            otherInput.checked = false;
            otherInput.closest(cardSelector)?.classList.remove('is-selected');
          }
        });
      }

      syncState();
      onChange?.(input.checked ? input.value : '', card, input);
    });
  });
}

function initFlow() {
  const state = {
    service: '',
    tool: '',
  };

  const step2 = document.querySelector('#tools');
  const step3 = document.querySelector('[data-step3]');
  const step2Selection = document.querySelector('[data-step2-selection]');
  const serviceOutput = document.querySelector('[data-summary-service]');
  const toolOutput = document.querySelector('[data-summary-tool]');
  const successService = document.querySelector('[data-success-service]');
  const successTool = document.querySelector('[data-success-tool]');
  const selectedServiceInput = document.querySelector('[data-selected-service]');
  const selectedToolInput = document.querySelector('[data-selected-tool]');

  const syncFlow = () => {
    const hasService = Boolean(state.service);
    const hasTool = Boolean(state.tool);

    step2?.classList.toggle('is-locked', !hasService);
    step3?.classList.toggle('is-locked', !(hasService && hasTool));

    if (step2Selection) {
      step2Selection.hidden = hasService;
      step2Selection.textContent = 'Сначала выберите услугу на первом шаге.';
    }

    if (serviceOutput) {
      serviceOutput.textContent = state.service || 'Не выбрано';
    }

    if (toolOutput) {
      toolOutput.textContent = state.tool || 'Не выбрано';
    }

    if (successService) {
      successService.textContent = state.service || 'Не выбрано';
    }

    if (successTool) {
      successTool.textContent = state.tool || 'Не выбрано';
    }

    if (selectedServiceInput) {
      selectedServiceInput.value = state.service;
    }

    if (selectedToolInput) {
      selectedToolInput.value = state.tool;
    }
  };

  initSingleSelect('[data-step1-card]', (value) => {
    state.service = value;
    state.tool = '';

    document.querySelectorAll('[data-step2-card] input[type="checkbox"]').forEach((input) => {
      input.checked = false;
      input.closest('[data-step2-card]')?.classList.remove('is-selected');
    });

    syncFlow();

    if (value) {
      scrollToSection('#tools');
    }
  });

  initSingleSelect('[data-step2-card]', (value) => {
    if (!state.service) {
      return;
    }

    state.tool = value;
    syncFlow();

    if (value) {
      scrollToSection('#request');
    }
  });

  syncFlow();

  return {
    getState: () => ({ ...state }),
    resetAll: () => {
      state.service = '';
      state.tool = '';

      document.querySelectorAll('[data-step1-card] input[type="checkbox"]').forEach((input) => {
        input.checked = false;
        input.closest('[data-step1-card]')?.classList.remove('is-selected');
      });

      document.querySelectorAll('[data-step2-card] input[type="checkbox"]').forEach((input) => {
        input.checked = false;
        input.closest('[data-step2-card]')?.classList.remove('is-selected');
      });

      syncFlow();
    },
  };
}

const flow = initFlow();

function initStep3() {
  const section = document.querySelector('[data-step3]');
  const form = document.querySelector('[data-step3-form]');
  const success = document.querySelector('[data-step3-success]');

  if (!section || !form || !success) {
    return;
  }

  const contactCards = form.querySelectorAll('[data-contact-card]');
  const contactInputs = Array.from(form.querySelectorAll('[data-contact-card] input[type="checkbox"]'));
  const contactMethodError = form.querySelector('[data-contact-method-error]');
  const contactValueError = form.querySelector('[data-contact-value-error]');
  const contactFields = form.querySelector('[data-contact-fields]');
  const selectedContactMethodInput = form.querySelector('[data-selected-contact-method]');
  const resetButton = success.querySelector('[data-step3-reset]');
  const selectedServiceInput = form.querySelector('[data-selected-service]');
  const selectedToolInput = form.querySelector('[data-selected-tool]');

  const contactFieldConfig = {
    phone: {
      title: 'Телефон',
      label: 'Номер телефона',
      placeholder: '+7 (999) 123-45-67',
      type: 'tel',
      inputMode: 'tel',
      autoComplete: 'tel',
      pattern: '^\\+?[0-9\\s()-]{10,18}$',
      invalidMessage: 'Введите корректный номер телефона.',
    },
    telegram: {
      title: 'Telegram',
      label: 'Контакт в Telegram',
      placeholder: '@username, номер или ссылка',
      type: 'text',
    },
    vk: {
      title: 'ВК',
      label: 'Контакт во ВКонтакте',
      placeholder: 'Ссылка на ваш профиль',
      type: 'text',
    },
    max: {
      title: 'MAX',
      label: 'Номер телефона для MAX',
      placeholder: '+7 (999) 123-45-67',
      type: 'tel',
      inputMode: 'tel',
      autoComplete: 'tel',
      pattern: '^\\+?[0-9\\s()-]{10,18}$',
      invalidMessage: 'Для MAX укажите корректный номер телефона.',
    },
  };

  const getSelectedContactMethods = () =>
    contactInputs.filter((input) => input.checked).map((input) => input.value);

  const getContactFieldInputs = () => Array.from(form.querySelectorAll('[data-contact-field-input]'));

  const syncContactFieldError = () => {
    const selectedMethods = getSelectedContactMethods();
    const hasEmptyValue = getContactFieldInputs().some((input) => !input.value.trim());

    if (contactValueError) {
      contactValueError.hidden = selectedMethods.length === 0 || !hasEmptyValue;
    }
  };

  const syncPhoneValue = (input) => {
    input.value = input.value.replace(/[^\d+()\s-]/g, '');
  };

  const syncPhoneValidity = (input, config) => {
    const hasValue = Boolean(input.value.trim());
    input.setCustomValidity(!hasValue || input.checkValidity() ? '' : config.invalidMessage || '');
  };

  const createContactField = (method, config) => {
    const wrap = document.createElement('label');
    wrap.className = 'step3-contact__field';
    wrap.dataset.contactField = method;

    const title = document.createElement('span');
    title.className = 'step3-contact__field-title';
    title.textContent = config.title;

    const field = document.createElement('span');
    field.className = 'step3-field';

    const label = document.createElement('span');
    label.className = 'step3-field__label';
    label.textContent = config.label;

    const input = document.createElement('input');
    input.name = `contact_value_${method}`;
    input.type = config.type;
    input.placeholder = config.placeholder;
    input.required = true;
    input.dataset.contactFieldInput = method;

    if (config.inputMode) {
      input.inputMode = config.inputMode;
    }

    if (config.autoComplete) {
      input.autocomplete = config.autoComplete;
    }

    if (config.pattern) {
      input.pattern = config.pattern;
    }

    input.addEventListener('input', () => {
      if (config.type === 'tel') {
        syncPhoneValue(input);
        syncPhoneValidity(input, config);
      } else {
        input.setCustomValidity('');
      }

      syncContactFieldError();
    });

    input.addEventListener('blur', () => {
      if (config.type === 'tel') {
        syncPhoneValidity(input, config);
      }
    });

    field.append(label, input);
    wrap.append(title, field);

    return wrap;
  };

  const syncContactMethodUI = () => {
    const selectedMethods = getSelectedContactMethods();

    contactCards.forEach((card) => {
      const input = card.querySelector('input[type="checkbox"]');
      card.classList.toggle('is-selected', Boolean(input?.checked));
    });

    if (selectedContactMethodInput) {
      selectedContactMethodInput.value = selectedMethods.join(', ');
    }

    if (contactMethodError) {
      contactMethodError.hidden = selectedMethods.length > 0;
    }

    if (!contactFields) {
      return;
    }

    const existingFields = new Map(
      Array.from(contactFields.querySelectorAll('[data-contact-field]')).map((field) => [field.dataset.contactField, field])
    );

    selectedMethods.forEach((method) => {
      if (existingFields.has(method)) {
        existingFields.delete(method);
        return;
      }

      const config = contactFieldConfig[method];

      if (!config) {
        return;
      }

      contactFields.append(createContactField(method, config));
    });

    existingFields.forEach((field) => {
      field.remove();
    });

    syncContactFieldError();
  };

  contactInputs.forEach((input) => {
    input.addEventListener('change', () => {
      syncContactMethodUI();
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const currentState = flow?.getState?.() ?? { service: '', tool: '' };
    const selectedMethods = getSelectedContactMethods();
    const contactFieldInputs = getContactFieldInputs();

    contactFieldInputs.forEach((input) => {
      const config = contactFieldConfig[input.dataset.contactFieldInput];

      if (config?.type === 'tel') {
        syncPhoneValue(input);
        syncPhoneValidity(input, config);
      } else {
        input.setCustomValidity('');
      }
    });

    const hasAllContactValues =
      selectedMethods.length > 0 &&
      contactFieldInputs.length === selectedMethods.length &&
      contactFieldInputs.every((input) => input.value.trim());

    if (!currentState.service) {
      scrollToSection('#services');
      return;
    }

    if (!currentState.tool) {
      scrollToSection('#tools');
      return;
    }

    if (contactMethodError) {
      contactMethodError.hidden = selectedMethods.length > 0;
    }

    if (contactValueError) {
      contactValueError.hidden = selectedMethods.length === 0 || hasAllContactValues;
    }

    const isValid = form.reportValidity() && selectedMethods.length > 0 && hasAllContactValues;

    if (!isValid) {
      if (selectedMethods.length === 0) {
        contactCards[0]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (!hasAllContactValues) {
        contactFieldInputs.find((input) => !input.value.trim())?.focus();
      }

      return;
    }

    if (selectedServiceInput) {
      selectedServiceInput.value = currentState.service;
    }

    if (selectedToolInput) {
      selectedToolInput.value = currentState.tool;
    }

    form.hidden = true;
    success.hidden = false;
    section.classList.add('is-success');
    scrollToSection('#request');
  });

  resetButton?.addEventListener('click', () => {
    form.reset();

    contactInputs.forEach((input) => {
      input.checked = false;
    });

    if (contactMethodError) {
      contactMethodError.hidden = true;
    }

    if (contactValueError) {
      contactValueError.hidden = true;
    }

    syncContactMethodUI();
    form.hidden = false;
    success.hidden = true;
    section.classList.remove('is-success');
    flow?.resetAll?.();
    scrollToSection('#services');
  });

  syncContactMethodUI();
}

initAnchorOffset();
initThemeSwitcher();
initStep3();
