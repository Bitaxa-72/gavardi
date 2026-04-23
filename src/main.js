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
  const themes = [
    {
      id: 'ocean',
      label: 'Вариант 1',
      swatches: ['#0f2749', '#1162a9', '#dbeafe'],
    },
    {
      id: 'sand',
      label: 'Вариант 2',
      swatches: ['#7c2d12', '#ea580c', '#fb923c'],
    },
    {
      id: 'forest',
      label: 'Вариант 3',
      swatches: ['#14532d', '#16a34a', '#bef264'],
    },
    {
      id: 'graphite',
      label: 'Вариант 4',
      swatches: ['#18181b', '#3f3f46', '#dc2626'],
    },
    {
      id: 'ocean-contrast',
      label: 'Вариант 5',
      swatches: ['#0a2244', '#0f5fa5', '#f59e0b'],
    },
  ];

  const storageKey = 'gavardi-theme';
  const root = document.documentElement;
  const savedTheme = window.localStorage.getItem(storageKey);
  const initialTheme = themes.some((theme) => theme.id === savedTheme) ? savedTheme : 'ocean';

  const switcher = document.createElement('aside');
  switcher.className = 'theme-switcher';
  switcher.innerHTML = `
    <button class="theme-switcher__toggle" type="button" data-theme-toggle aria-expanded="false">
      <span class="theme-switcher__toggle-label">Варианты</span>
      <span class="theme-switcher__toggle-icon">▾</span>
    </button>
    <div class="theme-switcher__panel" data-theme-panel>
      <div class="theme-switcher__title">Варианты</div>
      <p class="theme-switcher__text">Можно быстро переключать и смотреть, где контраст и читаемость лучше.</p>
      <div class="theme-switcher__list">
        ${themes
          .map(
            (theme) => `
              <button class="theme-switcher__option" type="button" data-theme-option="${theme.id}">
                <span class="theme-switcher__swatches">
                  ${theme.swatches
                    .map((color) => `<span class="theme-switcher__swatch" style="background:${color}"></span>`)
                    .join('')}
                </span>
                <span class="theme-switcher__label">${theme.label}</span>
                <span class="theme-switcher__tick">Выбрано</span>
              </button>
            `
          )
          .join('')}
      </div>
    </div>
  `;

  const toggleButton = switcher.querySelector('[data-theme-toggle]');

  const applyTheme = (themeId) => {
    root.dataset.theme = themeId;
    window.localStorage.setItem(storageKey, themeId);

    switcher.querySelectorAll('[data-theme-option]').forEach((button) => {
      button.classList.toggle('is-active', button.getAttribute('data-theme-option') === themeId);
    });
  };

  switcher.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-theme-toggle]');
    const button = event.target.closest('[data-theme-option]');

    if (toggle) {
      const isExpanded = switcher.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isExpanded));
      return;
    }

    if (!button) {
      return;
    }

    applyTheme(button.getAttribute('data-theme-option'));

    if (window.innerWidth <= 760 && toggleButton) {
      switcher.classList.remove('is-open');
      toggleButton.setAttribute('aria-expanded', 'false');
    }
  });

  document.body.append(switcher);
  applyTheme(initialTheme);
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
  const contactValueWrap = form.querySelector('[data-contact-value-wrap]');
  const contactValueLabel = form.querySelector('[data-contact-value-label]');
  const contactValueInput = form.querySelector('[data-contact-value-input]');
  const selectedContactMethodInput = form.querySelector('[data-selected-contact-method]');
  const resetButton = success.querySelector('[data-step3-reset]');
  const selectedServiceInput = form.querySelector('[data-selected-service]');
  const selectedToolInput = form.querySelector('[data-selected-tool]');

  const contactFieldConfig = {
    Телефон: {
      label: 'Номер телефона',
      placeholder: '+7 (999) 123-45-67',
      type: 'tel',
    },
    Telegram: {
      label: 'Контакт в Telegram',
      placeholder: '@username, номер или ссылка',
      type: 'text',
    },
    ВКонтакте: {
      label: 'Контакт во ВКонтакте',
      placeholder: 'Ссылка на ваш профиль',
      type: 'text',
    },
    MAX: {
      label: 'Номер телефона для MAX',
      placeholder: '+7 (999) 123-45-67',
      type: 'tel',
    },
  };

  const getSelectedContactMethod = () => contactInputs.find((input) => input.checked)?.value || '';

  const syncContactMethodUI = () => {
    const selectedMethod = getSelectedContactMethod();
    const config = contactFieldConfig[selectedMethod];

    contactCards.forEach((card) => {
      const input = card.querySelector('input[type="checkbox"]');
      card.classList.toggle('is-selected', Boolean(input?.checked));
    });

    if (selectedContactMethodInput) {
      selectedContactMethodInput.value = selectedMethod;
    }

    if (contactMethodError) {
      contactMethodError.hidden = Boolean(selectedMethod);
    }

    if (!contactValueWrap || !contactValueInput || !contactValueLabel) {
      return;
    }

    contactValueWrap.hidden = !config;

    if (!config) {
      contactValueInput.value = '';
      contactValueInput.required = false;
      contactValueInput.setCustomValidity('');
      return;
    }

    contactValueLabel.textContent = config.label;
    contactValueInput.placeholder = config.placeholder;
    contactValueInput.type = config.type;
    contactValueInput.required = true;
  };

  contactInputs.forEach((input) => {
    input.addEventListener('change', () => {
      if (input.checked) {
        contactInputs.forEach((otherInput) => {
          if (otherInput !== input) {
            otherInput.checked = false;
          }
        });
      }

      syncContactMethodUI();

      if (contactValueError) {
        const hasValue = Boolean(contactValueInput?.value.trim());
        contactValueError.hidden = !getSelectedContactMethod() || hasValue;
      }
    });
  });

  contactValueInput?.addEventListener('input', () => {
    const hasMethod = Boolean(getSelectedContactMethod());
    const hasValue = Boolean(contactValueInput.value.trim());

    contactValueInput.setCustomValidity(hasMethod && !hasValue ? 'Заполните контакт для выбранного способа связи.' : '');

    if (contactValueError) {
      contactValueError.hidden = !hasMethod || hasValue;
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const currentState = flow?.getState?.() ?? { service: '', tool: '' };
    const selectedMethod = getSelectedContactMethod();
    const hasContactValue = Boolean(contactValueInput?.value.trim());

    if (!currentState.service) {
      scrollToSection('#services');
      return;
    }

    if (!currentState.tool) {
      scrollToSection('#tools');
      return;
    }

    if (contactMethodError) {
      contactMethodError.hidden = Boolean(selectedMethod);
    }

    if (contactValueInput) {
      contactValueInput.setCustomValidity(selectedMethod && !hasContactValue ? 'Заполните контакт для выбранного способа связи.' : '');
    }

    if (contactValueError) {
      contactValueError.hidden = !selectedMethod || hasContactValue;
    }

    const isValid = form.reportValidity() && Boolean(selectedMethod) && hasContactValue;

    if (!isValid) {
      if (!selectedMethod) {
        contactCards[0]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (!hasContactValue) {
        contactValueInput?.focus();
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

    if (contactValueInput) {
      contactValueInput.setCustomValidity('');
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
